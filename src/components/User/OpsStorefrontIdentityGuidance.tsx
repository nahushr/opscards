import { OpsText } from "../Primitives/typography";
import type { ReactNode } from "react";

export type StorefrontDomainAvailability =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "invalid";

export interface OpsStorefrontIdentityGuidanceProps {
  domain: string;
  availability?: StorefrontDomainAvailability;
  availableDomain?: string;
  className?: string;
  testId?: string;
}

const GlobeIcon = (): ReactNode => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M3.5 12h17M12 3c2.3 2.4 3.4 5.4 3.4 9S14.3 18.6 12 21c-2.3-2.4-3.4-5.4-3.4-9S9.7 5.4 12 3Z" />
  </svg>
);

const getAvailabilityLabel = (
  availability: StorefrontDomainAvailability,
  availableDomain: string,
): string | undefined => {
  switch (availability) {
    case "checking":
      return "Checking availability";
    case "available":
      return availableDomain ? `${availableDomain} is available` : "Domain available";
    case "taken":
      return "Domain is already in use";
    case "invalid":
      return "Enter a valid storefront name";
    default:
      return undefined;
  }
};

const getAvailabilityTone = (availability: StorefrontDomainAvailability): string => {
  switch (availability) {
    case "checking":
      return "ops-storefront-guidance__status--checking";
    case "available":
      return "ops-storefront-guidance__status--available";
    case "taken":
    case "invalid":
      return "ops-storefront-guidance__status--error";
    default:
      return "";
  }
};

/** Shared visual guidance shown alongside storefront identity forms. */
export function OpsStorefrontIdentityGuidance({
  domain,
  availability = "idle",
  availableDomain = "",
  className,
  testId,
}: Readonly<OpsStorefrontIdentityGuidanceProps>): JSX.Element {
  const availabilityLabel = getAvailabilityLabel(availability, availableDomain);

  return (
    <div
      className={["ops-storefront-guidance", className].filter(Boolean).join(" ")}
      data-test-id={testId}
    >
      <section className="ops-storefront-guidance__card ops-storefront-guidance__domain">
        <span className="ops-storefront-guidance__icon ops-storefront-guidance__icon--domain">
          <GlobeIcon />
        </span>
        <div className="ops-storefront-guidance__copy">
          <OpsText
            kind="overline"
            component="span"
            className="ops-storefront-guidance__eyebrow"
            sx={{ color: "var(--app-text-muted, #64748b)", fontSize: "11px", fontWeight: 700, lineHeight: 1.4, letterSpacing: ".07em" }}
          >
            Storefront address
          </OpsText>
          <OpsText
            kind="heading"
            component="h3"
            className="ops-storefront-guidance__title"
            sx={{ margin: "3px 0 0", color: "var(--app-text, #172033)", fontSize: "16px", fontWeight: 700, lineHeight: 1.35, letterSpacing: "-.015em" }}
          >
            Your storefront will be
          </OpsText>
          <OpsText
            kind="body"
            component="p"
            className="ops-storefront-guidance__domain-value"
            sx={{ maxWidth: "100%", margin: "5px 0 0", overflowWrap: "anywhere", color: "var(--app-primary, #16784f)", fontFamily: "var(--ops-font-mono)", fontSize: "18px", fontWeight: 700, lineHeight: 1.35 }}
          >
            {domain}
          </OpsText>
          {availabilityLabel && (
            <OpsText kind="caption" component="span"
              className={[
                "ops-storefront-guidance__status",
                getAvailabilityTone(availability),
              ].filter(Boolean).join(" ")}
              sx={{ fontSize: "12px", fontWeight: 600, lineHeight: 1.35, color: availability === "taken" || availability === "invalid" ? "#a74343" : "#16784f" }}
              role={availability === "checking" ? "status" : undefined}
            >
              {availability === "checking" && (
                <span className="ops-storefront-guidance__spinner" aria-hidden="true" />
              )}
              {availabilityLabel}
            </OpsText>
          )}
        </div>
      </section>
    </div>
  );
}

export default OpsStorefrontIdentityGuidance;
