import type {
  SuperDataGridPackageDetailsOptions,
  SuperDataGridRow,
} from "../../types";
import PackageDetailsCell from "./PackageDetailsCell";
import type { ProductImageGalleryLabels } from "../../../Products/ProductImageGallery";

interface PackageOverviewCellProps {
  row: SuperDataGridRow;
  imageGalleryLabels: ProductImageGalleryLabels;
  options?: SuperDataGridPackageDetailsOptions;
}

/** Compatibility adapter; package imagery and details render through OpsCards. */
export default function PackageOverviewCell({
  row,
  imageGalleryLabels,
  options,
}: Readonly<PackageOverviewCellProps>) {
  return <PackageDetailsCell row={row as Record<string, unknown>} imageGalleryLabels={imageGalleryLabels} options={options} />;
}
