import { useEffect, useMemo, useRef, useState } from "react";
import { GridLogicOperator, type GridColDef, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  AddEditFulfillmentCenter,
  AddEditProductFieldType,
  PackageGrid,
  ProductGrid,
  TextFieldInput,
  addEditFulfillmentCenterTestData,
  filterGridRows,
  fulfillmentCenterFormCards,
  sortGridRows,
  type AddEditFulfillmentCenterValues,
  type AddEditProductCardConfig,
  type AddEditProductDataGridQuery,
  type AddEditProductDataGridResult,
  type ProductFormFieldContext,
  type SuperDataGridCellComponent,
  type SuperDataGridFilterModel,
} from "@simplishelf/opscards";
import { logToShowcaseConsole, openShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Tables/pickupLocationInventoryGridOptions";

const todayString = (): string => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const inventoryColumns: GridColDef[] = [
  { field: "stockQuantity", headerName: "Quantity", width: 160, sortable: false },
  { field: "lastRestockDate", headerName: "Last restocked", width: 200, sortable: false },
];

const RestockDateCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row, value }) => (
  <TextFieldInput
    type="date"
    value={String(value ?? "")}
    disabled={Boolean(row.stockDisabled)}
    inputProps={{
      max: todayString(),
      "aria-label": `Last restocked for ${String(row.stockName ?? "item")}`,
      onClick: (event) => event.stopPropagation(),
      onKeyDown: (event) => event.stopPropagation(),
    }}
    onChange={(event) => {
      if (!event.target.value || event.target.value <= todayString()) {
        (row.updateRestock as ((next: string) => void) | undefined)?.(event.target.value);
      }
    }}
  />
);

async function queryLocationInventoryApi(
  kind: "products" | "packages",
  params: AddEditProductDataGridQuery,
): Promise<AddEditProductDataGridResult> {
  const source = kind === "products" ? pickupLocationInventoryProductRows : pickupLocationInventoryPackageRows;
  let rows = [...source] as GridValidRowModel[];
  if (params.filterModel?.items?.length) rows = filterGridRows(rows, params.filterModel);
  if (params.sortModel?.length) rows = sortGridRows(rows, params.sortModel);
  const offset = params.page * params.pageSize;
  return { rows: rows.slice(offset, offset + params.pageSize), rowCount: rows.length };
}

function FulfillmentInventoryGrid({
  kind,
  context,
}: {
  kind: "products" | "packages";
  context: ProductFormFieldContext;
}): JSX.Element {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [serverRows, setServerRows] = useState<readonly GridValidRowModel[]>([]);
  const [rowCount, setRowCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loader = context.fetchData ?? ((q) => queryLocationInventoryApi(kind, q));
    setLoading(true);
    void loader({ page: paginationModel.page, pageSize: paginationModel.pageSize, filterModel, sortModel })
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
  }, [context.fetchData, kind, paginationModel, filterModel, sortModel]);

  const stockMap = (context.value ?? {}) as Record<string, { quantity?: number; lastRestockDate?: string }>;
  const rows = useMemo(
    () =>
      serverRows.map((row) => {
        const id = String(kind === "products" ? row.productId ?? row.id : row.packageId ?? row.id);
        const stock = stockMap[id] ?? { quantity: 0 };
        return {
          ...row,
          stockName: String(row.title ?? row.packageName ?? row.name ?? id),
          stockQuantity: stock.quantity,
          lastRestockDate: stock.lastRestockDate ?? "",
          stockDisabled: context.disabled,
          updateRestock: (lastRestockDate: string) => {
            context.onChange({
              ...stockMap,
              [id]: { ...stock, quantity: stock.quantity ?? 0, lastRestockDate: lastRestockDate || undefined },
            });
          },
        };
      }),
    [serverRows, kind, stockMap, context],
  );

  const updateQty = (quantity: number, row: GridValidRowModel): void => {
    const id = String(kind === "products" ? row.productId ?? row.id : row.packageId ?? row.id);
    const current = stockMap[id] ?? {};
    context.onChange({ ...stockMap, [id]: { ...current, quantity } });
  };

  const baseOptions =
    kind === "products" ? pickupLocationInventoryProductGridOptions : pickupLocationInventoryPackageGridOptions;
  const GridComponent = kind === "products" ? ProductGrid : PackageGrid;

  return (
    <GridComponent
      {...(baseOptions as any)}
      rows={rows}
      loading={loading}
      additionalColumns={inventoryColumns}
      columnTypes={{ ...baseOptions.columnTypes, stockQuantity: "editableNumber", lastRestockDate: "longText" }}
      columnOptions={{
        stockQuantity: { editableNumber: { min: 0, showWhenEmpty: true, readOnly: context.disabled, onChange: updateQty } },
      }}
      cellComponents={{ ...baseOptions.cellComponents, lastRestockDate: RestockDateCell }}
      paginationMode="server"
      paginationModel={paginationModel}
      onPaginationModelChange={setPaginationModel}
      rowCount={rowCount}
      pageSizeOptions={[10, 25, 50]}
      filterMode="server"
      filterModel={filterModel}
      onFilterModelChange={(model) => {
        setPaginationModel((p) => ({ ...p, page: 0 }));
        setFilterModel(model);
      }}
      sortingMode="server"
      sortModel={sortModel}
      onSortModelChange={setSortModel}
      showActionsColumn={false}
      hideViews
      showAllView={false}
      embedded
      embeddedFrame={false}
      height={380}
      minHeight={0}
      workspacePadding="none"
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
      cursor = cursor[key];
    }
  });
};

export default function AddEditFulfillmentCenterExample(): JSX.Element {
  const payload = useRef<Record<string, any>>({ ...addEditFulfillmentCenterTestData });
  const handleFieldChange = (name: string, value: unknown): void => {
    setPayloadPath(payload.current, name, value);
  };

  const cards = useMemo<AddEditProductCardConfig[]>(
    () =>
      fulfillmentCenterFormCards.map((card) => ({
        ...card,
        sections: card.sections.map((section) => ({
          ...section,
          fields: section.fields.map((field) => ({
            ...field,
            onChange: (value: unknown, path: string) => handleFieldChange(path, value),
            ...(field.type === AddEditProductFieldType.DataGrid
              ? {
                  fetchData: (params) =>
                    queryLocationInventoryApi(field.name === "productStock" ? "products" : "packages", params),
                  render: (context) => (
                    <FulfillmentInventoryGrid
                      kind={field.name === "productStock" ? "products" : "packages"}
                      context={context}
                    />
                  ),
                }
              : {}),
          })),
        })),
      })),
    [],
  );

  return (
    <AddEditFulfillmentCenter
      cards={cards}
      testData={addEditFulfillmentCenterTestData as Partial<AddEditFulfillmentCenterValues>}
      onFieldChange={handleFieldChange}
      onSubmit={(values) => {
        payload.current = values;
      }}
      onCustomConsoleLog={(values, action) => {
        payload.current = values as Record<string, any>;
        if (action === "field-change" || action === "click") {
          logToShowcaseConsole(`[AddEditFulfillmentCenter] ${action}`);
          return;
        }
        logToShowcaseConsole(
          payload.current,
          action === "submit"
            ? "Create fulfillment center API payload"
            : `AddEditFulfillmentCenter (${action ?? "update"})`,
        );
        if (action === "submit") openShowcaseConsole("add-edit-fulfillment-center");
      }}
    />
  );
}
