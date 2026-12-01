import React from "react";
import {
  Check as CheckIcon,
} from "@mui/icons-material";
import {
  Box,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { AppMenuItem, AppSelect } from "../../Primitives/inputs";
import { AppPagination } from "../../Primitives/navigation";
import {
  gridPageCountSelector,
  gridPaginationModelSelector,
  gridPaginationRowCountSelector,
  useGridApiContext,
  useGridSelector,
} from "@mui/x-data-grid";
import styles from "../styles/pagination.module.css";
import selectStyles from "../styles/select-menu.module.css";
import { SuperDataGridContext } from "../context/SuperDataGridContext";

const selectMenuProps = {
  classes: { root: selectStyles.menuRoot },
  PaperProps: { className: selectStyles.menuPaper },
  MenuListProps: { className: selectStyles.menuList },
  anchorOrigin: { vertical: "top" as const, horizontal: "left" as const },
  transformOrigin: { vertical: "bottom" as const, horizontal: "left" as const },
};

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100, 500];

const formatRange = (template: string, values: Record<string, number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

export default function SuperDataGridPagination() {
  const gridState = React.useContext(SuperDataGridContext);
  const compactPagination = useMediaQuery("(max-width: 900px)");
  const apiRef = useGridApiContext();
  const paginationModel = useGridSelector(apiRef, gridPaginationModelSelector);
  const pageCount = useGridSelector(apiRef, gridPageCountSelector);
  const rowCount = useGridSelector(apiRef, gridPaginationRowCountSelector);
  const labels = gridState?.labels.pagination;
  const firstRow =
    rowCount === 0 ? 0 : paginationModel.page * paginationModel.pageSize + 1;
  const lastRow = Math.min(
    (paginationModel.page + 1) * paginationModel.pageSize,
    rowCount,
  );

  if (labels == null) return null;

  const paginationTestIdPrefix = gridState?.dataTestId ? `${gridState.dataTestId}-pagination` : "grid-pagination";
  return (
    <Box className={styles.pagination} data-testid={paginationTestIdPrefix}>
      <Box className={styles.pageSizeControls}>
        <Typography variant="body2" className={styles.paginationLabel} data-testid={`${paginationTestIdPrefix}-label`}>
          {labels.rowsPerPage}
        </Typography>
        <AppSelect
          size="small"
          value={paginationModel.pageSize}
          onChange={(event) =>
            apiRef.current.setPageSize(Number(event.target.value))
          }
          inputProps={{ "aria-label": labels.rowsPerPage, "data-testid": `${paginationTestIdPrefix}-select` }}
          className={styles.pageSizeSelect}
          renderValue={(selected) => String(selected)}
          MenuProps={selectMenuProps}
        >
          {(gridState?.pageSizeOptions.length
            ? gridState.pageSizeOptions
            : PAGE_SIZE_OPTIONS
          ).map((pageSize) => (
            <AppMenuItem className={selectStyles.menuItem} key={pageSize} value={pageSize}>
              {pageSize}
              {paginationModel.pageSize === pageSize && <CheckIcon className={selectStyles.checkIcon} />}
            </AppMenuItem>
          ))}
        </AppSelect>
        <Typography variant="body2" className={styles.rowRange} data-testid={`${paginationTestIdPrefix}-range`}>
          {formatRange(labels.rangeTemplate, { first: firstRow, last: lastRow, total: rowCount })}
        </Typography>
      </Box>

      <AppPagination
        className={styles.pages}
        data-testid={`${paginationTestIdPrefix}-pages`}
        count={Math.max(1, pageCount)}
        page={paginationModel.page + 1}
        onChange={(_event, page) => apiRef.current.setPage(page - 1)}
        shape="rounded"
        variant="outlined"
        disabled={rowCount === 0}
        siblingCount={compactPagination ? 0 : 1}
        boundaryCount={1}
        aria-label={labels.pagesAccessibleName}
      />
    </Box>
  );
}
