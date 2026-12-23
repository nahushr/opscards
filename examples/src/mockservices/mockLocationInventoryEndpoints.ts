import { GridLogicOperator } from "@mui/x-data-grid";
import type { PickupLocationInventoryEndpoints, SuperDataGridFilterModel } from "@simplishelf/opscards";
import { mockPackageService } from "./mockPackageService";
import { mockProductService } from "./mockProductService";

function filterByLocation(
  filterModel: SuperDataGridFilterModel | null | undefined,
  field: string,
  locationId: number,
): SuperDataGridFilterModel {
  const existingFilter = filterModel?.filterQuery ?? {
    combinator: filterModel?.logicOperator === GridLogicOperator.Or ? "or" : "and",
    rules: (filterModel?.items ?? [])
      .filter((item) => item.field && item.operator)
      .map((item) => ({
        ...(item.id == null ? {} : { id: String(item.id) }),
        field: item.field,
        operator: item.operator,
        value: item.value,
      })),
  };

  return {
    ...(filterModel ?? {}),
    items: filterModel?.items ?? [],
    logicOperator: GridLogicOperator.And,
    filterQuery: {
      combinator: "and",
      rules: [
        existingFilter,
        {
          id: `pickup-location-${locationId}`,
          field,
          operator: "equals",
          value: locationId,
        },
      ],
    },
  };
}

function getLocationId(request: { pickupLocationId?: string | number; location?: Record<string, unknown> }): number | null {
  const rawId = request.pickupLocationId ?? request.location?.pickupLocationId ?? request.location?.id;
  if (rawId == null || rawId === "") return null;
  const locationId = Number(rawId);
  return Number.isFinite(locationId) ? locationId : null;
}

/**
 * Builds location-scoped `inventoryEndpoints` for `PickupLocationGrid` so clicking a
 * pickup location row fetches only products and packages stocked at that `pickupLocationId`.
 */
export function createLocationInventoryEndpoints(): PickupLocationInventoryEndpoints {
  return {
    products: {
      disableViews: true,
      hideIncludeDeleted: true,
      fetchData: async (request) => {
        const locationId = getLocationId(request);
        if (locationId == null) return { rows: [], rowCount: 0 };

        return mockProductService.fetchData({
          ...request,
          viewId: null,
          filterModel: filterByLocation(request.filterModel, "variants.pickupLocationId", locationId),
          includeDeleted: false,
        });
      },
    },
    packages: {
      disableViews: true,
      hideIncludeDeleted: true,
      fetchData: async (request) => {
        const locationId = getLocationId(request);
        if (locationId == null) return { rows: [], rowCount: 0 };

        const result = await mockPackageService.fetchData({
          ...request,
          viewId: null,
          filterModel: filterByLocation(request.filterModel, "pickupLocations.pickupLocationId", locationId),
          includeDeleted: false,
        });

        return {
          ...result,
          rows: result.rows.map((pkg: Record<string, unknown>) => ({
            ...pkg,
            pickupLocations: Array.isArray(pkg.pickupLocations)
              ? pkg.pickupLocations.filter((location) => {
                  if (!location || typeof location !== "object") return false;
                  const locationRecord = location as Record<string, unknown>;
                  return Number(locationRecord.pickupLocationId ?? locationRecord.id) === locationId;
                })
              : [],
          })),
        };
      },
    },
  };
}
