import { DeveloperDocs } from "@simplishelf/opscards";
import { developerDocsDataPreview } from "../data/developer-docs-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function DeveloperDocsExample(): JSX.Element {
  return (
    <DeveloperDocs
      {...developerDocsDataPreview}
      onSectionChange={(section) => logToShowcaseConsole(`[DeveloperDocs] section ${section.label}`)}
      onEndpointChange={(endpoint) => logToShowcaseConsole(`[DeveloperDocs] endpoint ${endpoint.method} ${endpoint.path}`)}
      onCopy={(_, label) => logToShowcaseConsole(`[DeveloperDocs] copied ${label}`)}
    />
  );
}
