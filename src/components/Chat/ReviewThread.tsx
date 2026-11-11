import { OpsText } from "../Primitives/typography";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsPressable, TextFieldInput } from "../Primitives/inputs";
import React, { useState } from "react";
import CommentThread from "./CommentThread";
import DiscussionHeader from "./DiscussionHeader";
import type {
  ThreadCraftComment,
  ThreadCraftData,
  ThreadCraftSubmitPayload,
  ThreadCraftVariant,
} from "./types";
import styles from "../../styles/discussions.module.scss";

export interface ReviewThreadProps {
  data: ThreadCraftData;
  currentUser?: string;
  showHeader?: boolean;
  initialRootLimit?: number;
  loadMoreCount?: number;
  allowReplies?: boolean;
  allowNewComments?: boolean;
  allowAttachments?: boolean;
  allowReactions?: boolean;
  showRating?: boolean;
  allowRatingInput?: boolean;
  replyAuthorTypes?: string[];
  newCommentAuthorType?: string;
  newCommentPosition?: "start" | "end";
  identityFields?: Record<string, any>;
  onLoadMore?: (request: { offset: number; limit: number }) => Promise<any> | void;
  onSubmitComment?: (payload: ThreadCraftSubmitPayload) => Promise<any> | void;
  variant?: ThreadCraftVariant;
  className?: string;
}

export function ReviewThread({
  data,
  currentUser = "User",
  showHeader = true,
  initialRootLimit: _initialRootLimit = 10,
  loadMoreCount = 10,
  allowReplies = true,
  allowNewComments = true,
  allowReactions = true,
  showRating = true,
  allowRatingInput = false,
  replyAuthorTypes: _replyAuthorTypes = ["customer", "business"],
  newCommentAuthorType = "customer",
  newCommentPosition = "start",
  identityFields,
  onLoadMore,
  onSubmitComment,
  variant = "review",
  className,
}: Readonly<ReviewThreadProps>): JSX.Element {
  const [commentText, setCommentText] = useState("");
  const [rating, setRating] = useState(5);
  const [authorName, setAuthorName] = useState(identityFields?.authorName?.value ?? "");
  const [authorEmail, setAuthorEmail] = useState(identityFields?.authorEmail?.value ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ThreadCraftComment | null>(null);

  const comments = data.comments ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmitComment?.({
        text: commentText.trim(),
        authorName: authorName || currentUser,
        parentId: replyingTo?.id,
        attachments: [],
        rating: showRating ? rating : undefined,
        authorType: (replyingTo ? "business" : newCommentAuthorType) as any,
        authorEmail: authorEmail || undefined,
      });
      setCommentText("");
      setReplyingTo(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const composer = allowNewComments && (
    <form
      onSubmit={handleSubmit}
      style={{
        padding: "16px",
        backgroundColor: "#f8fafc",
        borderRadius: "8px",
        border: "1px solid #e2e8f0",
        marginBottom: newCommentPosition === "start" ? "16px" : 0,
        marginTop: newCommentPosition === "end" ? "16px" : 0,
      }}
    >
      {replyingTo && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "12px", color: "#64748b" }}>
          <OpsText kind="inherit" component="span">Replying to <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{replyingTo.author}</OpsText></OpsText>
          <OpsPressable
            type="button"
            onClick={() => setReplyingTo(null)}
            style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "12px" }}
          >
            Cancel
          </OpsPressable>
        </div>
      )}

      {identityFields?.authorName && (
        <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
          <TextFieldInput
            type="text"
            fullWidth={false}
            placeholder={identityFields.authorName.placeholder || "Your name"}
            value={authorName}
            required={identityFields.authorName.required}
            onChange={(e) => setAuthorName(e.target.value)}
            sx={{ flex: 1 }}
            inputProps={{ style: { padding: "6px 10px", fontSize: "13px" } }}
          />
          {identityFields.authorEmail && (
            <TextFieldInput
              type="email"
              fullWidth={false}
              placeholder={identityFields.authorEmail.placeholder || "Your email"}
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              sx={{ flex: 1 }}
              inputProps={{ style: { padding: "6px 10px", fontSize: "13px" } }}
            />
          )}
        </div>
      )}

      {showRating && allowRatingInput && (
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", fontSize: "13px" }}>
          <OpsText kind="inherit" component="span" style={{ color: "#475569" }}>Rating:</OpsText>
          {[1, 2, 3, 4, 5].map((star) => (
            <OpsPressable
              key={star}
              type="button"
              onClick={() => setRating(star)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "18px",
                color: star <= rating ? "#f59e0b" : "#cbd5e1",
                padding: 0,
              }}
            >
              ★
            </OpsPressable>
          ))}
        </div>
      )}

      <TextFieldInput
        multiline
        rows={3}
        placeholder={replyingTo ? "Write a reply…" : "Write a review…"}
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
        sx={{
          width: "100%",
          "& .MuiInputBase-input": { padding: "8px 12px", fontSize: "13px" },
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
          "& .MuiOutlinedInput-root": { borderRadius: "4px" },
        }}
      />

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
        <AppButton
          type="submit"
          disabled={!commentText.trim() || isSubmitting}
          style={{
            padding: "6px 16px",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            border: "none",
            borderRadius: "4px",
            fontSize: "13px",
            fontWeight: 500,
            cursor: !commentText.trim() || isSubmitting ? "not-allowed" : "pointer",
            opacity: !commentText.trim() || isSubmitting ? 0.6 : 1,
          }}
        >
          {isSubmitting ? "Posting…" : replyingTo ? "Post Reply" : "Post Review"}
        </AppButton>
      </div>
    </form>
  );

  return (
    <div className={`${styles.comment ?? ""} ${className ?? ""}`.trim()}>
      {showHeader && (
        <DiscussionHeader
          data={data}
          variant={variant}
        />
      )}

      {newCommentPosition === "start" && composer}

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {comments.map((comment) => (
          <CommentThread
            key={comment.id}
            comment={comment}
            authorTypeStyles={data.authorTypeStyles}
            showRating={showRating}
            allowReplies={allowReplies}
            allowReactions={allowReactions}
            variant={variant}
            onReply={allowReplies ? (c) => setReplyingTo(c) : undefined}
          />
        ))}

        {comments.length === 0 && (
          <div style={{ textAlign: "center", padding: "24px", color: "#94a3b8", fontSize: "14px" }}>
            No reviews yet. Be the first to leave a review!
          </div>
        )}
      </div>

      {newCommentPosition === "end" && composer}

      {data.hasMore && onLoadMore && (
        <div style={{ textAlign: "center", marginTop: "16px" }}>
          <OpsPressable
            type="button"
            onClick={() => onLoadMore({ offset: comments.length, limit: loadMoreCount })}
            style={{
              padding: "6px 14px",
              backgroundColor: "#f1f5f9",
              color: "#334155",
              border: "1px solid #cbd5e1",
              borderRadius: "4px",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            Load More Reviews
          </OpsPressable>
        </div>
      )}
    </div>
  );
}

export default ReviewThread;

