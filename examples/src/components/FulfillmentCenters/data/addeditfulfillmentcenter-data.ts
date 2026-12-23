import { createElement, useEffect, useMemo, useState, type ElementType } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import { GridLogicOperator, type GridColDef, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import { FieldType } from "@simplishelf/polyform";
import {
  AddEditProductFieldType,
  PackageGrid,
  ProductGrid,
  TextFieldInput,
  filterGridRows,
  sortGridRows,
  type AddEditFulfillmentCenterProps,
  type AddEditFulfillmentCenterValues,
  type AddEditProductCardConfig,
  type AddEditProductDataGridQuery,
  type AddEditProductDataGridResult,
  type ProductFormFieldContext,
  type SuperDataGridCellComponent,
  type SuperDataGridFilterModel,
} from "@simplishelf/opscards";
import { fetchPickupLocations } from "../../../mockservices";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "./pickuplocationgrid-data";

const handleFulfillmentCenterFieldChange = (_value: unknown, _name: string): void => {};

/** Fetches sample fulfillment center form values from mockPickupLocationService (serverPickupLocations500.json). */
export function getAddEditFulfillmentCenterTestData(): Partial<AddEditFulfillmentCenterValues> {
  const loc = fetchPickupLocations({ start: 0, end: 1 })[0];
  if (!loc) {
    throw new Error("mockPickupLocationService returned no pickup location records.");
  }
  return loc.addEditFormValues;
}

export const fulfillmentCenterFormTestData: Partial<AddEditFulfillmentCenterValues> =
  getAddEditFulfillmentCenterTestData();
export const addEditFulfillmentCenterTestData: Partial<AddEditFulfillmentCenterValues> =
  fulfillmentCenterFormTestData;

const todayString = (): string => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const inventoryColumns: GridColDef[] = [
  { field: "stockQuantity", headerName: "Quantity", width: 160, sortable: false },
  { field: "lastRestockDate", headerName: "Last restocked", width: 200, sortable: false },
];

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

const RestockDateCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row, value }) => {
  const inputTestId = String(row.restockDateTestId ?? "fulfillment-center-restock-date");
  return createElement(TextFieldInput, {
    type: "date",
    value: String(value ?? ""),
    disabled: Boolean(row.stockDisabled),
    inputProps: {
      max: todayString(),
      "aria-label": `Last restocked for ${String(row.stockName ?? "item")}`,
      "data-testid": inputTestId,
      "data-test-id": inputTestId,
      onClick: (event: { stopPropagation: () => void }) => event.stopPropagation(),
      onKeyDown: (event: { stopPropagation: () => void }) => event.stopPropagation(),
    },
    onChange: (event: { target: { value: string } }) => {
      if (!event.target.value || event.target.value <= todayString()) {
        (row.updateRestock as ((next: string) => void) | undefined)?.(event.target.value);
      }
    },
  });
};

function FulfillmentInventoryGrid({
  kind,
  context,
  dataTestId,
}: {
  kind: "products" | "packages";
  context: ProductFormFieldContext;
  dataTestId: string;
}): JSX.Element {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [serverRows, setServerRows] = useState<readonly GridValidRowModel[]>([]);
  const [rowCount, setRowCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loader = context.fetchData ?? ((query) => queryLocationInventoryApi(kind, query));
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
    return () => { active = false; };
  }, [context.fetchData, kind, paginationModel, filterModel, sortModel]);

  const stockMap = (context.value ?? {}) as Record<string, { quantity?: number; lastRestockDate?: string }>;
  const rows = useMemo(() => serverRows.map((row) => {
    const id = String(kind === "products" ? row.productId ?? row.id : row.packageId ?? row.id);
    const stock = stockMap[id] ?? { quantity: 0 };
    return {
      ...row,
      stockName: String(row.title ?? row.packageName ?? row.name ?? id),
      stockQuantity: stock.quantity,
      lastRestockDate: stock.lastRestockDate ?? "",
      restockDateTestId: `${dataTestId}-row-${id}-last-restocked-input`,
      stockDisabled: context.disabled,
      updateRestock: (lastRestockDate: string) => context.onChange({
        ...stockMap,
        [id]: { ...stock, quantity: stock.quantity ?? 0, lastRestockDate: lastRestockDate || undefined },
      }),
    };
  }), [serverRows, kind, stockMap, context, dataTestId]);

  const updateQty = (quantity: number, row: GridValidRowModel): void => {
    const id = String(kind === "products" ? row.productId ?? row.id : row.packageId ?? row.id);
    const current = stockMap[id] ?? {};
    context.onChange({ ...stockMap, [id]: { ...current, quantity } });
  };
  const baseOptions = kind === "products" ? pickupLocationInventoryProductGridOptions : pickupLocationInventoryPackageGridOptions;
  const GridComponent = (kind === "products" ? ProductGrid : PackageGrid) as ElementType;

  return createElement(GridComponent, {
    ...baseOptions,
    rows,
    dataTestId,
    loading,
    additionalColumns: inventoryColumns,
    columnTypes: { ...baseOptions.columnTypes, stockQuantity: "editableNumber", lastRestockDate: "longText" },
    columnOptions: {
      ...baseOptions.columnOptions,
      stockQuantity: { editableNumber: { min: 0, showWhenEmpty: true, readOnly: context.disabled, onChange: updateQty } },
    },
    cellComponents: { ...baseOptions.cellComponents, lastRestockDate: RestockDateCell },
    paginationMode: "server",
    paginationModel,
    onPaginationModelChange: setPaginationModel,
    rowCount,
    pageSizeOptions: [10, 25, 50],
    filterMode: "server",
    filterModel,
    onFilterModelChange: (model: SuperDataGridFilterModel) => {
      setPaginationModel((current) => ({ ...current, page: 0 }));
      setFilterModel(model);
    },
    sortingMode: "server",
    sortModel,
    onSortModelChange: setSortModel,
    showActionsColumn: false,
    hideViews: true,
    hideIncludeDeleted: true,
    showAllView: false,
    embedded: true,
    embeddedFrame: false,
    height: "min(650px, 65vh)",
    minHeight: 0,
    columnHeaderHeight: 72,
    workspacePadding: "none",
  } as never);
}

/** Caller-owned prop-driven schema for AddEditFulfillmentCenter. */
const fulfillmentCenterFormCardDefinitions: AddEditProductCardConfig[] = [
  {
    id: "fulfillment-center-details",
    title: "Location details",
    subtitle: "Give this fulfillment center a clear name for your team.",
    icon: createElement(WarehouseOutlinedIcon),
    sections: [
      {
        id: "identity",
        fields: [
          {
            name: "addressNickName",
            label: "Location name",
            required: true,
            type: FieldType.Text,
            fullRow: true,
            maxLength: 36,
            placeholder: "e.g. Main warehouse, Austin distribution center",
            dataTestId: "fulfillment-center-field-location-name",
            labelTestId: "fulfillment-center-field-location-name-label",
            inputTestId: "fulfillment-center-field-location-name-input",
            defaultValue: "",
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-address",
    title: "Address & contact",
    subtitle: "Add the address and optional contact details used for pickup and shipping.",
    icon: createElement(PlaceOutlinedIcon),
    sections: [
      {
        id: "address",
        fields: [
          {
            name: "address",
            label: "Address",
            required: true,
            type: FieldType.Address,
            fullRow: true,
            allowedCountries: ["United States", "India", "Canada"],
            dataTestId: "fulfillment-center-field-address",
            labelTestId: "fulfillment-center-field-address-label",
            inputTestId: "fulfillment-center-field-address-input",
            defaultValue: {
              streetAddress: "",
              streetAddress2: "",
              streetAddress3: "",
              city: "",
              state: "",
              postalCode: "",
              country: "United States",
              addressType: "OFFICE",
              nameOnAddress: "",
              emailOnAddress: "",
              phoneOnAddress: "",
            },
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-notes",
    title: "Notes",
    subtitle: "Keep access details and other internal instructions with this location.",
    icon: createElement(NotesOutlinedIcon),
    sections: [
      {
        id: "notes",
        fields: [
          {
            name: "notes",
            label: "Internal notes",
            type: FieldType.Textarea,
            fullRow: true,
            rows: 4,
            placeholder: "Add receiving hours, access instructions, or operating notes",
            dataTestId: "fulfillment-center-field-notes",
            labelTestId: "fulfillment-center-field-notes-label",
            inputTestId: "fulfillment-center-field-notes-input",
            defaultValue: "",
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-products",
    title: "Products",
    subtitle: "Manage product quantities and restock dates at this location.",
    icon: createElement(Inventory2OutlinedIcon),
    sections: [
      {
        id: "product-stock",
        fields: [
          {
            name: "productStock",
            label: "Product inventory",
            type: AddEditProductFieldType.DataGrid,
            fullRow: true,
            dataTestId: "fulfillment-center-field-product-stock-grid",
            labelTestId: "fulfillment-center-field-product-stock-label",
            render: (context) => createElement(FulfillmentInventoryGrid, {
              kind: "products",
              context,
              dataTestId: "fulfillment-center-product-grid",
            }),
            defaultValue: {},
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-packages",
    title: "Packages",
    subtitle: "Manage package quantities and restock dates at this location.",
    icon: createElement(LocalShippingOutlinedIcon),
    sections: [
      {
        id: "package-stock",
        fields: [
          {
            name: "packageStock",
            label: "Package inventory",
            type: AddEditProductFieldType.DataGrid,
            fullRow: true,
            dataTestId: "fulfillment-center-field-package-stock-grid",
            labelTestId: "fulfillment-center-field-package-stock-label",
            render: (context) => createElement(FulfillmentInventoryGrid, {
              kind: "packages",
              context,
              dataTestId: "fulfillment-center-package-grid",
            }),
            defaultValue: {},
          },
        ],
      },
    ],
  },
];

export const fulfillmentCenterFormCards: AddEditProductCardConfig[] = fulfillmentCenterFormCardDefinitions.map((card) => ({
  dataTestId: `fulfillment-center-edit-${card.id}-card`,
  ...card,
  sections: card.sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => ({
      required: false,
      fullRow: false,
      defaultValue: "",
      onChange: handleFulfillmentCenterFieldChange,
      dataTestId: `fulfillment-center-field-${field.name.replaceAll(".", "-")}`,
      labelTestId: `fulfillment-center-field-${field.name.replaceAll(".", "-")}-label`,
      inputTestId: `fulfillment-center-field-${field.name.replaceAll(".", "-")}-input`,
      ...field,
    })),
  })),
}));

/** JSON shown in the AddEditFulfillmentCenter showcase { } Data tab. */
export const addEditFulfillmentCenterDataExample = {
  cards: fulfillmentCenterFormCards,
};

export const addEditFulfillmentCenterData = {
  cards: fulfillmentCenterFormCards,
  testData: addEditFulfillmentCenterTestData,
  preview: addEditFulfillmentCenterDataExample,
};

const fulfillmentCenterPayloadState = { current: { ...addEditFulfillmentCenterTestData } as AddEditFulfillmentCenterValues };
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

export const addEditFulfillmentCenterProps: AddEditFulfillmentCenterProps = {
  testId: "add-edit-fulfillment-center",
  mode: "add",
  cards: fulfillmentCenterFormCards,
  testData: addEditFulfillmentCenterTestData,
  onFieldChange: (name, value) => setPayloadPath(fulfillmentCenterPayloadState.current as Record<string, any>, name, value),
  onSubmit: (values) => { fulfillmentCenterPayloadState.current = values; },
};
