import { PackageGrid } from "@simplishelf/opscards";
import { packageGridProps } from "../data/packagegrid-data";

export default function PackageGridExample(): JSX.Element {
  return <PackageGrid {...packageGridProps} />;
}
