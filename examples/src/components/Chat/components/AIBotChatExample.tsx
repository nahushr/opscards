import { useMemo, useState } from "react";
import { AIBotChat, type ThreadCraftComment, type ThreadCraftSubmitPayload } from "@simplishelf/opscards";
import { aiBotChatProps } from "../data/aibotchat-data";
import { generateProviderReply, loadProviderModels, type ExampleAiProvider } from "../../../integrations/aiProviderApi";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function AIBotChatExample(): JSX.Element {
  const [comments, setComments] = useState<ThreadCraftComment[]>(aiBotChatProps.data.comments);
  const [provider, setProvider] = useState<ExampleAiProvider>("gemini");
  const [model, setModel] = useState("");
  const [keys, setKeys] = useState<Record<ExampleAiProvider, string>>({ gemini: "", groq: "" });
  const [busy, setBusy] = useState(false);
  const data = useMemo(() => ({ ...aiBotChatProps.data, comments }), [comments]);
  const providers = useMemo(() => [
    { id: "gemini", label: "Google Gemini", apiKey: keys.gemini },
    { id: "groq", label: "Groq", apiKey: keys.groq },
  ], [keys]);

  const submit = async (payload: ThreadCraftSubmitPayload): Promise<void> => {
    const selected = (payload.chatProvider ?? provider) as ExampleAiProvider;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const user: ThreadCraftComment = {
      id: `user-${id}`, author: "Alex Morgan", authorType: "user", isMine: true,
      text: payload.text, createdAt: new Date().toISOString(),
    };
    setComments(current => [...current, user]);
    setBusy(true);
    logToShowcaseConsole(`[AIBotChat] Message sent using ${selected}`);
    let response: string;
    try {
      const history = [...comments, user].map(message => ({
        role: (message.isMine || message.authorType === "user" ? "user" : "assistant") as "user" | "assistant",
        content: message.text ?? message.body ?? "",
      }));
      response = keys[selected].trim()
        ? await generateProviderReply(selected, payload.chatModel ?? model, keys[selected], history)
        : "Preview response: I can help review orders, shipments, and inventory. Configure a provider key and load models for a live response.";
    } catch (error) {
      response = error instanceof Error ? error.message : "The provider could not respond.";
    } finally {
      setBusy(false);
    }
    setComments(current => [...current, {
      id: `assistant-${id}`, author: "Operations assistant", authorType: "assistant",
      text: response, createdAt: new Date().toISOString(),
    }]);
  };

  return (
    <div style={{ height: 620, width: "100%", maxWidth: 960, margin: "0 auto" }}>
      <AIBotChat {...aiBotChatProps} data={data} controlledComments
        chatProviders={providers} selectedChatProvider={provider} selectedChatModel={model}
        onChatProviderChange={value => { setProvider(value as ExampleAiProvider); setModel(""); }}
        onChatModelChange={setModel}
        onChatApiKeyChange={(value, key) => setKeys(current => ({ ...current, [value]: key }))}
        onLoadChatModels={({ provider: selected, apiKey }) => loadProviderModels(selected as ExampleAiProvider, apiKey ?? "")}
        typingIndicator={busy} isSubmitting={busy} onSubmitComment={submit}
      />
    </div>
  );
}
