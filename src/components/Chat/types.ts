import type { ReactNode } from "react";

export type ThreadCraftId = string | number;
export type ThreadCraftVariant = "issue" | "review" | "chat";

export interface ThreadCraftAttachment {
  /** Source filename/caption; use an empty value when only the caller's fallback template is available. */
  name: string;
  url?: string;
  dataUrl?: string;
  mimeType?: string;
  size?: number;
}

export type ThreadCraftAttachmentInput = string | ThreadCraftAttachment;

/** Appearance overrides for comments with a matching authorType. Color values accept any CSS color. */
export interface ThreadCraftAuthorTypeStyle {
  label?: string;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
  icon?: string;
  avatarIcon?: ReactNode;
  cardColor?: string;
  cardBorderColor?: string;
  cardTextColor?: string;
  avatarBackgroundColor?: string;
  avatarTextColor?: string;
  avatarBorderColor?: string;
}

/** A discussion node. Supply `replies` for nested JSON or parent/quote IDs for flat API data. */
export interface ThreadCraftComment {
  id: ThreadCraftId;
  author: string;
  text?: string;
  body?: string;
  authorAvatarUrl?: string;
  avatarIcon?: ReactNode;
  avatarBackgroundColor?: string;
  avatarTextColor?: string;
  avatarBorderColor?: string;
  cardColor?: string;
  cardBorderColor?: string;
  cardTextColor?: string;
  createdAt?: string;
  parentId?: ThreadCraftId | null;
  quotedCommentId?: ThreadCraftId | null;
  quotedText?: string;
  quotedAuthor?: string;
  replies?: ThreadCraftComment[];
  reactions?: Record<string, number>;
  attachments?: ThreadCraftAttachmentInput[];
  rating?: number;
  ratings?: number;
  isCustomer?: boolean;
  isMine?: boolean;
  authorType?: string;
}

/** One JSON object describes the issue or product and the first page of comments. */
export interface ThreadCraftData {
  id?: ThreadCraftId;
  kind?: ThreadCraftVariant;
  title: ReactNode;
  /** Brand displayed above the product title in review mode. */
  brandName?: string;
  author?: string;
  authorAvatarUrl?: string;
  createdAt?: string;
  body?: ReactNode;
  status?: string;
  url?: string;
  comments: ThreadCraftComment[];
  /** Per-role labels, chip colors, card colors, icons, and avatar color defaults. */
  authorTypeStyles?: Record<string, ThreadCraftAuthorTypeStyle>;
  /** Set true on review data to show and collect star ratings. */
  showRating?: boolean;
  /** Set when the first page is partial and an async load-more handler is supplied. */
  hasMore?: boolean;
  totalRootComments?: number;
  /** Average rating across all reviews, including unloaded pages. */
  averageRating?: number;
}

export interface ThreadCraftLoadMoreRequest {
  offset: number;
  limit: number;
}

export interface ThreadCraftLoadMoreResult {
  comments: ThreadCraftComment[];
  hasMore?: boolean;
}

export interface ThreadCraftVariantLabels {
  sectionTitle: string;
  sectionAriaLabel: string;
  commentNoun: string;
  emptyMessage: string;
  loadMore: string;
  loadingMore: string;
  loadError: string;
  headerEyebrow: string;
  issueHeaderEyebrowTemplate: string;
  defaultHeaderTitle: string;
  headerAuthorLabel: string;
  externalLinkLabel: string;
}

/** Every user-facing label and role default used by the discussion component. */
export interface ThreadCraftLabels {
  reviewSummary?: { totalReviews: string; totalRating: string };
  variants: Readonly<Record<ThreadCraftVariant, ThreadCraftVariantLabels>>;
  currentUserFallback: string;
  anonymousAuthor: string;
  comment: {
    reactionsAriaLabel: string;
    reactAriaTemplate: string;
    reactCountAriaTemplate: string;
    reply: string;
    ratingAriaTemplate: string;
    ratingValueTemplate: string;
    ratingMaximum: number;
    attachmentListAriaLabel: string;
    attachmentNameTemplate: string;
  };
  composer: {
    inputPlaceholder: string;
    label: string;
    submitButton: string;
    submitting: string;
    roleOptions: Readonly<Record<ThreadCraftVariant, readonly ThreadCraftReplyAuthorType[]>>;
    newCommentRole: Readonly<Record<ThreadCraftVariant, ThreadCraftReplyAuthorType>>;
  };
  chatSettings: {
    closeButton: string;
    eyebrow: string;
    title: string;
    description: string;
    triggerLabel: string;
    change: string;
    changeAriaTemplate: string;
    chooseProvider: string;
    typingIndicator: string;
  };
}

export type ThreadCraftReplyAuthorType = "customer" | "business" | "support" | "user";

export interface ThreadCraftIdentityField {
  label: string;
  placeholder?: string;
  value?: string;
  required?: boolean;
  keyboardType?: "default" | "email-address";
}

export interface ThreadCraftIdentityFields {
  authorName?: ThreadCraftIdentityField;
  authorEmail?: ThreadCraftIdentityField;
}

export interface ThreadCraftSubmitPayload {
  text: string;
  parentId?: ThreadCraftId;
  /** Chat replies reference a message while remaining in chronological order. */
  quotedCommentId?: ThreadCraftId;
  quotedText?: string;
  quotedAuthor?: string;
  attachments: ThreadCraftAttachment[];
  rating?: number;
  authorName?: string;
  authorEmail?: string;
  /** Selected reply identity; issue replies use support/customer, reviews use customer/business. */
  authorType?: ThreadCraftReplyAuthorType;
  /** Selected chat provider; included in chat submissions when provider controls are enabled. */
  chatProvider?: string;
  /** Selected chat model; included in chat submissions when provider controls are enabled. */
  chatModel?: string;
}

export interface ThreadCraftChatModel {
  id: string;
  label?: string;
}

export interface ThreadCraftChatProviderOption {
  id: string;
  label: string;
  /** Optional host-provided key. Never included in ThreadCraftSubmitPayload. */
  apiKey?: string;
  /** Models supplied by the host, for example from its own model-list endpoint. */
  models?: ThreadCraftChatModel[];
}

export interface ThreadCraftLoadChatModelsRequest {
  provider: string;
  /** May be omitted when a host loads models through its own authenticated backend. */
  apiKey?: string;
}

export interface ThreadCraftDiscussionProps {
  data: ThreadCraftData;
  labels: ThreadCraftLabels;
  /** Reaction glyphs shown on comments. Each entry is a caller-owned value. */
  reactionEmojis: readonly string[];
  variant?: ThreadCraftVariant;
  /** Review access mode. Customers cannot reply; stores can reply to customer reviews. Defaults to customer. */
  mode?: "store" | "customer";
  currentUser?: string;
  /** Whether to render the issue/review metadata card. Defaults to true. */
  showHeader?: boolean;
  /** Root comments shown on first render. Defaults to 50. */
  initialRootLimit?: number;
  /** Number of additional roots requested or revealed per click. Defaults to 50. */
  loadMoreCount?: number;
  allowReplies?: boolean;
  /** Forces reply buttons on every message regardless of review mode (e.g. support ticket threads). */
  allowReplyOnAll?: boolean;
  /** Whether the root-level composer is available. Defaults to true. */
  allowNewComments?: boolean;
  /** Allow photo attachments in the composer, including store replies and customer reviews. Defaults to true. */
  allowAttachments?: boolean;
  allowReactions?: boolean;
  /** Allow choosing additional emoji reactions from the searchable picker. Defaults to true for reviews. */
  allowCustomReactions?: boolean;
  /** Maximum distinct additional emoji reactions per message. Defaults to 3. */
  maxCustomReactions?: number;
  /** Show the stream title and message/review count. Defaults to true. */
  showStreamHeading?: boolean;
  /** Place paged results at the top for older chat history, or at the bottom. */
  loadMorePlacement?: "start" | "end";
  loadMoreLabel?: string;
  loadingMoreLabel?: string;
  loadMoreErrorText?: string;
  emptyMessage?: string;
  inputPlaceholder?: string;
  composerLabel?: string;
  submitButtonLabel?: string;
  submittingLabel?: string;
  allowEmoji?: boolean;
  /** Enable the GIF picker beside the emoji picker when onSearchGifs is provided. */
  allowGif?: boolean;
  /** Search callback used by the GIF picker (e.g. Giphy). */
  onSearchGifs?: (query: string) => Promise<Array<{ id: string; title: string; url: string; previewUrl?: string }>>;
  /** Show a package-styled assistant typing indicator in chat mode. */
  typingIndicator?: boolean;
  typingIndicatorLabel?: string;
  /** Disable the composer while the host application is processing a message. */
  isSubmitting?: boolean;
  /** Sync changed data.comments props into the rendered message list. */
  controlledComments?: boolean;
  /** Render provider and model selectors above the chat stream. Opt-in, chat variant only. */
  showChatProviderControls?: boolean;
  /** Provider choices and optional preloaded models/API keys for chat controls. */
  chatProviders?: ThreadCraftChatProviderOption[];
  /** Show a password input for the active provider key. Defaults to true when controls are enabled. */
  showChatApiKeyInput?: boolean;
  /** Controlled provider selection. */
  selectedChatProvider?: string;
  /** Controlled model selection. */
  selectedChatModel?: string;
  onChatProviderChange?: (provider: string) => void;
  onChatModelChange?: (model: string) => void;
  /** Called as the user types; keys remain in host/component memory and are not persisted by the package. */
  onChatApiKeyChange?: (provider: string, apiKey: string) => void;
  /** Load available models for the selected provider. */
  onLoadChatModels?: (
    request: ThreadCraftLoadChatModelsRequest,
  ) => Promise<ThreadCraftChatModel[]>;
  /** Render comment content with an app-specific safe Markdown renderer when needed. */
  renderCommentBody?: (comment: ThreadCraftComment) => ReactNode;
  /** Show stars on review comments; independent of whether the composer collects a rating. */
  showRating?: boolean;
  allowRatingInput?: boolean;
  /** Role options for replies. A single option is shown as a fixed identity. */
  replyAuthorTypes?: ThreadCraftReplyAuthorType[];
  newCommentAuthorType?: ThreadCraftReplyAuthorType;
  /** Where newly submitted root comments appear. Defaults to the end. */
  newCommentPosition?: "start" | "end";
  identityFields?: ThreadCraftIdentityFields;
  /** Native clients provide their platform file-picker through this callback. */
  onPickAttachments?: () => Promise<ThreadCraftAttachment[]>;
  onLoadMore?: (
    request: ThreadCraftLoadMoreRequest,
  ) => Promise<ThreadCraftLoadMoreResult>;
  onSubmitComment?: (
    payload: ThreadCraftSubmitPayload,
  ) => Promise<ThreadCraftComment | void>;
  onReact?: (comment: ThreadCraftComment, emoji: string) => void;
}
