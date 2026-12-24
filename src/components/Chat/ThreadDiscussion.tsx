import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { JSX } from "react";
import type {
  ThreadCraftComment,
  ThreadCraftDiscussionProps,
  ThreadCraftId,
  ThreadCraftReplyAuthorType,
  ThreadCraftSubmitPayload,
  ThreadCraftVariant,
  ThreadCraftLabels,
  ThreadCraftVariantLabels,
} from "./types";
import {
  appendReplyToTree,
  appendUniqueRootComments,
  buildCommentTree,
  prependUniqueRootComments,
} from "./threadUtils";
import { getReactionEmoji, normalizeReactions } from "./threadReactions";
import ChatTypingIndicator from "./ChatTypingIndicator";
import CommentThread from "./CommentThread";
import type { CommentThreadProps } from "./CommentThread";
import DiscussionHeader from "./DiscussionHeader";
import {
  ChatProviderControls,
  CommentComposer,
} from "@simplishelf/polyform";
import { OpsPressable } from "../Primitives/inputs";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import styles from "../../styles/chat.module.scss";

let fallbackCommentIdSequence = 0;

const createCommentId = (): string => {
  if (typeof crypto !== "undefined") {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
    if (typeof crypto.getRandomValues === "function") {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      const suffix = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      return `comment-${suffix}`;
    }
  }
  fallbackCommentIdSequence += 1;
  return `comment-${Date.now()}-${fallbackCommentIdSequence}`;
};

const countComments = (comments: ThreadCraftComment[]): number =>
  comments.reduce((total, comment) => total + 1 + countComments(comment.replies || []), 0);

const getParentId = (comment: ThreadCraftComment | null): ThreadCraftId | undefined =>
  comment?.id;

const getDiscussionVariant = (
  requestedVariant: ThreadCraftDiscussionProps["variant"],
  data: ThreadCraftDiscussionProps["data"],
): NonNullable<ThreadCraftDiscussionProps["variant"]> => requestedVariant || data.kind || "issue";

const getNewCommentAuthorType = (
  override: ThreadCraftDiscussionProps["newCommentAuthorType"],
  variant: NonNullable<ThreadCraftDiscussionProps["variant"]>,
  labels: ThreadCraftLabels,
): NonNullable<ThreadCraftDiscussionProps["newCommentAuthorType"]> => {
  if (override) return override;
  return labels.composer.newCommentRole[variant];
};

const getReplyAuthorTypes = (
  options: ThreadCraftDiscussionProps["replyAuthorTypes"],
  variant: NonNullable<ThreadCraftDiscussionProps["variant"]>,
  labels: ThreadCraftLabels,
): NonNullable<ThreadCraftDiscussionProps["replyAuthorTypes"]> => {
  if (options?.length) return options;
  return [...labels.composer.roleOptions[variant]];
};

interface DiscussionConversationProps {
  data: ThreadCraftDiscussionProps["data"];
  labels: ThreadCraftLabels;
  variantLabels: ThreadCraftVariantLabels;
  reactionEmojis: readonly string[];
  variant: ThreadCraftVariant;
  isChat: boolean;
  showStreamHeading: boolean;
  sectionTitle: string;
  commentCount: number;
  olderMessagesPlacement: "start" | "end";
  streamRef: { current: HTMLDivElement | null };
  canLoadMore: boolean;
  loadingMore: boolean;
  moreButtonLabel: string;
  onShowMore: () => void;
  visibleComments: ThreadCraftComment[];
  emptyMessage: string | undefined;
  loadError: string;
  typingIndicator: boolean;
  typingIndicatorLabel: string;
  showRating: boolean;
  allowReplies: boolean;
  reviewMode?: "store" | "customer";
  allowReactions: boolean;
  allowCustomReactions: boolean;
  maxCustomReactions: number;
  renderCommentBody: ThreadCraftDiscussionProps["renderCommentBody"];
  reactionCounts: Record<string, Record<string, number>>;
  selectedReactions: Record<string, string[]>;
  onReply: (comment: ThreadCraftComment) => void;
  onReact: (comment: ThreadCraftComment, emoji: string) => void;
  allowNewComments: boolean;
  allowAttachments: boolean;
  allowEmoji: boolean;
  allowGif: boolean;
  onSearchGifs?: ThreadCraftDiscussionProps["onSearchGifs"];
  allowRatingInput: boolean;
  replyAuthorTypes: ThreadCraftReplyAuthorType[];
  newCommentAuthorType: ThreadCraftReplyAuthorType;
  identityFields: ThreadCraftDiscussionProps["identityFields"];
  inputPlaceholder: string | undefined;
  composerLabel: string | undefined;
  submitButtonLabel: string | undefined;
  submittingLabel: string | undefined;
  isSubmitting: boolean;
  replyingTo: ThreadCraftComment | null;
  onCancelReply: () => void;
  onSubmit: (payload: ThreadCraftSubmitPayload) => Promise<void>;
}

interface ChatModelSettingsProps {
  id: string;
  titleId: string;
  panelRef: { current: HTMLDialogElement | null };
  triggerRef: { current: HTMLButtonElement | null };
  open: boolean;
  providerLabel: string;
  modelLabel: string;
  controls: JSX.Element | null;
  labels: ThreadCraftLabels["chatSettings"];
  onOpen: () => void;
  onClose: () => void;
}

const ChatModelSettings = ({
  id,
  titleId,
  panelRef,
  triggerRef,
  open,
  providerLabel,
  modelLabel,
  controls,
  labels,
  onOpen,
  onClose,
}: ChatModelSettingsProps): JSX.Element => (
  <>
    {open && (
      <OpsPressable
        aria-label={labels.closeButton}
        className={styles.chatSettingsScrim}
        type="button"
        onClick={onClose}
      />
    )}
    <dialog
      aria-labelledby={titleId}
      aria-modal={open ? "true" : undefined}
      className={[styles.chatSettingsPanel, open ? styles.chatSettingsPanelOpen : ""].filter(Boolean).join(" ")}
      id={id}
      open
      ref={panelRef}
      tabIndex={-1}
    >
      <div className={styles.chatSettingsHeading}>
        <div>
          <span className={styles.chatSettingsEyebrow}>{labels.eyebrow}</span>
          <h2 id={titleId}>{labels.title}</h2>
          <p>{labels.description}</p>
        </div>
        <OpsPressable aria-label={labels.closeButton} className={styles.chatSettingsClose} type="button" onClick={onClose}>
          <span aria-hidden="true">×</span>
        </OpsPressable>
      </div>
      {controls}
    </dialog>
    <OpsPressable
      aria-controls={id}
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-label={labels.changeAriaTemplate.replace("{provider}", providerLabel).replace("{model}", modelLabel)}
      className={styles.chatSettingsTrigger}
      ref={triggerRef}
      type="button"
      onClick={onOpen}
    >
      <span className={styles.chatSettingsTriggerCopy}>
        <span className={styles.chatSettingsTriggerLabel}>{labels.triggerLabel}</span>
        <strong>{providerLabel}</strong>
        {modelLabel && <span className={styles.chatSettingsTriggerModel}>{modelLabel}</span>}
      </span>
      <span className={styles.chatSettingsTriggerAction}>{labels.change}</span>
    </OpsPressable>
  </>
);

const DiscussionConversation = ({
  data,
  labels,
  variantLabels,
  reactionEmojis,
  variant,
  isChat,
  showStreamHeading,
  sectionTitle,
  commentCount,
  olderMessagesPlacement,
  streamRef,
  canLoadMore,
  loadingMore,
  moreButtonLabel,
  onShowMore,
  visibleComments,
  emptyMessage,
  loadError,
  typingIndicator,
  typingIndicatorLabel,
  showRating,
  allowReplies,
  reviewMode,
  allowReactions,
  allowCustomReactions,
  maxCustomReactions,
  renderCommentBody,
  reactionCounts,
  selectedReactions,
  onReply,
  onReact,
  allowNewComments,
  allowAttachments,
  allowEmoji,
  allowGif,
  onSearchGifs,
  allowRatingInput,
  replyAuthorTypes,
  newCommentAuthorType,
  identityFields,
  inputPlaceholder,
  composerLabel,
  submitButtonLabel,
  submittingLabel,
  isSubmitting,
  replyingTo,
  onCancelReply,
  onSubmit,
}: DiscussionConversationProps): JSX.Element => {
  const moreButton = canLoadMore ? (
    <OpsPressable
      className={`${styles.moreButton} ${olderMessagesPlacement === "start" ? styles.chatMoreButtonStart : ""}`}
      disabled={loadingMore}
      type="button"
      onClick={onShowMore}
    >
      {isChat && <HistoryOutlined fontSize="small" aria-hidden="true" />}
      {moreButtonLabel}
    </OpsPressable>
  ) : null;

  return (
    <>
      {showStreamHeading && (
        <div className={styles.streamHeading}>
          <strong>{sectionTitle}</strong>
          <span>{data.totalRootComments ?? commentCount} {variantLabels.commentNoun}</span>
        </div>
      )}
      <section
        aria-label={variantLabels.sectionAriaLabel}
        className={[styles.stream, isChat ? styles.chatStream : ""].filter(Boolean).join(" ")}
        ref={streamRef}
        onScroll={(event) => {
          if (!isChat || olderMessagesPlacement !== "start" || !canLoadMore || loadingMore) return;
          if (event.currentTarget.scrollTop <= 24) {
            onShowMore();
          }
        }}
      >
        {olderMessagesPlacement === "start" && moreButton}
        {visibleComments.length === 0 ? (
          <p className={styles.empty}>{emptyMessage ?? variantLabels.emptyMessage}</p>
        ) : visibleComments.map((comment) => (
          <CommentThread
            key={comment.id}
            comment={comment}
            authorTypeStyles={data.authorTypeStyles}
            depth={0}
            showRating={showRating}
            allowReplies={allowReplies}
            reviewMode={reviewMode}
            allowReactions={allowReactions}
            allowCustomReactions={allowCustomReactions}
            maxCustomReactions={maxCustomReactions}
            variant={variant}
            labels={labels}
            reactionEmojis={reactionEmojis}
            renderCommentBody={renderCommentBody as CommentThreadProps["renderCommentBody"]}
            onReply={onReply}
            reactionCounts={reactionCounts}
            selectedReactions={selectedReactions}
            onReact={onReact}
          />
        ))}
        {olderMessagesPlacement === "end" && moreButton}
        {isChat && typingIndicator && <ChatTypingIndicator label={typingIndicatorLabel} />}
        {loadError && <p className={styles.error} role="alert">{loadError}</p>}
      </section>
      {(allowNewComments || (allowReplies && replyingTo != null)) && (
        <CommentComposer
          variant={variant}
          showRating={showRating}
          allowRatingInput={allowRatingInput}
          allowAttachments={allowAttachments}
          allowEmoji={allowEmoji}
          allowGif={allowGif}
          onSearchGifs={onSearchGifs}
          replyAuthorTypes={replyAuthorTypes}
          newCommentAuthorType={newCommentAuthorType}
          identityFields={identityFields}
          inputPlaceholder={inputPlaceholder}
          composerLabel={composerLabel}
          submitButtonLabel={submitButtonLabel}
          submittingLabel={submittingLabel}
          isSubmitting={isSubmitting}
          replyingTo={replyingTo}
          onCancelReply={onCancelReply}
          onSubmit={onSubmit}
        />
      )}
    </>
  );
};

const isOlderHistory = (
  current: ThreadCraftComment[],
  next: ThreadCraftComment[],
): boolean => Boolean(
  current.length > 0 &&
  next.length > current.length &&
  String(next[0]?.id) !== String(current[0]?.id) &&
  next.some((comment) => String(comment.id) === String(current[0]?.id)) &&
  String(next.at(-1)?.id) === String(current.at(-1)?.id),
);

export const ThreadDiscussion = ({
  data,
  variant: requestedVariant,
  mode = "customer",
  currentUser,
  showHeader = true,
  initialRootLimit = 50,
  loadMoreCount,
  allowReplies = true,
  allowReplyOnAll = false,
  allowNewComments = true,
  allowAttachments = true,
  allowReactions: allowReactionsProp,
  allowCustomReactions: allowCustomReactionsProp,
  maxCustomReactions = 3,
  showRating: showRatingProp,
  allowRatingInput: allowRatingInputProp,
  replyAuthorTypes,
  newCommentAuthorType,
  newCommentPosition = "end",
  identityFields,
  showStreamHeading = true,
  loadMorePlacement,
  loadMoreLabel,
  loadingMoreLabel,
  loadMoreErrorText,
  emptyMessage,
  inputPlaceholder,
  composerLabel,
  submitButtonLabel,
  submittingLabel,
  allowEmoji: allowEmojiProp,
  allowGif: allowGifProp,
  onSearchGifs,
  typingIndicator = false,
  typingIndicatorLabel,
  isSubmitting = false,
  controlledComments = false,
  showChatProviderControls = false,
  chatProviders = [],
  showChatApiKeyInput = true,
  selectedChatProvider,
  selectedChatModel,
  onChatProviderChange,
  onChatModelChange,
  onChatApiKeyChange,
  onLoadChatModels,
  renderCommentBody,
  onLoadMore,
  onSubmitComment,
  onReact,
  labels,
  reactionEmojis,
}: ThreadCraftDiscussionProps): JSX.Element => {
  const variant = getDiscussionVariant(requestedVariant, data);
  const variantLabels = labels.variants[variant];
  const isChat = variant === "chat";
  const allowReactions = allowReactionsProp ?? !isChat;
  const allowCustomReactions = allowCustomReactionsProp ?? variant === "review";
  const allowEmoji = allowEmojiProp ?? !isChat;
  const allowGif = allowGifProp ?? Boolean(onSearchGifs);
  const olderMessagesPlacement = loadMorePlacement ?? (isChat ? "start" : "end");
  const pageSize = Math.max(1, loadMoreCount || initialRootLimit || 50);
  const initialLimit = Math.max(1, initialRootLimit || 50);
  const normalizedComments = useMemo(
    () => buildCommentTree(data.comments || [], { flatQuotes: isChat }),
    [data.comments, isChat],
  );
  const dataKey = `${variant}:${String(data.id ?? data.title)}`;
  const [comments, setComments] = useState(normalizedComments);
  const [visibleRootCount, setVisibleRootCount] = useState(
    isChat ? Math.max(initialLimit, normalizedComments.length) : initialLimit,
  );
  const [hasMore, setHasMore] = useState(
    data.hasMore ?? normalizedComments.length > initialLimit,
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ThreadCraftComment | null>(null);
  const [loadError, setLoadError] = useState("");
  const [reactionCounts, setReactionCounts] = useState<Record<string, Record<string, number>>>({});
  const [selectedReactions, setSelectedReactions] = useState<Record<string, string[]>>({});
  const [localChatProvider, setLocalChatProvider] = useState(selectedChatProvider ?? chatProviders[0]?.id ?? "");
  const [localChatModel, setLocalChatModel] = useState(selectedChatModel ?? "");
  const [chatSettingsOpen, setChatSettingsOpen] = useState(false);
  const chatSettingsId = useId();
  const chatSettingsTriggerRef = useRef<HTMLButtonElement | null>(null);
  const chatSettingsPanelRef = useRef<HTMLDialogElement | null>(null);
  const lastDataKey = useRef(dataKey);
  const lastSyncedData = useRef({ dataKey, comments: data.comments, hasMore: data.hasMore });
  const streamRef = useRef<HTMLDivElement | null>(null);
  const autoLoadCooldownRef = useRef(0);
  const scrollIntent = useRef<
    { kind: "bottom" } | { kind: "preserve"; top: number; height: number } | { kind: "idle" }
  >({ kind: "bottom" });
  const showRating = showRatingProp ?? (variant === "review" && data.showRating === true);
  const allowRatingInput = allowRatingInputProp ?? showRating;
  const resolvedNewCommentAuthorType = getNewCommentAuthorType(
    newCommentAuthorType ?? (variant === "review" && mode === "store" ? "business" : undefined), variant, labels,
  );
  const resolvedReplyAuthorTypes = getReplyAuthorTypes(
    replyAuthorTypes ?? (variant === "review" && mode === "store" ? ["business"] : undefined), variant, labels,
  );
  useEffect(() => {
    if (variant === "review" && mode === "customer") setReplyingTo(null);
  }, [variant, mode]);
  const resolvedChatProvider = chatProviders.some(({ id }) => id === (selectedChatProvider ?? localChatProvider))
    ? selectedChatProvider ?? localChatProvider
    : chatProviders[0]?.id ?? "";
  const resolvedChatModel = selectedChatModel ?? localChatModel;
  const hasChatProviderControls = isChat && showChatProviderControls && chatProviders.length > 0;

  useEffect(() => {
    if (controlledComments) {
      const previous = lastSyncedData.current;
      const keyChanged = previous.dataKey !== dataKey;
      if (!keyChanged && previous.comments === data.comments && previous.hasMore === data.hasMore) return;
      if (isChat && !keyChanged && isOlderHistory(previous.comments || [], data.comments || [])) {
        const stream = streamRef.current;
        scrollIntent.current = { kind: "preserve", top: stream?.scrollTop || 0, height: stream?.scrollHeight || 0 };
      } else if (isChat) {
        scrollIntent.current = { kind: "bottom" };
      }
      lastSyncedData.current = { dataKey, comments: data.comments, hasMore: data.hasMore };
      setComments(normalizedComments);
      setVisibleRootCount(isChat ? Math.max(initialLimit, normalizedComments.length) : initialLimit);
      setHasMore(data.hasMore ?? normalizedComments.length > initialLimit);
      if (keyChanged) {
        setReplyingTo(null);
        setLoadError("");
        setReactionCounts({});
        setSelectedReactions({});
      }
      lastDataKey.current = dataKey;
      return;
    }
    if (lastDataKey.current === dataKey) return;
    lastDataKey.current = dataKey;
    setComments(normalizedComments);
    setVisibleRootCount(initialLimit);
    setHasMore(data.hasMore ?? normalizedComments.length > initialLimit);
    setReplyingTo(null);
    setLoadError("");
    setReactionCounts({});
    setSelectedReactions({});
  }, [controlledComments, data.comments, data.hasMore, dataKey, initialLimit, isChat, normalizedComments]);

  useLayoutEffect(() => {
    if (!isChat) return;
    const stream = streamRef.current;
    if (!stream) return;
    if (scrollIntent.current.kind === "preserve") {
      const previous = scrollIntent.current;
      const heightDelta = Math.max(0, stream.scrollHeight - previous.height);
      stream.scrollTop = previous.top + heightDelta;
      scrollIntent.current = { kind: "idle" };
    } else if (scrollIntent.current.kind === "bottom") {
      stream.scrollTop = stream.scrollHeight;
      scrollIntent.current = { kind: "idle" };
    }
  }, [comments, visibleRootCount, isChat, typingIndicator]);

  useEffect(() => {
    if (!hasChatProviderControls || !chatSettingsOpen) return;

    const panel = chatSettingsPanelRef.current;
    if (!panel) return;
    const initialFocus = panel.querySelector<HTMLElement>("select, input, button");
    initialFocus?.focus();

    const handleDialogKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setChatSettingsOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]',
      ));
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDialogKeyDown);
      chatSettingsTriggerRef.current?.focus();
    };
  }, [chatSettingsOpen, hasChatProviderControls]);

  const visibleComments = comments.slice(0, visibleRootCount);
  const canLoadMore = comments.length > visibleRootCount || (hasMore && Boolean(onLoadMore));
  const commentCount = countComments(comments);
  const sectionTitle = variantLabels.sectionTitle;

  const handleReply = (comment: ThreadCraftComment): void => {
    setReplyingTo(comment);
  };

  const handleReact = (comment: ThreadCraftComment, emoji: string): void => {
    const commentKey = String(comment.id);
    const glyph = getReactionEmoji(emoji);
    const wasSelected = selectedReactions[commentKey]?.includes(glyph) || false;
    const initialCount = normalizeReactions(comment.reactions)[glyph] || 0;

    setSelectedReactions((current) => {
      const selected = new Set(current[commentKey] || []);
      if (selected.has(glyph)) selected.delete(glyph);
      else selected.add(glyph);
      return { ...current, [commentKey]: [...selected] };
    });
    setReactionCounts((current) => {
      const currentCount = current[commentKey]?.[glyph] ?? initialCount;
      return {
        ...current,
        [commentKey]: {
          ...current[commentKey],
          [glyph]: Math.max(0, currentCount + (wasSelected ? -1 : 1)),
        },
      };
    });
    onReact?.(comment, emoji);
  };

  const handleShowMore = async (): Promise<void> => {
    if (loadingMore || Date.now() < autoLoadCooldownRef.current) return;
    setLoadingMore(true);
    setLoadError("");
    try {
      if (comments.length > visibleRootCount) {
        if (isChat && olderMessagesPlacement === "start") {
          const stream = streamRef.current;
          scrollIntent.current = { kind: "preserve", top: stream?.scrollTop || 0, height: stream?.scrollHeight || 0 };
        }
        const nextVisibleCount = Math.min(comments.length, visibleRootCount + pageSize);
        setVisibleRootCount(nextVisibleCount);
        if (nextVisibleCount >= comments.length && !onLoadMore) setHasMore(false);
        return;
      }

      if (!onLoadMore) return;
      const result = await onLoadMore({ offset: comments.length, limit: pageSize });
      const nextComments = result.comments || [];
      setHasMore(result.hasMore ?? nextComments.length >= pageSize);
      if (controlledComments) return;
      if (isChat && olderMessagesPlacement === "start") {
        const stream = streamRef.current;
        scrollIntent.current = { kind: "preserve", top: stream?.scrollTop || 0, height: stream?.scrollHeight || 0 };
        setComments((current) => prependUniqueRootComments(current, nextComments));
      } else {
        scrollIntent.current = { kind: "bottom" };
        setComments((current) => appendUniqueRootComments(current, nextComments));
      }
      setVisibleRootCount((current) => current + nextComments.length);
    } catch {
      setLoadError(loadMoreErrorText ?? labels.variants[variant].loadError);
    } finally {
      autoLoadCooldownRef.current = Date.now() + 500;
      setLoadingMore(false);
    }
  };

  const handleSubmit = async (payload: ThreadCraftSubmitPayload): Promise<void> => {
    const quote = isChat && replyingTo ? {
      quotedCommentId: replyingTo.id,
      quotedAuthor: replyingTo.author,
      quotedText: replyingTo.text ?? replyingTo.body ?? "",
    } : undefined;
    const submitPayload = {
      ...payload,
      ...(quote ? { ...quote, parentId: undefined } : {}),
      ...(hasChatProviderControls ? { chatProvider: resolvedChatProvider, chatModel: resolvedChatModel || undefined } : {}),
    };
    const saved = await onSubmitComment?.(submitPayload);
    if (isChat) scrollIntent.current = { kind: "bottom" };
    if (isChat && controlledComments) {
      setReplyingTo(null);
      return;
    }
    const comment: ThreadCraftComment = saved
      ? { ...quote, ...saved, authorType: saved.authorType ?? payload.authorType }
      : {
        id: createCommentId(),
        author: payload.authorName || currentUser || labels.currentUserFallback,
        text: payload.text,
        createdAt: new Date().toISOString(),
        authorType: payload.authorType ?? resolvedNewCommentAuthorType,
        attachments: payload.attachments,
        reactions: {},
        rating: payload.rating,
        ...quote,
      };
    const parentId = isChat ? undefined : getParentId(replyingTo);

    if (parentId != null) {
      setComments((current) => appendReplyToTree(current, parentId, comment));
    } else {
      scrollIntent.current = { kind: "bottom" };
      setComments((current) => newCommentPosition === "start"
        ? [comment, ...current]
        : [...current, comment]);
      setVisibleRootCount((current) => Math.max(current, comments.length + 1));
    }
    setReplyingTo(null);
  };

  const moreButtonLabel = loadingMore
    ? loadingMoreLabel ?? variantLabels.loadingMore
    : loadMoreLabel ?? variantLabels.loadMore;
  const resolvedTypingIndicatorLabel = typingIndicatorLabel ?? labels.chatSettings.typingIndicator;

  const selectedProviderOption = chatProviders.find(({ id }) => id === resolvedChatProvider);
  const selectedModelLabel = selectedProviderOption?.models?.find(
    ({ id }) => id === resolvedChatModel,
  )?.label ?? resolvedChatModel;
  const conversationContent = (
    <DiscussionConversation
      data={data}
      labels={labels}
      variantLabels={variantLabels}
      reactionEmojis={reactionEmojis}
      variant={variant}
      isChat={isChat}
      showStreamHeading={variant === "review" ? false : showStreamHeading}
      sectionTitle={sectionTitle}
      commentCount={commentCount}
      olderMessagesPlacement={olderMessagesPlacement}
      streamRef={streamRef}
      canLoadMore={canLoadMore}
      loadingMore={loadingMore}
      moreButtonLabel={moreButtonLabel}
      onShowMore={() => void handleShowMore()}
      visibleComments={visibleComments}
      emptyMessage={emptyMessage}
      loadError={loadError}
      typingIndicator={typingIndicator}
      typingIndicatorLabel={resolvedTypingIndicatorLabel}
      showRating={showRating}
      allowReplies={allowReplyOnAll ? true : allowReplies && (variant !== "review" || mode === "store")}
      reviewMode={allowReplyOnAll ? undefined : mode}
      allowReactions={allowReactions}
      allowCustomReactions={allowCustomReactions}
      maxCustomReactions={Number.isFinite(maxCustomReactions) ? Math.max(0, Math.floor(maxCustomReactions)) : 3}
      renderCommentBody={renderCommentBody}
      reactionCounts={reactionCounts}
      selectedReactions={selectedReactions}
      onReply={handleReply}
      onReact={handleReact}
      allowNewComments={allowNewComments}
      allowAttachments={allowAttachments}
      allowEmoji={allowEmoji}
      allowGif={allowGif}
      onSearchGifs={onSearchGifs}
      allowRatingInput={allowRatingInput}
      replyAuthorTypes={[...resolvedReplyAuthorTypes]}
      newCommentAuthorType={resolvedNewCommentAuthorType}
      identityFields={identityFields}
      inputPlaceholder={inputPlaceholder ?? labels.composer.inputPlaceholder}
      composerLabel={composerLabel ?? labels.composer.label}
      submitButtonLabel={submitButtonLabel ?? labels.composer.submitButton}
      submittingLabel={submittingLabel ?? labels.composer.submitting}
      isSubmitting={isSubmitting}
      replyingTo={replyingTo}
      onCancelReply={() => setReplyingTo(null)}
      onSubmit={handleSubmit}
    />
  );

  const chatProviderControls = hasChatProviderControls ? (
    <ChatProviderControls
      providers={chatProviders}
      showApiKeyInput={showChatApiKeyInput}
      selectedProvider={resolvedChatProvider}
      selectedModel={resolvedChatModel}
      onProviderChange={(provider) => {
        setLocalChatProvider(provider);
        onChatProviderChange?.(provider);
      }}
      onModelChange={(model) => {
        setLocalChatModel(model);
        onChatModelChange?.(model);
      }}
      onApiKeyChange={onChatApiKeyChange}
      onLoadModels={onLoadChatModels}
    />
  ) : null;

  return (
    <section
      aria-label={variantLabels.sectionAriaLabel}
      className={[styles.reviewThreadRoot, variant === "review" ? styles.reviewCard : "", isChat ? styles.chatRoot : ""].filter(Boolean).join(" ")}
    >
      {showHeader && <DiscussionHeader data={data} variant={variant} labels={variantLabels}
        reviewSummaryLabels={labels.reviewSummary}
        reviewCount={data.totalRootComments ?? comments.length}
        averageRating={data.averageRating ?? (() => {
          const ratings = comments.map(comment => comment.rating ?? comment.ratings)
            .filter((rating): rating is number => rating != null && Number.isFinite(rating));
          return ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : undefined;
        })()}
      />}

      {isChat ? (
        <div className={`${styles.chatWorkspace} ${hasChatProviderControls ? styles.chatWorkspaceWithSettings : ""}`}>
          {hasChatProviderControls && (
            <ChatModelSettings
              id={`${chatSettingsId}-panel`}
              titleId={`${chatSettingsId}-title`}
              panelRef={chatSettingsPanelRef}
              triggerRef={chatSettingsTriggerRef}
              open={chatSettingsOpen}
              providerLabel={selectedProviderOption?.label ?? labels.chatSettings.chooseProvider}
              modelLabel={selectedModelLabel ?? ""}
              controls={chatProviderControls}
              labels={labels.chatSettings}
              onOpen={() => setChatSettingsOpen(true)}
              onClose={() => setChatSettingsOpen(false)}
            />
          )}
          <div className={styles.chatConversation}>{conversationContent}</div>
        </div>
      ) : conversationContent}
    </section>
  );
};

