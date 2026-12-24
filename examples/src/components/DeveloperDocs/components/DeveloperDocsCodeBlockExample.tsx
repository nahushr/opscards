import { DeveloperDocsCodeBlock } from "@simplishelf/opscards";
import { developerDocsCodeBlockLabels, developerDocsCodePreview } from "../data/developer-docs-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function DeveloperDocsCodeBlockExample(): JSX.Element {
  return (
    <DeveloperDocsCodeBlock
      {...developerDocsCodePreview}
      labels={developerDocsCodeBlockLabels}
      onCopy={(_, label) => logToShowcaseConsole(`[DeveloperDocsCodeBlock] copied ${label}`)}
    />
  );
}
