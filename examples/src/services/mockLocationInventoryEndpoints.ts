import { GridLogicOperator } from "@mui/x-data-grid";
import type { PickupLocationInventoryEndpoints } from "@simplishelf/opscards";
import { mockPackageService } from "./mockPackageService";
import { mockProductService } from "./mockProductService";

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
        const locationId = request.pickupLocationId != null ? Number(request.pickupLocationId) : undefined;
        const baseItems = request.filterModel?.items ?? [];
        const scopedFilterModel =
          locationId != null && Number.isFinite(locationId)
            ? {
                ...(request.filterModel ?? { logicOperator: GridLogicOperator.And }),
                logicOperator: request.filterModel?.logicOperator ?? GridLogicOperator.And,
                items: [
                  ...baseItems,
                  {
                    id: "location-scope-product",
                    field: "variants.pickupLocationId",
                    operator: "equals",
                    value: locationId,
                  },
                ],
              }
            : request.filterModel;

        return mockProductService.fetchData({
          ...request,
          filterModel: scopedFilterModel,
          includeDeleted: false,
        });
      },
    },
    packages: {
      disableViews: true,
      hideIncludeDeleted: true,
      fetchData: async (request) => {
        const locationName = String(request.location?.locationName ?? request.location?.name ?? "");
        const baseLocationName = locationName.split(" · ")[0].trim().toLowerCase();
        const locationId = request.pickupLocationId != null ? String(request.pickupLocationId) : "";

        const result = await mockPackageService.fetchData({
          ...request,
          page: 0,
          pageSize: 1000,
          includeDeleted: false,
        });

        const matchingRows =
          baseLocationName || locationId
            ? result.rows.filter((pkg: Record<string, any>) => {
                const locs = Array.isArray(pkg.pickupLocations) ? pkg.pickupLocations : [];
                return locs.some((loc: Record<string, any>) => {
                  const pkgLocName = String(loc.name ?? "").trim().toLowerCase();
                  const pkgLocId = String(loc.pickupLocationId ?? loc.id ?? "");
                  return (
                    (locationId && pkgLocId === locationId) ||
                    (baseLocationName && pkgLocName.includes(baseLocationName))
                  );
                });
              })
            : result.rows;

        const start = request.page * request.pageSize;
        return {
          ...result,
          rows: matchingRows.slice(start, start + request.pageSize),
          rowCount: matchingRows.length,
        };
      },
    },
  };
}
