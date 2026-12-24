import { useState, type FormEventHandler, type HTMLAttributes, type ReactNode } from "react";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import { PasswordInput, TextFieldInput } from "@simplishelf/polyform";
import {
  AppButton,
  AppCheckbox,
  AppFormControlLabel,
  AppLink,
} from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";

export interface LoginOpsCardProps extends Omit<HTMLAttributes<HTMLElement>, "onSubmit" | "title"> {
  /** Optional brand mark displayed above the form heading. */
  logo?: ReactNode;
  /** Optional brand promise or supporting copy displayed under the logo. */
  tagline?: ReactNode;
  /** Main form heading. */
  title?: ReactNode;
  /** Supporting line under the heading. */
  subtitle?: ReactNode;
  /** Current email value. Omit to let the card manage its own field state. */
  email?: string;
  /** Initial email used when the card manages its own field state. */
  defaultEmail?: string;
  /** Current password value. Omit to let the card manage its own field state. */
  password?: string;
  /** Initial password used when the card manages its own field state. */
  defaultPassword?: string;
  /** Current remember-me value. Omit to let the card manage its own checkbox state. */
  rememberMe?: boolean;
  /** Initial remember-me value used when the card manages its own checkbox state. */
  defaultRememberMe?: boolean;
  onEmailChange?: (value: string) => void;
  onPasswordChange?: (value: string) => void;
  onRememberMeChange?: (checked: boolean) => void;
  /** Native form handler; receives the submit event after browser validation. */
  onSubmit?: FormEventHandler<HTMLFormElement>;
  onForgotPassword?: () => void;
  emailError?: string;
  passwordError?: string;
  emailLabel?: string;
  passwordLabel?: string;
  emailPlaceholder?: string;
  passwordPlaceholder?: string;
  rememberMeLabel?: string;
  forgotPasswordLabel?: string;
  submitLabel?: string;
  submittingLabel?: string;
  isSubmitting?: boolean;
  /** Optional icon rendered at the start of the sign-in button. */
  submitIcon?: ReactNode;
  /** Optional content shown after the primary action, for example a security check. */
  formFooter?: ReactNode;
  emailInputTestId?: string;
  passwordInputTestId?: string;
  rememberMeTestId?: string;
  forgotPasswordTestId?: string;
  submitTestId?: string;
  testId?: string;
}

/** Responsive sign-in card. Form fields and actions are PolyForm controls. */
export function LoginOpsCard({
  logo,
  tagline,
  title = "Sign in",
  subtitle,
  email: controlledEmail,
  defaultEmail = "",
  password: controlledPassword,
  defaultPassword = "",
  rememberMe: controlledRememberMe,
  defaultRememberMe = false,
  onEmailChange,
  onPasswordChange,
  onRememberMeChange,
  onSubmit,
  onForgotPassword,
  emailError,
  passwordError,
  emailLabel = "Email",
  passwordLabel = "Password",
  emailPlaceholder = "you@company.com",
  passwordPlaceholder = "Enter your password",
  rememberMeLabel = "Remember me",
  forgotPasswordLabel = "Forgot password?",
  submitLabel = "Sign in",
  submittingLabel = "Signing in…",
  isSubmitting = false,
  submitIcon = <LoginRoundedIcon fontSize="small" />,
  formFooter,
  emailInputTestId = "opscards-login-email-input",
  passwordInputTestId = "opscards-login-password-input",
  rememberMeTestId = "opscards-login-remember-me-checkbox",
  forgotPasswordTestId = "opscards-login-forgot-password-link",
  submitTestId = "opscards-login-submit-button",
  className,
  testId = "login-ops-card",
  ...rootProps
}: Readonly<LoginOpsCardProps>): JSX.Element {
  const [localEmail, setLocalEmail] = useState(defaultEmail);
  const [localPassword, setLocalPassword] = useState(defaultPassword);
  const [localRememberMe, setLocalRememberMe] = useState(defaultRememberMe);
  const email = controlledEmail ?? localEmail;
  const password = controlledPassword ?? localPassword;
  const rememberMe = controlledRememberMe ?? localRememberMe;
  const classes = ["ops-login-card", className].filter(Boolean).join(" ");

  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    if (onSubmit) onSubmit(event);
    else event.preventDefault();
  };

  const handleEmailChange = (value: string): void => {
    if (controlledEmail === undefined) setLocalEmail(value);
    onEmailChange?.(value);
  };

  const handlePasswordChange = (value: string): void => {
    if (controlledPassword === undefined) setLocalPassword(value);
    onPasswordChange?.(value);
  };

  const handleRememberMeChange = (checked: boolean): void => {
    if (controlledRememberMe === undefined) setLocalRememberMe(checked);
    onRememberMeChange?.(checked);
  };

  return (
    <article data-testid={testId} data-test-id={testId} {...rootProps} className={classes}>
      {logo && <div className="ops-login-card__logo">{logo}</div>}
      {tagline && <OpsText kind="secondary" className="ops-login-card__tagline">{tagline}</OpsText>}

      <header className="ops-login-card__header">
        <OpsText kind="title" component="h2" className="ops-login-card__title">{title}</OpsText>
        {subtitle && <OpsText kind="subtitle" component="div" className="ops-login-card__subtitle">{subtitle}</OpsText>}
      </header>

      <form className="ops-login-card__form" onSubmit={handleSubmit}>
        <div className="ops-login-card__fields">
          <TextFieldInput
            label={emailLabel}
            placeholder={emailPlaceholder}
            type="email"
            required
            fullWidth
            variant="outlined"
            value={email}
            onChange={(event) => handleEmailChange(event.target.value)}
            error={Boolean(emailError)}
            helperText={emailError}
            disabled={isSubmitting}
            inputProps={{ autoComplete: "username", "data-test-id": emailInputTestId }}
          />
          <PasswordInput
            label={passwordLabel}
            placeholder={passwordPlaceholder}
            required
            fullWidth
            variant="outlined"
            value={password}
            onChange={(event) => handlePasswordChange(event.target.value)}
            error={Boolean(passwordError)}
            helperText={passwordError}
            disabled={isSubmitting}
            autocomplete="current-password"
            inputProps={{ "data-test-id": passwordInputTestId }}
          />
        </div>

        <div className="ops-login-card__options">
          <AppFormControlLabel
            control={(
              <AppCheckbox
                checked={rememberMe}
                onChange={(event) => handleRememberMeChange(event.target.checked)}
                disabled={isSubmitting}
                data-test-id={rememberMeTestId}
              />
            )}
            label={<OpsText kind="body" component="span">{rememberMeLabel}</OpsText>}
          />
          {onForgotPassword && (
            <AppLink
              component="button"
              type="button"
              onClick={onForgotPassword}
              disabled={isSubmitting}
              data-test-id={forgotPasswordTestId}
              className="ops-login-card__forgot-link"
            >
              {forgotPasswordLabel}
            </AppLink>
          )}
        </div>

        <AppButton
          type="submit"
          variant="contained"
          fullWidth
          startIcon={submitIcon}
          disabled={isSubmitting}
          data-test-id={submitTestId}
          className="ops-login-card__submit"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </AppButton>
        {formFooter && <div className="ops-login-card__footer">{formFooter}</div>}
      </form>
    </article>
  );
}
