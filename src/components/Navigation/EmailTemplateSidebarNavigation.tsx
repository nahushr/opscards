import { GroupedChoiceListInput } from "@simplishelf/polyform";
import { PolyFormContentCard } from "../Content/PolyFormCards";
import styles from "../../styles/navigation.module.scss";

export interface EmailTemplateSidebarNavigationData {
  groups: Array<{
    id: string;
    label: string;
    templates: Array<{ id: string; label: string }>;
  }>;
}

export interface EmailTemplateSidebarNavigationProps {
  data: EmailTemplateSidebarNavigationData;
  labels: { title: string; navigation: string; empty: string };
  selectedId: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
  maxHeight?: number | string;
}

/** A compact, grouped template library for selecting an email or receipt template. */
export function EmailTemplateSidebarNavigation({
  data, labels, selectedId, onSelect, disabled, maxHeight,
}: EmailTemplateSidebarNavigationProps): JSX.Element {
  const groups = data.groups.filter(group => group.templates.length > 0);
  const count = groups.reduce((total, group) => total + group.templates.length, 0);

  return <aside className={styles.templateSidebar}>
    <PolyFormContentCard title={labels.title} badge={count}>
      {count > 0 ? <div className={styles.templateSidebarScroll} style={{ maxHeight }}>
        <GroupedChoiceListInput
          className={styles.templateSidebarList}
          groups={groups.map(group => ({
            label: group.label,
            options: group.templates.map(template => ({ value: template.id, label: template.label })),
          }))}
          value={selectedId}
          onChange={onSelect}
          ariaLabel={labels.navigation}
          disabled={disabled}
        />
      </div> : <p className={styles.templateSidebarEmpty}>{labels.empty}</p>}
    </PolyFormContentCard>
  </aside>;
}
