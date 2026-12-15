import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Collapse from "@mui/material/Collapse";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import RemoveIcon from "@mui/icons-material/Remove";
import { type GridColDef, type GridRowId, type GridValidRowModel } from "@mui/x-data-grid";
import type { SuperDataGridFilterField } from "../Tables/types";
import { GridChip } from "../Grid/GridChip";
import { AppButton } from "../Primitives";
import { OpsPressable } from "../Primitives/inputs";
import { ProductVariantGridDetails, type ProductVariantGridInfo } from "./ProductVariantGridDetails";
import { ProductGridHtmlChip } from "../Tables/components/cells/ProductGridHtmlChip";
import { StyledDataGrid } from "../Tables/StyledDataGrid";
import {
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_SUPER_DATA_GRID_LABELS,
} from "../Tables/defaultGridLabels";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import { useServerGridController } from "../Tables/grids/useServerGridController";
import styles from "../Tables/styles/product-grid.module.scss";

export type {
  ProductGridPolicy,
  ProductGridTerms,
  ProductGridVariantOptions,
  ProductGridServerRequest,
} from "./productTypes";
import type {
  OpsExpandableGridConfig,
  OpsGridColumnsConfig,
} from "../../models";
import type {
  ProductGridTerms,
  ProductGridVariantOptions,
  ProductGridServerRequest,
} from "./productTypes";

export const PRODUCT_GRID_COLUMNS = {
  PRODUCT_DETAILS: "productDetails",
  TAX_CATEGORY: "taxCategory",
  TAGS: "tags",
  ORDER_WARRANTY_RETURNS: "orderWarrantyReturns",
  CREATED_BY_USER_INFO: "createdByUserInfo",
  ACTIONS: "actions",
} as const;

export type ProductGridColumn = typeof PRODUCT_GRID_COLUMNS[keyof typeof PRODUCT_GRID_COLUMNS];

export type ProductGridColumnsConfig = OpsGridColumnsConfig<ProductGridColumn>;

export interface ProductGridVariantsConfig extends OpsExpandableGridConfig {
  details?: ProductGridVariantOptions;
}

export interface ProductGridProps extends EntityGridProps {
  /** Grouped column visibility & additional columns configuration. */
  columnsConfig?: ProductGridColumnsConfig;
  /** Grouped variant expansion configuration. */
  variants?: ProductGridVariantsConfig;
  additionalColumns?: GridColDef[];
  /** Strongly-typed list of standard columns to display. */
  visibleColumns?: readonly ProductGridColumn[];
  /** Enables the built-in `+` variant expander column (default: true). */
  showVariantExpander?: boolean;
  /** Supplying these options customizes variant expansion for rows with variants. */
  variantDetails?: ProductGridVariantOptions;
  /** Controlled IDs of expanded products; omit to let the grid manage expansion. */
  expandedProductIds?: readonly GridRowId[];
  onExpandedProductIdsChange?: (ids: readonly GridRowId[]) => void;
  /** Receives a serializable snapshot whenever controlled server query state changes. */
  onServerRequest?: (request: ProductGridServerRequest) => void;
  /** Optional built-in header action callbacks rendered with the standard teal ProductGrid styling. */
  onAddProduct?: () => void;
  onImportProducts?: () => void;
  addProductLabel?: string;
  importProductsLabel?: string;
}

const PRODUCT_GRID_ACTION_BUTTON_STYLE = {
  color: "#087d70",
  borderColor: "#087d70",
  borderRadius: 2,
  boxShadow: "none",
  textTransform: "none",
  "&:hover": { backgroundColor: "#eef8f3", borderColor: "#066a60", boxShadow: "none" },
} as const;

const PRODUCT_GRID_FILLED_ACTION_STYLE = {
  ...PRODUCT_GRID_ACTION_BUTTON_STYLE,
  color: "#fff",
  backgroundColor: "#087d70",
  "&:hover": { backgroundColor: "#066a60", boxShadow: "none" },
} as const;

interface DetailRow extends GridValidRowModel {
  id: string;
  __productGridDetail: true;
  __productGridClosing: boolean;
  parentProduct: GridValidRowModel;
}

interface ClosingProductRow {
  exited: boolean;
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

const DEFAULT_VARIANT_DETAILS: ProductGridVariantOptions = {
  expandLabelTemplate: "Expand variants for {product}",
  collapseLabelTemplate: "Collapse variants for {product}",
  productItemLabels: {
    emptyValue: "—",
    defaultCurrency: "USD",
    dateLocale: "en-US",
    variantTemplate: "Variant {index}",
    skuTemplate: "SKU: {sku}",
    skuLabel: "SKU",
    upcLabel: "UPC",
    dimensionsTemplate: "{length} × {breadth} × {height} {unit}",
    dimensionsUnit: "cm",
    weightTemplate: "{weight} {unit}",
    weightUnit: "kg",
    hsCodeLabel: "HS code",
    hazardousLabel: "Hazardous",
    alcoholLabel: "Alcohol",
    modifiedLabel: "Modified",
    standardConditionLabel: "Standard",
    pricingTitle: "Pricing",
    discountPercentTemplate: "{percent}% off",
    discountAmountTemplate: "{amount} off",
    availabilityTitle: "Availability",
    availableLabel: "Available",
    expiryLabel: "Expires",
    stockTitle: "Stock",
    notStockedPlaceholder: "Not stocked",
    unitSingular: "unit",
    unitPlural: "units",
    quantityTemplate: "{quantity} {unit}",
    locationNameTemplate: "Location #{id}",
    imageFallbackInitial: "P",
    conditionLabels: {
      NEW: "New",
      NEW_WITH_TAGS: "New with tags",
      LIKE_NEW: "Like new",
      REFURBISHED: "Refurbished",
      USED_WITH_DEFECTS: "Used with defects",
    },
  },
  locationLabels: {
    title: "Inventory",
    locationSingular: "location",
    locationPlural: "locations",
    productSingular: "product",
    productPlural: "products",
    packageSingular: "package",
    packagePlural: "packages",
    productsLabel: "Products",
    packagesLabel: "Packages",
    unavailableProductSummary: "Product count unavailable",
    incompletePackageSummary: "Package count incomplete",
    unknownCount: "—",
    emptyText: "No locations assigned",
    summarySeparator: " · ",
    inventoryAriaLabel: "Inventory",
    dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
    productCountAtLocationAriaLabel: "{count} products at {location}",
    unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
    packageCountAtLocationAriaLabel: "{count} packages at {location}",
  },
};

/** Canonical product + nested variant/stock/audit filter fields matching ProductFilterQueryBuilder. */
export const DEFAULT_PRODUCT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "productDetails", headerName: "Product Details", type: "string" },
  { field: "productDetails.title", headerName: "Product Details · Title", type: "string", parentField: "productDetails", nestedPath: "title" },
  { field: "productDetails.brand", headerName: "Product Details · Brand", type: "string", parentField: "productDetails", nestedPath: "brand" },
  { field: "productDetails.sku", headerName: "Product Details · SKU", type: "string", parentField: "productDetails", nestedPath: "sku" },
  { field: "productDetails.category", headerName: "Product Details · Category", type: "string", parentField: "productDetails", nestedPath: "category" },
  { field: "productId", headerName: "Product ID", type: "number" },
  { field: "title", headerName: "Title", type: "string" },
  { field: "brand", headerName: "Brand", type: "string" },
  { field: "sku", headerName: "SKU", type: "string" },
  { field: "category", headerName: "Category", type: "string" },
  { field: "categoryId", headerName: "Category ID", type: "number" },
  { field: "taxCategory", headerName: "Tax Category", type: "string" },
  { field: "tags", headerName: "Tags", type: "list" },
  { field: "isFragile", headerName: "Tags · Fragile", type: "boolean", parentField: "tags", nestedPath: "isFragile" },
  { field: "requiresShipping", headerName: "Tags · Requires Shipping", type: "boolean", parentField: "tags", nestedPath: "requiresShipping" },
  { field: "isHazardous", headerName: "Tags · Hazardous", type: "boolean", parentField: "tags", nestedPath: "isHazardous" },
  { field: "isAlcohol", headerName: "Tags · Alcohol", type: "boolean", parentField: "tags", nestedPath: "isAlcohol" },
  { field: "orderWarrantyReturns", headerName: "Product Terms", type: "string" },
  { field: "minOrderQuantity", headerName: "Product Terms · Min Order Qty", type: "number", parentField: "orderWarrantyReturns", nestedPath: "minOrderQuantity" },
  { field: "maxOrderQuantity", headerName: "Product Terms · Max Order Qty", type: "number", parentField: "orderWarrantyReturns", nestedPath: "maxOrderQuantity" },
  { field: "returnWindowDays", headerName: "Product Terms · Return Window (days)", type: "number", parentField: "orderWarrantyReturns", nestedPath: "returnWindowDays" },
  { field: "warrantyInformation", headerName: "Product Terms · Warranty Information", type: "string", parentField: "orderWarrantyReturns", nestedPath: "warrantyInformation" },
  { field: "returnPolicy", headerName: "Product Terms · Return Policy", type: "string", parentField: "orderWarrantyReturns", nestedPath: "returnPolicy" },
  { field: "createdByUserInfo", headerName: "Created By", type: "string" },
  { field: "createdByUserInfo.firstName", headerName: "Created By · First Name", type: "string", parentField: "createdByUserInfo", nestedPath: "firstName" },
  { field: "createdByUserInfo.lastName", headerName: "Created By · Last Name", type: "string", parentField: "createdByUserInfo", nestedPath: "lastName" },
  { field: "createdByUserInfo.email", headerName: "Created By · Email", type: "string", parentField: "createdByUserInfo", nestedPath: "email" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
  { field: "variants.sizeLabel", headerName: "Variant · Size", type: "string", parentField: "variants", nestedPath: "sizeLabel" },
  { field: "variants.colorLabel", headerName: "Variant · Color Label", type: "string", parentField: "variants", nestedPath: "colorLabel" },
  { field: "variants.color", headerName: "Variant · Color", type: "string", parentField: "variants", nestedPath: "color" },
  { field: "variants.packagingLabel", headerName: "Variant · Packaging", type: "string", parentField: "variants", nestedPath: "packagingLabel" },
  { field: "variants.packageType", headerName: "Variant · Package Type", type: "string", parentField: "variants", nestedPath: "packageType" },
  { field: "variants.sku", headerName: "Specifications · SKU", type: "string", parentField: "variants", nestedPath: "sku" },
  { field: "variants.upc", headerName: "Specifications · UPC", type: "string", parentField: "variants", nestedPath: "upc" },
  { field: "variants.model", headerName: "Specifications · Model", type: "string", parentField: "variants", nestedPath: "model" },
  { field: "variants.certificate", headerName: "Specifications · Certificate", type: "string", parentField: "variants", nestedPath: "certificate" },
  { field: "variants.hsCode", headerName: "Specifications · HS Code", type: "string", parentField: "variants", nestedPath: "hsCode" },
  { field: "variants.countryOfManufacture", headerName: "Specifications · Country", type: "string", parentField: "variants", nestedPath: "countryOfManufacture" },
  { field: "variants.length", headerName: "Specifications · Length", type: "number", parentField: "variants", nestedPath: "length" },
  { field: "variants.breadth", headerName: "Specifications · Breadth", type: "number", parentField: "variants", nestedPath: "breadth" },
  { field: "variants.height", headerName: "Specifications · Height", type: "number", parentField: "variants", nestedPath: "height" },
  { field: "variants.weightKgs", headerName: "Specifications · Weight (kg)", type: "number", parentField: "variants", nestedPath: "weightKgs" },
  { field: "variants.price", headerName: "Pricing · List Price", type: "number", parentField: "variants", nestedPath: "price" },
  { field: "variants.currentPrice", headerName: "Pricing · Current Price", type: "number", parentField: "variants", nestedPath: "currentPrice" },
  { field: "variants.discount", headerName: "Pricing · Discount", type: "number", parentField: "variants", nestedPath: "discount" },
  { field: "variants.isDiscountPercent", headerName: "Pricing · Percentage Discount", type: "boolean", parentField: "variants", nestedPath: "isDiscountPercent" },
  { field: "variants.currency", headerName: "Pricing · Currency", type: "string", parentField: "variants", nestedPath: "currency" },
  { field: "variants.pickupLocationId", headerName: "Pickup Stock · Location ID", type: "number", parentField: "variants", nestedPath: "pickupLocationId" },
  { field: "variants.availableStock", headerName: "Pickup Stock · Units at a Location", type: "number", parentField: "variants", nestedPath: "availableStock" },
  { field: "variants.pickupLocationCount", headerName: "Pickup Stock · Location Count", type: "number", parentField: "variants", nestedPath: "pickupLocationCount" },
  { field: "variants.totalPickupStock", headerName: "Pickup Stock · Total Units", type: "number", parentField: "variants", nestedPath: "totalPickupStock" },
  { field: "variants.pickupAddressNickName", headerName: "Pickup Stock · Location Name", type: "string", parentField: "variants", nestedPath: "pickupAddressNickName" },
  { field: "variants.itemAvailableFrom", headerName: "Availability · Available From", type: "dateTime", parentField: "variants", nestedPath: "itemAvailableFrom" },
  { field: "variants.expiryDate", headerName: "Availability · Expiry Date", type: "date", parentField: "variants", nestedPath: "expiryDate" },
  { field: "variants.dateOfManufacture", headerName: "Availability · Date of Manufacture", type: "date", parentField: "variants", nestedPath: "dateOfManufacture" },
  { field: "variants.condition", headerName: "Compliance · Condition", type: "string", parentField: "variants", nestedPath: "condition" },
  { field: "variants.itemModified", headerName: "Compliance · Modified Item", type: "boolean", parentField: "variants", nestedPath: "itemModified" },
  { field: "variants.isAlcohol", headerName: "Compliance · Alcohol", type: "boolean", parentField: "variants", nestedPath: "isAlcohol" },
  { field: "variants.isHazardous", headerName: "Compliance · Hazardous", type: "boolean", parentField: "variants", nestedPath: "isHazardous" },
];

/** Product catalog grid with content-sized rows and expandable OpsCards variant details. */
export const ProductGrid = forwardRef<HTMLDivElement, ProductGridProps>(function ProductGrid(
  {
    rows = [],
    columns,
    columnsConfig,
    variants,
    visibleColumns: suppliedVisibleColumns,
    additionalColumns: suppliedAdditionalColumns,
    labels = DEFAULT_SUPER_DATA_GRID_LABELS,
    imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
    showVariantExpander: suppliedShowVariantExpander = true,
    variantDetails: suppliedVariantDetails,
    expandedProductIds: suppliedExpandedProductIds,
    onExpandedProductIdsChange: suppliedOnExpandedProductIdsChange,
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
    onAddProduct,
    onImportProducts,
    addProductLabel = "Add Product",
    importProductsLabel = "Import Products",
    className,
    ...props
  },
  ref,
) {
  const visibleColumns = columnsConfig?.visibleColumns ?? suppliedVisibleColumns;
  const additionalColumns = columnsConfig?.additionalColumns ?? suppliedAdditionalColumns;
  const showVariantExpander = variants?.showExpander ?? suppliedShowVariantExpander;
  const variantDetails = variants?.details ?? suppliedVariantDetails;
  const expandedProductIds = variants?.expandedIds ?? suppliedExpandedProductIds;
  const onExpandedProductIdsChange = variants?.onExpandedIdsChange ?? suppliedOnExpandedProductIdsChange;

  const [internalExpanded, setInternalExpanded] = useState<readonly GridRowId[]>([]);
  const serverGrid = useServerGridController({
    rows,
    rowCount: props.rowCount,
    loading: props.loading,
    defaultPageSize: props.gridPreferenceDefaultPageSize ?? 25,
    paginationModel: props.paginationModel,
    onPaginationModelChange: props.onPaginationModelChange,
    filterModel: props.filterModel,
    onFilterModelChange: props.onFilterModelChange,
    sortModel: props.sortModel,
    onSortModelChange: props.onSortModelChange,
    includeDeleted: props.includeDeleted,
    onIncludeDeletedChange: props.onIncludeDeletedChange,
    selectedViewId,
    onSelectedViewChange,
    paginationMode: props.paginationMode,
    filterMode: props.filterMode,
    sortingMode: props.sortingMode,
    fetchData: props.fetchData,
    endpoints: props.endpoints,
    dataSource: props.dataSource,
    onServerRequest: (request) => onServerRequest?.({
      viewId: request.viewId ?? null,
      filterModel: request.filterModel ?? null,
      paginationModel: request.paginationModel ?? null,
      sortModel: request.sortModel ?? [],
      includeDeleted: request.includeDeleted ?? false,
    }),
  });

  const expanded = expandedProductIds ?? internalExpanded;
  const expandedSet = useMemo(() => new Set(expanded), [expanded]);
  const sourceRows = serverGrid.rows;
  const [closingRows, setClosingRows] = useState<ReadonlyMap<GridRowId, ClosingProductRow>>(() => new Map());
  const closingRowsRef = useRef(closingRows);
  closingRowsRef.current = closingRows;
  const resolveProductId = useCallback((row: GridValidRowModel): GridRowId =>
    getRowId?.(row) ?? row.id ?? row.productId ?? row.product?.productId, [getRowId]);

  const toggle = useCallback((id: GridRowId) => {
    const isExpanded = expandedSet.has(id) && !closingRows.has(id);
    const next = isExpanded
      ? expanded.filter(item => item !== id)
      : expandedSet.has(id)
        ? expanded
        : [...expanded, id];

    if (isExpanded) {
      const parentProduct = sourceRows.find(row => resolveProductId(row) === id);
      if (parentProduct) setClosingRows(current => new Map(current).set(id, { exited: false }));
    } else if (closingRows.has(id)) {
      setClosingRows(current => {
        if (!current.has(id)) return current;
        const nextClosingRows = new Map(current);
        nextClosingRows.delete(id);
        return nextClosingRows;
      });
    }

    if (expandedProductIds == null) setInternalExpanded(next);
    onExpandedProductIdsChange?.(next);
  }, [closingRows, expanded, expandedProductIds, expandedSet, onExpandedProductIdsChange, resolveProductId, sourceRows]);

  const expandedSetRef = useRef(expandedSet);
  expandedSetRef.current = expandedSet;
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;
  const finishClose = useCallback((id: GridRowId) => {
    setClosingRows(current => {
      const closingRow = current.get(id);
      if (!closingRow) return current;
      const nextClosingRows = new Map(current);
      if (expandedSetRef.current.has(id)) {
        nextClosingRows.set(id, { ...closingRow, exited: true });
      } else {
        nextClosingRows.delete(id);
      }
      return nextClosingRows;
    });
  }, []);
  const finishCloseRef = useRef(finishClose);
  finishCloseRef.current = finishClose;

  const previousExpandedSetRef = useRef(expandedSet);
  useEffect(() => {
    const completedCloseIds = [...closingRows]
      .filter(([id, closingRow]) => closingRow.exited && !expandedSet.has(id))
      .map(([id]) => id);
    const removedIds = [...previousExpandedSetRef.current].filter(id => !expandedSet.has(id) && !closingRows.has(id));
    previousExpandedSetRef.current = expandedSet;
    if (!removedIds.length && !completedCloseIds.length) return;

    setClosingRows(current => {
      const nextClosingRows = new Map(current);
      completedCloseIds.forEach(id => nextClosingRows.delete(id));
      removedIds.forEach(id => {
        const parentProduct = sourceRows.find(row => resolveProductId(row) === id);
        if (parentProduct) nextClosingRows.set(id, { exited: false });
      });
      return nextClosingRows;
    });
  }, [closingRows, expandedSet, resolveProductId, sourceRows]);

  const effectiveVariantDetails = showVariantExpander ? (variantDetails ?? DEFAULT_VARIANT_DETAILS) : undefined;
  const visibleRows = useMemo(() => sourceRows.flatMap((row) => {
    const id = resolveProductId(row);
    const isClosing = id != null && closingRows.has(id);
    if (!effectiveVariantDetails || id == null || (!expandedSet.has(id) && !isClosing) || getVariants(row).length === 0) return [row];
    return [row, {
      id: `product-variant-details-${String(id)}`,
      __productGridDetail: true,
      __productGridClosing: isClosing,
      parentProduct: row,
    } as DetailRow];
  }), [sourceRows, resolveProductId, effectiveVariantDetails, expandedSet, closingRows]);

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
          return <div className={styles.terms} data-testid={`${dataTestId ?? "opscards-products-grid"}-terms-${String(row.id)}`} data-test-id={`${dataTestId ?? "opscards-products-grid"}-terms-${String(row.id)}`}>
            {terms.chips?.length ? <GridChip kind="list" items={terms.chips} /> : null}
            {terms.policies?.length ? <div className={styles.policies}>
              {terms.policies.map((policy, index) => <ProductGridHtmlChip key={`${policy.label}-${index}`} {...policy} labels={labels.cells.productHtml} testId={`${dataTestId ?? "opscards-products-grid"}-policy-${String(row.id)}-${index}`} />)}
            </div> : null}
          </div>;
        },
      },
      { field: "createdByUserInfo", flex: 1.2, minWidth: 360 },
      { field: "actions", flex: 1.2, minWidth: 260, sortable: false, filterable: false },
    ];
    const filteredStandard = !columns && visibleColumns?.length
      ? visibleColumns
          .map((field) => standard.find((col) => col.field === field))
          .filter((col): col is GridColDef => Boolean(col))
      : standard;
    const base = additionalColumns?.length ? [...filteredStandard.filter(column => column.field !== "actions"), ...additionalColumns, ...filteredStandard.filter(column => column.field === "actions")] : filteredStandard;
    if (!effectiveVariantDetails) return base;
    const expander: GridColDef = {
      field: "variantDetails", headerName: "", width: 52, minWidth: 52, maxWidth: 52,
      sortable: false, filterable: false, hideable: false, align: "center", headerAlign: "center",
      colSpan: (_value, row) => isDetailRow(row) ? base.length + 1 : 1,
      renderCell: ({ row }) => {
        if (isDetailRow(row)) {
          const { expandLabelTemplate: _expand, collapseLabelTemplate: _collapse, ...detailsProps } = effectiveVariantDetails;
          const gridTestId = dataTestId ?? "opscards-products-grid";
          const parentId = String(resolveProductId(row.parentProduct) ?? "row");
          return <div className={`${styles.detailContent} ${checkboxSelection ? styles.detailContentWithSelection : styles.detailContentWithoutSelection}`} data-testid={`${gridTestId}-variants-${parentId}`} data-test-id={`${gridTestId}-variants-${parentId}`}>
            <Collapse
              className={styles.detailCollapse}
              in={!row.__productGridClosing}
              appear
              timeout={{ enter: 220, exit: 180 }}
              onExited={() => finishCloseRef.current(resolveProductId(row.parentProduct) ?? row.id)}
            >
              <ProductVariantGridDetails {...detailsProps} testId={`${gridTestId}-variant-details-${parentId}`} imageGalleryLabels={imageGalleryLabels} product={row.parentProduct} variants={getVariants(row.parentProduct)} />
            </Collapse>
          </div>;
        }
        const id = resolveProductId(row);
        const isExpanded = expandedSetRef.current.has(id) && !closingRowsRef.current.has(id);
        const title = getProductTitle(row);
        const label = (isExpanded ? effectiveVariantDetails.collapseLabelTemplate : effectiveVariantDetails.expandLabelTemplate).replace(/\{product\}/g, title);
        const gridTestId = dataTestId ?? "opscards-products-grid";
        return <OpsPressable
          type="button"
          className={styles.expander}
          data-testid={`${gridTestId}-expander-${String(id ?? "row")}`}
          data-test-id={`${gridTestId}-expander-${String(id ?? "row")}`}
          aria-label={label}
          aria-expanded={isExpanded}
          disabled={id == null || getVariants(row).length === 0}
          onClick={(event) => { event.stopPropagation(); toggleRef.current(id); }}
        >{isExpanded ? <RemoveIcon fontSize="small" /> : <AddIcon fontSize="small" />}</OpsPressable>;
      },
    };
    return [expander, ...base];
  }, [additionalColumns, checkboxSelection, columns, visibleColumns, dataTestId, imageGalleryLabels, labels.cells.productHtml, resolveProductId, effectiveVariantDetails]);

  const gridTestId = dataTestId ?? "opscards-products-grid";
  const resolvedGridColumns = useMemo(
    () => gridColumns.map(column => ({
      ...column,
      headerName: column.headerName ?? labels.columns[`products.${column.field}`],
    })),
    [gridColumns, labels.columns],
  );
  const resolvedColumnTypes = useMemo<NonNullable<ProductGridProps["columnTypes"]>>(() => ({
    productDetails: "productDetails",
    taxCategory: "badge",
    tags: "badgeList",
    createdByUserInfo: "audit",
    actions: "actions",
    ...columnTypes,
  }), [columnTypes]);
  const resolvedColumnOptions = useMemo<NonNullable<ProductGridProps["columnOptions"]>>(() => ({
    productDetails: { productDetails: { imageSize: 72, showImage: true, showTitle: true, showCategories: true, showBrand: true } },
    createdByUserInfo: { audit: { showAvatar: true } },
    ...columnOptions,
  }), [columnOptions]);
  const resolvedGetRowId = useCallback(
    (row: GridValidRowModel) => isDetailRow(row) ? row.id : resolveProductId(row),
    [resolveProductId],
  );
  const resolvedGetRowHeight = useCallback(
    (params: Parameters<NonNullable<typeof getRowHeight>>[0]) =>
      isDetailRow(params.model) ? "auto" as const : getRowHeight?.(params) ?? autoRowHeight(),
    [getRowHeight],
  );
  const resolvedGetEstimatedRowHeight = useCallback(
    (params: Parameters<NonNullable<typeof getEstimatedRowHeight>>[0]) => {
      if (getEstimatedRowHeight) return getEstimatedRowHeight(params);
      if (isDetailRow(params.model)) {
        // Auto-height rows are virtualized. Estimate from the nested variant count
        // to avoid a large first-scroll remeasurement when several cards are open.
        return Math.max(320, getVariants(params.model.parentProduct).length * 210 + 24);
      }
      return 140;
    },
    [getEstimatedRowHeight],
  );
  const resolvedGetRowClassName = useCallback(
    (params: Parameters<NonNullable<typeof getRowClassName>>[0]) =>
      [isDetailRow(params.row) ? styles.detailRow : "", getRowClassName?.(params) ?? ""].filter(Boolean).join(" "),
    [getRowClassName],
  );
  const resolvedIsRowSelectable = useCallback(
    (params: Parameters<NonNullable<typeof isRowSelectable>>[0]) =>
      !isDetailRow(params.row) && (isRowSelectable?.(params) ?? true),
    [isRowSelectable],
  );
  const defaultHeaderActions = (onAddProduct || onImportProducts) ? (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} data-testid={`${gridTestId}-header-actions`} data-test-id={`${gridTestId}-header-actions`}>
      {onAddProduct && (
        <AppButton
          variant="contained"
          size="small"
          sx={PRODUCT_GRID_FILLED_ACTION_STYLE}
          startIcon={<AddIcon />}
          data-testid={`${gridTestId}-add-product`}
          data-test-id={`${gridTestId}-add-product`}
          onClick={onAddProduct}
        >
          {addProductLabel}
        </AppButton>
      )}
      {onImportProducts && (
        <AppButton
          variant="outlined"
          size="small"
          sx={PRODUCT_GRID_ACTION_BUTTON_STYLE}
          startIcon={<FileUploadOutlinedIcon />}
          data-testid={`${gridTestId}-import-products`}
          data-test-id={`${gridTestId}-import-products`}
          onClick={onImportProducts}
        >
          {importProductsLabel}
        </AppButton>
      )}
    </div>
  ) : undefined;

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <StyledDataGrid
        {...props}
        embeddedFrame={props.embeddedFrame ?? (props.disabledBgCard ? false : undefined)}
        cardHeaderActions={props.cardHeaderActions ?? defaultHeaderActions}
        includeDeleted={serverGrid.includeDeleted}
        onIncludeDeletedChange={serverGrid.onIncludeDeletedChange}
    ref={ref}
    className={`${styles.productGrid} ${className ?? ""}`.trim()}
    rows={visibleRows}
    fetchData={undefined}
    endpoints={serverGrid.endpoints}
    dataSource={serverGrid.dataSource}
    rowCount={serverGrid.rowCount}
    loading={serverGrid.loading}
    paginationMode={serverGrid.paginationMode}
    filterMode={serverGrid.filterMode}
    sortingMode={serverGrid.sortingMode}
    paginationModel={serverGrid.paginationModel}
    onPaginationModelChange={serverGrid.onPaginationModelChange}
    filterModel={serverGrid.filterModel}
    onFilterModelChange={serverGrid.onFilterModelChange}
    sortModel={serverGrid.sortModel}
    onSortModelChange={serverGrid.onSortModelChange}
    columns={resolvedGridColumns}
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
    selectedViewId={serverGrid.selectedViewId}
    onSelectedViewChange={serverGrid.onSelectedViewChange}
    filterFields={props.filterFields ?? DEFAULT_PRODUCT_FILTER_FIELDS}
    columnTypes={resolvedColumnTypes}
    columnOptions={resolvedColumnOptions}
    getRowId={resolvedGetRowId}
    getRowHeight={resolvedGetRowHeight}
    getEstimatedRowHeight={resolvedGetEstimatedRowHeight}
    getRowClassName={resolvedGetRowClassName}
    isRowSelectable={resolvedIsRowSelectable}
    hideCheckboxForUnselectableRows
  />
    </div>
  );
});

ProductGrid.displayName = "ProductGrid";
