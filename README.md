# The Ottomans — AI Chat App

A domain-specific AI chatbot focused on **The Ottoman Empire**, styled with an imperial crimson and gold Ottoman theme and built with Express, MongoDB, EJS, and the Vercel AI SDK with Google Gemini models.

## Features

- **System Prompt (Domain Persona):** Configured in `ai/system-prompt.js` (passed as `instructions`) so the chatbot acts as an expert historian and guide specializing in the Ottoman Empire.
- **Conversation Memory:** `ai/memory.js` loads previous messages from MongoDB and sends them to `generateText` using the `messages` array so the AI remembers earlier context for follow-up questions.
- **Gemini Model Selector:** Dropdown in `views/home.ejs` to choose a Gemini model (validated server-side via `ai/models.js`), with a model badge shown above each reply.
- **Conversation History Sidebar:** Collapsible sidebar (sticky on desktop, slide-out drawer on mobile) that lists all past conversations from MongoDB with their first prompt as the title, turn count, and active-chat highlighting.
- **New Chat Route (`GET /new`):** Visit `/new` (or click **+ New Chat**) to open a fresh empty conversation with separate memory while keeping previous chats stored in MongoDB.
- **Auto-Expanding Prompt Bar:** Prompt `<textarea>` grows vertically as your prompt gets longer (`Enter` submits, `Shift + Enter` adds a new line).
- **Ottoman Imperial Theme:** Styled in deep crimson red, antique gold/yellow, and warm parchment across `public/global.css` and `public/markdown.css`.
- **Persistent Chat History & Safe Markdown Rendering:** Conversations are saved to MongoDB; AI replies are parsed with `marked` and sanitized with `DOMPurify`.

## Project Structure

Structured after `Session-4/examples` and `Session-4/ai-app`:

```text
MiniAI-ChatApp/
├── index.js               # Express server, MongoDB schema, GET /, GET /new, POST /new
├── ai/
│   ├── system-prompt.js   # Ottoman Empire system prompt (`instructions`)
│   ├── memory.js          # Conversation memory (`messages`) + generateText
│   └── models.js          # Allowed Gemini models + validation helper
├── public/
│   ├── global.css         # Ottoman red & gold layout, history sidebar, chat UI, expanding prompt bar
│   └── markdown.css       # Scoped Markdown styles matching the Ottoman theme
└── views/
    └── home.ejs           # History sidebar, chat feed, model dropdown, new chat button, expanding textarea
```

## Tech Stack

- **Backend:** Node.js, Express 5
- **AI Integration:** Vercel AI SDK (`ai`), `@ai-sdk/google` (Gemini models)
- **Database:** MongoDB, Mongoose
- **Frontend:** EJS templates, CSS, `marked`, `DOMPurify`

## Environment Variables

Create a `.env` file in the project root with the following variable names (do **not** commit actual values):

- `MONGO_URI`
- `GOOGLE_GENERATIVE_AI_API_KEY`
- `PORT` *(optional, defaults to `3000`)*

## How to Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/mkhizar06/MiniAI-ChatApp.git
   cd MiniAI-ChatApp
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the project root and add your values for `MONGO_URI` and `GOOGLE_GENERATIVE_AI_API_KEY`.
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.
   - Visit [http://localhost:3000/new](http://localhost:3000/new) (or click **+ New Chat**) to start a fresh chat.

## Live Link

- Deployed URL: https://ai-chatapp-three.vercel.app/
