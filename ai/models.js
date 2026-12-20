// Gemini text models offered in the views/home.ejs dropdown.
// I created this models.js as a separate file which contains all models used in my app and 
// so these will be exported directly from this file rather importing in each.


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
