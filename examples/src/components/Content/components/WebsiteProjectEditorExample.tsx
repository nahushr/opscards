import { useState } from "react";
import { WebsiteProjectEditor, type WebsiteProject } from "@simplishelf/polyform";
import { initialWebTemplateData } from "../../EmailReceiptTemplates/data/web-template-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function WebsiteProjectEditorExample(): JSX.Element {
  const [project, setProject] = useState<WebsiteProject>(initialWebTemplateData.websiteProject);

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <WebsiteProjectEditor
        value={project}
        previewValues={initialWebTemplateData.previewValues ? { ...initialWebTemplateData.previewValues } : undefined}
        onChange={(nextProject) => {
          setProject(nextProject);
          logToShowcaseConsole(
            { folderCount: nextProject.folders.length, fileCount: nextProject.files.length },
            "Storefront website project updated",
          );
        }}
      />
    </div>
  );
}
