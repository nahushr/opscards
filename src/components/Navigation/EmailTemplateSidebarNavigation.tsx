import styles from "../../styles/navigation.module.scss";

export interface EmailTemplateSidebarNavigationData {
  groups: readonly {
    id: string;
    label: string;
    templates: readonly { id: string; label: string }[];
  }[];
}

export interface EmailTemplateSidebarNavigationProps {
  data: EmailTemplateSidebarNavigationData;
  labels: { title: string; navigation: string; empty: string };
  selectedId: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
  maxHeight?: number | string;
}

/** Plain text template navigation for email and receipt libraries. */
export function EmailTemplateSidebarNavigation({
  data,
  labels,
  selectedId,
  onSelect,
  disabled = false,
  maxHeight = "min(68vh, 640px)",
}: Readonly<EmailTemplateSidebarNavigationProps>): JSX.Element {
  const groups = data.groups.filter((group) => group.templates.length > 0);
  const count = groups.reduce((total, group) => total + group.templates.length, 0);

  return (
    <nav className={styles.templateSidebar} aria-label={labels.navigation}>
      <h2 className={styles.templateSidebarTitle}>{labels.title}</h2>
      {count > 0 ? (
        <div className={styles.templateSidebarScroll} style={{ maxHeight }}>
          {groups.map((group) => (
            <section className={styles.templateSidebarGroup} key={group.id}>
              <h3 className={styles.templateSidebarGroupLabel}>{group.label}</h3>
              <ul className={styles.templateSidebarItems}>
                {group.templates.map((template) => {
                  const selected = template.id === selectedId;
                  return (
                    <li key={template.id}>
                      <button
                        aria-current={selected ? "page" : undefined}
                        className={[
                          styles.templateSidebarItem,
                          selected ? styles.templateSidebarItemSelected : undefined,
                        ].filter(Boolean).join(" ")}
                        disabled={disabled}
                        onClick={() => onSelect(template.id)}
                        type="button"
                      >
                        {template.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className={styles.templateSidebarEmpty}>{labels.empty}</p>
      )}
    </nav>
  );
}
