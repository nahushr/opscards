import type { CSSProperties } from "react";
import type { GridValidRowModel } from "@mui/x-data-grid";
import { getProductGridMinimumWidth, ProductGrid, type ProductGridProps } from "../Products/ProductGrid";
import { getPackageGridMinimumWidth, PackageGrid, type PackageGridProps } from "../Packaging/PackageGrid";
import type { SuperDataGridInventoryCountsValue } from "../Tables/types";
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

export type PickupLocationInventoryPackageGridOptions =
  Omit<PackageGridProps, EmbeddedGridLockedProps> & {
    /** Rows to display, or a per-location resolver for API and inventory data. */
    rows?: PickupLocationInventoryRowsSource;
  };

export type PickupLocationInventoryProductGridOptions =
  Omit<ProductGridProps, EmbeddedGridLockedProps> & {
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
      rows?: readonly GridValidRowModel[];
      options?: Omit<PickupLocationInventoryPackageGridOptions, "rows">;
      toolbarTopPadding?: number;
      fillHeight?: boolean;
      className?: string;
      style?: CSSProperties;
      testId?: string;
    };

/** Renders the same configured, non-selectable inventory grid in dialogs and detail views. */
export function PickupLocationInventoryGrid(props: Readonly<PickupLocationInventoryGridProps>): JSX.Element {
  const resolvedTestId = props.testId ?? props.options?.dataTestId ?? `pickup-location-inventory-grid-${props.variant}`;
  if (props.variant === "products") {
    const productGridMinWidth = getProductGridMinimumWidth(props.options?.columns);
    const hasEndpoint = Boolean(props.options?.endpoints?.fetchData);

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
        <div style={{ width: "100%", minWidth: `${productGridMinWidth}px` }}>
          <ProductGrid
            {...props.options}
            rows={hasEndpoint ? undefined : [...(props.rows ?? [])]}
            paginationMode={hasEndpoint ? "server" : props.options?.paginationMode}
            filterMode={hasEndpoint ? "server" : props.options?.filterMode}
            sortingMode={hasEndpoint ? "server" : props.options?.sortingMode}
            checkboxSelection={false}
            showCheckboxes={false}
            showActionsColumn={false}
            disableViews={props.options?.disableViews}
            hideIncludeDeleted={props.options?.hideIncludeDeleted ?? true}
            showAllView={false}
            showToolbar
            hideFooter={false}
            cardHeaderActions={undefined}
            embedded
            embeddedFrame={false}
            workspacePadding="none"
            autoSizeColumns={props.fillHeight ? false : (props.options?.autoSizeColumns ?? false)}
            gridPreferenceDefaultPageSize={props.options?.gridPreferenceDefaultPageSize ?? 5}
            columnHeaderHeight={props.options?.columnHeaderHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.columnHeaderHeight}
            height={props.fillHeight ? "100%" : props.options?.height ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.height}
            minHeight={props.fillHeight ? "100%" : props.options?.minHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.minHeight}
          />
        </div>
      </div>
    );
  }

  const packageGridMinWidth = getPackageGridMinimumWidth(props.options?.columns);
  const hasEndpoint = Boolean(props.options?.endpoints?.fetchData);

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
      <div style={{ width: "100%", minWidth: `${packageGridMinWidth}px` }}>
        <PackageGrid
          {...props.options}
          rows={hasEndpoint ? undefined : [...(props.rows ?? [])]}
          paginationMode={hasEndpoint ? "server" : props.options?.paginationMode}
          filterMode={hasEndpoint ? "server" : props.options?.filterMode}
          sortingMode={hasEndpoint ? "server" : props.options?.sortingMode}
          checkboxSelection={false}
          showCheckboxes={false}
          showActionsColumn={false}
          disableViews={props.options?.disableViews}
          hideIncludeDeleted={props.options?.hideIncludeDeleted ?? true}
          showAllView={false}
          showToolbar
          hideFooter={false}
          cardHeaderActions={undefined}
          embedded
          embeddedFrame={false}
          workspacePadding="none"
          autoSizeColumns={props.fillHeight ? false : (props.options?.autoSizeColumns ?? false)}
          gridPreferenceDefaultPageSize={props.options?.gridPreferenceDefaultPageSize ?? 5}
          columnHeaderHeight={props.options?.columnHeaderHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.columnHeaderHeight}
          height={props.fillHeight ? "100%" : props.options?.height ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.height}
          minHeight={props.fillHeight ? "100%" : props.options?.minHeight ?? PICKUP_LOCATION_INVENTORY_GRID_LAYOUT.minHeight}
        />
      </div>
    </div>
  );
}
