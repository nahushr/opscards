import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  addEditPackageApiDoc,
  gridPackageDetailsCellApiDoc,
  packageAccordionListApiDoc,
  packageCardApiDoc,
  packageGridApiDoc,
  viewPackageDetailsApiDoc,
} from "./apiDoc";

import {
  addEditPackageProps,
  gridPackageDetailsCellProps,
  packageAccordionListProps,
  packageCardProps,
  packageGridProps,
  viewPackageDetailsProps,
} from "./data";

import AddEditPackageExample from "./components/AddEditPackageExample";
import PackageAccordionListExample from "./components/PackageAccordionListExample";
import GridPackageDetailsCellExample from "./components/GridPackageDetailsCellExample";
import PackageCardExample from "./components/PackageCardExample";
import PackageGridExample from "./components/PackageGridExample";
import ViewPackageDetailsExample from "./components/ViewPackageDetailsExample";

import addEditPackageCode from "./components/AddEditPackageExample.tsx?raw";
import packageAccordionListCode from "./components/PackageAccordionListExample.tsx?raw";
import gridPackageDetailsCellCode from "./components/GridPackageDetailsCellExample.tsx?raw";
import packageCardCode from "./components/PackageCardExample.tsx?raw";
import packageGridCode from "./components/PackageGridExample.tsx?raw";
import viewPackageDetailsCode from "./components/ViewPackageDetailsExample.tsx?raw";

export const packagingComponents: ComponentDoc[] = [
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
    ...packageAccordionListApiDoc,
    category: "Packaging",
    dataPreview: packageAccordionListProps,
    code: packageAccordionListCode,
    render: () => <PackageAccordionListExample />,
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
  components: packagingComponents,
};
