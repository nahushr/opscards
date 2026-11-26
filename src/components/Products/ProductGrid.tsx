import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import type { GridColDef, GridPaginationModel, GridRowId, GridSortModel, GridValidRowModel } from "@mui/x-data-grid";
import type { SuperDataGridFilterModel } from "../Tables/types";
import { GridChip, type GridChipItem } from "../Grid/GridChip";
import { OpsPressable } from "../Primitives/inputs";
import { ProductVariantGridDetails, type ProductVariantGridDetailsProps, type ProductVariantGridInfo } from "./ProductVariantGridDetails";
import { ProductGridHtmlChip } from "../Tables/components/cells/ProductGridHtmlChip";
import { StyledDataGrid } from "../Tables/StyledDataGrid";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import styles from "../Tables/styles/product-grid.module.scss";

/** A caller-supplied policy shown in the product terms cell. */
export interface ProductGridPolicy {
  label: string;
  title: string;
  html?: string;
  subtitle?: string;
  tone?: "green" | "amber";
}

/** Caller-supplied chips and policy content for one product. */
export interface ProductGridTerms {
  chips?: readonly GridChipItem[];
  policies?: readonly ProductGridPolicy[];
}

/** Copy and display options for the expandable variant cards. */
export interface ProductGridVariantOptions extends Omit<ProductVariantGridDetailsProps, "product" | "variants" | "imageGalleryLabels"> {
  /** Accessible button copy. Supports {product}. */
  expandLabelTemplate: string;
  /** Accessible button copy. Supports {product}. */
  collapseLabelTemplate: string;
}

export interface ProductGridProps extends EntityGridProps {
  additionalColumns?: GridColDef[];
  /** Supplying these options enables variant expansion for rows with variants. */
  variantDetails?: ProductGridVariantOptions;
  /** Controlled IDs of expanded products; omit to let the grid manage expansion. */
  expandedProductIds?: readonly GridRowId[];
  onExpandedProductIdsChange?: (ids: readonly GridRowId[]) => void;
  /** Receives a serializable snapshot whenever controlled server query state changes. */
  onServerRequest?: (request: ProductGridServerRequest) => void;
}

export interface ProductGridServerRequest {
  viewId: string | null;
  filterModel: SuperDataGridFilterModel | null;
  paginationModel: GridPaginationModel | null;
  sortModel: GridSortModel;
  includeDeleted: boolean;
}

interface DetailRow extends GridValidRowModel {
  id: string;
  __productGridDetail: true;
  parentProduct: GridValidRowModel;
}

export const defaultProductGridMinimumWidth = 1860;

/** Minimum content width used by embedded product grids with horizontal overflow. */
export function getProductGridMinimumWidth(columns?: readonly GridColDef[]): number {
  if (!columns?.length) return defaultProductGridMinimumWidth;

  const configuredColumnsWidth = columns
    .reduce((width, column) => width + Math.max(column.width ?? 0, column.minWidth ?? 50), 0);

  return Math.max(defaultProductGridMinimumWidth, configuredColumnsWidth);
}

const isDetailRow = (row: GridValidRowModel): row is DetailRow => row.__productGridDetail === true;
const getVariants = (row: GridValidRowModel): ProductVariantGridInfo[] =>
  (row.variants ?? row.product?.variants ?? []) as ProductVariantGridInfo[];
const getProductTitle = (row: GridValidRowModel): string =>
  String(row.title ?? row.productDetails?.title ?? row.product?.title ?? "");
const autoRowHeight = () => "auto" as const;

/** Product catalog grid with content-sized rows and expandable OpsCards variant details. */
export const ProductGrid = forwardRef<HTMLDivElement, ProductGridProps>(function ProductGrid(
  {
    rows = [],
    columns,
    additionalColumns,
    labels,
    imageGalleryLabels,
    variantDetails,
    expandedProductIds,
    onExpandedProductIdsChange,
    checkboxSelection = false,
    gridKey,
    minHeight = 470,
    columnTypes,
    columnOptions,
    getRowId,
    getRowHeight,
    getEstimatedRowHeight,
    getRowClassName,
    isRowSelectable,
    showToolbar = true,
    showActionsColumn = true,
    dataTestId,
    defaultViewsOpen = true,
    autoSizeColumns = false,
    onServerRequest,
    onSelectedViewChange,
    selectedViewId,
    className,
    ...props
  },
  ref,
) {
  const [internalExpanded, setInternalExpanded] = useState<readonly GridRowId[]>([]);
  const [internalSelectedViewId, setInternalSelectedViewId] = useState<string | null>(null);
  const requestCallback = useRef(onServerRequest);
  requestCallback.current = onServerRequest;
  const effectiveViewId = selectedViewId === undefined ? internalSelectedViewId : selectedViewId;
  const request = useMemo<ProductGridServerRequest>(() => ({
    viewId: effectiveViewId,
    // When a viewId is selected, ignore ad-hoc filterModel and filter strictly by the view while keeping pagination.
    filterModel: effectiveViewId ? null : props.filterModel ?? null,
    paginationModel: props.paginationModel ?? null,
    sortModel: props.sortModel ?? [],
    includeDeleted: props.includeDeleted ?? false,
  }), [effectiveViewId, props.filterModel, props.paginationModel, props.sortModel, props.includeDeleted]);
  useEffect(() => { requestCallback.current?.(request); }, [request]);
  const expanded = expandedProductIds ?? internalExpanded;
  const expandedSet = useMemo(() => new Set(expanded), [expanded]);
  const resolveProductId = useCallback((row: GridValidRowModel): GridRowId =>
    getRowId?.(row) ?? row.id ?? row.productId ?? row.product?.productId, [getRowId]);

  const toggle = useCallback((id: GridRowId) => {
    const next = expandedSet.has(id) ? expanded.filter(item => item !== id) : [...expanded, id];
    if (expandedProductIds == null) setInternalExpanded(next);
    onExpandedProductIdsChange?.(next);
  }, [expanded, expandedProductIds, expandedSet, onExpandedProductIdsChange]);

  const visibleRows = useMemo(() => rows.flatMap((row) => {
    const id = resolveProductId(row);
    if (!variantDetails || id == null || !expandedSet.has(id) || getVariants(row).length === 0) return [row];
    return [row, { id: `product-variant-details-${String(id)}`, __productGridDetail: true, parentProduct: row } as DetailRow];
  }), [rows, resolveProductId, variantDetails, expandedSet]);

  const gridColumns = useMemo<GridColDef[]>(() => {
    const standard: GridColDef[] = columns ?? [
      { field: "productDetails", flex: 2.6, minWidth: 370, sortable: false },
      { field: "taxCategory", flex: 1.2, minWidth: 160 },
      { field: "tags", flex: 1.2, minWidth: 210, sortable: false },
      {
        field: "orderWarrantyReturns", flex: 1.9, minWidth: 440, sortable: false,
        renderCell: ({ row }) => {
          const terms = row.orderWarrantyReturns as ProductGridTerms | undefined;
          if (!terms) return null;
          return <div className={styles.terms}>
            {terms.chips?.length ? <GridChip kind="list" items={terms.chips} /> : null}
            {terms.policies?.length ? <div className={styles.policies}>
              {terms.policies.map((policy, index) => <ProductGridHtmlChip key={`${policy.label}-${index}`} {...policy} labels={labels.cells.productHtml} testId={`product-policy-${String(row.id)}-${index}`} />)}
            </div> : null}
          </div>;
        },
      },
      { field: "createdByUserInfo", flex: 1.2, minWidth: 360 },
      { field: "actions", flex: 1.2, minWidth: 260, sortable: false, filterable: false },
    ];
    const base = additionalColumns?.length ? [...standard.filter(column => column.field !== "actions"), ...additionalColumns, ...standard.filter(column => column.field === "actions")] : standard;
    if (!variantDetails) return base;
    const expander: GridColDef = {
      field: "variantDetails", headerName: "", width: 52, minWidth: 52, maxWidth: 52,
      sortable: false, filterable: false, hideable: false, align: "center", headerAlign: "center",
      colSpan: (_value, row) => isDetailRow(row) ? base.length + 1 : 1,
      renderCell: ({ row }) => {
        if (isDetailRow(row)) {
          const { expandLabelTemplate: _expand, collapseLabelTemplate: _collapse, ...detailsProps } = variantDetails;
          return <div className={`${styles.detailContent} ${checkboxSelection ? styles.detailContentWithSelection : styles.detailContentWithoutSelection}`}>
            <ProductVariantGridDetails {...detailsProps} imageGalleryLabels={imageGalleryLabels} product={row.parentProduct} variants={getVariants(row.parentProduct)} />
          </div>;
        }
        const id = resolveProductId(row);
        const isExpanded = expandedSet.has(id);
        const title = getProductTitle(row);
        const label = (isExpanded ? variantDetails.collapseLabelTemplate : variantDetails.expandLabelTemplate).replace(/\{product\}/g, title);
        return <OpsPressable
          type="button"
          className={styles.expander}
          aria-label={label}
          aria-expanded={isExpanded}
          disabled={id == null || getVariants(row).length === 0}
          onClick={(event) => { event.stopPropagation(); toggle(id); }}
        >{isExpanded ? <RemoveIcon fontSize="small" /> : <AddIcon fontSize="small" />}</OpsPressable>;
      },
    };
    return [expander, ...base];
  }, [additionalColumns, checkboxSelection, columns, expandedSet, imageGalleryLabels, labels.cells.productHtml, resolveProductId, toggle, variantDetails]);

  return <StyledDataGrid
    {...props}
    ref={ref}
    className={`${styles.productGrid} ${className ?? ""}`.trim()}
    rows={visibleRows}
    columns={gridColumns.map(column => ({ ...column, headerName: column.headerName ?? labels.columns[`products.${column.field}`] }))}
    labels={labels}
    imageGalleryLabels={imageGalleryLabels}
    checkboxSelection={checkboxSelection}
    gridKey={gridKey ?? "opscards-tables-products"}
    minHeight={minHeight}
    showToolbar={showToolbar}
    showActionsColumn={showActionsColumn}
    dataTestId={dataTestId ?? "opscards-products-grid"}
    defaultViewsOpen={defaultViewsOpen}
    autoSizeColumns={autoSizeColumns}
    selectedViewId={selectedViewId}
    onSelectedViewChange={id => { if (selectedViewId === undefined) setInternalSelectedViewId(id); onSelectedViewChange?.(id); }}
    columnTypes={{ productDetails: "productDetails", taxCategory: "badge", tags: "badgeList", createdByUserInfo: "audit", actions: "actions", ...columnTypes }}
    columnOptions={{ productDetails: { productDetails: { imageSize: 72, showImage: true, showTitle: true, showCategories: true, showBrand: true } }, createdByUserInfo: { audit: { showAvatar: true } }, ...columnOptions }}
    getRowId={row => isDetailRow(row) ? row.id : resolveProductId(row)}
    getRowHeight={params => isDetailRow(params.model) ? "auto" : getRowHeight?.(params) ?? autoRowHeight()}
    getEstimatedRowHeight={params => {
      if (getEstimatedRowHeight) return getEstimatedRowHeight(params);
      if (isDetailRow(params.model)) {
        // Auto-height rows are virtualized. Estimate from the nested variant count
        // to avoid a large first-scroll remeasurement when several cards are open.
        return Math.max(320, getVariants(params.model.parentProduct).length * 210 + 24);
      }
      return 140;
    }}
    getRowClassName={params => [isDetailRow(params.row) ? styles.detailRow : "", getRowClassName?.(params) ?? ""].filter(Boolean).join(" ")}
    isRowSelectable={params => !isDetailRow(params.row) && (isRowSelectable?.(params) ?? true)}
    hideCheckboxForUnselectableRows
  />;
});

ProductGrid.displayName = "ProductGrid";
