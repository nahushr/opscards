import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { InsuranceClaim, InsuranceClaimMessage, InsuranceClaimType, InsuranceService } from "../../thirdPartyIntegrations/insuranceService";
import type { ThreadCraftComment, ThreadCraftLabels } from "../Chat/types";
import { Chat } from "../Chat/Chat";
import { insuranceChatLabels } from "../OrderAndShipments/utils/insuranceChatLabels";
import { AppChip } from "../Primitives";
import { AppButton, AppMenuItem, AppTextField } from "../Primitives/inputs";
import { EmailTemplateSidebarNavigation } from "../Navigation/EmailTemplateSidebarNavigation";
import { OpsModal } from "./OpsModal";
import type { InsuranceShipment } from "../OrderAndShipments/InsurancePhotosCard";
import styles from "../../styles/dialogs.module.scss";

export interface InsuranceClaimsCardProps {
  active?: boolean;
  /** Read-only claim creation: hides "Start a claim" while still allowing viewing claims and chatting. */
  readOnly?: boolean;
  shipments: readonly InsuranceShipment[];
  service?: InsuranceService;
  initialShipmentId?: number;
  chatLabels?: ThreadCraftLabels;
  onClaimOpened?: (claim: InsuranceClaim) => void;
}

export interface InsuranceClaimsModalProps extends Omit<InsuranceClaimsCardProps, "active"> {
  open: boolean;
  orderNumber: string;
  onClose: () => void;
}

const toComment = (message: InsuranceClaimMessage): ThreadCraftComment => ({
  id: message.id, author: message.fromUser ? "You" : message.author || "Figural support", text: message.message,
  createdAt: message.createdAt, isMine: message.fromUser, authorType: message.fromUser ? "user" : "support",
});

export function InsuranceClaimsCard({ active: isActive = true, readOnly = false, shipments, service, initialShipmentId, chatLabels = insuranceChatLabels, onClaimOpened }: Readonly<InsuranceClaimsCardProps>): JSX.Element {
  const [shipmentId, setShipmentId] = useState<number | undefined>(initialShipmentId ?? shipments[0]?.shipmentId);
  const [claimType, setClaimType] = useState<InsuranceClaimType>("damaged");
  const [claims, setClaims] = useState<InsuranceClaim[]>(() => shipments.flatMap((shipment) => [...(shipment.claims ?? [])]));
  const [claimView, setClaimView] = useState<"claims" | "start">(() => shipments.some((shipment) => shipment.claims?.length) ? "claims" : "start");
  const [activeClaim, setActiveClaim] = useState<InsuranceClaim | undefined>();
  const [messages, setMessages] = useState<InsuranceClaimMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [claimsLoading, setClaimsLoading] = useState(Boolean(isActive && service?.getClaims && shipments.length > 0));
  const [error, setError] = useState("");
  const autoOpenedClaim = useRef(false);
  const userSelectedClaimView = useRef(false);
  const selected = shipments.find((shipment) => shipment.shipmentId === shipmentId);
  const hasClaim = claims.some((claim) => claim.shipmentId === shipmentId && (!selected?.providerParcelId || claim.providerParcelId === selected.providerParcelId));

  useEffect(() => {
    if (!isActive || !service?.getClaims) {
      setClaimsLoading(false);
      return;
    }
    let active = true;
    setClaimsLoading(true);
    Promise.all(shipments.map((shipment) => service.getClaims!(shipment.shipmentId, shipment.providerParcelId)))
      .then((result) => {
        if (!active) return;
        const fetchedClaims = result.flat();
        setClaims((previous) => {
          const all = [...fetchedClaims, ...previous];
          return all.filter((claim, index) => all.findIndex((other) => other.shipmentId === claim.shipmentId && other.providerParcelId === claim.providerParcelId) === index);
        });
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load claims."); })
      .finally(() => { if (active) setClaimsLoading(false); });
    return () => { active = false; };
  }, [isActive, service, shipments]);

  const loadMessages = useCallback(async (claim: InsuranceClaim) => {
    if (!service?.getClaimMessages) throw new Error("Claim messages are not configured.");
    return service.getClaimMessages(claim.shipmentId, claim.providerParcelId);
  }, [service]);

  useEffect(() => {
    if (!activeClaim) return;
    let active = true;
    setMessages([]); setError(""); setBusy(true);
    loadMessages(activeClaim).then((result) => { if (active) setMessages(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load claim messages."); })
      .finally(() => { if (active) setBusy(false); });
    const timer = window.setInterval(() => {
      void loadMessages(activeClaim).then((result) => { if (active) setMessages(result); }).catch(() => { /* Manual refresh remains available if a poll fails. */ });
    }, 30_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [activeClaim, loadMessages]);

  const openClaim = async () => {
    if (!selected || !service?.openClaim || busy) return;
    if (!selected.providerParcelId) { setError("Register this shipment with Figural before opening a claim."); return; }
    setBusy(true); setError("");
    try {
      const response = await service.openClaim(selected.shipmentId, claimType, selected.providerParcelId);
      const claim: InsuranceClaim = { shipmentId: selected.shipmentId, providerParcelId: selected.providerParcelId, claimType, status: "Open" };
      setClaims((previous) => [...previous.filter((existing) => existing.shipmentId !== claim.shipmentId), claim]);
      onClaimOpened?.(claim);
      userSelectedClaimView.current = true;
      autoOpenedClaim.current = true;
      setActiveClaim(claim);
      setClaimView("claims");
      if (response && typeof response === "object" && Array.isArray((response as { pendingUploadErrors?: unknown }).pendingUploadErrors) && (response as { pendingUploadErrors: unknown[] }).pendingUploadErrors.length) {
        setError("The claim was opened, but some pending files could not be sent. Open Insurance photos to try them again.");
      }
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to start the claim."); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (claims.length === 0 || autoOpenedClaim.current || userSelectedClaimView.current) return;
    const firstClaim = claims.find((claim) => claim.shipmentId === shipmentId) ?? claims[0];
    if (firstClaim) {
      autoOpenedClaim.current = true;
      setActiveClaim(firstClaim);
      setClaimView("claims");
    }
  }, [claims, shipmentId]);

  const comments = useMemo(() => messages.map(toComment), [messages]);
  const renderClaimChat = (claim: InsuranceClaim) => {
    const shipmentLabel =
      shipments.find((shipment) => shipment.shipmentId === claim.shipmentId)?.label ??
      `Shipment ${claim.shipmentId}`;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10, height: "100%" }}>
        <div className={styles.insuranceClaimChat}>
          <Chat
            key={`${claim.providerParcelId}-${messages.length > 0 ? "ready" : "loading"}`}
            className={styles.insuranceClaimsChatCard}
            style={{ height: "100%", minHeight: 0 }}
            data={{
              id: claim.providerParcelId,
              title: shipmentLabel,
              body: (
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                  <AppChip size="small" variant="outlined" color="success" label={`${claim.claimType} · ${claim.status ?? "Open"}`} />
                  <span style={{ fontSize: "0.78rem", color: "#5f746b" }}>Figural parcel ID: {claim.providerParcelId}</span>
                </div>
              ),
              comments,
              hasMore: Boolean(service?.getOlderClaimMessages),
            }}
            labels={chatLabels}
            showStreamHeading={false}
          allowReplies
          allowAttachments
          allowEmoji
          allowReactions
          allowCustomReactions
          allowGif={Boolean(service?.searchGifs)}
          onSearchGifs={service?.searchGifs}
          loadMorePlacement="start"
          loadMoreLabel="Load older messages"
          onLoadMore={
            service?.getOlderClaimMessages
              ? async ({ limit }) => {
                  const oldestId = messages[0]?.id;
                  if (oldestId == null) return { comments: [], hasMore: false };
                  const page = await service.getOlderClaimMessages!(
                    claim.shipmentId,
                    oldestId,
                    limit,
                    claim.providerParcelId,
                  );
                  if (page.messages.length > 0) {
                    setMessages((prev) => [...page.messages, ...prev]);
                  }
                  return {
                    comments: page.messages.map(toComment),
                    hasMore: page.hasMore,
                  };
                }
              : undefined
          }
          isSubmitting={busy}
          onSubmitComment={async (payload) => {
            if (!service?.sendClaimMessage) throw new Error("Claim messages are not configured.");
            setBusy(true);
            setError("");
            try {
              await service.sendClaimMessage(claim.shipmentId, payload.text, claim.providerParcelId);
              const created: ThreadCraftComment = {
                id: `sent-${Date.now()}`,
                author: "You",
                authorType: "user",
                isMine: true,
                text: payload.text,
                attachments: payload.attachments,
                quotedCommentId: payload.quotedCommentId,
                quotedAuthor: payload.quotedAuthor,
                quotedText: payload.quotedText,
                createdAt: new Date().toISOString(),
              };
              return created;
            } catch (reason) {
              setError(reason instanceof Error ? reason.message : "Unable to send the message.");
              throw reason;
            } finally {
              setBusy(false);
            }
          }}
        />
      </div>
    </div>
    );
  };

  const claimWorkspace = claims.length === 0 ? (
    <p style={{ color: "#5f746b", fontSize: "0.86rem", margin: 0 }}>
      {claimsLoading ? "Loading existing claims…" : "No claims have been opened for these shipments."}
    </p>
  ) : (
    <div className={styles.insuranceClaimsWorkspace}>
      <EmailTemplateSidebarNavigation
        data={{ groups: [{ id: "claims", label: "Shipments", templates: claims.map((claim) => ({
          id: `${claim.shipmentId}-${claim.providerParcelId}`,
          label: `${shipments.find((shipment) => shipment.shipmentId === claim.shipmentId)?.label ?? `Shipment ${claim.shipmentId}`} · ${claim.claimType} · ${claim.status ?? "Open"}`,
        })) }] }}
        labels={{ title: "Claims", navigation: "Claims", empty: "No claims have been opened for these shipments." }}
        selectedId={activeClaim ? `${activeClaim.shipmentId}-${activeClaim.providerParcelId}` : ""}
        onSelect={(id) => {
          const found = claims.find((claim) => `${claim.shipmentId}-${claim.providerParcelId}` === id);
          if (found) { userSelectedClaimView.current = true; setActiveClaim(found); }
        }}
        maxHeight={680}
      />
      <div className={styles.insuranceClaimConversation}>
        {activeClaim ? renderClaimChat(activeClaim) : <p style={{ color: "#5f746b", margin: 0 }}>Select a claim to open its conversation.</p>}
      </div>
    </div>
  );

  if (readOnly) {
    return (
      <div className={styles.insurancePhotos}>
        {error && <p role="alert" className={styles.insuranceError}>{error}</p>}
        {claimWorkspace}
      </div>
    );
  }

  return (
    <div className={styles.insurancePhotos}>
      {error && <p role="alert" className={styles.insuranceError}>{error}</p>}
      {claimView === "claims" ? (
        <div id="insurance-claims-panel" className={styles.insuranceClaimsPanel}>
          {claimWorkspace}
        </div>
      ) : (
        <div id="insurance-start-claim-panel" className={styles.insuranceStartClaimPanel}>
          {shipments.length === 0 ? <p>No shipment is available yet.</p> : <>
            {shipments.length > 1 ? (
              <AppTextField select fullWidth size="small" label="Shipment" value={shipmentId ?? ""} disabled={busy} onChange={(event) => setShipmentId(Number(event.target.value))}>
                {shipments.map((shipment) => <AppMenuItem key={shipment.shipmentId} value={shipment.shipmentId}>{shipment.label}</AppMenuItem>)}
              </AppTextField>
            ) : selected ? (
              <p className={styles.insuranceClaimShipmentContext}>For {selected.label}</p>
            ) : null}
            <AppTextField select fullWidth size="small" label="Claim type" value={claimType} disabled={busy} onChange={(event) => setClaimType(event.target.value as InsuranceClaimType)}>
              <AppMenuItem value="damaged">Damage — item arrived damaged</AppMenuItem>
              <AppMenuItem value="lost">Loss — shipment was not delivered</AppMenuItem>
              <AppMenuItem value="theft">Theft — shipment or item was stolen</AppMenuItem>
            </AppTextField>
            {claimsLoading && <p role="status">Checking for existing claims…</p>}
            {hasClaim && <p>A claim has already been opened for this shipment. Choose “View claim conversation” below to open it.</p>}
            {!selected?.providerParcelId && <p>This shipment does not have a Figural parcel ID yet.</p>}
          </>}
        </div>
      )}
      <div className={styles.insuranceClaimsModalFooter}>
        {claimView === "claims" ? (
          <AppButton
            variant="contained"
            color="success"
            onClick={() => {
              userSelectedClaimView.current = true;
              setClaimView("start");
              setActiveClaim(undefined);
            }}
          >
            Start a claim
          </AppButton>
        ) : (
          <>
            <AppButton
              variant="contained"
              color="success"
              disabled={busy || claimsLoading || !selected?.providerParcelId || hasClaim || !service?.openClaim}
              onClick={() => void openClaim()}
            >
              {busy ? "Starting claim…" : "Start claim"}
            </AppButton>
            {claims.length > 0 && (
              <AppButton
                variant="outlined"
                onClick={() => {
                  userSelectedClaimView.current = true;
                  setClaimView("claims");
                  if (!activeClaim) setActiveClaim(claims.find((claim) => claim.shipmentId === shipmentId) ?? claims[0]);
                }}
              >
                View claim conversation
              </AppButton>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function InsuranceClaimsModal({ open, orderNumber, onClose, ...cardProps }: Readonly<InsuranceClaimsModalProps>): JSX.Element {
  return (
    <OpsModal
      open={open}
      onClose={onClose}
      title={`Insurance claims · ${orderNumber}`}
      subtitle="Start a claim or view a conversation."
      closeButtonLabel="Close insurance claims"
      maxWidth={false}
      fullWidth
      wrapContent
      surfaceClassName={styles.insuranceClaimsModalSurface}
      classNames={{ content: styles.insuranceClaimsModalBody }}
      PaperProps={{ style: { width: "90vw", maxWidth: "90vw", height: "90vh", maxHeight: "90vh" } }}
      dataTestId="insurance-claims-modal"
    >
      <InsuranceClaimsCard active={open} {...cardProps} />
    </OpsModal>
  );
}
