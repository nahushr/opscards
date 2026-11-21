export const sampleGroqModels = [
  { id: "llama-3.3-70b-versatile", ownedBy: "Meta", active: true, contextWindow: 131072 },
  { id: "mixtral-8x7b-32768", ownedBy: "Mistral AI", active: false, contextWindow: 32768 },
  { id: "gemma2-9b-it", ownedBy: "Google", active: true, contextWindow: 8192 },
];

export const sampleGroqModelsPanelLabels = {
  catalogTitle: "Active Groq model catalog",
  catalogDescription: "Models currently served and ready for chat completions",
  refreshTooltip: "Refresh model list",
  refreshAriaLabel: "Refresh model list",
  unconfiguredMessage: "Save a Groq API key above to view active models.",
  noModelsMessage: "No active models returned by Groq.",
  contextWindowTemplate: "Context: {contextWindow} tokens",
  ownerTemplate: " · {ownedBy}",
  inactiveStatus: "inactive",
  activeStatus: "active",
  loadError: "Unable to load the Groq model catalog.",
  emptyValue: "—",
  loadingAriaLabel: "Loading model catalog",
};

