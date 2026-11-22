import { Tooltip, Typography } from "@mui/material";
import type { CSSProperties } from "react";
import { AppButton, AppIconButton } from "../../Primitives/inputs";
import { GridChip } from "../internal";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import type { SuperDataGridLabels, SuperDataGridView } from "../types";
import styles from "../styles/views.module.css";

export interface GridViewsPanelProps {
  labels: SuperDataGridLabels["savedViews"];
  views: readonly SuperDataGridView[];
  selectedViewId: string | null;
  onAdd: () => void;
  onSelect: (view: SuperDataGridView | null) => void;
  onEdit: (view: SuperDataGridView) => void;
  onDelete: (view: SuperDataGridView) => void;
  canAdd?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  /** Show the built-in entry that selects all rows. */
  showAllView?: boolean;
  /** Override the panel's accent color. */
  accentColor?: string;
}

export function GridViewsPanel({
  labels,
  views,
  selectedViewId,
  onAdd,
  onSelect,
  onEdit,
  onDelete,
  canAdd = true,
  canEdit = true,
  canDelete = true,
  showAllView = true,
  accentColor = "#087d70",
}: Readonly<GridViewsPanelProps>) {
  return (
    <aside
      className={`${styles.viewsSidebar} tw:flex tw:h-full tw:w-full tw:flex-col tw:overflow-hidden tw:p-3`}
      aria-label={labels.accessibleName}
      style={{ "--app-primary": accentColor } as CSSProperties}
    >
      <div
        className={`${styles.sidebarHeader} tw:flex tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-slate-200/80 tw:px-1 tw:pb-3 tw:pt-1`}
      >
        <div className={`${styles.sidebarHeading} tw:flex tw:min-w-0 tw:flex-col tw:gap-1`}>
          <span className={`${styles.sidebarEyebrow} tw:text-[10px] tw:font-bold tw:tracking-[0.14em] tw:text-slate-400`}>
            {labels.workspaceLabel}
          </span>
          <Typography className={`${styles.sidebarTitle} tw:text-base tw:font-bold tw:tracking-tight tw:text-slate-900`}>
            {labels.title}
          </Typography>
        </div>
        {canAdd && (
          <Tooltip title={labels.addView}>
            <AppIconButton
              size="small"
              color="primary"
              className={`${styles.addViewButton} tw:h-9 tw:w-9 tw:rounded-xl tw:border tw:border-[#cffafe] tw:bg-white tw:text-[#0e7490] tw:transition-all tw:duration-200 tw:hover:-translate-y-0.5 tw:hover:border-[#0e7490] tw:hover:bg-[#ecfeff] tw:hover:text-[#0e7490] tw:hover:shadow-md`}
              aria-label={labels.addView}
              onClick={onAdd}
            >
              <AddIcon fontSize="small" />
            </AppIconButton>
          </Tooltip>
        )}
      </div>

      <div className={`${styles.viewList} tw:flex tw:min-h-0 tw:flex-1 tw:flex-col tw:gap-2.5 tw:overflow-y-auto tw:pr-1`}>
        {showAllView && <div
          className={`${styles.viewCard} tw:relative tw:flex tw:min-h-[60px] tw:w-full tw:items-stretch tw:justify-between tw:p-2.5 ${selectedViewId === null ? styles.selectedView : ""}`}
        >
          <AppButton
            className={`${styles.viewSelectButton} tw:flex tw:min-h-0 tw:flex-1 tw:items-start tw:justify-start tw:rounded-lg tw:p-0 tw:text-left tw:normal-case tw:text-slate-800 tw:hover:bg-transparent`}
            aria-pressed={selectedViewId === null}
            onClick={() => onSelect(null)}
          >
              <span className={`${styles.viewCardContent} tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:items-start tw:gap-1.5`}>
                <span className={`${styles.viewName} tw:max-w-full tw:truncate tw:text-sm tw:font-semibold tw:tracking-tight tw:text-slate-800`}>
                  {labels.allData}
                </span>
                <GridChip
                  className={styles.viewCount}
                  size="small"
                  label={labels.allRows}
                  tone={selectedViewId === null ? "teal" : "slate"}
                />
            </span>
          </AppButton>
        </div>}

        {views.map((view) => {
          return (
            <div
              key={view.id}
              className={`${styles.viewCard} tw:relative tw:flex tw:min-h-[60px] tw:w-full tw:items-stretch tw:justify-between tw:p-2.5 ${selectedViewId === view.id ? styles.selectedView : ""}`}
            >
              <AppButton
                className={`${styles.viewSelectButton} tw:flex tw:min-h-0 tw:flex-1 tw:items-start tw:justify-start tw:rounded-lg tw:p-0 tw:text-left tw:normal-case tw:text-slate-800 tw:hover:bg-transparent`}
                aria-pressed={selectedViewId === view.id}
                onClick={() => onSelect(view)}
              >
                  <span className={`${styles.viewCardContent} tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:items-start tw:gap-1.5`}>
                    <span className={`${styles.viewName} tw:max-w-full tw:truncate tw:text-sm tw:font-semibold tw:tracking-tight tw:text-slate-800`}>
                      {view.name}
                    </span>
                </span>
              </AppButton>
              {(canEdit || canDelete) && <div className={`${styles.viewActions} tw:flex tw:shrink-0 tw:items-center tw:gap-0.5 tw:opacity-70 tw:transition-opacity tw:duration-150`}>
                {canEdit && (
                <Tooltip title={labels.editTemplate.replace("{viewName}", view.name)}>
                  <AppIconButton
                    size="small"
                    className={`${styles.editViewButton} tw:h-8 tw:w-8 tw:rounded-lg tw:text-[#0e7490] tw:hover:bg-[#ecfeff]`}
                    aria-label={labels.editTemplate.replace("{viewName}", view.name)}
                    onClick={() => onEdit(view)}
                  >
                    <EditOutlinedIcon fontSize="small" />
                  </AppIconButton>
                </Tooltip>
                )}
                {canDelete && (
                <Tooltip title={labels.deleteTemplate.replace("{viewName}", view.name)}>
                  <AppIconButton
                    size="small"
                    className={`${styles.deleteViewButton} tw:h-8 tw:w-8 tw:rounded-lg tw:text-rose-600 tw:hover:bg-rose-50`}
                    aria-label={labels.deleteTemplate.replace("{viewName}", view.name)}
                    onClick={() => onDelete(view)}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </AppIconButton>
                </Tooltip>
                )}
              </div>}
            </div>
          );
        })}

        {views.length === 0 && (
          <Typography className={`${styles.emptyViews} tw:rounded-xl tw:border tw:border-dashed tw:border-slate-300 tw:bg-white/70 tw:px-3 tw:py-4 tw:text-xs tw:leading-relaxed tw:text-slate-500`}>
            {labels.emptyMessage}
          </Typography>
        )}
      </div>
    </aside>
  );
}

export default GridViewsPanel;
