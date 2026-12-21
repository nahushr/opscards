import { useState } from "react";
import { OpsCardNavigation } from "@simplishelf/opscards";
import { opsCardNavigationProps } from "../data/opscardnavigation-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function OpsCardNavigationExample(): JSX.Element {
  const [activeEntryId, setActiveEntryId] = useState(opsCardNavigationProps.activeEntryId);
  const [page, setPage] = useState<string>();
  const entries = [
    ...opsCardNavigationProps.sections.flatMap(section => section.entries),
    ...(opsCardNavigationProps.footerEntries ?? []),
  ];
  const selected = entries.find(entry => entry.id === activeEntryId);

  return <OpsCardNavigation {...opsCardNavigationProps} activeEntryId={activeEntryId}
    onNavigate={entry => {
      setActiveEntryId(entry.id);
      setPage(undefined);
      logToShowcaseConsole(`[OpsCardNavigation] selected ${entry.label}`);
    }}
    onCollapsedChange={collapsed => logToShowcaseConsole(`[OpsCardNavigation] collapsed: ${collapsed}`)}
    topBar={{
      ...opsCardNavigationProps.topBar,
      onBrandClick: () => { setActiveEntryId("dashboard"); setPage(undefined); },
      onAction: id => {
        setPage(opsCardNavigationProps.topBar?.actions?.find(action => action.id === id)?.label ?? id);
        logToShowcaseConsole(`[OpsCardNavigation] action ${id}`);
      },
      onProfileAction: id => {
        setPage(opsCardNavigationProps.topBar?.profile?.items.find(item => item.id === id)?.label ?? id);
        logToShowcaseConsole(`[OpsCardNavigation] profile action ${id}`);
      },
    }}>
    <section aria-label={page ?? selected?.label}>
      <h2>{page ?? selected?.label ?? "Dashboard"} Page</h2>
      {!page && selected?.count != null && <p>Total {selected.label} · {selected.count}</p>}
    </section>
  </OpsCardNavigation>;
}
