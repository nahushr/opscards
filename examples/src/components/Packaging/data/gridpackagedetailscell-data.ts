import type { GridPackageDetailsCellProps } from "@simplishelf/opscards";
import { fetchPackages } from "../../../mockservices";

const pkg = fetchPackages({ start: 0, end: 1 })[0];
if (!pkg) {
  throw new Error("mockPackageService returned no package records.");
}

export const sampleGridPackageDetails: Pick<GridPackageDetailsCellProps,
  | "title" | "type" | "price" | "currency" | "locale" | "weight" | "weightUnit"
  | "capacity" | "capacityUnit" | "images" | "dimensions"
> = {
  ...pkg.gridPackageDetailsData,
  locale: "en-US",
};

export const gridPackageDetailsCellProps: GridPackageDetailsCellProps = {
  ...sampleGridPackageDetails,
  testId: "grid-package-details-cell-example",
  imageSize: 68,
  showImage: true,
  showTitle: true,
  showType: true,
  showDimensions: true,
  showMetricCards: true,
  style: {
    width: "min(100%, 720px)",
    padding: 18,
    border: "1px solid #e2ebe4",
    borderRadius: 16,
    background: "#fff",
    boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
  },
};
