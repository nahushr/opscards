import { useState } from "react";
import { WebsiteProjectEditor, type WebsiteProject } from "@simplishelf/polyform";
import { initialWebTemplateData } from "../../EmailReceiptTemplates/data/web-template-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import styles from "./website-project-sidebar-example.module.scss";

export default function WebsiteProjectSidebarNavigationExample(): JSX.Element {
  const [project, setProject] = useState<WebsiteProject>(initialWebTemplateData.websiteProject);

  return (
    <div className={styles.sidebarPreview}>
      <WebsiteProjectEditor
        value={project}
        onChange={(nextProject) => {
          setProject(nextProject);
          logToShowcaseConsole({ folderCount: nextProject.folders.length, fileCount: nextProject.files.length }, "Website project updated");
        }}
      />
    </div>
  );
}
