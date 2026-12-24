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

export interface ProviderSetupGuideLink {
  label: string;
  href: string;
}

export interface ProviderSetupStep {
  id?: string;
  title: ReactNode;
  description: ReactNode;
  link?: ProviderSetupGuideLink;
}

interface ProviderSetupGuideBaseProps {
  description: ReactNode;
  steps?: ProviderSetupStep[];
  requiredFields?: string[];
  securityNote?: ReactNode;
  footer?: ReactNode;
  logo?: ReactNode;
  showHeader?: boolean;
  /** Strip the outer card frame (border, background, padding) when embedded inside another card. */
  bare?: boolean;
}

type ProviderSetupGuideTitleProps =
  | { title: ReactNode; provider?: string }
  | { title?: undefined; provider: string };

type ProviderSetupGuideDashboardProps =
  | { dashboard: ProviderSetupGuideLink; dashboardLabel?: string; dashboardUrl?: string }
  | { dashboard?: undefined; dashboardLabel: string; dashboardUrl: string };

export type ProviderSetupGuideProps = ProviderSetupGuideBaseProps
  & ProviderSetupGuideTitleProps
  & ProviderSetupGuideDashboardProps;

export const ProviderSetupGuide = ({
  title,
  provider,
  description,
  dashboard,
  dashboardLabel,
  dashboardUrl,
  steps = [],
  requiredFields = [],
  securityNote = "",
  footer,
  logo,
  showHeader = true,
  bare = false,
}: ProviderSetupGuideProps): JSX.Element => {
  const guideTitle = title ?? provider;
  const dashboardLink = dashboard ?? { label: dashboardLabel, href: dashboardUrl };

  return (
  <AppBox
    className="settings-panel__setup-guide"
    sx={
      bare
        ? {
            border: "none !important",
            background: "transparent !important",
            padding: "0 !important",
            boxShadow: "none !important",
            borderRadius: "0 !important",
          }
        : undefined
    }
  >
    {showHeader && (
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
              {guideTitle}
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
          href={dashboardLink.href}
          variant="contained"
          endIcon={<LaunchIcon fontSize="small" />}
          className="settings-panel__external-button"
          {...({ target: "_blank", rel: "noopener noreferrer" } as object)}
        >
          {dashboardLink.label}
        </LinkButton>
      </AppStack>
    )}

    <AppGrid container spacing={1.5} className="settings-panel__steps">
      {steps.map((step, index) => (
        <AppGrid key={step.id ?? index} item xs={12} md={4}>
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

    {(securityNote || requiredFields.length > 0) && <AppStack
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
    </AppStack>}

    {footer && (
      bare ? (
        <AppBox sx={{ width: "100%", minWidth: 0, mt: 1.5 }}>{footer}</AppBox>
      ) : (
        <AppAlert
          severity="success"
          className="settings-panel__footer"
          sx={{ width: "100%", "& .MuiAlert-message": { width: "100%" } }}
        >
          {footer}
        </AppAlert>
      )
    )}
  </AppBox>
  );
};

export default ProviderSetupGuide;
