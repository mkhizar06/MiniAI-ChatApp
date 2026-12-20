// Mirrors Session-4/examples/memory.js
// Conversation memory: the AI does not remember anything by itself.
// We send the whole chat history every time using `messages` instead of `prompt`.

import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { SYSTEM_PROMPT } from "./system-prompt.js";
import { DEFAULT_MODEL } from "./models.js";

// Convert saved MongoDB chat documents into the { role, content } format
// expected by generateText({ messages }).
export function buildMessages(previousChats, newPrompt) {
  const messages = [];

  for (const chat of previousChats) {
    if (!chat.user_prompt || !chat.ai_response) continue;
    messages.push({ role: "user", content: chat.user_prompt });
    messages.push({ role: "assistant", content: chat.ai_response });
  }

  // Append the latest user message at the end of the conversation history
  messages.push({ role: "user", content: newPrompt });

  return messages;
}

// Generate an AI reply using the chosen Gemini model, Ottoman instructions, and history
export async function generateChatReply({
  prompt,
  previousChats = [],
  modelId = DEFAULT_MODEL,
}) {
  const messages = buildMessages(previousChats, prompt);

  const { text } = await generateText({
    model: google(modelId),
    instructions: SYSTEM_PROMPT, // Matches Session-4/examples/system-prompt.js & memory.js
    messages: messages,
  });

  return text;
}
