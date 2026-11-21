import { useContext } from "react";
import { GridNoRowsOverlay } from "../internal";
import { SuperDataGridContext } from "../context/SuperDataGridContext";

export default function SuperDataGridNoRowsOverlay() {
  const gridState = useContext(SuperDataGridContext);
  const hasFilters = gridState?.filterModel.items.some(
    (filter) => filter.field !== "" && filter.operator !== "",
  ) ?? false;
  const selectedView = gridState?.views.find(
    (view) => view.id === gridState.selectedViewId,
  );
  const labels = gridState?.labels.noRows;
  if (labels == null) return null;
  const title = hasFilters
    ? labels.filteredTitle
    : selectedView != null
      ? labels.savedViewTitle
      : labels.emptyTitle;
  const description = hasFilters
    ? labels.filteredDescription
    : selectedView != null
      ? labels.savedViewDescriptionTemplate.replace("{viewName}", selectedView.name)
      : labels.emptyDescription;

  return (
    <GridNoRowsOverlay
      hasFilters={hasFilters}
      selectedViewName={selectedView?.name}
      title={title}
      description={description}
    />
  );
}
