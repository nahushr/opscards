
import { OpsText } from "../Primitives/typography";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import styles from "../../styles/grid.module.scss";

export interface GridNoRowsOverlayProps {
  hasFilters?: boolean;
  selectedViewName?: string;
  labels?: GridNoRowsOverlayLabels;
  title?: string;
  description?: string;
}

export interface GridNoRowsOverlayLabels {
  eyebrow?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  filteredTitle?: string;
  filteredDescription?: string;
  viewTitleTemplate?: string;
  viewDescriptionTemplate?: string;
}

const interpolate = (template: string | undefined, values: Record<string, string>): string | undefined =>
  template?.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

export function GridNoRowsOverlay({
  hasFilters = false,
  selectedViewName,
  labels,
  title: customTitle,
  description: customDescription,
}: Readonly<GridNoRowsOverlayProps>) {
  const viewTitle = interpolate(labels?.viewTitleTemplate, { viewName: selectedViewName ?? "" });
  const viewDescription = interpolate(labels?.viewDescriptionTemplate, { viewName: selectedViewName ?? "" });
  const title = customTitle ?? (hasFilters
    ? labels?.filteredTitle
    : selectedViewName != null
      ? viewTitle ?? labels?.emptyTitle
      : labels?.emptyTitle);
  const description = customDescription ?? (hasFilters
    ? labels?.filteredDescription
    : selectedViewName != null
      ? viewDescription ?? labels?.emptyDescription
      : labels?.emptyDescription);
  const eyebrow = selectedViewName ?? labels?.eyebrow;

  return (
    <output className={styles.noRowsOverlay}>
      <span className={styles.emptyState}>
        <span aria-hidden="true" className={styles.icon}>
          {hasFilters ? <FilterAltOffOutlinedIcon /> : <InboxOutlinedIcon />}
        </span>
        {eyebrow && <OpsText kind="inherit" component="span" className={styles.eyebrow}>{eyebrow}</OpsText>}
        {title && <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className={styles.title}>{title}</OpsText>}
        {description && <OpsText kind="inherit" component="span" className={styles.description}>{description}</OpsText>}
      </span>
    </output>
  );
}

export default GridNoRowsOverlay;
