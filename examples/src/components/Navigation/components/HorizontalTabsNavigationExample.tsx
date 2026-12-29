import { useState } from "react";
import { HorizontalTabsNavigation } from "@simplishelf/opscards";
import { horizontalTabsNavigationData } from "../data/horizontal-tabs-navigation-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function HorizontalTabsNavigationExample(): JSX.Element {
  const [selectedId, setSelectedId] = useState("profile");

  return (
    <div style={{ width: "100%", padding: 18, background: "#f7faf8" }}>
      <HorizontalTabsNavigation
        tabs={horizontalTabsNavigationData}
        ariaLabel="Company settings"
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedId(id);
          logToShowcaseConsole(`[HorizontalTabsNavigation] selected ${id}`);
        }}
      />
      <div style={{ padding: "20px 14px", color: "#4e6b5d", fontSize: 14 }}>
        Selected section: <strong>{horizontalTabsNavigationData.find((tab) => tab.id === selectedId)?.label}</strong>
      </div>
    </div>
  );
}

