import type { PackageAccordionListProps } from "@simplishelf/opscards";
import { fetchPackages } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

/** Package inventory is available from the Package tables. Shipment allocation tables are not part of this fixture set. */
export const samplePackageAccordionGroups = fetchPackages({ start: 0, end: 2 })
  .map((pkg) => pkg.packageAccordionData);

export const packageAccordionListProps: PackageAccordionListProps = {
  packages: samplePackageAccordionGroups,
  currency: "USD",
  locale: "en-US",
  defaultExpanded: [0],
  testId: "package-accordion-list-example",
  style: { width: "min(100%, 720px)" },
  onToggle: (item, index, isOpen) => logToShowcaseConsole(
    `[PackageAccordionList] toggle: index=${index}, package="${item.packageName ?? item.name}", isOpen=${isOpen}`,
  ),
};
