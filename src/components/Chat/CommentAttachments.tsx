import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import type { JSX } from "react";
import type { ThreadCraftAttachmentInput } from "./types";
import styles from "../../styles/chat.module.scss";

const IMAGE_EXTENSIONS = new Set(["avif", "gif", "jpeg", "jpg", "png", "webp"]);

const hasImageExtension = (value: string): boolean => {
  const path = value.split(/[?#]/, 1)[0] ?? "";
  const extension = path.split(".").at(-1)?.toLowerCase() ?? "";
  return IMAGE_EXTENSIONS.has(extension);
};

interface CommentAttachmentsProps {
  attachments?: ThreadCraftAttachmentInput[];
  labels: {
    attachmentListAriaLabel: string;
    attachmentNameTemplate: string;
  };
}

const getAttachment = (attachment: ThreadCraftAttachmentInput, index: number, labels: CommentAttachmentsProps["labels"]) => {
  const fallbackName = labels.attachmentNameTemplate.replace("{index}", String(index + 1));
  if (typeof attachment === "string") {
    const path = attachment.split(/[?#]/, 1)[0] ?? "";
    const isGif = path.toLowerCase().endsWith(".gif");
    return {
      name: fallbackName,
      url: attachment,
      isImage: hasImageExtension(attachment),
      isGif,
    };
  }
  const url = attachment.url || attachment.dataUrl;
  const path = (url ?? "").split(/[?#]/, 1)[0] ?? "";
  const isGif = attachment.mimeType === "image/gif" || path.toLowerCase().endsWith(".gif");
  return {
    name: attachment.name || fallbackName,
    url,
    isImage: Boolean(attachment.mimeType?.startsWith("image/")) || Boolean(attachment.dataUrl),
    isGif,
  };
};

export const CommentAttachments = ({ attachments = [], labels }: CommentAttachmentsProps): JSX.Element | null => {
  if (!attachments.length) return null;

  return (
    <div className={styles.attachments} aria-label={labels.attachmentListAriaLabel}>
      {attachments.map((attachment, index) => {
        const file = getAttachment(attachment, index, labels);
        if (file.isGif && file.url) {
          return (
            <img
              key={`${file.url}-${index}`}
              src={file.url}
              alt={file.name}
              style={{
                display: "block",
                maxWidth: 240,
                maxHeight: 200,
                width: "100%",
                borderRadius: 10,
                objectFit: "cover",
              }}
            />
          );
        }
        return file.url ? (
          <AppLink
            className={styles.attachment}
            href={file.url}
            key={`${file.name}-${index}`}
            target="_blank"
            rel="noreferrer"
          >
            {file.isImage && <img src={file.url} alt="" loading="lazy" />}
            <OpsText kind="inherit" component="span" className={styles.name}>
              <AttachFileOutlinedIcon fontSize="small" aria-hidden="true" />
              {file.name}
            </OpsText>
          </AppLink>
        ) : (
          <OpsText kind="inherit" component="span" className={styles.attachment} key={`${file.name}-${index}`}>
            <AttachFileOutlinedIcon fontSize="small" aria-hidden="true" />
            {file.name}
          </OpsText>
        );
      })}
    </div>
  );
};

export default CommentAttachments;
