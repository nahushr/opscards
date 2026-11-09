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

const CatalogIcon = (): ReactNode => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 5.5 12 2l8 3.5v13L12 22l-8-3.5v-13Z" />
    <path d="m4.5 5.8 7.5 3.4 7.5-3.4M12 9.5V21M8 3.8l8 3.5" />
    <path d="m9.5 13 1.6 1.6 3.5-3.5" />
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
          <span className="ops-storefront-guidance__eyebrow">Storefront address</span>
          <h3 className="ops-storefront-guidance__title">Your storefront will be</h3>
          <p className="ops-storefront-guidance__domain-value">{domain}</p>
          {availabilityLabel && (
            <span
              className={[
                "ops-storefront-guidance__status",
                getAvailabilityTone(availability),
              ].filter(Boolean).join(" ")}
              role={availability === "checking" ? "status" : undefined}
            >
              {availability === "checking" && (
                <span className="ops-storefront-guidance__spinner" aria-hidden="true" />
              )}
              {availabilityLabel}
            </span>
          )}
        </div>
      </section>

      <section className="ops-storefront-guidance__card ops-storefront-guidance__catalog">
        <span className="ops-storefront-guidance__icon ops-storefront-guidance__icon--catalog">
          <CatalogIcon />
        </span>
        <div className="ops-storefront-guidance__copy">
          <span className="ops-storefront-guidance__eyebrow">Connected catalog</span>
          <h3 className="ops-storefront-guidance__title">Live product catalog</h3>
          <p className="ops-storefront-guidance__description">
            Product updates appear in your storefront automatically, without creating duplicate catalog records.
          </p>
        </div>
        <span className="ops-storefront-guidance__live-mark" aria-label="Live">
          <span /> Live
        </span>
      </section>
    </div>
  );
}

export default OpsStorefrontIdentityGuidance;
