import { useState } from "react";
import { OpsCardFeatureSidebar } from "@simplishelf/opscards";
import { opsCardFeatureSidebarProps } from "../data/opscard-feature-sidebar-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function OpsCardFeatureSidebarExample(): JSX.Element {
  const [activeEntryId, setActiveEntryId] = useState(opsCardFeatureSidebarProps.activeEntryId);
  const [quickLinks, setQuickLinks] = useState(opsCardFeatureSidebarProps.quickLinks);

  return (
    <div style={{ width: 280, maxWidth: "100%", height: "min(760px, 75vh)", minHeight: 520, overflow: "hidden", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10 }}>
      <OpsCardFeatureSidebar
        {...opsCardFeatureSidebarProps}
        activeEntryId={activeEntryId}
        quickLinks={quickLinks}
        onNavigate={(entry) => {
          setActiveEntryId(entry.id);
          setQuickLinks(entry.id === "Navigation" ? opsCardFeatureSidebarProps.quickLinks : []);
          logToShowcaseConsole(`[OpsCardFeatureSidebar] selected ${entry.label}`);
        }}
        onQuickLinkNavigate={(link) => logToShowcaseConsole(`[OpsCardFeatureSidebar] quick link ${link.label}`)}
      />
    </div>
  );
}
