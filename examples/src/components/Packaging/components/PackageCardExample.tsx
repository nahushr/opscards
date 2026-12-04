import { PackageCard } from "@simplishelf/opscards";
import { packageCardProps } from "../data/packagecard-data";

export default function PackageCardExample(): JSX.Element {
  return <PackageCard {...packageCardProps} />;
}
