import { EmojiPicker } from "@simplishelf/polyform";
import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import { AppAvatar } from "../Primitives/display";
import type { CSSProperties, JSX, ReactNode } from "react";
import type { ThreadCraftAuthorTypeStyle, ThreadCraftComment, ThreadCraftLabels, ThreadCraftVariant } from "./types";
import { formatDate, getInitials, isCustomerComment } from "./utils";
import { getReactionEmoji, normalizeReactions } from "./threadReactions";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import ReplyOutlinedIcon from "@mui/icons-material/ReplyOutlined";
import CommentAttachments from "./CommentAttachments";
import styles from "../../styles/chat.module.scss";

const styleFromVariables = (values: Record<string, string | undefined>): CSSProperties | undefined => {
  const entries = Object.entries(values).filter(([, value]) => value);
  return entries.length ? Object.fromEntries(entries) as CSSProperties : undefined;
};

const getAuthorTypeStyle = (
  authorType: string | undefined,
  authorTypeStyles?: Record<string, ThreadCraftAuthorTypeStyle>,
): ThreadCraftAuthorTypeStyle | undefined => {
  if (!authorType) return undefined;
  return authorTypeStyles?.[authorType] ?? authorTypeStyles?.[authorType.toLowerCase()];
};

const getChatMessageClassName = (isChat: boolean, isChatUser: boolean): string => {
  if (!isChat) return "";
  return isChatUser ? styles.chatMessageUser : styles.chatMessageAssistant;
};

const getArticleClassName = (depth: number, isChat: boolean, isChatUser: boolean): string => [
  styles.comment,
  depth > 0 ? styles.reply : "",
  isChat ? styles.chatMessage : "",
  getChatMessageClassName(isChat, isChatUser),
].filter(Boolean).join(" ");

const getBubbleClassName = (isChat: boolean, isChatUser: boolean, isCustomer: boolean): string => {
  if (isChat && isChatUser) return [styles.bubble, styles.bubbleChatUser].join(" ");
  if (isChat) return [styles.bubble, styles.bubbleChatAssistant].join(" ");
  if (isCustomer) return [styles.bubble, styles.bubbleCustomer].join(" ");
  return [styles.bubble, styles.bubbleSupport].join(" ");
};

export interface CommentThreadProps {
  comment: ThreadCraftComment;
  authorTypeStyles?: Record<string, ThreadCraftAuthorTypeStyle>;
  depth?: number;
  showRating: boolean;
  allowReplies: boolean;
  reviewMode?: "store" | "customer";
  allowReactions: boolean;
  allowCustomReactions?: boolean;
  maxCustomReactions?: number;
  variant: ThreadCraftVariant;
  labels: ThreadCraftLabels;
  reactionEmojis: readonly string[];
  renderCommentBody?: (comment: ThreadCraftComment) => ReactNode;
  onReply?: (comment: ThreadCraftComment) => void;
  reactionCounts?: Record<string, Record<string, number>>;
  selectedReactions?: Record<string, string[]>;
  onReact?: (comment: ThreadCraftComment, emoji: string) => void;
}

interface CommentHeadingProps {
  comment: ThreadCraftComment;
  authorTypeStyle?: ThreadCraftAuthorTypeStyle;
  avatarStyle?: CSSProperties;
  badgeStyle?: CSSProperties;
  depth: number;
  isChat: boolean;
  isReview: boolean;
  isCustomer: boolean;
  anonymousAuthor: string;
}

const CommentHeading = ({
  comment,
  authorTypeStyle,
  avatarStyle,
  badgeStyle,
  depth,
  isChat,
  isReview,
  isCustomer,
  anonymousAuthor,
}: CommentHeadingProps): JSX.Element => {
  const avatarClassName = `${styles.avatar} ${isCustomer ? styles.avatarCustomer : styles.avatarSupport}`;
  const showAuthorType = !isChat && Boolean(comment.authorType);
  const showQuotedAuthor = depth > 0 && Boolean(comment.quotedAuthor);

  return (
    <div className={`${styles.heading} ${isChat ? styles.chatHeading : ""}`}>
      <AppAvatar
        alt=""
        aria-hidden="true"
        className={avatarClassName}
        src={comment.authorAvatarUrl || undefined}
        style={avatarStyle}
      >
        {comment.avatarIcon ?? authorTypeStyle?.avatarIcon ??
          (comment.authorType?.toLowerCase() === "business" ? <StorefrontOutlinedIcon fontSize="small" /> :
            comment.authorType?.toLowerCase() === "support" ? <SupportAgentOutlinedIcon fontSize="small" /> :
              getInitials(comment.author))}
      </AppAvatar>
      <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className={styles.author}>{comment.author || anonymousAuthor}</OpsText>
      {showAuthorType && (
        <OpsText kind="inherit" component="span" className={styles.authorBadge} style={badgeStyle}>
          {authorTypeStyle?.icon && <OpsText kind="inherit" component="span" aria-hidden="true" className={styles.authorBadgeIcon}>{authorTypeStyle.icon}</OpsText>}
          {authorTypeStyle?.label ?? comment.authorType}
        </OpsText>
      )}
      {showQuotedAuthor && <OpsText kind="inherit" component="span" className={styles.parentLabel}>↳ {comment.quotedAuthor}</OpsText>}
      {!isChat && !isReview && comment.createdAt && <time className={styles.timestamp}>{formatDate(comment.createdAt)}</time>}
    </div>
  );
};

interface CommentActionsProps {
  comment: ThreadCraftComment;
  reactions: Record<string, number>;
  selectedReactions: string[];
  allowReplies: boolean;
  allowReactions: boolean;
  allowCustomReactions?: boolean;
  maxCustomReactions?: number;
  onReply?: (comment: ThreadCraftComment) => void;
  onReact?: (comment: ThreadCraftComment, emoji: string) => void;
  labels: ThreadCraftLabels["comment"];
  reactionEmojis: readonly string[];
  isChat?: boolean;
}

const CommentActions = ({
  comment,
  reactions,
  selectedReactions,
  allowReplies,
  allowReactions,
  allowCustomReactions,
  maxCustomReactions = 3,
  onReply,
  onReact,
  labels,
  reactionEmojis,
  isChat,
}: CommentActionsProps): JSX.Element | null => {
  if (!allowReplies && !allowReactions) return null;
  const quickReactions = [...new Map(reactionEmojis.map(emoji => [getReactionEmoji(emoji), emoji])).values()];
  const quickGlyphs = new Set(quickReactions.map(getReactionEmoji));
  const additionalReactions = Object.keys(reactions).filter(emoji => reactions[emoji] > 0 && !quickGlyphs.has(emoji));
  const renderReaction = (emoji: string) => {
    const glyph = getReactionEmoji(emoji);
    const count = reactions[glyph] || 0;
    const selected = selectedReactions.includes(glyph);
    const label = count > 0
      ? labels.reactCountAriaTemplate.replace("{emoji}", emoji).replace("{count}", String(count))
      : labels.reactAriaTemplate.replace("{emoji}", emoji);
    return <OpsPressable
      aria-label={label}
      aria-pressed={selected}
      data-has-count={count > 0 ? "true" : undefined}
      className={`${styles.reaction} ${selected ? styles.reactionSelected : ""}`}
      key={glyph}
      title={labels.reactAriaTemplate.replace("{emoji}", emoji)}
      type="button"
      onClick={() => onReact?.(comment, emoji)}
    >
      <span className={styles.emojiGlyph} aria-hidden="true">{glyph}</span>
      {count > 0 && <OpsText kind="inherit" component="span">{count}</OpsText>}
    </OpsPressable>;
  };

  return <div className={styles.actions}>
    {allowReactions && <div className={styles.reactions} aria-label={labels.reactionsAriaLabel}>
      {quickReactions.map(renderReaction)}
      {additionalReactions.slice(0, maxCustomReactions).map(renderReaction)}
      {additionalReactions.length > maxCustomReactions && <details className={styles.reactionOverflow}>
        <summary>+{additionalReactions.length - maxCustomReactions} more</summary>
        <div className={styles.reactionOverflowList}>
          {additionalReactions.slice(maxCustomReactions).map(renderReaction)}
        </div>
      </details>}
      {allowCustomReactions && maxCustomReactions > 0 && <div className={styles.customReactionPicker}
        title={additionalReactions.length >= maxCustomReactions ? `Maximum ${maxCustomReactions} additional reactions` : undefined}>
        <EmojiPicker disabled={additionalReactions.length >= maxCustomReactions}
          onSelect={emoji => onReact?.(comment, emoji)} />
      </div>}
    </div>}
    {allowReplies && <OpsPressable className={styles.replyButton} type="button"
      aria-label={isChat ? labels.reply : undefined} title={isChat ? labels.reply : undefined}
      onClick={() => onReply?.(comment)}>
      <ReplyOutlinedIcon fontSize="small" aria-hidden="true" />
      {labels.reply}
    </OpsPressable>}
  </div>;
};

export const CommentThread = ({
  comment,
  authorTypeStyles,
  depth = 0,
  showRating,
  allowReplies,
  reviewMode,
  allowReactions,
  allowCustomReactions,
  maxCustomReactions,
  variant,
  renderCommentBody,
  onReply,
  reactionCounts = {},
  selectedReactions = {},
  onReact,
  labels,
  reactionEmojis,
}: CommentThreadProps): JSX.Element => {
  const commentKey = String(comment.id);
  const reactions = { ...normalizeReactions(comment.reactions), ...reactionCounts[commentKey] };
  const rating = comment.rating ?? comment.ratings;
  const isCustomer = isCustomerComment(comment);
  const authorTypeStyle = getAuthorTypeStyle(comment.authorType, authorTypeStyles);
  const isChat = variant === "chat";
  const isChatUser = isChat && (
    comment.isMine ?? (comment.authorType?.toLowerCase() === "user" || comment.authorType?.toLowerCase() === "customer")
  );
  const badgeStyle = styleFromVariables({
    "--tc-author-chip-color": authorTypeStyle?.color,
    "--tc-author-chip-background": authorTypeStyle?.backgroundColor,
    "--tc-author-chip-border": authorTypeStyle?.borderColor,
  });
  const avatarPalette = [
    ["#dcefe8", "#17654f"], ["#e1eaff", "#3159a6"], ["#f4e3f5", "#85478c"],
    ["#f9e8d4", "#925b23"], ["#dceef5", "#24677e"],
  ];
  const avatarIndex = Array.from(comment.author || "?").reduce((sum, character) => sum + character.charCodeAt(0), 0) % avatarPalette.length;
  const avatarStyle = styleFromVariables({
    "--tc-avatar-background": comment.avatarBackgroundColor ?? authorTypeStyle?.avatarBackgroundColor ?? avatarPalette[avatarIndex][0],
    "--tc-avatar-text": comment.avatarTextColor ?? authorTypeStyle?.avatarTextColor ?? avatarPalette[avatarIndex][1],
    "--tc-avatar-border": comment.avatarBorderColor ?? authorTypeStyle?.avatarBorderColor,
  });
  const cardStyle = styleFromVariables({
    "--tc-comment-card-background": comment.cardColor ?? authorTypeStyle?.cardColor,
    "--tc-comment-card-border": comment.cardBorderColor ?? authorTypeStyle?.cardBorderColor,
    "--tc-comment-card-text": comment.cardTextColor ?? authorTypeStyle?.cardTextColor,
  });

  return (
    <article
      className={getArticleClassName(depth, isChat, isChatUser)}
      tabIndex={isChat && allowReactions ? 0 : undefined}
    >
      <CommentHeading
        comment={comment}
        authorTypeStyle={authorTypeStyle}
        avatarStyle={avatarStyle}
        badgeStyle={badgeStyle}
        depth={depth}
        isChat={isChat}
        isReview={variant === "review"}
        isCustomer={isCustomer}
        anonymousAuthor={labels.anonymousAuthor}
      />
      <div className={getBubbleClassName(isChat, isChatUser, isCustomer)} style={cardStyle}>
        {isChat && comment.quotedText && (
          <blockquote className={styles.chatQuote}>
            {comment.quotedAuthor && <strong>{comment.quotedAuthor}</strong>}
            <span>{comment.quotedText}</span>
          </blockquote>
        )}
        <div className={styles.text}>
          {renderCommentBody ? renderCommentBody(comment) : comment.text ?? comment.body ?? ""}
        </div>
        {showRating && rating != null && (() => {
          const ratingMaximum = Math.max(0, Math.round(labels.comment.ratingMaximum));
          const roundedRating = Math.max(0, Math.min(ratingMaximum, Math.round(rating)));
          const ratingValue = labels.comment.ratingValueTemplate
            .replace("{rating}", String(rating))
            .replace("{maximum}", String(ratingMaximum));
          const ratingAriaLabel = labels.comment.ratingAriaTemplate
            .replace("{rating}", String(rating))
            .replace("{maximum}", String(ratingMaximum));
          return (
          <div className={styles.rating} aria-label={ratingAriaLabel}>
            <OpsText kind="inherit" component="span" aria-hidden="true">
              {"★".repeat(roundedRating)}
              {"☆".repeat(ratingMaximum - roundedRating)}
            </OpsText>
            <OpsText kind="inherit" component="span" className={styles.ratingValue}>{ratingValue}</OpsText>
          </div>
          );
        })()}
        <CommentAttachments attachments={comment.attachments} labels={labels.comment} />
        <CommentActions
          comment={comment}
          isChat={isChat}
          reactions={reactions}
          selectedReactions={selectedReactions[commentKey] || []}
          allowReplies={allowReplies && (variant !== "review" || !reviewMode || (reviewMode === "store" && isCustomer && !comment.isMine))}
          allowReactions={allowReactions}
          allowCustomReactions={allowCustomReactions}
          maxCustomReactions={maxCustomReactions}
          onReply={onReply}
          onReact={onReact}
          labels={labels.comment}
          reactionEmojis={reactionEmojis}
        />
        {(isChat || variant === "review") && comment.createdAt && (
          <time className={`${styles.timestamp} ${styles.chatTimestamp}`} dateTime={comment.createdAt}>
            {formatDate(comment.createdAt)}
          </time>
        )}
      </div>
      {!!comment.replies?.length && (
        <div className={styles.replies}>
          {comment.replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              authorTypeStyles={authorTypeStyles}
              depth={depth + 1}
              showRating={showRating}
              allowReplies={allowReplies}
              reviewMode={reviewMode}
              allowReactions={allowReactions}
              allowCustomReactions={allowCustomReactions}
              maxCustomReactions={maxCustomReactions}
              variant={variant}
              labels={labels}
              reactionEmojis={reactionEmojis}
              renderCommentBody={renderCommentBody}
              onReply={onReply}
              reactionCounts={reactionCounts}
              selectedReactions={selectedReactions}
              onReact={onReact}
            />
          ))}
        </div>
      )}
    </article>
  );
};

export default CommentThread;
