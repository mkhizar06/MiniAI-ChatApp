// Gemini text models offered in the views/home.ejs dropdown.
// Acts as a single source of truth for both the UI and server-side validation.

export const MODELS = [
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite" },
  { id: "gemini-3.5-flash", label: "Gemini 3.5 Flash" },
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
  { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite" },
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
];

// Fallback model used when no valid model is submitted or stored yet
export const DEFAULT_MODEL = MODELS[0].id;

// Ensure the submitted model exists in our allowed MODELS list
export function resolveModel(requestedModel) {
  const isValid = MODELS.some((m) => m.id === requestedModel);
  return isValid ? requestedModel : DEFAULT_MODEL;
}
