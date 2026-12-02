import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { OpsText } from "../Primitives/typography";
import { TextFieldInput } from "../Primitives/inputs";
import type { ShippoConfiguration } from "../../thirdPartyIntegrations/shippoService";
import styles from "../../styles/orders.module.scss";

/** Client-side value supplied by the host application for its server-side Shippo rate proxy. */
export type ShippingCarrierConfiguration = ShippoConfiguration;

export interface ShippingCarrierSetupProps extends OpsBaseComponentProps {
  configuration: ShippingCarrierConfiguration;
  onChange: (configuration: ShippingCarrierConfiguration) => void;
  /** Allows callers to keep carrier credentials hidden in read-only or production views. */
  visible?: boolean;
  onRefreshRates?: () => void | Promise<void>;
  refreshing?: boolean;
}

/** Controlled Shippo setup shared by automated and custom shipment allocation cards. */
export function ShippingCarrierSetup({
  configuration,
  onChange,
  visible = true,
  onRefreshRates,
  refreshing = false,
  className,
  style,
  testId = "shipping-carrier-setup",
}: Readonly<ShippingCarrierSetupProps>): JSX.Element | null {
  if (!visible) return null;

  return (
    <section
      className={`${styles.setup} ${className ?? ""}`.trim()}
      style={style}
      aria-label="Shipping carrier setup"
      data-testid={testId}
      data-test-id={testId}
    >
      <header className={styles.carrierSetupHeader}>
        <KeyOutlinedIcon aria-hidden="true" />
        <div>
          <OpsText kind="subtitle" component="h3">Shippo carrier setup</OpsText>
          <OpsText kind="caption" component="p">
            Shippo uses one API token. Rate requests should be sent through your server-side carrier callback.
          </OpsText>
        </div>
      </header>
      <TextFieldInput
        fullWidth
        label="Shippo API token"
        type="password"
        autoComplete="new-password"
        value={configuration.shippoApiToken}
        placeholder="Enter a test or account token"
        onChange={(event) => onChange({ ...configuration, shippoApiToken: event.target.value })}
        inputProps={{ "aria-label": "Shippo API token", autoCapitalize: "off", spellCheck: false }}
      />
      {onRefreshRates && (
        <button type="button" className={styles.action} onClick={() => void onRefreshRates()} disabled={refreshing}>
          {refreshing ? "Fetching carrier rates…" : "Fetch carrier rates"}
        </button>
      )}
    </section>
  );
}
