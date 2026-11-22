import { useEffect, useState, type ComponentType } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import { AppButton, GridActionButton, toast, filterGridRows, sortGridRows, type SuperDataGridBulkDeleteRequest, type EntityGridProps, type ProductGridVariantOptions, type SuperDataGridFilterModel, type SuperDataGridView } from "@simplishelf/opscards";
import { tableGridLabels, tableGridPreviewLabels } from "./data";
import { sampleProductImageGalleryLabels, sampleProductStockLocationLabels } from "../Products/data";

interface ServerGridPreviewProps {
  gridName: string;
  Grid: ComponentType<EntityGridProps>;
  rows: GridValidRowModel[];
  labels: typeof tableGridLabels;
  imageGalleryLabels: typeof sampleProductImageGalleryLabels;
  copy: typeof tableGridPreviewLabels;
  responseDelayMs: number;
  selectors?: boolean;
  productVariantDetails?: ProductGridVariantOptions;
}

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

/** Demonstrates the same controlled request/response loop used by an API-backed table. */
export function ServerGridPreview({ gridName, Grid, rows: sourceRows, labels, imageGalleryLabels, copy, responseDelayMs, selectors = false, productVariantDetails }: ServerGridPreviewProps) {
  const isPackage = gridName === "Package";
  const isCatalog = Boolean(productVariantDetails) || isPackage;
  const [page, setPage] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [workingRows, setWorkingRows] = useState(sourceRows);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [views, setViews] = useState<SuperDataGridView[]>(isPackage ? [
    { id: "fragile", name: "Fragile", filterModel: { items: [{ id: "fragile-type", field: "packageType", operator: "equals", value: "FRAGILE" }], logicOperator: GridLogicOperator.And } },
  ] : [
    { id: "outerwear", name: "Outerwear", filterModel: { items: [{ id: "outerwear-category", field: "category", operator: "contains", value: "Outerwear" }], logicOperator: GridLogicOperator.And } },
    { id: "standard-tax", name: "Standard tax", filterModel: { items: [{ id: "tax", field: "taxCategory", operator: "equals", value: "Standard" }], logicOperator: GridLogicOperator.And } },
  ]);
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [pageRows, setPageRows] = useState<GridValidRowModel[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => {
      const available = isCatalog ? workingRows.filter(row => includeDeleted || !row.isDeleted) : sourceRows;
      const filtered = filterGridRows(available, filterModel);
      const sorted = sortGridRows(filtered, sortModel);
      if (page.page > 0 && page.page * page.pageSize >= sorted.length) {
        setPage(current => ({ ...current, page: Math.max(0, Math.ceil(sorted.length / current.pageSize) - 1) }));
        return;
      }
      setRowCount(sorted.length);
      setPageRows(sorted.slice(page.page * page.pageSize, (page.page + 1) * page.pageSize));
      setLoading(false);
    }, responseDelayMs);
    return () => window.clearTimeout(timer);
  }, [filterModel, page, sortModel, sourceRows, responseDelayMs, workingRows, includeDeleted, isCatalog]);

  const entityName = gridName.toLowerCase();
  const actionLabels = {
    entity: gridName,
  };

  const productActionStyle = { color: "#087d70", borderColor: "#087d70", borderRadius: 2, boxShadow: "none", textTransform: "none", "&:hover": { backgroundColor: "#eef8f3", borderColor: "#066a60", boxShadow: "none" } } as const;
  const filledProductActionStyle = { ...productActionStyle, color: "#fff", backgroundColor: "#087d70", "&:hover": { backgroundColor: "#066a60", boxShadow: "none" } } as const;
  const actions = (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {(productVariantDetails || gridName === "Package") ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info(interpolate(copy.addToastTemplate, actionLabels))}>{interpolate(copy.addActionTemplate, actionLabels)}</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info(interpolate(copy.importToastTemplate, actionLabels))}>{isPackage ? copy.importPackagesAction : copy.importProductsAction}</AppButton>
      </> : <>
        <GridActionButton appearance="primary" size="small" onClick={() => toast.info(interpolate(copy.addToastTemplate, actionLabels))}>{interpolate(copy.addActionTemplate, actionLabels)}</GridActionButton>
        <GridActionButton appearance="secondary" size="small" onClick={() => toast.info(interpolate(copy.importToastTemplate, actionLabels))}>{copy.importAction}</GridActionButton>
      </>}
    </div>
  );

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <Grid
        {...(gridName === "Package" ? { getRowHeight: () => "auto" as const, getEstimatedRowHeight: () => 140, height: 800 } : {})}
        {...(productVariantDetails ? { variantDetails: productVariantDetails } : {})}
        {...(gridName === "Package" ? { columnOptions: { packageDetails: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" }, dimensionUnit: "cm" } }, packageMetrics: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit", capacity: "Total units", capacityUnit: "units" } } }, pickupLocations: { packageLocations: { labels: sampleProductStockLocationLabels, maxHeight: 176, chipColor: "#7c3aed" } }, createdByUserInfo: { audit: { showAvatar: true } } } } : {})}
        {...(isCatalog ? {
          onBulkDelete: ({ rowSelectionModel, filterModel: selectedFilter, includeDeleted: include }: SuperDataGridBulkDeleteRequest<GridValidRowModel>) => {
            setWorkingRows(current => {
              const matchingIds = new Set(filterGridRows(current.filter(row => include || !row.isDeleted), selectedFilter).map(row => row.id));
              return current.map(item => matchingIds.has(item.id) && (rowSelectionModel.type === "include" ? rowSelectionModel.ids.has(item.id) : !rowSelectionModel.ids.has(item.id)) && !item.isDeleted
                ? { ...item, isDeleted: true, tags: [...(Array.isArray(item.tags) ? item.tags : []), { label: copy.deletedTag, color: "#be123c" }], actions: (Array.isArray(item.actions) ? item.actions : []).filter((value: string) => value !== "delete") } : item);
            });
          },
          views, onViewsChange: setViews, showAllView: true, defaultViewsOpen: true,
          filterFields: [isPackage ? { field: "packageType", headerName: "Package type", type: "string" as const } : { field: "category", headerName: "Category", type: "string" as const }],
          includeDeleted, onIncludeDeletedChange: (checked: boolean) => { setIncludeDeleted(checked); setPage(current => ({ ...current, page: 0 })); },
          getAllData: async ({ filterModel: requested, includeDeleted: include }: { filterModel: SuperDataGridFilterModel; includeDeleted: boolean }) => filterGridRows(workingRows.filter(row => include || !row.isDeleted), requested),
          getAllRows: async ({ filterModel: requested, includeDeleted: include }: { filterModel: SuperDataGridFilterModel; includeDeleted: boolean }) => filterGridRows(workingRows.filter(row => include || !row.isDeleted), requested),
        } : {})}
        rows={pageRows}
        labels={labels}
        imageGalleryLabels={imageGalleryLabels}
        totalCount={rowCount}
        loading={loading}
        filterMode="server"
        paginationMode="server"
        sortingMode="server"
        filterModel={filterModel}
        onFilterModelChange={(nextModel) => {
          setFilterModel(nextModel);
          setPage((current) => ({ ...current, page: 0 }));
        }}
        paginationModel={page}
        onPaginationModelChange={setPage}
        sortModel={sortModel}
        onSortModelChange={(nextModel) => {
          setSortModel(nextModel);
          setPage((current) => ({ ...current, page: 0 }));
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection={selectors}
        gridKey={`tables-showcase-${entityName.replace(/\s+/g, "-")}`}
        gridPreferenceDefaultPageSize={5}
        cardHeaderActions={actions}
        minHeight={440}
        height={productVariantDetails ? 900 : gridName === "Package" ? 800 : 500}
        onAction={({ action, row }) => {
          if (isCatalog && action === "delete") {
            setWorkingRows(current => current.map(item => item.id === row.id ? { ...item, isDeleted: true, tags: [...(Array.isArray(item.tags) ? item.tags : []), { label: copy.deletedTag, color: "#be123c" }], actions: (Array.isArray(item.actions) ? item.actions : []).filter((value: string) => value !== "delete") } : item));
            return;
          }
          toast.info(interpolate(copy.rowActionToastTemplate, actionLabels));
        }}
      />
    </div>
  );
}
