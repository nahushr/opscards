import { useEffect, useMemo, useRef, useState } from "react";
import { GridLogicOperator, type GridColDef, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  AddEditPackage,
  AddEditProductFieldType,
  PickupLocationGrid,
  addEditPackageTestData,
  packageFormCards,
  type AddEditPackageValues,
  type AddEditProductCardConfig,
  type ProductFormFieldContext,
  type SuperDataGridCellComponent,
  type SuperDataGridFilterModel,
} from "@simplishelf/opscards";
import { queryPickupLocationsServerApi } from "../../../services";
import { logToShowcaseConsole, openShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleFulfillmentCenterDetailsCardLabels } from "../../FulfillmentCenters/data/fulfillmentcenterdetailscard-data";
import { pickupLocationExternalIdentifierOptions, tableGridLabels } from "../../Tables/data";
import { packageCardImageGalleryLabels } from "../data/packagecard-data";

type PackagePickupStockRow = GridValidRowModel & {
  packageQuantity: number;
  lastRestockDate: string;
  onRestockDateChange: (date: string) => void;
};

const packageStockColumns: GridColDef[] = [
  { field: "packageQuantity", headerName: "Package quantity", width: 170, sortable: false },
  { field: "lastRestockDate", headerName: "Last restocked", width: 190, sortable: false },
];

const PackageRestockDateCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row, value }) => {
  const stockRow = row as PackagePickupStockRow;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return (
    <input
      aria-label={`Last restocked at ${String(row.locationName ?? row.name ?? "pickup location")}`}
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

function PackagePickupLocationGrid({ context }: { context: ProductFormFieldContext }): JSX.Element {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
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
  }, [context.fetchData, context.endpoint, paginationModel, filterModel, sortModel]);

  const stock = (context.value ?? {}) as Record<string, { quantity?: number; lastRestockDate?: string }>;
  const pageRows = useMemo(
    () =>
      serverRows.map((location) => {
        const locationId = Number(location.pickupLocationId ?? location.id);
        const locationStock = stock[String(locationId)] ?? {};
        return {
          ...location,
          packageQuantity: Number(locationStock.quantity ?? 0),
          lastRestockDate: locationStock.lastRestockDate ?? "",
          onRestockDateChange: (date: string) =>
            context.onChange({
              ...stock,
              [String(locationId)]: { ...locationStock, lastRestockDate: date },
            }),
        } satisfies PackagePickupStockRow;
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
      additionalColumns={packageStockColumns}
      labels={tableGridLabels}
      imageGalleryLabels={packageCardImageGalleryLabels}
      locationDetailsLabels={sampleFulfillmentCenterDetailsCardLabels}
      externalIdentifierOptions={pickupLocationExternalIdentifierOptions}
      columnTypes={{ packageQuantity: "editableNumber", lastRestockDate: "longText" }}
      columnOptions={{
        packageQuantity: {
          editableNumber: { min: 0, showWhenEmpty: true, readOnly: context.disabled, onChange: updateQuantity },
        },
      }}
      cellComponents={{ lastRestockDate: PackageRestockDateCell }}
      paginationMode="server"
      paginationModel={paginationModel}
      onPaginationModelChange={setPaginationModel}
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
      onSortModelChange={setSortModel}
      showActionsColumn={false}
      hideViews
      showAllView={false}
      embedded
      embeddedFrame={false}
      height="min(650px, 65vh)"
      minHeight={0}
      columnHeaderHeight={72}
      workspacePadding="none"
      dataTestId="package-pickup-location-grid"
      aria-label="Package stock by pickup location"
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

export default function AddEditPackageExample(): JSX.Element {
  const packagePayload = useRef<Record<string, any>>({ ...addEditPackageTestData });

  const handlePackageFieldChange = (name: string, value: unknown): void => {
    setPayloadPath(packagePayload.current, name, value);
  };

  const cards = useMemo<AddEditProductCardConfig[]>(
    () =>
      packageFormCards.map((card) => ({
        ...card,
        sections: card.sections.map((section) => ({
          ...section,
          fields: section.fields.map((field) => ({
            ...field,
            onChange: (value: unknown, path: string) => handlePackageFieldChange(path, value),
            ...(field.type === AddEditProductFieldType.DataGrid
              ? {
                  fetchData: (params) =>
                    queryPickupLocationsServerApi(field.endpoint ?? "/api/v1/warehouse/pickup-locations", params),
                  render: (context) => <PackagePickupLocationGrid context={context} />,
                }
              : {}),
          })),
        })),
      })),
    [],
  );

  return (
    <AddEditPackage
      cards={cards}
      testData={addEditPackageTestData as Partial<AddEditPackageValues>}
      onFieldChange={handlePackageFieldChange}
      onSubmit={(values) => {
        packagePayload.current = values;
      }}
      onCustomConsoleLog={(payload, action) => {
        packagePayload.current = payload as Record<string, any>;
        if (action === "field-change" || action === "click") {
          logToShowcaseConsole(`[AddEditPackage] ${action}`);
          return;
        }
        logToShowcaseConsole(
          packagePayload.current,
          action === "submit" ? "Create package API payload" : `AddEditPackage (${action ?? "update"})`,
        );
        if (action === "submit") openShowcaseConsole("add-edit-package");
      }}
    />
  );
}
