import { PackageAccordionList } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { samplePackageAccordionGroups } from "../data/packageaccordionlist-data";

export default function PackageAccordionListExample(): JSX.Element {
  return (
    <div style={{ width: "min(100%, 720px)" }}>
      <PackageAccordionList
        testId="package-accordion-list-example"
        packages={samplePackageAccordionGroups as never}
        currency="USD"
        locale="en-US"
        defaultExpanded={[0]}
        onToggle={(item, index, isOpen) =>
          logToShowcaseConsole(
            `[PackageAccordionList] toggle: index=${index}, package="${item.packageName ?? item.name}", isOpen=${isOpen}`,
          )
        }
      />
    </div>
  );
}
