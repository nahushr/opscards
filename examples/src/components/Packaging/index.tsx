import { addEditPackageDataExample, addEditPackageTestData } from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  addEditPackageApiDoc,
  gridPackageDetailsCellApiDoc,
  packageAccordionListApiDoc,
  packageCardApiDoc,
  packageGridApiDoc,
  productPackageAllocationListApiDoc,
  viewPackageDetailsApiDoc,
} from "./apiDoc";

import { mockPackageService } from "../../services";
import {
  PACKAGE_GRID_API_ENDPOINTS,
  sampleGridPackageDetails,
  samplePackage,
  samplePackageAccordionGroups,
  sampleProductPackageAllocations,
  sampleViewPackageDetailsData,
} from "./data";

import AddEditPackageExample from "./components/AddEditPackageExample";
import PackageAccordionListExample from "./components/PackageAccordionListExample";
import ProductPackageAllocationListExample from "./components/ProductPackageAllocationListExample";
import GridPackageDetailsCellExample from "./components/GridPackageDetailsCellExample";
import PackageCardExample from "./components/PackageCardExample";
import PackageGridExample from "./components/PackageGridExample";
import ViewPackageDetailsExample from "./components/ViewPackageDetailsExample";

import addEditPackageCode from "./components/AddEditPackageExample.tsx?raw";
import packageAccordionListCode from "./components/PackageAccordionListExample.tsx?raw";
import productPackageAllocationListCode from "./components/ProductPackageAllocationListExample.tsx?raw";
import gridPackageDetailsCellCode from "./components/GridPackageDetailsCellExample.tsx?raw";
import packageCardCode from "./components/PackageCardExample.tsx?raw";
import packageGridCode from "./components/PackageGridExample.tsx?raw";
import viewPackageDetailsCode from "./components/ViewPackageDetailsExample.tsx?raw";

export const packagingComponents: ComponentDoc[] = [
  {
    ...addEditPackageApiDoc,
    category: "Packaging",
    dataPreview: { ...addEditPackageDataExample, testData: addEditPackageTestData },
    code: addEditPackageCode,
    render: () => <AddEditPackageExample />,
  },
  {
    ...packageAccordionListApiDoc,
    category: "Packaging",
    dataPreview: { packages: samplePackageAccordionGroups },
    code: packageAccordionListCode,
    render: () => <PackageAccordionListExample />,
  },
  {
    ...productPackageAllocationListApiDoc,
    category: "Packaging",
    dataPreview: { packages: sampleProductPackageAllocations },
    code: productPackageAllocationListCode,
    render: () => <ProductPackageAllocationListExample />,
  },
  {
    ...gridPackageDetailsCellApiDoc,
    category: "Packaging",
    dataPreview: sampleGridPackageDetails,
    code: gridPackageDetailsCellCode,
    render: () => <GridPackageDetailsCellExample />,
  },
  {
    ...packageCardApiDoc,
    category: "Packaging",
    dataPreview: { package: samplePackage },
    code: packageCardCode,
    render: () => <PackageCardExample />,
  },
  {
    ...packageGridApiDoc,
    category: "Packaging",
    dataPreview: {
      endpoints: PACKAGE_GRID_API_ENDPOINTS,
      activeViews: mockPackageService.getInitialViews(),
      samplePackageRow: mockPackageService.getAllRowsSnapshot()[0],
    },
    code: packageGridCode,
    render: () => <PackageGridExample />,
  },
  {
    ...viewPackageDetailsApiDoc,
    category: "Packaging",
    dataPreview: { data: sampleViewPackageDetailsData },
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
