import type { GridColDef } from "@mui/x-data-grid";
import { createEntityGrid } from "../Tables/grids/entityGrids";

const commonActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 220,
  minWidth: 220,
  sortable: false,
  filterable: false,
};

export const PickupLocationGrid = createEntityGrid(
  "pickup-locations",
  [
    { field: "pickupLocationId", width: 80, minWidth: 80, type: "number" },
    { field: "locationName", minWidth: 400, flex: 2.2 },
    { field: "externalIds", minWidth: 230, flex: 1.1 },
    { field: "inventory", minWidth: 290, flex: 1.1, sortable: false, filterable: false },
    { field: "createdAt", minWidth: 250, flex: 1.25 },
    commonActionColumn,
  ],
  {
    pickupLocationId: "longText",
    locationName: "peopleDetails",
    externalIds: "badgeList",
    inventory: "inventoryCounts",
    createdAt: "audit",
    actions: "actions",
  },
  {
    locationName: {
      valueGetter: (_value, row) => {
        const record = (row ?? {}) as Record<string, unknown>;
        const rawAddress = record.address ?? record.addresses;
        const address =
          rawAddress && typeof rawAddress === "object" && !Array.isArray(rawAddress)
            ? {
                ...rawAddress,
                nickname:
                  (rawAddress as Record<string, unknown>).nickname ??
                  (rawAddress as Record<string, unknown>).addressNickName ??
                  record.addressNickName ??
                  "Primary Facility",
              }
            : null;
        return {
          name: record.locationName ?? record.name ?? record.addressNickName ?? "Unnamed location",
          addresses: address ? [address] : Array.isArray(record.addresses) ? record.addresses : [],
        };
      },
      peopleDetails: {
        showAddress: true,
        addressField: "addresses",
        addressDisplay: "chips",
        showAvatar: false,
        showNameIcon: false,
      },
    },
    externalIds: {
      valueGetter: (_value, row) => {
        const record = (row ?? {}) as Record<string, unknown>;
        if (Array.isArray(record.externalIds)) return record.externalIds;
        const badges: Array<{ label: string; description: string; id: string; color: string }> = [];
        const shipRocket = record.shipRocketPickupLocationId ?? record.shipRocket;
        const shippo = record.shippoAddressId ?? record.shippo;
        if (shipRocket) {
          badges.push({
            label: `ShipRocket ID: ${shipRocket}`,
            description: "Click to copy ShipRocket ID",
            id: String(shipRocket),
            color: "warning",
          });
        }
        if (shippo) {
          badges.push({
            label: `Shippo ID: ${shippo}`,
            description: "Click to copy Shippo ID",
            id: String(shippo),
            color: "info",
          });
        }
        return badges;
      },
      badgeList: {
        labelField: "label",
        titleField: "description",
      },
    },
    inventory: {
      valueGetter: (value, row) => {
        const record = (row ?? {}) as Record<string, unknown>;
        if (value && typeof value === "object" && !Array.isArray(value)) return value;
        return {
          products: Number(record.productCount ?? (record.inventory as Record<string, unknown>)?.products ?? 0),
          packages: Number(record.packageCount ?? (record.inventory as Record<string, unknown>)?.packages ?? 0),
        };
      },
      inventoryCounts: {
        ariaLabel: "View products and packages at this location",
      },
    },
    createdAt: {
      audit: {
        showAvatar: true,
      },
    },
  },
);
