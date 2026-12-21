import { useState } from "react";
import { SidebarNavigation } from "./Navigation";
import { NavigationBar } from "./NavigationBar";
import type { OpsCardNavigationProps } from "./types";
import styles from "../../styles/navigation.module.scss";

/** Application navigation with a toolbar, collapsible sidebar and optional page content. */
export function OpsCardNavigation(props: OpsCardNavigationProps): JSX.Element {
  const { brand, labels, theme, collapsed, onCollapsedChange, topBar, children, className } = props;
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = collapsed ?? internalCollapsed;
  const toggleNavigation = () => {
    const next = !isCollapsed;
    if (collapsed == null) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  return <div className={[styles.navigationLayout, className].filter(Boolean).join(" ")}>
    <NavigationBar {...topBar} brand={brand} labels={labels} theme={theme}
      navigationOpen={!isCollapsed} onToggleNavigation={toggleNavigation} />
    <div className={styles.navigationBody}>
      <SidebarNavigation {...props} collapsed={isCollapsed} />
      {children != null && <main className={styles.navigationContent}>{children}</main>}
    </div>
  </div>;
}
