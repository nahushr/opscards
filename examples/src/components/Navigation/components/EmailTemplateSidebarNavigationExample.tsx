import { useState } from "react";
import { EmailTemplateSidebarNavigation } from "@simplishelf/opscards";
import { emailTemplateSidebarData } from "../data/emailtemplatesidebarnavigation-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function EmailTemplateSidebarNavigationExample(): JSX.Element {
  const [selectedId, setSelectedId] = useState("storefront_order_confirmation");

  return (
    <div style={{ width: "100%", maxWidth: 360, minHeight: 520, padding: 18, background: "#fff" }}>
      <EmailTemplateSidebarNavigation
        data={emailTemplateSidebarData}
        labels={{
          title: "Email & receipt templates",
          navigation: "Email and receipt templates",
          empty: "No templates configured.",
        }}
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedId(id);
          logToShowcaseConsole(`[EmailTemplateSidebarNavigation] selected ${id}`);
        }}
      />
    </div>
  );
}
