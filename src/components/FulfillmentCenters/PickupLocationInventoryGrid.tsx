import type { CSSProperties } from "react";
import type { GridValidRowModel } from "@mui/x-data-grid";
import { getProductGridMinimumWidth, ProductGrid, type ProductGridProps } from "../Products/ProductGrid";
import { getPackageGridMinimumWidth, PackageGrid, type PackageGridProps } from "../Packaging/PackageGrid";
import type {
  SuperDataGridDataRequest,
  SuperDataGridDataResponse,
  SuperDataGridDataSourceConfig,
  SuperDataGridEndpoints,
  SuperDataGridInventoryCountsValue,
} from "../Tables/types";
import { PICKUP_LOCATION_INVENTORY_GRID_LAYOUT } from "./utils/PickupLocationInventoryGridLayout";

export type PickupLocationInventoryRowsSource =
  | readonly GridValidRowModel[]
  | ((location: GridValidRowModel, counts: SuperDataGridInventoryCountsValue) => readonly GridValidRowModel[]);

type EmbeddedGridLockedProps =
  | "rows"
  | "checkboxSelection"
  | "showCheckboxes"
  | "views"
  | "onViewsChange"
  | "showAllView"
  | "cardHeaderActions"
  | "toolbarActions"
  | "toolbarActionsPlacement"
  | "hideToolbar"
  | "showToolbar";

/** Location context added to requests issued by an inventory grid inside a location view. */
export interface PickupLocationInventoryGridDataRequest extends SuperDataGridDataRequest {
  pickupLocationId?: string | number;
}

type PickupLocationInventoryFetchData = (
  request: PickupLocationInventoryGridDataRequest,
) => Promise<SuperDataGridDataResponse>;

type PickupLocationInventoryGridEndpointConfig = Omit<SuperDataGridEndpoints, "fetchData"> & {
  fetchData?: PickupLocationInventoryFetchData;
};

type PickupLocationInventoryDataSourceConfig = Omit<
  SuperDataGridDataSourceConfig,
  "fetchData" | "endpoints"
> & {
  fetchData?: PickupLocationInventoryFetchData;
  endpoints?: PickupLocationInventoryGridEndpointConfig;
};

type PickupLocationScopedGridOptions<T extends {
  fetchData?: unknown;
  endpoints?: unknown;
  dataSource?: unknown;
}> = Omit<T, "fetchData" | "endpoints" | "dataSource"> & {
  fetchData?: PickupLocationInventoryFetchData;
  endpoints?: PickupLocationInventoryGridEndpointConfig;
  dataSource?: PickupLocationInventoryDataSourceConfig;
};

export type PickupLocationInventoryPackageGridOptions =
  PickupLocationScopedGridOptions<Omit<PackageGridProps, EmbeddedGridLockedProps>> & {
    /** Rows to display, or a per-location resolver for API and inventory data. */
    rows?: PickupLocationInventoryRowsSource;
  };

export type PickupLocationInventoryProductGridOptions =
  PickupLocationScopedGridOptions<Omit<ProductGridProps, EmbeddedGridLockedProps>> & {
    /** Rows to display, or a per-location resolver for API and inventory data. */
    rows?: PickupLocationInventoryRowsSource;
  };

export interface PickupLocationInventoryDialogLabels {
  titleTemplate: string;
  tabsAriaLabel: string;
  productsTab: string;
  packagesTab: string;
  closeButtonLabel: string;
}

export interface PickupLocationInventoryDialogOptions {
  labels: PickupLocationInventoryDialogLabels;
  productGrid: PickupLocationInventoryProductGridOptions;
  packageGrid: PickupLocationInventoryPackageGridOptions;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  dataTestId?: string;
}

export type PickupLocationInventoryGridProps =
  | {
      variant: "products";
      /** Adds the current location to every server request made by this grid. */
      pickupLocationId?: string | number;
      rows?: readonly GridValidRowModel[];
      options?: Omit<PickupLocationInventoryProductGridOptions, "rows">;
      toolbarTopPadding?: number;
      fillHeight?: boolean;
      className?: string;
      style?: CSSProperties;
      testId?: string;
    }
  | {
      variant: "packages";
      /** Adds the current location to every server request made by this grid. */
      pickupLocationId?: string | number;
      rows?: readonly GridValidRowModel[];
      options?: Omit<PickupLocationInventoryPackageGridOptions, "rows">;
      toolbarTopPadding?: number;
      fillHeight?: boolean;
      className?: string;
      style?: CSSProperties;
      testId?: string;
    };

function withPickupLocationId<T extends Pick<ProductGridProps, "fetchData" | "endpoints" | "dataSource">>(
  options: T | undefined,
  pickupLocationId: string | number | undefined,
): T | undefined {
  if (!options || pickupLocationId == null) return options;

  const fetchData = options.fetchData
    ?? options.endpoints?.fetchData
    ?? options.dataSource?.fetchData
    ?? options.dataSource?.endpoints?.fetchData;
  if (!fetchData) return options;

  const scopedFetchData: PickupLocationInventoryFetchData = (request) =>
    (fetchData as PickupLocationInventoryFetchData)({ ...request, pickupLocationId });

  return { ...options, fetchData: scopedFetchData };
}

/** Renders the same configured, non-selectable inventory grid in dialogs and detail views. */
export function PickupLocationInventoryGrid(props: Readonly<PickupLocationInventoryGridProps>): JSX.Element {
  const resolvedTestId = props.testId ?? props.options?.dataTestId ?? `pickup-location-inventory-grid-${props.variant}`;
  if (props.variant === "products") {
    const scopedOptions = withPickupLocationId(props.options, props.pickupLocationId);
    const productGridMinWidth = getProductGridMinimumWidth(scopedOptions?.columns);
    const hasEndpoint = Boolean(
      scopedOptions?.fetchData ??
      scopedOptions?.endpoints?.fetchData ??
      scopedOptions?.dataSource?.fetchData ??
      scopedOptions?.dataSource?.endpoints?.fetchData,
    );

    return (
      <div
        className={`pickup-location-inventory-grid pickup-location-inventory-grid--products ${props.fillHeight ? "pickup-location-inventory-grid--fill-height" : ""} ${props.className ?? ""}`.trim()}
        style={{
          "--product-grid-min-width": `${productGridMinWidth}px`,
          paddingTop: props.toolbarTopPadding ?? 0,
          ...props.style,
        } as CSSProperties}
        data-testid={resolvedTestId}
        data-test-id={resolvedTestId}
      >
        <div style={{ width: "100%", minWidth: props.fillHeight ? 0 : `${productGridMinWidth}px` }}>
          <ProductGrid
            {...scopedOptions}
            rows={hasEndpoint ? undefined : [...(props.rows ?? [])]}
            paginationMode={hasEndpoint ? "server" : "client"}
            filterMode={hasEndpoint ? "server" : "client"}
            sortingMode={hasEndpoint ? "server" : "client"}
            checkboxSelection={false}
            showCheckboxes={false}
            showActionsColumn={false}
            disableViews={scopedOptions?.disableViews}
            hideIncludeDeleted={scopedOptions?.hideIncludeDeleted ?? true}
            showAllView={false}
            showToolbar
            hideFooter={false}
            cardHeaderActions={undefined}
            embedded
            embeddedFrame={false}
            workspacePadding="none"
            autoSizeColumns={props.fillHeight ? false : (scopedOptions?.autoSizeColumns ?? false)}
            gridPreferenceDefaultPageSize={scopedOptions?.gridPreferenceDefaultPageSize ?? 10}
            gridKey={scopedOptions?.gridKey ?? "opscards-location-inventory-products"}
            columnHeaderHeight={scopedOptions?.columnHeaderHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.columnHeaderHeight}
            height={props.fillHeight ? "100%" : scopedOptions?.height ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.height}
            minHeight={props.fillHeight ? "100%" : scopedOptions?.minHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.minHeight}
          />
        </div>
      </div>
    );
  }

  const scopedOptions = withPickupLocationId(props.options, props.pickupLocationId);
  const packageGridMinWidth = getPackageGridMinimumWidth(scopedOptions?.columns);
  const hasEndpoint = Boolean(
    scopedOptions?.fetchData ??
    scopedOptions?.endpoints?.fetchData ??
    scopedOptions?.dataSource?.fetchData ??
    scopedOptions?.dataSource?.endpoints?.fetchData,
  );

  return (
    <div
      className={`pickup-location-inventory-grid pickup-location-inventory-grid--packages ${props.fillHeight ? "pickup-location-inventory-grid--fill-height" : ""} ${props.className ?? ""}`.trim()}
      style={{
        "--package-grid-min-width": `${packageGridMinWidth}px`,
        paddingTop: props.toolbarTopPadding ?? 0,
        ...props.style,
      } as CSSProperties}
      data-testid={resolvedTestId}
      data-test-id={resolvedTestId}
    >
      <div style={{ width: "100%", minWidth: props.fillHeight ? 0 : `${packageGridMinWidth}px` }}>
        <PackageGrid
          {...scopedOptions}
          rows={hasEndpoint ? undefined : [...(props.rows ?? [])]}
          paginationMode={hasEndpoint ? "server" : "client"}
          filterMode={hasEndpoint ? "server" : "client"}
          sortingMode={hasEndpoint ? "server" : "client"}
          checkboxSelection={false}
          showCheckboxes={false}
          showActionsColumn={false}
          disableViews={scopedOptions?.disableViews}
          hideIncludeDeleted={scopedOptions?.hideIncludeDeleted ?? true}
          showAllView={false}
          showToolbar
          hideFooter={false}
          cardHeaderActions={undefined}
          embedded
          embeddedFrame={false}
          workspacePadding="none"
          autoSizeColumns={props.fillHeight ? false : (scopedOptions?.autoSizeColumns ?? false)}
          gridPreferenceDefaultPageSize={scopedOptions?.gridPreferenceDefaultPageSize ?? 10}
          gridKey={scopedOptions?.gridKey ?? "opscards-location-inventory-packages"}
          columnHeaderHeight={scopedOptions?.columnHeaderHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.columnHeaderHeight}
          height={props.fillHeight ? "100%" : scopedOptions?.height ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.height}
          minHeight={props.fillHeight ? "100%" : scopedOptions?.minHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.minHeight}
        />
      </div>
    </div>
  );
}
