import { useMemo, useState } from "react";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import GppBadOutlinedIcon from "@mui/icons-material/GppBadOutlined";
import { OpsText } from "../Primitives/typography";
import { AppChip } from "../Primitives";
import { InsurancePhotosCard, type InsuranceShipment } from "./InsurancePhotosCard";
import { InsuranceClaimsCard } from "../Dialog/InsuranceClaimsModal";
import type { InsuranceClaim, InsuranceService } from "../../thirdPartyIntegrations/insuranceService";
import styles from "../../styles/viewProductDetails.module.scss";

export interface OrderInsuranceSectionProps {
  title?: string;
  subtitle?: string;
  shipments: readonly InsuranceShipment[];
  insuranceFee?: number;
  currency?: string;
  insuranceService?: InsuranceService;
  onClaimOpened?: (claim: InsuranceClaim) => void;
  testId?: string;
}

export function OrderInsuranceSection({
  title = "Insurance & Claims",
  subtitle = "View uploaded shipment photos, active claims, and claim support conversations.",
  shipments,
  insuranceFee = 0,
  currency = "USD",
  insuranceService,
  onClaimOpened,
  testId = "order-insurance-section",
}: Readonly<OrderInsuranceSectionProps>): JSX.Element | null {
  const [claimOverrides, setClaimOverrides] = useState<ReadonlyMap<number, InsuranceClaim>>(() => new Map());

  const shipmentsWithClaims = useMemo(
    () =>
      shipments.map((shipment) => {
        const extraClaim = claimOverrides.get(shipment.shipmentId);
        if (!extraClaim) return shipment;
        const existing = shipment.claims ?? [];
        const alreadyIncluded = existing.some(
          (c) => c.shipmentId === extraClaim.shipmentId && c.providerParcelId === extraClaim.providerParcelId,
        );
        return alreadyIncluded ? shipment : { ...shipment, claims: [...existing, extraClaim] };
      }),
    [shipments, claimOverrides],
  );

  if (insuranceFee <= 0 && shipments.length === 0) {
    return null;
  }

  const formattedFee = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(insuranceFee);

  return (
    <section className={styles.card} data-test-id={testId} data-testid={testId}>
      <header className={styles.header} style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <OpsText kind="heading" component="h3">
            <VerifiedUserOutlinedIcon /> {title}
          </OpsText>
          {subtitle && (
            <OpsText kind="secondary" component="p">
              {subtitle}
            </OpsText>
          )}
        </div>
        {insuranceFee > 0 && (
          <AppChip
            size="small"
            color="success"
            variant="outlined"
            label={`Insured · ${formattedFee}`}
            data-test-id={`${testId}-fee-chip`}
          />
        )}
      </header>

      <div style={{ display: "grid", gap: 24 }}>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: "0.94rem", color: "#192b31" }}>
            <AddPhotoAlternateOutlinedIcon fontSize="small" style={{ color: "#087d70" }} />
            <span>Uploaded Photos &amp; Evidence</span>
          </div>
          <InsurancePhotosCard
            card={false}
            readOnly
            shipments={shipmentsWithClaims}
            service={insuranceService}
            testId={`${testId}-photos`}
          />
        </div>

        <div style={{ borderTop: "1px solid #e2ece7", paddingTop: 20, display: "grid", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: "0.94rem", color: "#192b31" }}>
            <GppBadOutlinedIcon fontSize="small" style={{ color: "#087d70" }} />
            <span>Claims &amp; Support Chat</span>
          </div>
          <InsuranceClaimsCard
            readOnly
            shipments={shipmentsWithClaims}
            service={insuranceService}
            onClaimOpened={(claim) => {
              setClaimOverrides((prev) => new Map(prev).set(claim.shipmentId, claim));
              onClaimOpened?.(claim);
            }}
          />
        </div>
      </div>
    </section>
  );
}

export default OrderInsuranceSection;
