import type { ReactNode } from "react";
import {
  AppAlert,
  AppBox,
  AppChip,
  AppGrid,
  AppStack,
  CheckCircleOutline as CheckCircleOutlineIcon,
  Launch as LaunchIcon,
  LinkButton,
  Security as SecurityIcon,
} from "../Primitives";
import { OpsText } from "../Primitives/typography";

export interface ProviderSetupStep {
  title: string;
  description: ReactNode;
  link?: {
    label: string;
    href: string;
  };
}

export interface ProviderSetupGuideProps {
  provider: string;
  description: string;
  dashboardLabel: string;
  dashboardUrl: string;
  steps?: ProviderSetupStep[];
  requiredFields?: string[];
  securityNote?: string;
  footer?: ReactNode;
  logo?: ReactNode;
}

export const ProviderSetupGuide = ({
  provider,
  description,
  dashboardLabel,
  dashboardUrl,
  steps = [],
  requiredFields = [],
  securityNote = "",
  footer,
  logo,
}: ProviderSetupGuideProps): JSX.Element => (
  <AppBox className="settings-panel__setup-guide">
    <AppStack
      direction={{ xs: "column", sm: "row" }}
      spacing={1.5}
      alignItems={{ xs: "flex-start", sm: "center" }}
      justifyContent="space-between"
      className="settings-panel__setup-header"
    >
      <AppBox className="settings-panel__setup-copy">
        <AppStack direction="row" spacing={1.25} alignItems="center" className="settings-panel__provider-title">
          {logo && <AppBox className="settings-panel__setup-logo">{logo}</AppBox>}
          <OpsText kind="subtitle" component="h3" sx={{ fontWeight: 700 }} className="settings-panel__provider-name">
            {provider}
          </OpsText>
        </AppStack>
        <OpsText
          kind="body"
          component="p"
          color="text.secondary"
          className="settings-panel__description"
        >
          {description}
        </OpsText>
      </AppBox>
      <LinkButton
        href={dashboardUrl}
        variant="contained"
        endIcon={<LaunchIcon fontSize="small" />}
        className="settings-panel__external-button"
        {...({ target: "_blank", rel: "noopener noreferrer" } as object)}
      >
        {dashboardLabel}
      </LinkButton>
    </AppStack>

    <AppGrid container spacing={1.5} className="settings-panel__steps">
      {steps.map((step, index) => (
        <AppGrid key={step.title} item xs={12} md={4}>
          <AppBox className="settings-panel__step">
            <AppBox className="settings-panel__step-number">
              {index + 1}
            </AppBox>
            <AppBox className="settings-panel__step-copy">
              <OpsText kind="body" component="p" sx={{ fontWeight: 700 }} className="settings-panel__step-title">
                {step.title}
              </OpsText>
              <OpsText
                kind="caption"
                color="text.secondary"
                component="div"
                className="settings-panel__step-description"
              >
                {step.description}
              </OpsText>
              {step.link && (
                <AppBox className="settings-panel__step-link">
                  <LinkButton
                    href={step.link.href}
                    size="small"
                    endIcon={<LaunchIcon fontSize="small" />}
                    sx={{ p: 0, minWidth: "auto", fontSize: "0.75rem" }}
                    {...({ target: "_blank", rel: "noopener noreferrer" } as object)}
                  >
                    {step.link.label}
                  </LinkButton>
                </AppBox>
              )}
            </AppBox>
          </AppBox>
        </AppGrid>
      ))}
    </AppGrid>

    <AppStack
      direction={{ xs: "column", md: "row" }}
      spacing={1}
      alignItems={{ xs: "flex-start", md: "center" }}
      justifyContent="space-between"
      className="settings-panel__security-note"
    >
      <AppStack direction="row" spacing={1} alignItems="center" className="settings-panel__security-copy">
        <SecurityIcon fontSize="small" />
        <OpsText kind="caption" component="span" color="text.secondary">
          {securityNote}
        </OpsText>
      </AppStack>
      <AppStack direction="row" spacing={0.75} flexWrap="wrap" className="settings-panel__requirements">
        {requiredFields.map((field) => (
          <AppChip
            key={field}
            size="small"
            variant="outlined"
            icon={<CheckCircleOutlineIcon />}
            label={field}
          />
        ))}
      </AppStack>
    </AppStack>

    {footer && (
      <AppAlert severity="success" className="settings-panel__footer">
        {footer}
      </AppAlert>
    )}
  </AppBox>
);

export default ProviderSetupGuide;
