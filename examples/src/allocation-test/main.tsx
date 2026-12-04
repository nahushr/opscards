import React, { useCallback, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { CustomShipmentAllocationCard, type CustomShipmentAllocationRequest } from "../../../src/components/OrderAndShipments/CustomShipmentAllocationCard";
import { OpsPressable } from "../../../src/components/Primitives/inputs";
import type { FulfillmentCourier } from "../../../src/components/OrderAndShipments/utils/FulfillmentTypes";
import "../../../src/styles/index.scss";
import { engineScenarios } from "./engineScenarios";
import { fixtureNames, makeFixture, type FixtureName } from "./fixtures";
import { sampleAllocationPackageLabels, sampleCustomShipmentAllocationLabels } from "../components/OrderAndShipments/data";
import { sampleProductAllocationQueueLabels } from "../components/Products/data";
import { sampleFulfillmentCenterDetailsCardLabels } from "../components/FulfillmentCenters/data";
import { sampleProductImageGalleryLabels } from "../components/Products/data";
import { sampleFulfillmentShipmentLabels } from "../components/OrderAndShipments/shipmentLabels";

type QuoteEvent = {
  type: "request" | "response" | "selection";
  locationId: number;
  attempt?: number;
  weight?: number;
  quantity?: number;
  packageCount?: number;
  productQuantities?: number[];
  courier?: string;
  outcome?: "ok" | "error" | "empty";
  concurrent?: number;
};

const styles: Record<string, React.CSSProperties> = {
  shell: { maxWidth: "1480px", padding: "12px", margin: "auto", minWidth: 0 },
  nav: { display: "flex", flexWrap: "wrap", gap: "6px 14px", marginBottom: 10, fontSize: 12 },
  report: { padding: "12px", marginTop: 12, border: "1px solid #dce6df", background: "#fff", borderRadius: 8 },
  log: { padding: "0 20px", fontSize: 12 },
};

function rate(id: number, name: string, cost: number, blocked = 0): FulfillmentCourier {
  return { courierCompanyId: id, providerRateId: name, courierName: name, courierType: "Ground", rate: cost, estimatedDeliveryDays: "2–3", blocked };
}

function FixtureApp(): JSX.Element {
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get("case");
  const name: FixtureName = fixtureNames.find(option => option === rawName) ?? "basic";
  const specimen = useMemo(() => makeFixture(name), [name]);
  const active = useRef(0);
  const attempts = useRef(new Map<number, number>());
  const [events, setEvents] = useState<QuoteEvent[]>([]);
  const [changed, setChanged] = useState(false);
  const [results, setResults] = useState<Array<{ id: number; title: string; error?: string }>>([]);
  const pickupLocations = useMemo(() => changed ? specimen.pickupLocations.filter(hub => hub.pickupLocationId !== 1) : specimen.pickupLocations, [changed, specimen]);

  const onGetCarriers = useCallback(async (request: CustomShipmentAllocationRequest): Promise<FulfillmentCourier[]> => {
    const locationId = request.pickupLocation.pickupLocationId;
    const attempt = (attempts.current.get(locationId) ?? 0) + 1;
    attempts.current.set(locationId, attempt);
    active.current += 1;
    const concurrent = active.current;
    setEvents(previous => [...previous, {
      type: "request", locationId, attempt, concurrent, weight: request.totalWeightKgs,
      quantity: request.totalQuantity, packageCount: request.packages.reduce((sum, pkg) => sum + pkg.quantityUsed, 0),
      productQuantities: request.products.map(product => product.allocatedQuantity),
    }]);
    try {
      const delay = name === "race" ? 1100 : name === "distinct" ? 6 : 22;
      await new Promise<void>(resolve => window.setTimeout(resolve, delay));
      const outcome = name === "quotes" && attempt === 1 && locationId === 2 ? "error"
        : name === "quotes" && attempt === 1 && locationId === 3 ? "empty" : "ok";
      setEvents(previous => [...previous, { type: "response", locationId, attempt, outcome }]);
      if (outcome === "error") throw new Error("Fixture quote provider timed out");
      if (outcome === "empty") return [];
      return [
        rate(11, "Priority Express", 56 + locationId),
        rate(12, "Economy Ground", 22 + locationId),
        rate(13, "Unavailable Carrier", 2, 1),
        rate(14, "Invalid Carrier", -5),
      ];
    } finally {
      active.current -= 1;
    }
  }, [name]);

  const onSelectCourier = useCallback((courier: FulfillmentCourier, request: CustomShipmentAllocationRequest) => {
    setEvents(previous => [...previous, { type: "selection", locationId: request.pickupLocation.pickupLocationId, courier: courier.courierName }]);
  }, []);

  function runEngineChecks(): void {
    setResults(engineScenarios.map(({ id, title, run }) => {
      try { run(); return { id, title }; }
      catch (error) { return { id, title, error: error instanceof Error ? error.message : String(error) }; }
    }));
  }

  return (
    <main style={styles.shell}>
      <nav aria-label="Fixture data sets" style={styles.nav}>
        {fixtureNames.map(option => <a key={option} href={`?case=${option}`} aria-current={name === option ? "page" : undefined}>{option}</a>)}
      </nav>
      <CustomShipmentAllocationCard
        shipmentId="QA-701"
        products={specimen.products}
        pickupLocations={pickupLocations}
        packageOptions={specimen.packageOptions}
        labels={sampleCustomShipmentAllocationLabels}
        productQueueLabels={sampleProductAllocationQueueLabels}
        packageAllocationLabels={sampleAllocationPackageLabels}
        fulfillmentCenterLabels={sampleFulfillmentCenterDetailsCardLabels}
        imageGalleryLabels={sampleProductImageGalleryLabels}
        fulfillmentShipmentLabels={sampleFulfillmentShipmentLabels}
        deliveryAddress={specimen.deliveryAddress}
        autoSuggest={name !== "manual"}
        currency="USD"
        onGetCarriers={onGetCarriers}
        onSelectCourier={onSelectCourier}
      />
      <details open style={styles.report} data-testid="fixture-log">
        <summary>Shipment fixture diagnostics</summary>
        <p data-testid="fixture-input-counts">{specimen.products.length} lines · {pickupLocations.length} locations</p>
        <OpsPressable type="button" onClick={() => setChanged(previous => !previous)}>{changed ? "Restore Lakeside Hub" : "Remove Lakeside Hub from source data"}</OpsPressable>
        <ol style={styles.log} aria-label="Quote history">
          {events.map((event, index) => <li key={index} data-testid={`fixture-${event.type}-${event.locationId}`}>{JSON.stringify(event)}</li>)}
        </ol>
        <OpsPressable type="button" onClick={runEngineChecks}>Run allocation engine checks</OpsPressable>
        {results.length > 0 && <>
          <p data-testid="fixture-engine-summary">{results.filter(result => !result.error).length} / {results.length} engine scenarios passed</p>
          <ol style={styles.log} aria-label="Allocation engine scenario results">
            {results.map(result => <li key={result.id} data-testid={`fixture-engine-${result.id}`} data-passed={String(!result.error)}>{result.error ? "FAIL" : "PASS"} {result.title}{result.error && ` · ${result.error}`}</li>)}
          </ol>
        </>}
      </details>
    </main>
  );
}


createRoot(document.querySelector("#root")!).render(<FixtureApp />);
