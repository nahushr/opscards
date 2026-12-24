import type { HTMLAttributes, ReactNode } from "react";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";

export type ConfirmUserStatus = "loading" | "success" | "error";

export interface ConfirmUserCardData {
  status: ConfirmUserStatus;
  message?: string;
  email?: string;
}

export interface ConfirmUserCardLabels {
  title: string;
  loadingMessage: string;
  successMessage: string;
  errorMessage: string;
  actionLabel: string;
}

export interface ConfirmUserCardIcons {
  loading?: ReactNode;
  success?: ReactNode;
  error?: ReactNode;
  action?: ReactNode;
}

export interface ConfirmUserCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  data: ConfirmUserCardData;
  labels?: Partial<ConfirmUserCardLabels>;
  icons?: ConfirmUserCardIcons;
  onAction?: () => void;
  testId?: string;
}

const DEFAULT_LABELS: ConfirmUserCardLabels = {
  title: "Email confirmation",
  loadingMessage: "Confirming your email…",
  successMessage: "Email confirmed successfully. You can now sign in.",
  errorMessage: "We couldn't confirm this email. Check the link and try again.",
  actionLabel: "Go to sign in",
};

/** Email confirmation result surface. The host owns token validation and navigation. */
export function ConfirmUserCard({
  data,
  labels,
  icons,
  onAction,
  className,
  testId = "confirm-user-card",
  ...rootProps
}: Readonly<ConfirmUserCardProps>): JSX.Element {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const message = data.message ?? (
    data.status === "loading" ? copy.loadingMessage : data.status === "success" ? copy.successMessage : copy.errorMessage
  );
  const statusIcon = data.status === "loading"
    ? icons?.loading ?? "…"
    : data.status === "success"
      ? icons?.success ?? "✓"
      : icons?.error ?? "!";

  return (
    <article
      data-testid={testId}
      data-test-id={testId}
      data-status={data.status}
      {...rootProps}
      className={["ops-confirm-user-card", `ops-confirm-user-card--${data.status}`, className].filter(Boolean).join(" ")}
    >
      <div className="ops-confirm-user-card__status-icon" aria-hidden="true">{statusIcon}</div>
      <OpsText kind="title" component="h2" className="ops-confirm-user-card__title">{copy.title}</OpsText>
      {data.email && <OpsText kind="secondary" component="p" className="ops-confirm-user-card__email">{data.email}</OpsText>}
      <OpsText kind="body" component="p" className="ops-confirm-user-card__message" role="status">{message}</OpsText>
      {data.status !== "loading" && onAction && (
        <AppButton
          type="button"
          variant="contained"
          fullWidth
          startIcon={icons?.action ?? <LoginRoundedIcon fontSize="small" />}
          onClick={onAction}
          className="ops-confirm-user-card__action"
        >
          {copy.actionLabel}
        </AppButton>
      )}
    </article>
  );
}
