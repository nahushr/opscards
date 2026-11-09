
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import styles from "../../styles/grid.module.scss";

export interface GridNoRowsOverlayProps {
  hasFilters?: boolean;
  selectedViewName?: string;
  title?: string;
  description?: string;
}

export function GridNoRowsOverlay({
  hasFilters = false,
  selectedViewName,
  title: customTitle,
  description: customDescription,
}: Readonly<GridNoRowsOverlayProps>) {
  const title =
    customTitle ??
    (hasFilters
      ? "No rows match these filters"
      : selectedViewName != null
        ? "Nothing in this view yet"
        : "No rows to display");

  const description =
    customDescription ??
    (hasFilters
      ? "These conditions returned no results. Adjust or clear the filters to bring matching records back."
      : selectedViewName != null
        ? `“${selectedViewName}” currently has no matching records. Choose another view or adjust its conditions.`
        : "There are no records to show right now. When data is available, it will appear here.");

  return (
    <output className={styles.overlay}>
      <span className={styles.emptyState}>
        <span aria-hidden="true" className={styles.icon}>
          {hasFilters ? <FilterAltOffOutlinedIcon /> : <InboxOutlinedIcon />}
        </span>
        <span className={styles.eyebrow}>
          {selectedViewName != null ? selectedViewName : "GRID STATUS"}
        </span>
        <strong className={styles.title}>{title}</strong>
        <span className={styles.description}>{description}</span>
      </span>
    </output>
  );
}

export default GridNoRowsOverlay;
