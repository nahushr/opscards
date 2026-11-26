import { forwardRef, useState } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import { FulfillmentCenterDetailsCard, type FulfillmentCenterDetailsCardLabels, type FulfillmentCenterLocationData } from "./FulfillmentCenterDetailsCard";
import {
  getGridExternalIdentifierSearchValue,
  GridExternalIdentifiersCell,
  type GridExternalIdentifierSource,
  type GridExternalIdentifiersCellOptions,
} from "../Grid/GridExternalIdentifiersCell";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import type { SuperDataGridCellComponent, SuperDataGridInventoryCountsValue } from "../Tables/types";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { PickupLocationInventoryGrid } from "./PickupLocationInventoryGrid";
import type {
  PickupLocationInventoryDialogOptions,
  PickupLocationInventoryRowsSource,
} from "./PickupLocationInventoryGrid";

export type {
  PickupLocationInventoryDialogLabels,
  PickupLocationInventoryDialogOptions,
  PickupLocationInventoryPackageGridOptions,
  PickupLocationInventoryProductGridOptions,
  PickupLocationInventoryRowsSource,
} from "./PickupLocationInventoryGrid";

export type PickupLocationExternalIdentifierSource = GridExternalIdentifierSource;
export type PickupLocationExternalIdentifierOptions = GridExternalIdentifiersCellOptions;

export interface PickupLocationGridProps extends EntityGridProps {
  /** Extra columns appended to the standard location columns before actions. */
  additionalColumns?: GridColDef[];
  /** Supplies all copy used by the reusable fulfillment-center card in the location cell. */
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
  /** Supplies configurable trigger and popover content for long external identifiers. */
  externalIdentifierOptions?: PickupLocationExternalIdentifierOptions;
  /** Configures the tabbed inventory modal opened from the product/package count chip. */
  inventoryDialog?: PickupLocationInventoryDialogOptions;
}

interface SelectedInventoryLocation {
  location: GridValidRowModel;
  counts: SuperDataGridInventoryCountsValue;
}

function interpolate(template: string | undefined, values: Record<string, string | number>): string {
  return (template ?? "Inventory · {location}").replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

function resolveInventoryRows(
  source: PickupLocationInventoryRowsSource,
  location: GridValidRowModel,
  counts: SuperDataGridInventoryCountsValue,
): GridValidRowModel[] {
  const rows = typeof source === "function" ? source(location, counts) : source;
  return [...rows];
}

const actionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 232,
  minWidth: 232,
  sortable: false,
  filterable: false,
};

const defaultLocationColumns: GridColDef[] = [
    { field: "locationName", flex: 2.15, minWidth: 520 },
    { field: "externalIds", flex: 0.95, minWidth: 250 },
    { field: "inventory", flex: 1.05, minWidth: 270, sortable: false, filterable: false },
    { field: "createdAt", type: "dateTime", flex: 1.3, minWidth: 360 },
    actionColumn,
  ];

const PickupLocationGridBase = createEntityGrid(
  "pickup-locations",
  defaultLocationColumns,
  {
    locationName: "peopleDetails",
    externalIds: "longText",
    inventory: "inventoryCounts",
    createdAt: "audit",
    actions: "actions",
  },
);

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function getLocationDetails(row: GridValidRowModel): FulfillmentCenterLocationData {
  const record = row as Record<string, unknown>;
  const contact = asRecord(record.contact) ?? {};
  const address = asRecord(record.address) ?? asRecord(Array.isArray(record.addresses) ? record.addresses[0] : undefined);
  const contactName = [contact.firstName, contact.lastName].filter(Boolean).join(" ");
  return {
    pickupLocationId: record.pickupLocationId as string | number | undefined,
    locationName: String(record.locationName ?? record.name ?? ""),
    name: String(record.name ?? record.locationName ?? ""),
    addressNickName: String(record.addressNickName ?? address?.addressNickName ?? address?.nickname ?? ""),
    facilityType: typeof record.facilityType === "string" ? record.facilityType : undefined,
    address: address ?? (typeof record.address === "string" ? record.address : undefined),
    contactName: String(record.contactName ?? contact.name ?? contactName ?? ""),
    contactEmail: String(record.contactEmail ?? contact.email ?? ""),
    contactPhone: (record.contactPhone ?? contact.phone) as string | number | undefined,
    contactAvatarUrl: String(record.contactAvatarUrl ?? contact.avatarUrl ?? ""),
    role: typeof record.role === "string" ? record.role : undefined,
  };
}

export const PickupLocationGrid = forwardRef<HTMLDivElement, PickupLocationGridProps>(
  function PickupLocationGrid(
    {
      locationDetailsLabels,
      externalIdentifierOptions,
      inventoryDialog,
      additionalColumns,
      columns,
      cellComponents,
      columnTypes,
      columnOptions,
      getRowHeight,
      getEstimatedRowHeight,
      ...props
    },
    ref,
  ) {
    const [selectedInventoryLocation, setSelectedInventoryLocation] = useState<SelectedInventoryLocation | null>(null);
    const [activeInventoryTab, setActiveInventoryTab] = useState("products");
    const resolvedCellComponents: PickupLocationGridProps["cellComponents"] = { ...cellComponents };

    if (locationDetailsLabels && !cellComponents?.locationName) {
      const LocationDetailsCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row }) => (
        <FulfillmentCenterDetailsCard
          location={getLocationDetails(row)}
          labels={locationDetailsLabels}
          showCard={false}
          showFacilityTag={false}
        />
      );
      resolvedCellComponents.locationName = LocationDetailsCell;
    }

    if (externalIdentifierOptions && !cellComponents?.externalIds) {
      const ExternalIdentifiersCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row }) => (
        <GridExternalIdentifiersCell
          {...externalIdentifierOptions}
          row={row}
        />
      );
      resolvedCellComponents.externalIds = ExternalIdentifiersCell;
    }

    const externalIdsColumn = columnOptions?.externalIds;
    const createdColumn = columnOptions?.createdAt;
    const inventoryColumn = columnOptions?.inventory;
    const inventoryCountsOptions = inventoryColumn?.inventoryCounts;

    const handleInventoryClick = (
      counts: SuperDataGridInventoryCountsValue,
      row: Readonly<Record<string, unknown>>,
    ): void => {
      if (inventoryDialog) {
        setSelectedInventoryLocation({ location: row as GridValidRowModel, counts });
        setActiveInventoryTab("products");
      }
      inventoryCountsOptions?.onClick?.(counts, row);
    };

    const renderInventoryTab = (tab: "products" | "packages"): JSX.Element | null => {
      if (!inventoryDialog || !selectedInventoryLocation) return null;

      if (tab === "products") {
        const { rows: rowsSource, ...options } = inventoryDialog.productGrid;
        return (
          <PickupLocationInventoryGrid
            variant="products"
            options={options}
            rows={resolveInventoryRows(rowsSource, selectedInventoryLocation.location, selectedInventoryLocation.counts)}
            toolbarTopPadding={16}
            fillHeight
          />
        );
      }

      const { rows: rowsSource, ...options } = inventoryDialog.packageGrid;
      return (
        <PickupLocationInventoryGrid
          variant="packages"
          options={options}
          rows={resolveInventoryRows(rowsSource, selectedInventoryLocation.location, selectedInventoryLocation.counts)}
          toolbarTopPadding={16}
          fillHeight
        />
      );
    };

    return (
      <>
        <PickupLocationGridBase
          {...props}
          ref={ref}
          columns={additionalColumns?.length
            ? [...(columns ?? defaultLocationColumns).filter((column) => column.field !== "actions"), ...additionalColumns, ...(columns ?? defaultLocationColumns).filter((column) => column.field === "actions")]
            : columns}
          cellComponents={resolvedCellComponents}
          columnTypes={{ ...columnTypes }}
          columnOptions={{
            ...columnOptions,
            externalIds: {
              ...externalIdsColumn,
              valueGetter: externalIdsColumn?.valueGetter ?? ((_value, row) =>
                getGridExternalIdentifierSearchValue(row, externalIdentifierOptions)),
            },
            inventory: {
              ...inventoryColumn,
              inventoryCounts: {
                ...inventoryCountsOptions,
                onClick: inventoryDialog || inventoryCountsOptions?.onClick
                  ? handleInventoryClick
                  : undefined,
              },
            },
            createdAt: {
              ...createdColumn,
              audit: { showAvatar: true, ...createdColumn?.audit },
            },
          }}
          getRowHeight={getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 112)}
        />
        {inventoryDialog && selectedInventoryLocation && (
          <OpsModalWithTabs
            open
            onClose={() => setSelectedInventoryLocation(null)}
            labels={{
              ...inventoryDialog.productGrid.imageGalleryLabels,
              modalTabsAriaLabel: inventoryDialog.labels.tabsAriaLabel,
              closeModalLabel: inventoryDialog.labels.closeButtonLabel,
            }}
            title={interpolate(inventoryDialog.labels.titleTemplate, {
              location: String(selectedInventoryLocation.location.locationName ?? selectedInventoryLocation.location.name ?? ""),
              products: selectedInventoryLocation.counts.products,
              packages: selectedInventoryLocation.counts.packages,
            })}
            closeButtonLabel={inventoryDialog.labels.closeButtonLabel}
            tabs={[
              {
                id: "products",
                label: (
                  <span className="product-details-gallery__variant-label">
                    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                      <Inventory2OutlinedIcon fontSize="small" />
                    </span>
                    <span className="product-details-gallery__variant-text">
                      <span className="product-details-gallery__variant-size">{inventoryDialog.labels.productsTab}</span>
                    </span>
                  </span>
                ),
                content: renderInventoryTab("products"),
              },
              {
                id: "packages",
                label: (
                  <span className="product-details-gallery__variant-label">
                    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                      <AllInboxOutlinedIcon fontSize="small" />
                    </span>
                    <span className="product-details-gallery__variant-text">
                      <span className="product-details-gallery__variant-size">{inventoryDialog.labels.packagesTab}</span>
                    </span>
                  </span>
                ),
                content: renderInventoryTab("packages"),
              },
            ]}
            activeTabId={activeInventoryTab}
            onTabChange={(tabId) => setActiveInventoryTab(String(tabId))}
            maxWidth={inventoryDialog.maxWidth ?? "xl"}
            fullWidth
            surfaceClassName="pickup-location-inventory-modal-surface"
            dataTestId={inventoryDialog.dataTestId ?? "pickup-location-inventory-dialog"}
            className="pickup-location-inventory-modal-content"
          />
        )}
      </>
    );
  },
);

PickupLocationGrid.displayName = "PickupLocationGrid";
