import { useEffect, useMemo, useRef, useState } from "react";
import { GridLogicOperator, type GridColDef, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  AddEditProduct,
  AddEditProductFieldType,
  PickupLocationGrid,
  addEditProductTestData,
  productFormCards,
  type AddEditProductCardConfig,
  type AddEditProductValues,
  type ProductFormFieldContext,
  type SuperDataGridCellComponent,
  type SuperDataGridFilterModel,
} from "@simplishelf/opscards";
import { queryPickupLocationsServerApi } from "../../../services";
import { logToShowcaseConsole, openShowcaseConsole } from "../../../utils/showcaseLogger";
import { addEditProductData } from "../data/addeditproduct-data";

interface ProductPickupStockRow extends GridValidRowModel {
  productStock: number;
  lastRestockedAt: string;
  onRestockDateChange: (date: string) => void;
}

const productPickupStockColumns: GridColDef[] = [
  { field: "productStock", headerName: "Product stock", type: "number", width: 170, minWidth: 170 },
  { field: "lastRestockedAt", headerName: "Last restocked", type: "string", width: 200, minWidth: 200 },
];

const ProductRestockDateCell: SuperDataGridCellComponent = ({ value, row }) => {
  const stockRow = row as unknown as ProductPickupStockRow;
  const record = row as Record<string, unknown>;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <input
      aria-label={`Last restocked at ${String(record.locationName ?? record.name ?? "pickup location")}`}
      type="date"
      max={today}
      value={String(value ?? "")}
      onClick={(event) => event.stopPropagation()}
      onChange={(event) => {
        const next = event.target.value;
        if (!next || next <= today) stockRow.onRestockDateChange(next);
      }}
      style={{ border: "1px solid #cbd5e1", borderRadius: 8, font: "inherit", padding: "7px 8px", width: 164 }}
    />
  );
};

function ProductPickupLocationGrid({ context }: { context: ProductFormFieldContext }): JSX.Element {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [serverRows, setServerRows] = useState<readonly GridValidRowModel[]>([]);
  const [rowCount, setRowCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loader =
      context.fetchData ??
      ((params) => queryPickupLocationsServerApi(context.endpoint ?? "/api/v1/warehouse/pickup-locations", params));
    setLoading(true);
    void loader({
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
      filterModel,
      sortModel,
    })
      .then((result) => {
        if (!active) return;
        setServerRows(result.rows);
        setRowCount(result.rowCount);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [context.fetchData, context.endpoint, paginationModel, filterModel, sortModel]);

  const stock = (context.value ?? {}) as Record<string, { quantity?: number; lastRestockDate?: string }>;
  const pageRows = useMemo(
    () =>
      serverRows.map((location) => {
        const locationId = Number(location.pickupLocationId ?? location.id);
        const locationStock = stock[String(locationId)] ?? {};
        return {
          ...location,
          productStock: Number(locationStock.quantity ?? 0),
          lastRestockedAt: locationStock.lastRestockDate ?? "",
          onRestockDateChange: (date: string) =>
            context.onChange({
              ...stock,
              [String(locationId)]: { ...locationStock, lastRestockDate: date },
            }),
        } satisfies ProductPickupStockRow;
      }),
    [serverRows, stock, context],
  );

  const updateQuantity = (quantity: number, row: GridValidRowModel): void => {
    const locationId = String(row.pickupLocationId ?? row.id);
    const current = stock[locationId] ?? {};
    context.onChange({ ...stock, [locationId]: { ...current, quantity } });
  };

  return (
    <PickupLocationGrid
      rows={pageRows}
      loading={loading}
      additionalColumns={productPickupStockColumns}
      labels={addEditProductData.gridLabels}
      imageGalleryLabels={addEditProductData.imageGalleryLabels}
      locationDetailsLabels={addEditProductData.locationDetailsLabels}
      externalIdentifierOptions={addEditProductData.externalIdentifierOptions}
      columnTypes={{ productStock: "editableNumber", lastRestockedAt: "longText" }}
      columnOptions={{
        productStock: {
          editableNumber: { min: 0, showWhenEmpty: true, readOnly: context.disabled, onChange: updateQuantity },
        },
      }}
      cellComponents={{ lastRestockedAt: ProductRestockDateCell }}
      paginationMode="server"
      paginationModel={paginationModel}
      onPaginationModelChange={(model) => setPaginationModel(model)}
      rowCount={rowCount}
      pageSizeOptions={[10, 25, 50]}
      filterMode="server"
      filterModel={filterModel}
      onFilterModelChange={(model) => {
        setPaginationModel((current) => ({ ...current, page: 0 }));
        setFilterModel(model);
      }}
      sortingMode="server"
      sortModel={sortModel}
      onSortModelChange={(model) => setSortModel(model)}
      showActionsColumn={false}
      hideViews
      showAllView={false}
      embedded
      embeddedFrame={false}
      height="min(650px, 65vh)"
      minHeight={0}
      columnHeaderHeight={72}
      workspacePadding="none"
      dataTestId="product-pickup-location-grid"
      aria-label="Product stock by pickup location"
    />
  );
}

const setPayloadPath = (target: Record<string, any>, path: string, value: unknown): void => {
  const keys = path.split(".");
  let cursor = target;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) cursor[key] = value;
    else {
      if (cursor[key] == null || typeof cursor[key] !== "object") cursor[key] = {};
      cursor = cursor[key] as Record<string, any>;
    }
  });
};

export default function AddEditProductExample(): JSX.Element {
  const productPayload = useRef<AddEditProductValues>({ ...addEditProductTestData });

  const handleProductFormChange = (name: string, value: unknown): void => {
    setPayloadPath(productPayload.current, name, value);
  };

  const cardsWithHandlers = useMemo<AddEditProductCardConfig[]>(
    () =>
      productFormCards.map((card) => ({
        ...card,
        sections: card.sections.map((section) => ({
          ...section,
          fields: section.fields.map((field) =>
            field.type === AddEditProductFieldType.DataGrid
              ? {
                  ...field,
                  onChange: (value: unknown, path: string) => handleProductFormChange(path, value),
                  fetchData: (params) =>
                    queryPickupLocationsServerApi(field.endpoint ?? "/api/v1/warehouse/pickup-locations", params),
                  render: (context) => <ProductPickupLocationGrid context={context} />,
                }
              : {
                  ...field,
                  onChange: (value: unknown, path: string) => handleProductFormChange(path, value),
                },
          ),
        })),
      })),
    [],
  );

  return (
    <AddEditProduct
      cards={cardsWithHandlers}
      testData={addEditProductTestData}
      onFieldChange={handleProductFormChange}
      onSubmit={(values) => {
        productPayload.current = values;
      }}
      onCustomConsoleLog={(payload, action) => {
        productPayload.current = payload;
        if (action === "field-change" || action === "click") {
          logToShowcaseConsole(`[AddEditProduct] ${action}`);
          return;
        }
        logToShowcaseConsole(
          productPayload.current,
          action === "submit" ? "Create product API payload" : `AddEditProduct (${action ?? "update"})`,
        );
        if (action === "submit") openShowcaseConsole("add-edit-product");
      }}
    />
  );
}
