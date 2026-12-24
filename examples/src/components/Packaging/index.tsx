import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildPackagingDashboard } from "../executiveDashboardsData";
import { makeMcpGuide } from "../mcpGuides";
import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  addEditPackageApiDoc,
  gridPackageDetailsCellApiDoc,
  packageCardApiDoc,
  packageAccordionListApiDoc,
  packageGridApiDoc,
  viewPackageDetailsApiDoc,
} from "./apiDoc";

import {
  addEditPackageProps,
  gridPackageDetailsCellProps,
  packageCardProps,
  packageAccordionListProps,
  packageGridProps,
  viewPackageDetailsProps,
} from "./data";

import AddEditPackageExample from "./components/AddEditPackageExample";
import GridPackageDetailsCellExample from "./components/GridPackageDetailsCellExample";
import PackageCardExample from "./components/PackageCardExample";
import PackageAccordionListExample from "./components/PackageAccordionListExample";
import PackageGridExample from "./components/PackageGridExample";
import ViewPackageDetailsExample from "./components/ViewPackageDetailsExample";

import addEditPackageCode from "./components/AddEditPackageExample.tsx?raw";
import gridPackageDetailsCellCode from "./components/GridPackageDetailsCellExample.tsx?raw";
import packageCardCode from "./components/PackageCardExample.tsx?raw";
import packageAccordionListCode from "./components/PackageAccordionListExample.tsx?raw";
import packageGridCode from "./components/PackageGridExample.tsx?raw";
import viewPackageDetailsCode from "./components/ViewPackageDetailsExample.tsx?raw";

export const packagingComponents: ComponentDoc[] = [
  {
    id: "packaging-executive-dashboard",
    name: "PackagingExecutiveDashboard",
    category: "Packaging",
    description: "Executive packaging dashboard comparing active SKUs, mapped package stock, listed stock value, package format mix, and unit price per standard capacity.",
    tags: ["Dashboard", "Executive", "KPI", "Charts", "Packaging"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven KPI, inventory ranking, package format, and unit economics snapshot computed from package and package-location records." }],
    dataPreview: buildPackagingDashboard(),
    code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildPackagingDashboard } from "../executiveDashboardsData";\n\nexport default function PackagingExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildPackagingDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildPackagingDashboard()} />,
  },
  {
    ...packageAccordionListApiDoc,
    category: "Packages",
    dataPreview: packageAccordionListProps,
    code: packageAccordionListCode,
    render: () => <PackageAccordionListExample />,
  },
  {
    ...gridPackageDetailsCellApiDoc,
    category: "Packaging",
    dataPreview: gridPackageDetailsCellProps,
    code: gridPackageDetailsCellCode,
    render: () => <GridPackageDetailsCellExample />,
  },
  {
    ...packageCardApiDoc,
    category: "Packaging",
    dataPreview: packageCardProps,
    code: packageCardCode,
    render: () => <PackageCardExample />,
  },
  {
    ...packageGridApiDoc,
    category: "Packaging",
    dataPreview: packageGridProps,
    code: packageGridCode,
    render: () => <PackageGridExample />,
  },
  {
    ...addEditPackageApiDoc,
    category: "Packaging",
    dataPreview: addEditPackageProps,
    code: addEditPackageCode,
    render: () => <AddEditPackageExample />,
  },
  {
    ...viewPackageDetailsApiDoc,
    category: "Packaging",
    dataPreview: viewPackageDetailsProps,
    code: viewPackageDetailsCode,
    render: () => <ViewPackageDetailsExample />,
  },
];

export const packagingCategory: FeatureGroup = {
  id: "Packaging",
  name: "Packaging",
  icon: "package",
  badge: `${packagingComponents.length} Cards`,
  description: "Package editors, carton allocations, container cards, catalog grids, and package detail views.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "packaging",
    "opscards-packaging",
    "Packaging covers carton specs, dimensional weight limits, executive utilization analytics, catalog grids, and ViewPackageDetails with linked Orders & Purchase Orders. Connect AI to Packaging only (--scope packaging) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: packagingComponents,
};
