import { useState } from "react";
import { AppButton } from "../Primitives/inputs";
import { InsurancePhotosCard, type InsurancePhotosCardProps } from "../OrderAndShipments/InsurancePhotosCard";
import { OpsModal, OpsModalActions } from "./OpsModal";

export interface InsurancePhotosModalProps extends InsurancePhotosCardProps {
  open: boolean;
  orderNumber: string;
  onClose: () => void;
  onStartClaim?: (shipmentId: number) => void;
}

export function InsurancePhotosModal({ open, orderNumber, onClose, onStartClaim, onBusyChange, onShipmentChange, ...cardProps }: Readonly<InsurancePhotosModalProps>): JSX.Element {
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState(cardProps.initialShipmentId ?? cardProps.shipments[0]?.shipmentId);
  return <OpsModal open={open} onClose={() => !busy && onClose()} title={`Insurance photos · ${orderNumber}`} subtitle="Manage evidence for an insured shipment." closeButtonLabel="Close insurance photos" maxWidth="md" fullWidth wrapContent dataTestId="insurance-photos-modal">
    <InsurancePhotosCard {...cardProps} card={false} onBusyChange={(value) => { setBusy(value); onBusyChange?.(value); }} onShipmentChange={(shipment) => { setSelectedId(shipment.shipmentId); onShipmentChange?.(shipment); }} />
    {onStartClaim && <OpsModalActions><AppButton variant="outlined" disabled={busy || selectedId == null} onClick={() => { if (selectedId != null) onStartClaim(selectedId); }}>Start claim</AppButton></OpsModalActions>}
  </OpsModal>;
}
