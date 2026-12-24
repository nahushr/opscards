import { useState, type FormEvent } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { TextFieldInput } from "@simplishelf/polyform";
import { AppButton, AppLink } from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";

export interface ForgotPasswordCardData {
  email?: string;
}

export interface ForgotPasswordCardLabels {
  title: string;
  subtitle: string;
  description: string;
  emailLabel: string;
  emailPlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  backToSignInLabel: string;
}

export interface ForgotPasswordCardIcons {
  brand?: ReactNode;
  submit?: ReactNode;
}

export interface ForgotPasswordCardProps extends Omit<HTMLAttributes<HTMLElement>, "onSubmit" | "title"> {
  data?: ForgotPasswordCardData;
  /** Controlled email value. When omitted, the card manages its own input state. */
  email?: string;
  labels?: Partial<ForgotPasswordCardLabels>;
  icons?: ForgotPasswordCardIcons;
  isSubmitting?: boolean;
  emailError?: string;
  onEmailChange?: (email: string) => void;
  onSubmit?: (data: ForgotPasswordCardData, event: FormEvent<HTMLFormElement>) => void;
  onBackToSignIn?: () => void;
  testId?: string;
}

const DEFAULT_LABELS: ForgotPasswordCardLabels = {
  title: "Reset password",
  subtitle: "Enter your email to receive reset instructions",
  description: "Please enter your email address. We'll send instructions to help you regain access to your account.",
  emailLabel: "Email address",
  emailPlaceholder: "Enter your email",
  submitLabel: "Send reset email",
  submittingLabel: "Sending…",
  backToSignInLabel: "Back to sign in",
};

/** Responsive password reset form. Hosts provide reset behavior and navigation. */
export function ForgotPasswordCard({
  data,
  email: controlledEmail,
  labels,
  icons,
  isSubmitting = false,
  emailError,
  onEmailChange,
  onSubmit,
  onBackToSignIn,
  className,
  testId = "forgot-password-card",
  ...rootProps
}: Readonly<ForgotPasswordCardProps>): JSX.Element {
  const [localEmail, setLocalEmail] = useState(data?.email ?? "");
  const email = controlledEmail ?? localEmail;
  const copy = { ...DEFAULT_LABELS, ...labels };
  const classes = ["ops-forgot-password-card", className].filter(Boolean).join(" ");

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit?.({ email }, event);
  };

  const handleEmailChange = (value: string): void => {
    if (controlledEmail === undefined) setLocalEmail(value);
    onEmailChange?.(value);
  };

  return (
    <article data-testid={testId} data-test-id={testId} {...rootProps} className={classes}>
      {icons?.brand && <div className="ops-forgot-password-card__brand">{icons.brand}</div>}
      <header className="ops-forgot-password-card__header">
        <OpsText kind="title" component="h2" className="ops-forgot-password-card__title">{copy.title}</OpsText>
        <OpsText kind="subtitle" component="p" className="ops-forgot-password-card__subtitle">{copy.subtitle}</OpsText>
      </header>
      <OpsText kind="body" component="p" className="ops-forgot-password-card__description">{copy.description}</OpsText>
      <form className="ops-forgot-password-card__form" onSubmit={handleSubmit}>
        <TextFieldInput
          label={copy.emailLabel}
          placeholder={copy.emailPlaceholder}
          type="email"
          required
          fullWidth
          variant="outlined"
          value={email}
          onChange={(event) => handleEmailChange(event.target.value)}
          error={Boolean(emailError)}
          helperText={emailError}
          disabled={isSubmitting}
          inputProps={{ autoComplete: "email", "data-test-id": `${testId}-email-input` }}
        />
        <AppButton
          type="submit"
          variant="contained"
          fullWidth
          startIcon={icons?.submit ?? <SendRoundedIcon fontSize="small" />}
          disabled={isSubmitting}
          className="ops-forgot-password-card__submit"
        >
          {isSubmitting ? copy.submittingLabel : copy.submitLabel}
        </AppButton>
        {onBackToSignIn && (
          <AppLink component="button" type="button" onClick={onBackToSignIn} disabled={isSubmitting} className="ops-forgot-password-card__back-link">
            {copy.backToSignInLabel}
          </AppLink>
        )}
      </form>
    </article>
  );
}
