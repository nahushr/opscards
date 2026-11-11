import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  GridChip,
  GridNoRowsOverlay,
  SuperDataGridLoadingOverlay,
  TableAsJson,
  SheetIngestIdPopover,
} from "@simplishelf/opscards";
import { sampleJsonData } from "./data";

export const gridComponents: ComponentDoc[] = [
  {
    id: "grid-chip",
    name: "GridChip",
    category: "Grid",
    description: "Compact status indicator chip designed for high-density tables and data grids with dot markers and semantic tones.",
    tags: ["Grid Cells", "Status Chip", "Badges"],
    props: [
      { name: "label", type: "string", required: true, description: "Text content inside the chip." },
      { name: "color", type: "'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'", required: false, default: "'default'", description: "Semantic color theme." },
      { name: "dot", type: "boolean", required: false, default: "true", description: "Shows live status indicator dot." },
    ],
    code: `import React from "react";
import { GridChip } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function GridChipExample() {
  return (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
      <GridChip label="Allocated" color="primary" />
      <GridChip label="Fulfilled" color="success" />
      <GridChip label="Low Stock" color="warning" />
      <GridChip label="Out of Stock" color="error" />
      <GridChip label="Draft" color="default" />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
        <GridChip label="Allocated" color="primary" />
        <GridChip label="Fulfilled" color="success" />
        <GridChip label="Low Stock" color="warning" />
        <GridChip label="Out of Stock" color="error" />
        <GridChip label="Draft" color="default" />
      </div>
    ),
  },
  {
    id: "grid-no-rows-overlay",
    name: "GridNoRowsOverlay",
    category: "Grid",
    description: "Table empty state overlay featuring illustration, guidance explanation, and action button.",
    tags: ["Empty State", "Table Overlay", "Zero State"],
    props: [
      { name: "title", type: "string", required: false, default: "'No records found'", description: "Headline." },
      { name: "description", type: "string", required: false, description: "Guidance message." },
    ],
    code: `import React from "react";
import { GridNoRowsOverlay } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function GridNoRowsOverlayExample() {
  return (
    <div style={{ height: 260, position: "relative", border: "1px dashed #cbd5e1", borderRadius: 8 }}>
      <GridNoRowsOverlay
        title="No purchase orders match your filters"
        description="Try adjusting your status or date range criteria."
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ height: 260, position: "relative", border: "1px dashed #cbd5e1", borderRadius: 8 }}>
        <GridNoRowsOverlay
          title="No purchase orders match your filters"
          description="Try adjusting your status or date range criteria."
        />
      </div>
    ),
  },
  {
    id: "super-data-grid-loading-overlay",
    name: "SuperDataGridLoadingOverlay",
    category: "Grid",
    description: "Grid progress overlay displaying pulsing indeterminate shimmer bar and loading message.",
    tags: ["Loading", "Progress", "Shimmer"],
    props: [
      { name: "label", type: "string", required: false, default: "'Loading records...'", description: "Loading label." },
    ],
    code: `import React from "react";
import { SuperDataGridLoadingOverlay } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function LoadingOverlayExample() {
  return (
    <div style={{ height: 200, position: "relative", border: "1px solid #e2e8f0", borderRadius: 8 }}>
      <SuperDataGridLoadingOverlay label="Fetching 1,420 product records..." />
    </div>
  );
}`,
    render: () => (
      <div style={{ height: 200, position: "relative", border: "1px solid #e2e8f0", borderRadius: 8 }}>
        <SuperDataGridLoadingOverlay label="Fetching 1,420 product records..." />
      </div>
    ),
  },
  {
    id: "table-as-json",
    name: "TableAsJson",
    category: "Grid",
    description: "Interactive JSON viewer modal/panel formatting raw table records with syntax highlighting and copy button.",
    tags: ["JSON", "Raw Data", "Inspector"],
    props: [
      { name: "data", type: "any", required: true, description: "JSON data payload." },
    ],
    code: `import React from "react";
import { TableAsJson } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data = {
  orderId: "PO-8819",
  client: "Northstar Retail Group",
  status: "Fulfilled",
  total: 4839.34,
};

export default function TableAsJsonExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <TableAsJson data={data} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <TableAsJson data={sampleJsonData} />
      </div>
    ),
  },
  {
    id: "sheet-ingest-id-popover",
    name: "SheetIngestIdPopover",
    category: "Grid",
    description: "Entity UUID popover with single-click copy and barcode representation.",
    tags: ["UUID", "Popover", "Copy Action"],
    props: [
      { name: "id", type: "string", required: true, description: "Entity ID." },
      { name: "label", type: "string", required: false, default: "'ID'", description: "Label text." },
    ],
    code: `import React from "react";
import { SheetIngestIdPopover } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function SheetIngestIdPopoverExample() {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      <SheetIngestIdPopover id="8f902b10-294a-48ac-b021-9981240a1b2c" label="PO UUID" />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "flex", gap: 16 }}>
        <SheetIngestIdPopover id="8f902b10-294a-48ac-b021-9981240a1b2c" label="PO UUID" />
      </div>
    ),
  },
];

export const gridCategory: FeatureGroup = {
  id: "Grid",
  name: "Data Grid & Tables",
  icon: "table",
  badge: "5 Cards",
  description: "Status chips, empty state overlays, loading shimmers, and grid utilities.",
  components: gridComponents,
};
