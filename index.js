import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

// Modular AI helpers structured after Session-4/examples/
import { MODELS, DEFAULT_MODEL, resolveModel } from "./ai/models.js";
import { generateChatReply } from "./ai/memory.js";

const app = express();

// Resolve __dirname cleanly in ES Modules so paths work regardless of cwd
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// App configs
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

// ---------------------------------------------------------------------------
// Database Schema & Model (MongoDB via Mongoose)
// ---------------------------------------------------------------------------

// Stores each prompt/response turn grouped by conversationId (allows GET /new)
const chatSchema = new mongoose.Schema(
    {
        conversationId: {
            type: String,
            default: "default",
            index: true,
        },
        user_prompt: {
            type: String,
            required: true,
            trim: true,
        },
        ai_response: {
            type: String,
            required: true,
            trim: true,
        },
        model: {
            type: String,
            trim: true,
            default: DEFAULT_MODEL,
        },
    },
    { timestamps: true }
);

const Chat = mongoose.model("Chat", chatSchema);

// Build a MongoDB filter for a conversation (includes legacy docs without conversationId)
function buildConversationFilter(conversationId) {
    if (conversationId === "default") {
        return {
            $or: [
                { conversationId: "default" },
                { conversationId: { $exists: false } },
                { conversationId: null },
            ],
        };
    }
    return { conversationId };
}

// Helper to render views/home.ejs with consistent template variables
function renderHome(
    res,
    { chats, conversationId = "default", selectedModel, error = null, status = 200 }
) {
    const safeModel = resolveModel(selectedModel);
    return res.status(status).render("home", {
        chats,
        conversationId,
        models: MODELS,
        selectedModel: safeModel,
        error,
    });
}

// ---------------------------------------------------------------------------
// API Endpoints (mirrors Session-4/ai-app/index.js)
// ---------------------------------------------------------------------------

// GET / -> Load the requested conversation (?chat=<id>) or the most recent chat
app.get("/", async (req, res) => {
    try {
        let conversationId = (req.query.chat || "").trim();

        // If no ?chat= param was given, open the most recent conversation (if any exists)
        if (!conversationId) {
            const latest = await Chat.findOne().sort({ createdAt: -1 });
            conversationId = latest?.conversationId || randomUUID();
        }

        // Sort oldest-to-newest so the feed reads top-to-bottom
        const chats = await Chat.find(buildConversationFilter(conversationId)).sort({ createdAt: 1 });

        // Keep the last used model selected in the dropdown
        const lastChat = chats.length > 0 ? chats[chats.length - 1] : null;
        const selectedModel = resolveModel(lastChat?.model);

        renderHome(res, { chats, conversationId, selectedModel });
    } catch (err) {
        console.error("Error loading chats:", err);
        renderHome(res, {
            chats: [],
            conversationId: randomUUID(),
            selectedModel: DEFAULT_MODEL,
            error: "Failed to load conversation history from the database.",
            status: 500,
        });
    }
});

// GET /new -> Open a brand-new empty chat with a fresh conversationId
// Previous chats remain safely stored in MongoDB.
app.get("/new", (req, res) => {
    renderHome(res, {
        chats: [],
        conversationId: randomUUID(),
        selectedModel: DEFAULT_MODEL,
    });
});

// POST /new -> Generate an AI reply using conversation memory, system prompt, and chosen model
app.post("/new", async (req, res) => {
    const prompt = (req.body.prompt || "").trim();
    const conversationId = (req.body.conversationId || "").trim() || randomUUID();
    const selectedModel = resolveModel(req.body.model);

    if (!prompt) {
        return res.redirect(`/?chat=${encodeURIComponent(conversationId)}`);
    }

    let previousChats = [];

    try {
        // Only load history from the current conversation so /new starts with fresh memory
        previousChats = await Chat.find(buildConversationFilter(conversationId)).sort({ createdAt: 1 });

        const text = await generateChatReply({
            prompt,
            previousChats,
            modelId: selectedModel,
        });

        await Chat.create({
            conversationId,
            user_prompt: prompt,
            ai_response: text,
            model: selectedModel,
        });

        // Redirect back to this conversation (Post/Redirect/Get prevents duplicate submits on refresh)
        res.redirect(`/?chat=${encodeURIComponent(conversationId)}`);
    } catch (err) {
        console.error("Error generating AI response:", err);
        const detail = err?.message ? ` (${err.message})` : "";
        renderHome(res, {
            chats: previousChats,
            conversationId,
            selectedModel,
            error: `Could not generate response. Check your API key, model availability, or try another model.${detail}`,
            status: 500,
        });
    }
});

// ---------------------------------------------------------------------------
// Start Server after Database Connection
// ---------------------------------------------------------------------------

const PORT = process.env.PORT || 3000;

function runApp() {
    app.listen(PORT, () => console.log(`Server is running at: http://localhost:${PORT}`));
}

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("connected to the database.");
        runApp();
    })
    .catch((e) => console.error(`Error while connecting to the database.\nError: ${e}`));
