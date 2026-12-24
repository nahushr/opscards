import { useEffect, useMemo, useState, type CSSProperties } from "react";
import AddIcon from "@mui/icons-material/Add";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import ViewSidebarOutlinedIcon from "@mui/icons-material/ViewSidebarOutlined";
import DataUsageOutlinedIcon from "@mui/icons-material/DataUsageOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { PolyFormActionButton } from "../Content/PolyFormCards";
import { OpsModalWithTabs, type OpsModalWithTabsTab } from "../Dialog/OpsModalWithTabs";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import { toast } from "../Toast";
import { ThreadDiscussion } from "./ThreadDiscussion";
import styles from "../../styles/chat.module.scss";
import type {
  ThreadCraftChatModel,
  ThreadCraftComment,
  ThreadCraftDiscussionProps,
  ThreadCraftSubmitPayload,
} from "./types";

export interface AIBotChatModelOption extends ThreadCraftChatModel {
  contextWindow?: number;
  outputTokenLimit?: number;
}

export interface AIBotChatProviderOption {
  id: string;
  label: string;
  models?: AIBotChatModelOption[];
  preferredModelMatch?: string;
}

export interface AIBotChatRateLimits {
  remainingRequests?: number;
  limitRequests?: number;
  remainingTokens?: number;
  limitTokens?: number;
  resetRequests?: string;
  resetTokens?: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

interface AIBotChatModelUsageAccumulator {
  provider: string;
  model: string;
  requests: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  lastPromptTokens?: number;
  lastCompletionTokens?: number;
  lastTotalTokens?: number;
  remainingRequests?: number;
  limitRequests?: number;
  remainingTokens?: number;
  limitTokens?: number;
  resetRequests?: string;
  resetTokens?: string;
}

export interface AIBotChatSession {
  id: string;
  title: string;
  updatedAt: string;
  provider?: string;
  model?: string;
  comments: ThreadCraftComment[];
}

export interface AIBotChatSendRequest {
  sessionId: string;
  provider: string;
  model: string;
  text: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}

export interface AIBotChatSendResult {
  text: string;
  rateLimits?: AIBotChatRateLimits;
}

export interface AIBotChatLabels {
  newChatButton?: string;
  historyHeading?: string;
  newConversationTitle?: string;
  providerLabel?: string;
  modelLabel?: string;
  refreshModelsLabel?: string;
  loadingModelsLabel?: string;
  selectModelPlaceholder?: string;
  contextWindowLabel?: string;
  contextSyncedTemplate?: string;
  usageHeading?: string;
  usageEmptyHint?: string;
  inputLimitLabel?: string;
  outputLimitLabel?: string;
  currentUserAuthor?: string;
  assistantAuthorFallback?: string;
}

export type AIBotChatProps = Omit<ThreadCraftDiscussionProps, "variant" | "mode"> & {
  /** Initial conversation history sessions for the left sidebar. */
  initialSessions?: readonly AIBotChatSession[];
  /** Available AI providers (e.g. Groq, Google Gemini). When supplied, renders the full workspace sidebar. */
  providers?: readonly AIBotChatProviderOption[];
  /** Default selected provider id. */
  defaultProvider?: string;
  /** Default selected model id. */
  defaultModel?: string;
  /** Async handler to load available models for a provider (called via backend/mock service where API keys live). */
  onLoadModels?: (providerId: string) => Promise<AIBotChatModelOption[]>;
  /** Async handler to send a prompt + full conversation history and receive the AI reply + optional rate limits. */
  onSendMessage?: (request: AIBotChatSendRequest) => Promise<AIBotChatSendResult>;
  /** Optional lifecycle callbacks when user mutates chat history. */
  onCreateSession?: (session: AIBotChatSession) => void;
  onRenameSession?: (sessionId: string, title: string) => void;
  onDeleteSession?: (sessionId: string) => void;
  /** Show the left chat history + provider/model sidebar when `providers` or `initialSessions` are provided. */
  showWorkspaceSidebar?: boolean;
  /** Override UI copy. */
  uiLabels?: AIBotChatLabels;
  className?: string;
  style?: CSSProperties;
};

const dropdownSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#fff",
    fontSize: "13px",
    "& fieldset": { borderColor: "#d5e5d9" },
    "&:hover fieldset": { borderColor: "#8ec1a2" },
    "&.Mui-focused fieldset": { borderColor: "#087d70", borderWidth: "1.5px" },
  },
};

const estimateTokens = (comments: readonly ThreadCraftComment[]): number =>
  comments.reduce((sum, msg) => sum + Math.ceil((msg.text ?? msg.body ?? "").length / 4) + 6, 0);

const formatSessionTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};

const createSession = (title: string, provider?: string, model?: string): AIBotChatSession => ({
  id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  title,
  updatedAt: new Date().toISOString(),
  provider,
  model,
  comments: [],
});

/** Plug-and-play AI assistant workspace with chat history, inline rename, provider/model switching with full context sync, live context-window meter, and per-model rate-limit usage. */
export function AIBotChat({
  initialSessions,
  providers,
  defaultProvider,
  defaultModel,
  onLoadModels,
  onSendMessage,
  onCreateSession,
  onRenameSession,
  onDeleteSession,
  showWorkspaceSidebar,
  uiLabels,
  className,
  style,
  ...props
}: AIBotChatProps): JSX.Element {
  const useWorkspace = showWorkspaceSidebar ?? Boolean(initialSessions?.length || providers?.length);

  if (!useWorkspace) {
    return (
      <div className={[styles.chatCard, className].filter(Boolean).join(" ")} style={style}>
        <ThreadDiscussion
          allowReplies={false}
          allowReactions={false}
          allowAttachments={false}
          allowEmoji={false}
          showStreamHeading={false}
          showChatProviderControls={Boolean(props.chatProviders?.length)}
          {...props}
          variant="chat"
        />
      </div>
    );
  }

  return (
    <AIBotChatWorkspace
      initialSessions={initialSessions}
      providers={providers ?? []}
      defaultProvider={defaultProvider}
      defaultModel={defaultModel}
      onLoadModels={onLoadModels}
      onSendMessage={onSendMessage}
      onCreateSession={onCreateSession}
      onRenameSession={onRenameSession}
      onDeleteSession={onDeleteSession}
      uiLabels={uiLabels}
      className={className}
      style={style}
      discussionProps={props}
    />
  );
}

interface AIBotChatWorkspaceProps {
  initialSessions?: readonly AIBotChatSession[];
  providers: readonly AIBotChatProviderOption[];
  defaultProvider?: string;
  defaultModel?: string;
  onLoadModels?: (providerId: string) => Promise<AIBotChatModelOption[]>;
  onSendMessage?: (request: AIBotChatSendRequest) => Promise<AIBotChatSendResult>;
  onCreateSession?: (session: AIBotChatSession) => void;
  onRenameSession?: (sessionId: string, title: string) => void;
  onDeleteSession?: (sessionId: string) => void;
  uiLabels?: AIBotChatLabels;
  className?: string;
  style?: CSSProperties;
  discussionProps: Omit<ThreadCraftDiscussionProps, "variant" | "mode">;
}

function AIBotChatWorkspace({
  initialSessions,
  providers,
  defaultProvider,
  defaultModel,
  onLoadModels,
  onSendMessage,
  onCreateSession,
  onRenameSession,
  onDeleteSession,
  uiLabels,
  className,
  style,
  discussionProps,
}: AIBotChatWorkspaceProps): JSX.Element {
  const newChatTitle = uiLabels?.newConversationTitle ?? "New conversation";
  const [sessions, setSessions] = useState<AIBotChatSession[]>(() =>
    initialSessions?.length
      ? initialSessions.map((s) => ({ ...s, comments: [...s.comments] }))
      : [
          {
            id: "session-default",
            title: typeof discussionProps.data?.title === "string" ? discussionProps.data.title : newChatTitle,
            updatedAt: new Date().toISOString(),
            provider: defaultProvider ?? providers[0]?.id,
            model: defaultModel,
            comments: [...(discussionProps.data?.comments ?? [])],
          },
        ],
  );
  const [activeSessionId, setActiveSessionId] = useState<string>(sessions[0].id);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const [provider, setProvider] = useState<string>(defaultProvider ?? providers[0]?.id ?? "");
  const [model, setModel] = useState<string>(defaultModel ?? "");
  const [modelsByProvider, setModelsByProvider] = useState<Record<string, AIBotChatModelOption[]>>(() => {
    const map: Record<string, AIBotChatModelOption[]> = {};
    for (const p of providers) {
      if (p.models?.length) map[p.id] = [...p.models];
    }
    return map;
  });
  const [limitsByKey, setLimitsByKey] = useState<Record<string, AIBotChatRateLimits>>({});
  const [usageByModel, setUsageByModel] = useState<Record<string, AIBotChatModelUsageAccumulator>>({});
  const [telemetryModalOpen, setTelemetryModalOpen] = useState(false);
  const [telemetryTab, setTelemetryTab] = useState<string>("context");
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelError, setModelError] = useState("");
  const [busy, setBusy] = useState(false);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [activeSessionId, sessions],
  );
  const activeProviderMeta = providers.find((p) => p.id === provider);
  const availableModels = modelsByProvider[provider] ?? activeProviderMeta?.models ?? [];
  const activeModelMeta = availableModels.find((m) => m.id === model);
  const tokenBreakdown = useMemo(() => {
    const msgs = activeSession?.comments ?? [];
    let userTokens = 0;
    let assistantTokens = 0;
    let userCount = 0;
    let assistantCount = 0;
    let overheadTokens = 0;
    for (const msg of msgs) {
      const content = msg.text ?? msg.body ?? "";
      const tok = Math.ceil(content.length / 4);
      overheadTokens += 6;
      if (msg.isMine || msg.authorType === "user") {
        userTokens += tok;
        userCount += 1;
      } else {
        assistantTokens += tok;
        assistantCount += 1;
      }
    }
    const total = userTokens + assistantTokens + overheadTokens;
    return { userTokens, assistantTokens, overheadTokens, userCount, assistantCount, total };
  }, [activeSession?.comments]);
  const usedTokens = tokenBreakdown.total;
  const contextWindow = activeModelMeta?.contextWindow ?? 131072;
  const contextPct = Math.min(100, Math.round((usedTokens / contextWindow) * 1000) / 10);
  const activeUsageKey = provider && model ? `${provider}:${model}` : "";
  const activeLimits = activeUsageKey ? limitsByKey[activeUsageKey] : undefined;
  const activeModelUsage = activeUsageKey ? usageByModel[activeUsageKey] : undefined;
  const allUsageRows = Object.values(usageByModel);
  const sessionTotalTokens = allUsageRows.reduce((s, r) => s + r.totalTokens, 0);
  const sessionTotalRequests = allUsageRows.reduce((s, r) => s + r.requests, 0);

  const pickPreferredModel = (targetProviderId: string, list: readonly AIBotChatModelOption[]): string => {
    const meta = providers.find((p) => p.id === targetProviderId);
    if (meta?.preferredModelMatch) {
      const matched = list.find((m) => m.id.includes(meta.preferredModelMatch!));
      if (matched) return matched.id;
    }
    return list[0]?.id ?? "";
  };

  const handleLoadModels = async (targetProvider: string = provider) => {
    if (!onLoadModels || !targetProvider) return;
    setLoadingModels(true);
    setModelError("");
    try {
      const loaded = await onLoadModels(targetProvider);
      setModelsByProvider((prev) => ({ ...prev, [targetProvider]: loaded }));
      if (loaded.length > 0 && targetProvider === provider) {
        setModel((current) => (loaded.some((m) => m.id === current) ? current : pickPreferredModel(targetProvider, loaded)));
      }
    } catch (error) {
      setModelError(error instanceof Error ? error.message : "Could not load models.");
    } finally {
      setLoadingModels(false);
    }
  };

  useEffect(() => {
    if (provider && onLoadModels && !(modelsByProvider[provider]?.length)) {
      void handleLoadModels(provider);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwitchProvider = (nextProvider: string) => {
    const contextCount = activeSession?.comments.length ?? 0;
    const nextMeta = providers.find((p) => p.id === nextProvider);
    setProvider(nextProvider);
    setModelError("");
    const cached = modelsByProvider[nextProvider] ?? nextMeta?.models;
    if (cached?.length) {
      setModel(pickPreferredModel(nextProvider, cached));
    } else {
      setModel("");
      void handleLoadModels(nextProvider);
    }
    if (contextCount > 0) {
      toast.info(`Switched to ${nextMeta?.label ?? nextProvider} — carried ${contextCount} messages of context.`);
    }
  };

  const handleSwitchModel = (nextModel: string) => {
    setModel(nextModel);
    const contextCount = activeSession?.comments.length ?? 0;
    if (contextCount > 0 && nextModel) {
      toast.info(`Context auto-synced (${contextCount} msgs → ${nextModel}).`);
    }
  };

  const handleNewChat = () => {
    const next = createSession(newChatTitle, provider, model);
    setSessions((prev) => [next, ...prev]);
    setActiveSessionId(next.id);
    onCreateSession?.(next);
  };

  const handleSaveRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title: trimmed } : s)));
      onRenameSession?.(id, trimmed);
    }
    setEditingId(null);
    setEditingTitle("");
  };

  const handleDeleteSession = (id: string) => {
    onDeleteSession?.(id);
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        const fresh = createSession(newChatTitle, provider, model);
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === id) setActiveSessionId(remaining[0].id);
      return remaining;
    });
  };

  const data = useMemo(
    () => ({
      ...discussionProps.data,
      title: activeSession?.title || newChatTitle,
      comments: activeSession?.comments ?? [],
    }),
    [activeSession, discussionProps.data, newChatTitle],
  );

  const handleSubmit = async (payload: ThreadCraftSubmitPayload): Promise<void> => {
    if (!activeSession) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const userMsg: ThreadCraftComment = {
      id: `user-${id}`,
      author: uiLabels?.currentUserAuthor ?? discussionProps.currentUser ?? "You",
      authorType: "user",
      isMine: true,
      text: payload.text,
      createdAt: new Date().toISOString(),
    };
    const nextComments = [...activeSession.comments, userMsg];
    const nextTitle =
      activeSession.comments.length === 0
        ? payload.text.trim().slice(0, 40) || newChatTitle
        : activeSession.title;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? { ...s, title: nextTitle, updatedAt: new Date().toISOString(), provider, model, comments: nextComments }
          : s,
      ),
    );
    setBusy(true);

    let replyText = "No message handler configured.";
    try {
      if (onSendMessage) {
        const history = nextComments.map((message) => ({
          role: (message.isMine || message.authorType === "user" ? "user" : "assistant") as "user" | "assistant",
          content: message.text ?? message.body ?? "",
        }));
        const result = await onSendMessage({
          sessionId: activeSession.id,
          provider,
          model,
          text: payload.text,
          history,
        });
        replyText = result.text;
        if (result.rateLimits && provider && model) {
          const rl = result.rateLimits;
          const usageKey = `${provider}:${model}`;
          setLimitsByKey((prev) => ({ ...prev, [usageKey]: rl }));
          const promptT = rl.promptTokens ?? estimateTokens(nextComments);
          const compT = rl.completionTokens ?? Math.ceil(result.text.length / 4) + 6;
          const totalT = rl.totalTokens ?? promptT + compT;
          setUsageByModel((prev) => {
            const cur = prev[usageKey];
            return {
              ...prev,
              [usageKey]: {
                provider: activeProviderMeta?.label ?? provider,
                model,
                requests: (cur?.requests ?? 0) + 1,
                promptTokens: (cur?.promptTokens ?? 0) + promptT,
                completionTokens: (cur?.completionTokens ?? 0) + compT,
                totalTokens: (cur?.totalTokens ?? 0) + totalT,
                lastPromptTokens: promptT,
                lastCompletionTokens: compT,
                lastTotalTokens: totalT,
                remainingRequests: rl.remainingRequests ?? cur?.remainingRequests,
                limitRequests: rl.limitRequests ?? cur?.limitRequests,
                remainingTokens: rl.remainingTokens ?? cur?.remainingTokens,
                limitTokens: rl.limitTokens ?? cur?.limitTokens,
                resetRequests: rl.resetRequests ?? cur?.resetRequests,
                resetTokens: rl.resetTokens ?? cur?.resetTokens,
              },
            };
          });
        }
      }
    } catch (error) {
      replyText = error instanceof Error ? error.message : "The provider could not respond.";
    } finally {
      setBusy(false);
    }

    const assistantMsg: ThreadCraftComment = {
      id: `assistant-${id}`,
      author: activeProviderMeta
        ? `${activeProviderMeta.label}${model ? ` · ${model}` : ""}`
        : uiLabels?.assistantAuthorFallback ?? "Assistant",
      authorType: "assistant",
      text: replyText,
      createdAt: new Date().toISOString(),
    };
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? { ...s, updatedAt: new Date().toISOString(), comments: [...s.comments, assistantMsg] }
          : s,
      ),
    );
  };

  return (
    <div
      className={className}
      style={{
        display: "grid",
        gridTemplateColumns: sidebarOpen ? "280px minmax(0, 1fr)" : "minmax(0, 1fr)",
        width: "100%",
        height: 740,
        border: "1px solid #dce9df",
        borderRadius: 16,
        background: "#fff",
        overflow: "hidden",
        boxSizing: "border-box",
        transition: "grid-template-columns 0.16s ease",
        ...style,
      }}
    >
      {/* Left Sidebar (Collapsible): New Chat + Chat History + Provider/Model */}
      {sidebarOpen && (
      <aside
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: 14,
          borderRight: "1px solid #dce9df",
          background: "#fbfdfb",
          minHeight: 0,
          overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <PolyFormActionButton
            type="button"
            appearance="green"
            startIcon={<AddIcon fontSize="small" />}
            onClick={handleNewChat}
            sx={{
              flex: 1,
              color: "#fff !important",
              backgroundColor: "#087d70 !important",
              "&:hover": { backgroundColor: "#06695f !important" },
            }}
          >
            {uiLabels?.newChatButton ?? "New chat"}
          </PolyFormActionButton>
          <IconButton
            size="small"
            aria-label="Collapse sidebar"
            onClick={() => setSidebarOpen(false)}
            sx={{
              border: "1px solid #d5e5d9",
              borderRadius: "10px",
              width: 36,
              height: 36,
              color: "#4e6b5d",
              "&:hover": { backgroundColor: "#ebf6f0", color: "#087d70" },
            }}
          >
            <ViewSidebarOutlinedIcon fontSize="small" />
          </IconButton>
        </div>

        {/* Chat History */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "1 1 auto", minHeight: 140 }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: "#4e6b5d", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {uiLabels?.historyHeading ?? "Chat history"} ({sessions.length})
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, overflowY: "auto", minHeight: 0 }}>
            {sessions.map((session) => {
              const active = session.id === activeSession?.id;
              const isEditing = editingId === session.id;
              return (
                <div
                  key={session.id}
                  onClick={() => {
                    if (!isEditing) setActiveSessionId(session.id);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (!isEditing && (e.key === "Enter" || e.key === " ")) setActiveSessionId(session.id);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 8px",
                    borderRadius: 10,
                    border: `1px solid ${active ? "#b9dac7" : "transparent"}`,
                    background: active ? "#ebf6f0" : "transparent",
                    cursor: isEditing ? "default" : "pointer",
                  }}
                >
                  <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: 15, color: active ? "#087d70" : "#64748b", flexShrink: 0 }} />
                  {isEditing ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, minWidth: 0 }}>
                      <input
                        autoFocus
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveRename(session.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          height: 26,
                          padding: "0 6px",
                          borderRadius: 6,
                          border: "1px solid #087d70",
                          fontSize: 12.5,
                          outline: "none",
                        }}
                      />
                      <IconButton size="small" onClick={() => handleSaveRename(session.id)} sx={{ p: 0.3, color: "#087d70" }}>
                        <CheckIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                      <IconButton size="small" onClick={() => setEditingId(null)} sx={{ p: 0.3, color: "#64748b" }}>
                        <CloseIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </div>
                  ) : (
                    <>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: 12.5,
                            fontWeight: active ? 700 : 600,
                            color: "#173e2c",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {session.title}
                        </div>
                        <div style={{ fontSize: 11, color: "#5f746b" }}>
                          {session.comments.length} msgs · {formatSessionTime(session.updatedAt)}
                        </div>
                      </div>
                      <IconButton
                        size="small"
                        aria-label={`Rename ${session.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(session.id);
                          setEditingTitle(session.title);
                        }}
                        sx={{ p: 0.3, color: "#64748b", "&:hover": { color: "#087d70" } }}
                      >
                        <EditOutlinedIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label={`Delete ${session.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSession(session.id);
                        }}
                        sx={{ p: 0.3, color: "#94a3b8", "&:hover": { color: "#dc2626", backgroundColor: "#fef2f2" } }}
                      >
                        <DeleteOutlineOutlinedIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Provider / Model / Context Window / Rate Limits */}
        {providers.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, borderTop: "1px solid #e4ece6", paddingTop: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#173e2c" }}>
                {uiLabels?.providerLabel ?? "Provider"}
              </label>
              <TextField
                select
                fullWidth
                size="small"
                value={provider}
                onChange={(e) => handleSwitchProvider(e.target.value)}
                sx={dropdownSx}
              >
                {providers.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.label}
                  </MenuItem>
                ))}
              </TextField>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#173e2c" }}>
                  {uiLabels?.modelLabel ?? "Model"}
                </label>
                {onLoadModels && (
                  <button
                    type="button"
                    disabled={loadingModels}
                    onClick={() => void handleLoadModels(provider)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                      border: "none",
                      background: "transparent",
                      color: "#087d70",
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: loadingModels ? "wait" : "pointer",
                      padding: 0,
                    }}
                  >
                    {loadingModels ? <CircularProgress size={11} color="inherit" /> : <RefreshOutlinedIcon sx={{ fontSize: 14 }} />}
                    {loadingModels ? (uiLabels?.loadingModelsLabel ?? "Loading...") : (uiLabels?.refreshModelsLabel ?? "Refresh")}
                  </button>
                )}
              </div>
              <TextField
                select
                fullWidth
                size="small"
                value={model}
                disabled={loadingModels || availableModels.length === 0}
                onChange={(e) => handleSwitchModel(e.target.value)}
                SelectProps={{
                  displayEmpty: true,
                  renderValue: (selected) => {
                    if (!selected) {
                      return loadingModels
                        ? (uiLabels?.loadingModelsLabel ?? "Loading models...")
                        : (uiLabels?.selectModelPlaceholder ?? "Select a model");
                    }
                    return availableModels.find((m) => m.id === selected)?.label ?? String(selected);
                  },
                }}
                sx={dropdownSx}
              >
                {availableModels.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span style={{ fontSize: 13 }}>{m.label}</span>
                      {m.contextWindow ? (
                        <span style={{ fontSize: 11, color: "#5f746b" }}>
                          Context: {m.contextWindow.toLocaleString()} tokens
                        </span>
                      ) : null}
                    </div>
                  </MenuItem>
                ))}
              </TextField>
              {modelError && <span style={{ fontSize: 11.5, color: "#b42318" }}>{modelError}</span>}
            </div>
          </div>
        )}
      </aside>
      )}

      {/* Right Pane: Compact Telemetry Bar (Toggle + Context Window + Usage) + Conversation */}
      <div
        className={styles.chatCard}
        style={{
          border: "none",
          borderRadius: 0,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          minHeight: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            padding: "8px 16px",
            borderBottom: "1px solid #e4ece6",
            background: "#fff",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            {!sidebarOpen && (
              <IconButton
                size="small"
                aria-label="Expand sidebar"
                onClick={() => setSidebarOpen(true)}
                sx={{
                  border: "1px solid #d5e5d9",
                  borderRadius: "8px",
                  width: 30,
                  height: 30,
                  color: "#4e6b5d",
                  "&:hover": { backgroundColor: "#ebf6f0", color: "#087d70" },
                }}
              >
                <ViewSidebarOutlinedIcon sx={{ fontSize: 16 }} />
              </IconButton>
            )}
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: "#173e2c",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {activeProviderMeta?.label ?? provider}
              {model ? ` · ${model}` : ""}
            </span>
          </div>

          {providers.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {/* Clickable Context Window Pill */}
              <button
                type="button"
                onClick={() => {
                  setTelemetryTab("context");
                  setTelemetryModalOpen(true);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid #cce3d6",
                  background: "#f7fbf8",
                  fontSize: 11.5,
                  color: "#334155",
                  cursor: "pointer",
                }}
                title="Click to inspect full context window breakdown"
              >
                <DataUsageOutlinedIcon sx={{ fontSize: 14, color: "#087d70" }} />
                <span style={{ fontWeight: 700, color: "#173e2c" }}>
                  {uiLabels?.contextWindowLabel ?? "Context"}
                </span>
                <div style={{ width: 52 }}>
                  <LinearProgress
                    variant="determinate"
                    value={Math.max(2, contextPct)}
                    sx={{
                      height: 5,
                      borderRadius: 999,
                      backgroundColor: "#e2ece5",
                      "& .MuiLinearProgress-bar": { backgroundColor: "#087d70", borderRadius: 999 },
                    }}
                  />
                </div>
                <span style={{ fontWeight: 650, color: "#087d70" }}>
                  ~{usedTokens.toLocaleString()} / {contextWindow >= 1000 ? `${Math.round(contextWindow / 1000)}K` : contextWindow}
                </span>
              </button>

              {/* Clickable Usage & Rate Limits Pill */}
              <button
                type="button"
                onClick={() => {
                  setTelemetryTab("usage");
                  setTelemetryModalOpen(true);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid #cce3d6",
                  background: "#f7fbf8",
                  fontSize: 11.5,
                  color: "#334155",
                  cursor: "pointer",
                }}
                title="Click to inspect detailed token usage & per-model limits"
              >
                <SpeedOutlinedIcon sx={{ fontSize: 14, color: "#087d70" }} />
                <span style={{ fontWeight: 700, color: "#173e2c" }}>Usage</span>
                {activeModelUsage ? (
                  <span>
                    <strong style={{ color: "#087d70" }}>{activeModelUsage.totalTokens.toLocaleString()}</strong> tok
                    {" · "}
                    <strong>{activeModelUsage.requests}</strong> req
                    {activeLimits?.remainingRequests != null ? (
                      <> · {activeLimits.remainingRequests}/{activeLimits.limitRequests ?? "?"} left</>
                    ) : null}
                  </span>
                ) : activeModelMeta?.outputTokenLimit ? (
                  <span>
                    In <strong>{activeModelMeta.contextWindow ? `${Math.round(activeModelMeta.contextWindow / 1000)}K` : "—"}</strong>
                    {" · "}
                    Out <strong>{`${Math.round(activeModelMeta.outputTokenLimit / 1000)}K`}</strong>
                  </span>
                ) : (
                  <span style={{ color: "#5f746b" }}>View details</span>
                )}
              </button>
            </div>
          )}
        </div>

        <div style={{ flex: "1 1 0", minHeight: 0, minWidth: 0 }}>
          <ThreadDiscussion
            allowReplies={false}
            allowReactions={false}
            allowAttachments={false}
            allowEmoji={false}
            showStreamHeading={false}
            {...discussionProps}
            data={data}
            controlledComments
            showChatProviderControls={false}
            typingIndicator={busy}
            isSubmitting={busy}
            onSubmitComment={handleSubmit}
            variant="chat"
          />
        </div>
      </div>

      {/* Detailed Context Breakdown & Token Usage Modal */}
      {telemetryModalOpen && (() => {
        const remainingCapacity = Math.max(0, contextWindow - tokenBreakdown.total);
        const userPct = Math.min(100, (tokenBreakdown.userTokens / contextWindow) * 100);
        const assistantPct = Math.min(100, (tokenBreakdown.assistantTokens / contextWindow) * 100);
        const overheadPct = Math.min(100, (tokenBreakdown.overheadTokens / contextWindow) * 100);

        const tabs: OpsModalWithTabsTab[] = [
          {
            id: "context",
            label: (
              <span className="product-details-gallery__variant-label">
                <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                  <DataUsageOutlinedIcon fontSize="small" />
                </span>
                <span className="product-details-gallery__variant-text">
                  <span className="product-details-gallery__variant-size">Context breakdown</span>
                </span>
                <span className="ops-modal__tab-count">{contextPct}%</span>
              </span>
            ),
            content: (
              <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#173e2c" }}>
                      {activeProviderMeta?.label ?? provider} · {model || "No model selected"}
                    </div>
                    <div style={{ fontSize: 12.5, color: "#5f746b" }}>
                      Estimated tokens synced into the next prompt ({activeSession?.comments.length ?? 0} messages)
                    </div>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#087d70" }}>
                    ~{tokenBreakdown.total.toLocaleString()} / {contextWindow.toLocaleString()} tokens
                  </div>
                </div>

                {/* Stacked visual breakdown bar */}
                <div
                  style={{
                    display: "flex",
                    height: 14,
                    width: "100%",
                    borderRadius: 999,
                    background: "#e9f0ec",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ width: `${Math.max(userPct, tokenBreakdown.userTokens > 0 ? 1.2 : 0)}%`, background: "#087d70" }} title="User input" />
                  <div style={{ width: `${Math.max(assistantPct, tokenBreakdown.assistantTokens > 0 ? 1.2 : 0)}%`, background: "#2563eb" }} title="Assistant replies" />
                  <div style={{ width: `${Math.max(overheadPct, tokenBreakdown.overheadTokens > 0 ? 0.8 : 0)}%`, background: "#d97706" }} title="Message framing & metadata" />
                </div>

                {/* Breakdown grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                  {[
                    { label: "User input", color: "#087d70", value: tokenBreakdown.userTokens, sub: `${tokenBreakdown.userCount} messages` },
                    { label: "Assistant replies", color: "#2563eb", value: tokenBreakdown.assistantTokens, sub: `${tokenBreakdown.assistantCount} messages` },
                    { label: "Role & framing overhead", color: "#d97706", value: tokenBreakdown.overheadTokens, sub: "System & role tags" },
                    { label: "Remaining capacity", color: "#94a3b8", value: remainingCapacity, sub: `${(100 - contextPct).toFixed(1)}% free` },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        border: "1px solid #dce9df",
                        borderRadius: 12,
                        padding: "12px 14px",
                        background: "#fbfdfb",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#4e6b5d" }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: item.color }} />
                        {item.label}
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#173e2c" }}>
                        {item.value.toLocaleString()} <span style={{ fontSize: 12, fontWeight: 600, color: "#5f746b" }}>tok</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "#5f746b" }}>{item.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            id: "usage",
            label: (
              <span className="product-details-gallery__variant-label">
                <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                  <SpeedOutlinedIcon fontSize="small" />
                </span>
                <span className="product-details-gallery__variant-text">
                  <span className="product-details-gallery__variant-size">Usage & limits</span>
                </span>
                <span className="ops-modal__tab-count">{sessionTotalRequests}</span>
              </span>
            ),
            content: (
              <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                  <div style={{ border: "1px solid #dce9df", borderRadius: 12, padding: "12px 14px", background: "#fbfdfb" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#4e6b5d" }}>Session requests</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#173e2c" }}>{sessionTotalRequests.toLocaleString()}</div>
                  </div>
                  <div style={{ border: "1px solid #dce9df", borderRadius: 12, padding: "12px 14px", background: "#fbfdfb" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#4e6b5d" }}>Total tokens used</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#087d70" }}>{sessionTotalTokens.toLocaleString()}</div>
                  </div>
                  <div style={{ border: "1px solid #dce9df", borderRadius: 12, padding: "12px 14px", background: "#fbfdfb" }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#4e6b5d" }}>Models used</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#173e2c" }}>{allUsageRows.length}</div>
                  </div>
                </div>

                {allUsageRows.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 13, color: "#5f746b" }}>
                    Send a message to capture real token usage (`prompt_tokens`, `completion_tokens`, `total_tokens`) for each model.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "#173e2c" }}>Usage by model</span>
                    {allUsageRows.map((row) => (
                      <div
                        key={`${row.provider}:${row.model}`}
                        style={{
                          border: "1px solid #dce9df",
                          borderRadius: 12,
                          padding: "12px 14px",
                          background: "#fff",
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                          <strong style={{ fontSize: 13.5, color: "#173e2c" }}>
                            {row.provider} · {row.model}
                          </strong>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#087d70" }}>
                            {row.totalTokens.toLocaleString()} tokens · {row.requests} {row.requests === 1 ? "request" : "requests"}
                          </span>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12, color: "#475569" }}>
                          <span>Prompt: <strong>{row.promptTokens.toLocaleString()}</strong> tok</span>
                          <span>Completion: <strong>{row.completionTokens.toLocaleString()}</strong> tok</span>
                          {row.lastTotalTokens != null && (
                            <span>Last turn: <strong>{row.lastTotalTokens.toLocaleString()}</strong> tok</span>
                          )}
                          {row.remainingRequests != null && (
                            <span>Remaining req: <strong>{row.remainingRequests}/{row.limitRequests ?? "?"}</strong></span>
                          )}
                          {row.remainingTokens != null && (
                            <span>Remaining tok: <strong>{row.remainingTokens}/{row.limitTokens ?? "?"}</strong></span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ),
          },
        ];

        return (
          <OpsModalWithTabs
            open={telemetryModalOpen}
            onClose={() => setTelemetryModalOpen(false)}
            title="Context & token usage"
            closeButtonLabel="Close"
            tabs={tabs}
            activeTabId={telemetryTab}
            onTabChange={(tabId) => setTelemetryTab(String(tabId))}
            maxWidth="md"
            fullWidth
            labels={{
              ...DEFAULT_IMAGE_GALLERY_LABELS,
              modalTabsAriaLabel: "Context and usage details",
              closeModalLabel: "Close",
            }}
          />
        );
      })()}
    </div>
  );
}
