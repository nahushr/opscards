import { DeveloperDocsEndpointCard } from "@simplishelf/opscards";
import { developerDocsEndpointLabels, developerDocsEndpointPreview } from "../data/developer-docs-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function DeveloperDocsEndpointCardExample(): JSX.Element {
  return (
    <DeveloperDocsEndpointCard
      endpoint={developerDocsEndpointPreview}
      labels={developerDocsEndpointLabels}
      onCopy={(_, label) => logToShowcaseConsole(`[DeveloperDocsEndpointCard] copied ${label}`)}
    />
  );
}
