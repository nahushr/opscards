import { useRef, useState } from "react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  AppCircularProgress,
  AppMenu,
  OpsModal,
  OpsText,
  toast,
} from "../../internal";
import { AppButton, AppMenuItem, TextFieldInput } from "../../../Primitives/inputs";
import { AppListItemIcon as ListItemIcon, AppListItemText as ListItemText } from "../../../Primitives/navigation";
import { GridActionsCell, type GridActionDefinition } from "../GridActionsCell";
import styles from "../../styles/resource-cells.module.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export interface ShareActionsCellProps {
  actions?: GridActionDefinition[];
  resource: string;
  resourceLabel: string;
  resourceId?: number;
  iconOnly?: boolean;
  layout?: "grid" | "inline" | "compact";
  actionsClassName?: string;
  shareLink?: string | null;
  onCreateLink?: (
    resource: string,
    resourceId?: number,
  ) => Promise<string | { url: string }>;
  onEmailLink?: (
    resource: string,
    resourceId: number | undefined,
    recipientEmail: string,
  ) => Promise<unknown>;
  dataTestId?: string;
  labels: import("../../types").SuperDataGridLabels["cells"]["shareActions"];
}

/**
 * Reusable cell component providing a standardized Share menu
 * (Copy link, Email link dialog, WhatsApp link) integrated with GridActionsCell.
 */
export function ShareActionsCell({
  actions = [],
  resource,
  resourceLabel,
  resourceId,
  iconOnly = false,
  layout = "grid",
  actionsClassName,
  shareLink: initialShareLink = null,
  onCreateLink,
  onEmailLink,
  dataTestId,
  labels,
}: Readonly<ShareActionsCellProps>): JSX.Element {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [currentShareLink, setCurrentShareLink] = useState<string | null>(
    initialShareLink,
  );
  const [creating, setCreating] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [sending, setSending] = useState(false);
  const emailRef = useRef("");
  const activeRequestRef = useRef(0);

  const ensureLink = async (): Promise<string | null> => {
    if (currentShareLink) return currentShareLink;
    if (!onCreateLink) {
      toast.error(labels.linkGenerationUnconfigured);
      return null;
    }
    const reqId = ++activeRequestRef.current;
    setCreating(true);
    try {
      const res = await onCreateLink(resource, resourceId);
      const url = typeof res === "string" ? res : res?.url;
      if (reqId === activeRequestRef.current && url) {
        setCurrentShareLink(url);
        return url;
      }
      return url || null;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : labels.createLinkErrorTemplate.replace("{resource}", resourceLabel.toLowerCase()),
      );
      return null;
    } finally {
      if (reqId === activeRequestRef.current) {
        setCreating(false);
      }
    }
  };

  const copyLink = async (): Promise<void> => {
    try {
      if (!navigator.clipboard) {
        throw new Error(labels.clipboardUnavailable);
      }
      const link = await ensureLink();
      if (!link) return;
      await navigator.clipboard.writeText(link);
      toast.success(labels.copiedTemplate.replace("{resource}", resourceLabel));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : labels.copyLinkErrorTemplate.replace("{resource}", resourceLabel.toLowerCase()),
      );
    } finally {
      setAnchorEl(null);
    }
  };

  const sendEmail = async (): Promise<void> => {
    const email = emailRef.current.trim();
    if (!isValidEmail(email)) {
      setEmailError(labels.invalidEmail);
      return;
    }
    if (!onEmailLink) {
      toast.error(labels.emailUnconfigured);
      return;
    }
    setEmailError("");
    setSending(true);
    const reqId = ++activeRequestRef.current;
    try {
      const result = await onEmailLink(resource, resourceId, email);
      if (reqId === activeRequestRef.current) {
        if (result && typeof result === "object" && "url" in result) {
          setCurrentShareLink((result as { url: string }).url);
        }
        toast.success(labels.emailSentTemplate.replace("{resource}", resourceLabel).replace("{email}", email));
        setEmailOpen(false);
        emailRef.current = "";
      }
    } catch (error) {
      if (reqId === activeRequestRef.current) {
        toast.error(
          error instanceof Error
            ? error.message
            : labels.emailLinkErrorTemplate.replace("{resource}", resourceLabel.toLowerCase()),
        );
      }
    } finally {
      if (reqId === activeRequestRef.current) {
        setSending(false);
      }
    }
  };

  const shareWhatsApp = async (): Promise<void> => {
    try {
      const link = await ensureLink();
      if (!link) return;
      const message = labels.whatsappMessageTemplate.replace("{resource}", resourceLabel).replace("{url}", link);
      window.open(
        `https://wa.me/?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : labels.createLinkErrorTemplate.replace("{resource}", resourceLabel.toLowerCase()),
      );
    } finally {
      setAnchorEl(null);
    }
  };

  const shareAction: GridActionDefinition = {
    key: "share",
    label: labels.share,
    icon: <ShareOutlinedIcon fontSize="small" />,
    dataTestId: dataTestId ?? `${resource}-action-share`,
    onClick: (event) => setAnchorEl(event.currentTarget),
  };

  return (
    <>
      <GridActionsCell
        actions={[...actions, shareAction]}
        emptyText={labels.emptyValue}
        iconOnly={iconOnly}
        layout={layout}
        className={actionsClassName}
      />
      <AppMenu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        onClick={(event) => event.stopPropagation()}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <AppMenuItem
          onClick={() => void copyLink()}
          disabled={creating}
          data-test-id={`${resource}-share-copy-link`}
        >
          <ListItemIcon>
            {creating ? (
              <AppCircularProgress size={18} />
            ) : (
              <ContentCopyIcon fontSize="small" className={styles.shareCopyIcon} />
            )}
          </ListItemIcon>
          <ListItemText>{labels.copyLink}</ListItemText>
        </AppMenuItem>
        <AppMenuItem
          onClick={() => {
            setAnchorEl(null);
            emailRef.current = "";
            setEmailError("");
            setEmailOpen(true);
          }}
          disabled={creating}
          data-test-id={`${resource}-share-email`}
        >
          <ListItemIcon>
            <EmailOutlinedIcon fontSize="small" className={styles.shareEmailIcon} />
          </ListItemIcon>
          <ListItemText>{labels.emailLink}</ListItemText>
        </AppMenuItem>
        <AppMenuItem
          onClick={() => void shareWhatsApp()}
          disabled={creating}
          data-test-id={`${resource}-share-whatsapp`}
        >
          <ListItemIcon>
            <WhatsAppIcon fontSize="small" className={styles.shareWhatsAppIcon} />
          </ListItemIcon>
          <ListItemText>{labels.whatsappLink}</ListItemText>
        </AppMenuItem>
      </AppMenu>
      <OpsModal
        open={emailOpen}
        onClose={() => {
          if (!sending) setEmailOpen(false);
        }}
        maxWidth="sm"
        fullWidth
        title={(
          <span className={styles.shareDialogTitleContent}>
            <EmailOutlinedIcon color="primary" />
            <span>{labels.emailTitleTemplate.replace("{resource}", resourceLabel.toLowerCase())}</span>
          </span>
        )}
        closeButtonLabel={labels.closeEmailTemplate.replace("{resource}", resourceLabel.toLowerCase())}
        closeButtonTestId={`${resource}-share-email-dialog-close`}
        disableCloseButton={sending}
        classNames={{ content: styles.shareDialogContent, actions: styles.shareDialogActions }}
        actions={(
          <>
            <AppButton
              variant="outlined"
              color="inherit"
              onClick={() => setEmailOpen(false)}
              disabled={sending}
            >
              {labels.cancel}
            </AppButton>
            <AppButton
              variant="contained"
              color="success"
              onClick={() => void sendEmail()}
              disabled={sending}
            >
              {sending ? labels.sending : labels.sendLink}
            </AppButton>
          </>
        )}
      >
        <OpsText kind="body" component="p">
            {labels.descriptionTemplate.replace("{resource}", resourceLabel.toLowerCase())}
        </OpsText>
          <TextFieldInput
            autoFocus
            fullWidth
            required
            label={labels.recipientEmail}
            placeholder={labels.emailPlaceholder}
            type="email"
            error={Boolean(emailError)}
            helperText={emailError || labels.sendHelperText}
            defaultValue=""
            onChange={(event) => {
              emailRef.current = event.target.value;
              if (emailError) setEmailError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void sendEmail();
              }
            }}
          />
      </OpsModal>
    </>
  );
}

export default ShareActionsCell;
