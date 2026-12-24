import { DeveloperDocsFieldTable } from "@simplishelf/opscards";
import { developerDocsFieldTableLabels, developerDocsFieldsPreview } from "../data/developer-docs-data";

export default function DeveloperDocsFieldTableExample(): JSX.Element {
  return <DeveloperDocsFieldTable fields={developerDocsFieldsPreview} labels={developerDocsFieldTableLabels} />;
}
