import { useEffect, useState } from "react";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { InsuranceClaim, InsuranceClaimAttachment, InsuranceClaimItem, InsuranceService } from "../../thirdPartyIntegrations/insuranceService";
import { MultipleFileUploadInput } from "@simplishelf/polyform";
import { AppChip, OpsPressable } from "../Primitives";
import { AppButton, AppMenuItem, AppTextField } from "../Primitives/inputs";
import { AttachmentCards } from "../Grid/AttachmentCard";
import styles from "../../styles/dialogs.module.scss";
import variantStyles from "../../styles/viewProductDetails.module.scss";

export interface InsuranceShipment {
  shipmentId: number;
  label: string;
  providerParcelId?: string;
  /** Claims supplied by the host, including claims opened in an earlier session. */
  claims?: readonly InsuranceClaim[];
}

export interface InsurancePhotosCardData {
  shipments: readonly InsuranceShipment[];
}

export interface InsurancePhotosCardLabels {
  shipment: string;
  noService: string;
  noShipments: string;
  guidance: string;
  supportedFormats: string;
  loading: string;
  loadError: string;
  uploadError: string;
  removeError: string;
  retryError: string;
  invalidFormat: string;
  removalNotice: string;
  pendingNotice: string;
  retryPending: string;
  filesFor: string;
  upload: string;
}

export const DEFAULT_INSURANCE_PHOTOS_LABELS: InsurancePhotosCardLabels = {
  shipment: "Shipment", noService: "The insurance file service is not configured.", noShipments: "No shipment is available yet.",
  guidance: "Choose files for each evidence category. Each category accepts up to {count} files, up to {size} MB each.",
  supportedFormats: "Figural accepts PDF, JPEG, and PNG files.", loading: "Loading or saving insurance files…",
  loadError: "Unable to load insurance files.", uploadError: "Unable to upload files.", removeError: "Unable to remove the file.",
  retryError: "Unable to send pending files.", invalidFormat: "One or more files have a format the insurance provider does not accept.",
  removalNotice: "Removing a file here removes its local record. Figural may retain evidence already uploaded.",
  pendingNotice: "Pending files are held in this session and sent to Figural when a claim is opened.",
  retryPending: "Send pending files", filesFor: "Files for {category}", upload: "Upload files",
};

export interface InsurancePhotosCardProps extends InsurancePhotosCardData {
  /** Show the bordered background surface around the evidence manager. Defaults to true. */
  card?: boolean;
  /** Show the shipment selector when managing evidence for multiple shipments. Defaults to true. */
  showShipmentSelector?: boolean;
  /** Read-only mode: hides upload, remove, and retry controls so only uploaded files can be viewed. */
  readOnly?: boolean;
  service?: InsuranceService;
  initialShipmentId?: number;
  onShipmentChange?: (shipment: InsuranceShipment) => void;
  onBusyChange?: (busy: boolean) => void;
  /** The host can restrict types if its provider only accepts particular formats. */
  accept?: string;
  maxFilesPerCategory?: number;
  maxFileSizeMB?: number;
  labels?: Partial<InsurancePhotosCardLabels>;
  testId?: string;
}

/** Shipment evidence grouped by the provider's claim-item categories. */
export function InsurancePhotosCard({ shipments, card = true, showShipmentSelector = true, readOnly = false, service, initialShipmentId, onShipmentChange, onBusyChange, accept, maxFilesPerCategory = 10, maxFileSizeMB = 2.38, labels, testId = "insurance-photos-card" }: Readonly<InsurancePhotosCardProps>): JSX.Element {
  const copy = { ...DEFAULT_INSURANCE_PHOTOS_LABELS, ...labels };
  const [shipmentId, setShipmentId] = useState<number | undefined>(initialShipmentId ?? shipments[0]?.shipmentId);
  const [items, setItems] = useState<InsuranceClaimItem[]>([]);
  const [attachments, setAttachments] = useState<InsuranceClaimAttachment[]>([]);
  const [readOnlyAttachmentsByShipment, setReadOnlyAttachmentsByShipment] = useState<Record<number, InsuranceClaimAttachment[]>>({});
  const [readOnlyItemsByShipment, setReadOnlyItemsByShipment] = useState<Record<number, InsuranceClaimItem[]>>({});
  const [expandedReadOnlyShipmentId, setExpandedReadOnlyShipmentId] = useState<number | null>(() => shipments[0]?.shipmentId ?? null);
  const [selected, setSelected] = useState<Record<string, File[]>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const parcelId = shipments.find((shipment) => shipment.shipmentId === shipmentId)?.providerParcelId;
  const acceptedTypes = accept ?? service?.acceptedFileTypes;

  useEffect(() => {
    if (!readOnly || !service || shipments.length === 0) return;
    let active = true;
    setBusy(true);
    setError("");
    Promise.all(
      shipments.map(async (shipment) => {
        const [nextItems, nextAttachments] = await Promise.all([
          service.getClaimItems(shipment.shipmentId, shipment.providerParcelId).catch(() => [] as InsuranceClaimItem[]),
          service.getClaimAttachments(shipment.shipmentId, shipment.providerParcelId).catch(() => [] as InsuranceClaimAttachment[]),
        ]);
        return { shipmentId: shipment.shipmentId, nextItems, nextAttachments };
      }),
    )
      .then((results) => {
        if (!active) return;
        const nextItemsMap: Record<number, InsuranceClaimItem[]> = {};
        const nextAttMap: Record<number, InsuranceClaimAttachment[]> = {};
        for (const r of results) {
          nextItemsMap[r.shipmentId] = r.nextItems;
          nextAttMap[r.shipmentId] = r.nextAttachments;
        }
        setReadOnlyItemsByShipment(nextItemsMap);
        setReadOnlyAttachmentsByShipment(nextAttMap);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : copy.loadError);
      })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [readOnly, shipments, service, copy.loadError]);

  useEffect(() => {
    if (readOnly || shipmentId == null || !service) return;
    let active = true;
    setBusy(true);
    setError("");
    setSelected({});
    Promise.all([service.getClaimItems(shipmentId, parcelId), service.getClaimAttachments(shipmentId, parcelId)])
      .then(([nextItems, nextAttachments]) => {
        if (active) { setItems(nextItems); setAttachments(nextAttachments); }
      })
      .catch((reason: unknown) => {
        if (active) { setItems([]); setAttachments([]); setError(reason instanceof Error ? reason.message : copy.loadError); }
      })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [shipmentId, parcelId, service, copy.loadError]);

  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);

  const upload = async (itemTypeKey: string) => {
    if (shipmentId == null || !service || busy) return;
    setBusy(true); setError("");
    try {
      for (const file of selected[itemTypeKey] ?? []) {
        await service.uploadClaimAttachments(shipmentId, itemTypeKey, [file], parcelId);
        setSelected((current) => ({ ...current, [itemTypeKey]: (current[itemTypeKey] ?? []).filter((candidate) => candidate !== file) }));
        setAttachments(await service.getClaimAttachments(shipmentId, parcelId));
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.uploadError);
    } finally { setBusy(false); }
  };

  const remove = async (attachmentId: number | string) => {
    if (shipmentId == null || !service || busy) return;
    setBusy(true); setError("");
    try {
      await service.deleteClaimAttachment(shipmentId, attachmentId, parcelId);
      setAttachments(await service.getClaimAttachments(shipmentId, parcelId));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.removeError);
    } finally { setBusy(false); }
  };

  return <div className={[styles.insurancePhotos, card && styles.insurancePhotosCard].filter(Boolean).join(" ")} data-test-id={testId}>
    {!service ? <p>{copy.noService}</p> : shipments.length === 0 ? <p>{copy.noShipments}</p> : readOnly ? (
      <div className={variantStyles.root}>
        {busy && <p role="status">{copy.loading}</p>}
        {error && <p role="alert" className={styles.insuranceError}>{error}</p>}
        {shipments.map((shipment) => {
          const shipmentFiles = readOnlyAttachmentsByShipment[shipment.shipmentId] ?? [];
          const shipmentItems = readOnlyItemsByShipment[shipment.shipmentId] ?? [];
          const labelByKey = new Map(shipmentItems.map((it) => [it.itemTypeKey, it.itemTypeLabel]));
          const isExpanded = expandedReadOnlyShipmentId === shipment.shipmentId;
          return (
            <section
              key={shipment.shipmentId}
              className={`${variantStyles.variant} ${isExpanded ? variantStyles.variantExpanded : ""}`}
              data-test-id={`${testId}-shipment-accordion-${shipment.shipmentId}`}
            >
              <OpsPressable
                type="button"
                className={variantStyles.variantToggle}
                aria-expanded={isExpanded}
                onClick={() => setExpandedReadOnlyShipmentId((prev) => (prev === shipment.shipmentId ? null : shipment.shipmentId))}
              >
                {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                <span style={{ flex: 1, textAlign: "left" }}>{shipment.label}</span>
                <AppChip
                  size="small"
                  variant="outlined"
                  color="success"
                  label={`${shipmentFiles.length} ${shipmentFiles.length === 1 ? "file" : "files"}`}
                />
              </OpsPressable>
              {isExpanded && (
                <div className={variantStyles.variantContent}>
                  {shipmentFiles.length === 0 ? (
                    <p style={{ color: "#5f746b", fontSize: "0.84rem", margin: 0 }}>
                      No evidence files uploaded for this shipment.
                    </p>
                  ) : (
                    <AttachmentCards
                      attachments={shipmentFiles.map((attachment) => ({
                        ...attachment,
                        id: attachment.insuranceClaimAttachmentId,
                        fileType: attachment.contentType,
                        url: attachment.url || attachment.cloudinaryUrl,
                        chipLabel: labelByKey.get(attachment.itemTypeKey) ?? attachment.itemTypeKey,
                      }))}
                      variant="card"
                      layout="grid"
                      className={styles.insurancePhotoAttachments}
                      testId={`${testId}-shipment-${shipment.shipmentId}-attachments`}
                    />
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    ) : <>
      {!readOnly && service.attachmentRemovalIsLocal && <p className={styles.claimGuidance}>{copy.removalNotice}</p>}
      {showShipmentSelector && <AppTextField select fullWidth size="small" label={copy.shipment} value={shipmentId ?? ""} disabled={busy} onChange={(event) => {
        const next = shipments.find((shipment) => shipment.shipmentId === Number(event.target.value));
        if (next) { setShipmentId(next.shipmentId); onShipmentChange?.(next); }
      }}>
        {shipments.map((shipment) => <AppMenuItem key={shipment.shipmentId} value={shipment.shipmentId}>{shipment.label}</AppMenuItem>)}
      </AppTextField>}
      {!readOnly && <p>{copy.guidance.replace("{count}", String(maxFilesPerCategory)).replace("{size}", String(maxFileSizeMB))}{acceptedTypes === "application/pdf,image/jpeg,image/png" ? ` ${copy.supportedFormats}` : ""}</p>}
      {busy && <p role="status">{copy.loading}</p>}
      {error && <p role="alert" className={styles.insuranceError}>{error}</p>}
      {readOnly && !busy && attachments.length === 0 && (
        <p style={{ color: "#5f746b", fontSize: "0.86rem", margin: 0 }}>
          No evidence files have been uploaded for this shipment.
        </p>
      )}
      {items.map((item) => {
        const current = attachments.filter((attachment) => attachment.itemTypeKey === item.itemTypeKey);
        if (readOnly && current.length === 0) return null;
        const files = selected[item.itemTypeKey] ?? [];
        return <section key={item.itemTypeKey} className={styles.insurancePhotoCategory}>
          <strong>{item.itemTypeLabel}</strong>
          <span>{readOnly ? `${current.length} ${current.length === 1 ? "file" : "files"}` : `${current.length + files.length} / ${maxFilesPerCategory} files`}</span>
          {current.length > 0 && <AttachmentCards
            attachments={current.map((attachment) => ({ ...attachment, id: attachment.insuranceClaimAttachmentId, fileType: attachment.contentType, url: attachment.url || attachment.cloudinaryUrl }))}
            variant="card" layout="grid" className={styles.insurancePhotoAttachments}
            onRemove={readOnly ? undefined : (attachment) => void remove(attachment.insuranceClaimAttachmentId as string | number)}
            testId={`insurance-attachments-${item.itemTypeKey}`}
          />}
          {!readOnly && current.some((attachment) => attachment.pending) && <>
            <small>{copy.pendingNotice}</small>
            {service.retryPendingAttachments && <AppButton variant="outlined" disabled={busy} onClick={() => {
              if (shipmentId == null) return;
              setBusy(true); setError("");
              void service.retryPendingAttachments!(shipmentId, parcelId).then(async () => setAttachments(await service.getClaimAttachments(shipmentId, parcelId)))
                .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : copy.retryError))
                .finally(() => setBusy(false));
            }}>{copy.retryPending}</AppButton>}
          </>}
          {!readOnly && (
            <>
              <MultipleFileUploadInput
                label={copy.filesFor.replace("{category}", item.itemTypeLabel)}
                value={files}
                onChange={(nextFiles) => {
                  const types = acceptedTypes?.split(",").map((type) => type.trim().toLowerCase()).filter(Boolean);
                  if (types?.length && nextFiles.some((file) => !types.some((type) => type.startsWith(".") ? file.name.toLowerCase().endsWith(type) : type.endsWith("/*") ? file.type.toLowerCase().startsWith(type.slice(0, -1)) : file.type.toLowerCase() === type))) {
                    setError(copy.invalidFormat); return;
                  }
                  setError(""); setSelected((previous) => ({ ...previous, [item.itemTypeKey]: nextFiles }));
                }}
                accept={acceptedTypes}
                maxFiles={Math.max(0, maxFilesPerCategory - current.length)}
                maxSizeMB={maxFileSizeMB}
                disabled={busy || current.length >= maxFilesPerCategory}
              />
              <AppButton type="button" variant="outlined" disabled={busy || files.length === 0} onClick={() => void upload(item.itemTypeKey)}>{copy.upload}</AppButton>
            </>
          )}
        </section>;
      })}
    </>}
  </div>;
}

