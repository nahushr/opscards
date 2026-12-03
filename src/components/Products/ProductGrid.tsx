import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import RemoveIcon from "@mui/icons-material/Remove";
import { GridLogicOperator, type GridColDef, type GridPaginationModel, type GridRowId, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import type { SuperDataGridFilterField, SuperDataGridFilterModel } from "../Tables/types";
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
  const [internalSelectedViewId, setInternalSelectedViewId] = useState<string | null>(null);
  const [internalPaginationModel, setInternalPaginationModel] = useState<GridPaginationModel>(() => ({
    page: 0,
    pageSize: props.gridPreferenceDefaultPageSize ?? 25,
  }));
  const [internalFilterModel, setInternalFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [internalSortModel, setInternalSortModel] = useState<GridSortModel>([]);
  const [internalIncludeDeleted, setInternalIncludeDeleted] = useState<boolean>(false);
  const [serverRows, setServerRows] = useState<readonly GridValidRowModel[]>([]);
  const [serverRowCount, setServerRowCount] = useState<number>(0);
  const [serverLoading, setServerLoading] = useState<boolean>(false);

  const resolvedFetchData = props.fetchData ?? props.endpoints?.fetchData ?? props.dataSource?.fetchData ?? props.dataSource?.endpoints?.fetchData;
  const hasFetchData = Boolean(resolvedFetchData);
  const fetchDataRef = useRef(resolvedFetchData);
  fetchDataRef.current = resolvedFetchData;
  const effectivePaginationModel = props.paginationModel ?? internalPaginationModel;
  const effectiveFilterModel = props.filterModel ?? internalFilterModel;
  const effectiveSortModel = props.sortModel ?? internalSortModel;
  const effectiveIncludeDeleted = props.includeDeleted ?? internalIncludeDeleted;

  const requestCallback = useRef(onServerRequest);
  requestCallback.current = onServerRequest;
  const effectiveViewId = selectedViewId === undefined ? internalSelectedViewId : selectedViewId;
  const request = useMemo<ProductGridServerRequest>(() => ({
    viewId: effectiveViewId,
    // When a viewId is selected, ignore ad-hoc filterModel and filter strictly by the view while keeping pagination.
    filterModel: effectiveViewId ? null : effectiveFilterModel ?? null,
    paginationModel: effectivePaginationModel ?? null,
    sortModel: effectiveSortModel ?? [],
    includeDeleted: effectiveIncludeDeleted,
  }), [effectiveViewId, effectiveFilterModel, effectivePaginationModel, effectiveSortModel, effectiveIncludeDeleted]);
  useEffect(() => { requestCallback.current?.(request); }, [request]);

  useEffect(() => {
    const fn = fetchDataRef.current;
    if (!hasFetchData || !fn) return undefined;
    let active = true;
    setServerLoading(true);
    void fn({
      page: effectivePaginationModel.page,
      pageSize: effectivePaginationModel.pageSize,
      filterModel: effectiveViewId ? null : effectiveFilterModel,
      sortModel: effectiveSortModel,
      viewId: effectiveViewId,
      includeDeleted: effectiveIncludeDeleted,
    })
      .then((result) => {
        if (!active) return;
        setServerRows([...result.rows]);
        setServerRowCount(result.rowCount);
        setServerLoading(false);
      })
      .catch(() => {
        if (active) setServerLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hasFetchData, effectivePaginationModel, effectiveFilterModel, effectiveSortModel, effectiveViewId, effectiveIncludeDeleted]);

  const expanded = expandedProductIds ?? internalExpanded;
  const expandedSet = useMemo(() => new Set(expanded), [expanded]);
  const resolveProductId = useCallback((row: GridValidRowModel): GridRowId =>
    getRowId?.(row) ?? row.id ?? row.productId ?? row.product?.productId, [getRowId]);

  const toggle = useCallback((id: GridRowId) => {
    const next = expandedSet.has(id) ? expanded.filter(item => item !== id) : [...expanded, id];
    if (expandedProductIds == null) setInternalExpanded(next);
    onExpandedProductIdsChange?.(next);
  }, [expanded, expandedProductIds, expandedSet, onExpandedProductIdsChange]);

  const expandedSetRef = useRef(expandedSet);
  expandedSetRef.current = expandedSet;
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;

  const effectiveVariantDetails = showVariantExpander ? (variantDetails ?? DEFAULT_VARIANT_DETAILS) : undefined;
  const sourceRows = resolvedFetchData ? serverRows : rows;
  const visibleRows = useMemo(() => sourceRows.flatMap((row) => {
    const id = resolveProductId(row);
    if (!effectiveVariantDetails || id == null || !expandedSet.has(id) || getVariants(row).length === 0) return [row];
    return [row, { id: `product-variant-details-${String(id)}`, __productGridDetail: true, parentProduct: row } as DetailRow];
  }), [sourceRows, resolveProductId, effectiveVariantDetails, expandedSet]);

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
            <ProductVariantGridDetails {...detailsProps} testId={`${gridTestId}-variant-details-${parentId}`} imageGalleryLabels={imageGalleryLabels} product={row.parentProduct} variants={getVariants(row.parentProduct)} />
          </div>;
        }
        const id = resolveProductId(row);
        const isExpanded = expandedSetRef.current.has(id);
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

  const resolvedEndpoints = props.endpoints
    ? {
        ...props.endpoints,
        fetchData: undefined,
      }
    : undefined;

  const gridTestId = dataTestId ?? "opscards-products-grid";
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
        includeDeleted={effectiveIncludeDeleted}
        onIncludeDeletedChange={(checked) => {
          if (props.includeDeleted === undefined) setInternalIncludeDeleted(checked);
          if (props.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
          props.onIncludeDeletedChange?.(checked);
        }}
    ref={ref}
    className={`${styles.productGrid} ${className ?? ""}`.trim()}
    rows={visibleRows}
    fetchData={undefined}
    endpoints={resolvedEndpoints}
    rowCount={resolvedFetchData ? serverRowCount : props.rowCount}
    loading={Boolean(props.loading || (resolvedFetchData && serverLoading))}
    paginationMode={resolvedFetchData ? "server" : props.paginationMode}
    filterMode={resolvedFetchData ? "server" : props.filterMode}
    sortingMode={resolvedFetchData ? "server" : props.sortingMode}
    paginationModel={resolvedFetchData ? effectivePaginationModel : props.paginationModel}
    onPaginationModelChange={(model, details) => {
      if (props.paginationModel === undefined) setInternalPaginationModel(model);
      props.onPaginationModelChange?.(model, details);
    }}
    filterModel={resolvedFetchData ? effectiveFilterModel : props.filterModel}
    onFilterModelChange={(model, details) => {
      if (props.filterModel === undefined) setInternalFilterModel(model);
      if (props.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
      props.onFilterModelChange?.(model, details);
    }}
    sortModel={resolvedFetchData ? effectiveSortModel : props.sortModel}
    onSortModelChange={(model, details) => {
      if (props.sortModel === undefined) setInternalSortModel(model);
      props.onSortModelChange?.(model, details);
    }}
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
    onSelectedViewChange={id => {
      if (selectedViewId === undefined) setInternalSelectedViewId(id);
      if (props.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
      onSelectedViewChange?.(id);
    }}
    filterFields={props.filterFields ?? DEFAULT_PRODUCT_FILTER_FIELDS}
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
  />
    </div>
  );
});

ProductGrid.displayName = "ProductGrid";
