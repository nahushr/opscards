import { InventoryLocationCard } from "@simplishelf/opscards";
import { sampleInventoryLocationCardProps } from "../data/inventorylocationcard-data";

export default function InventoryLocationCardExample(): JSX.Element {
  return (
    <div style={{ display: "grid", gap: 20, width: "100%" }}>
      <section style={{ display: "grid", justifyItems: "start", gap: 8 }}>
        <strong style={{ color: "#526a61", fontSize: 12 }}>Vertical layout</strong>
        <InventoryLocationCard
          {...sampleInventoryLocationCardProps}
          layout="vertical"
          testId="inventory-location-card-vertical"
        />
      </section>
      <section style={{ display: "grid", gap: 8, width: "100%" }}>
        <strong style={{ color: "#526a61", fontSize: 12 }}>Horizontal layout</strong>
        <InventoryLocationCard
          {...sampleInventoryLocationCardProps}
          layout="horizontal"
          testId="inventory-location-card-horizontal"
          style={{ width: "100%", maxWidth: "none" }}
        />
      </section>
    </div>
  );
}
