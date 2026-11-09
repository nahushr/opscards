import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  GridChip,
  GridNoRowsOverlay,
  SuperDataGridLoadingOverlay,
  TableAsJson,
  SheetIngestIdPopover,
  SuperDataGridExportScopeDialog,
  SuperDataGridSelectionScopeDialog,
  SuperDataGridBulkDeleteDialog,
  GridErrorDetailsDialog,
} from "@simplishelf/opscards";
import { sampleJsonData, sampleGridErrors } from "./data";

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
  {
    id: "super-data-grid-export-scope-dialog",
    name: "SuperDataGridExportScopeDialog",
    category: "Grid",
    description: "Data export configuration modal allowing users to choose between 'Selected Rows', 'Current Page', or 'Entire Database'.",
    tags: ["Export", "CSV", "Excel"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Dialog open state." },
      { name: "onClose", type: "() => void", required: true, description: "Close callback." },
      { name: "onExport", type: "(scope: string) => void", required: true, description: "Export submit callback." },
    ],
    code: `import React, { useState } from "react";
import { SuperDataGridExportScopeDialog } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ExportScopeDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>Export Records</button>
      <SuperDataGridExportScopeDialog
        open={open}
        onClose={() => setOpen(false)}
        onExport={(scope) => {
          alert(\`Exporting: \${scope}\`);
          setOpen(false);
        }}
        selectedCount={14}
        totalCount={1420}
      />
    </div>
  );
}`,
    render: function RenderExportDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Export Scope Dialog
          </button>
          <SuperDataGridExportScopeDialog
            open={open}
            onClose={() => setOpen(false)}
            onExport={(scope) => {
              alert(`Exporting: ${scope}`);
              setOpen(false);
            }}
            selectedCount={14}
            totalCount={1420}
          />
        </div>
      );
    },
  },
  {
    id: "super-data-grid-selection-scope-dialog",
    name: "SuperDataGridSelectionScopeDialog",
    category: "Grid",
    description: "Bulk selection modal offering choices to select current page or all matching dataset records across pages.",
    tags: ["Bulk Selection", "Pagination", "Table Selection"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Modal visibility." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback." },
      { name: "onSelectAll", type: "() => void", required: true, description: "Select all callback." },
    ],
    code: `import React, { useState } from "react";
import { SuperDataGridSelectionScopeDialog } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function SelectionScopeDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>Select All Across Pages</button>
      <SuperDataGridSelectionScopeDialog
        open={open}
        onClose={() => setOpen(false)}
        onSelectAll={() => {
          alert("All 1,420 rows selected");
          setOpen(false);
        }}
        currentPageCount={50}
        totalCount={1420}
      />
    </div>
  );
}`,
    render: function RenderSelectionDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Selection Scope Dialog
          </button>
          <SuperDataGridSelectionScopeDialog
            open={open}
            onClose={() => setOpen(false)}
            onSelectAll={() => {
              alert("All 1,420 rows selected");
              setOpen(false);
            }}
            currentPageCount={50}
            totalCount={1420}
          />
        </div>
      );
    },
  },
  {
    id: "super-data-grid-bulk-delete-dialog",
    name: "SuperDataGridBulkDeleteDialog",
    category: "Grid",
    description: "Destructive bulk delete confirmation dialog requiring explicit action check before removing multiple rows.",
    tags: ["Bulk Delete", "Warning", "Batch Operation"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Dialog visibility." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback." },
      { name: "onDelete", type: "() => void", required: true, description: "Delete confirmation callback." },
      { name: "count", type: "number", required: true, description: "Number of rows staged for deletion." },
    ],
    code: `import React, { useState } from "react";
import { SuperDataGridBulkDeleteDialog } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function BulkDeleteDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>Delete Selected (14)</button>
      <SuperDataGridBulkDeleteDialog
        open={open}
        onClose={() => setOpen(false)}
        onDelete={() => {
          alert("14 rows deleted");
          setOpen(false);
        }}
        count={14}
      />
    </div>
  );
}`,
    render: function RenderBulkDeleteDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer", borderColor: "#fca5a5", color: "#b91c1c" }}
            onClick={() => setOpen(true)}
          >
            Launch Bulk Delete Dialog
          </button>
          <SuperDataGridBulkDeleteDialog
            open={open}
            onClose={() => setOpen(false)}
            onDelete={() => {
              alert("14 rows deleted");
              setOpen(false);
            }}
            count={14}
          />
        </div>
      );
    },
  },
  {
    id: "grid-error-details-dialog",
    name: "GridErrorDetailsDialog",
    category: "Grid",
    description: "Spreadsheet & CSV parsing error viewer detailing exact cell rows, offending columns, and remediation advice.",
    tags: ["CSV Error", "Validation", "Data Import"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Visibility state." },
      { name: "onClose", type: "() => void", required: true, description: "Close callback." },
      { name: "errors", type: "Array<{ row: number; field: string; message: string }>", required: true, description: "Parsing errors list." },
    ],
    code: `import React, { useState } from "react";
import { GridErrorDetailsDialog } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const errors = [
  { row: 14, field: "UPC", message: "Invalid checksum for EAN-13 barcode standard" },
  { row: 28, field: "Price", message: "Unit price cannot be less than zero" },
];

export default function GridErrorDetailsDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>View Import Errors</button>
      <GridErrorDetailsDialog
        open={open}
        onClose={() => setOpen(false)}
        errors={errors}
      />
    </div>
  );
}`,
    render: function RenderGridErrorDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Import Error Details Dialog
          </button>
          <GridErrorDetailsDialog
            open={open}
            onClose={() => setOpen(false)}
            errors={sampleGridErrors}
          />
        </div>
      );
    },
  },
];

export const gridCategory: FeatureGroup = {
  id: "Grid",
  name: "Data Grid & Tables",
  icon: "table",
  badge: "9 Cards",
  description: "Status chips, empty state overlays, loading shimmers, CSV error viewers, and batch action dialogs.",
  components: gridComponents,
};
