import { useMemo } from "react";
import {
  OrderGrid,
  PurchaseOrderGrid,
  ShipmentsGrid,
  ViewPickupLocationDetails,
} from "@simplishelf/opscards";
import { mockOrderService } from "../../../mockservices/mockOrderService";
import { mockPurchaseOrderService } from "../../../mockservices/mockPurchaseOrderService";
import serverShipmentsData from "../../../data/serverShipments400.json";
import { viewPickupLocationDetailsProps } from "../data/viewpickuplocationdetails-data";

export default function ViewPickupLocationDetailsExample(): JSX.Element {
  const loc = viewPickupLocationDetailsProps.data;
  const locId = String(loc.pickupLocationId);
  const locName = loc.locationName;

  const { relatedPurchaseOrders, relatedOrders, relatedShipments } = useMemo(() => {
    const allShipments = serverShipmentsData as Record<string, any>[];
    const directShipments = allShipments.filter((s) => {
      const originId = String(s.pickupLocation?.pickupLocationId ?? s.pickupLocationId ?? "");
      const originName = String(s.pickupLocation?.addressNickName ?? s.pickupLocation?.name ?? "");
      return originId === locId || (locName && originName.toLowerCase().includes(locName.toLowerCase()));
    });

    const shipmentsForLocation = (directShipments.length >= 6 ? directShipments : allShipments.slice(0, 8)).map(
      (s, idx) => ({
        ...s,
        isReturn: idx % 3 === 2 ? true : Boolean(s.isReturn),
        pickupLocation: {
          ...(s.pickupLocation ?? {}),
          pickupLocationId: loc.pickupLocationId,
          addressNickName: locName,
          name: locName,
        },
      }),
    );

    const poRows = mockPurchaseOrderService
      .getAllRowsSnapshot()
      .slice(0, 8)
      .map((row: Record<string, any>, idx: number) => ({
        ...row,
        shipments: Array.isArray(row.shipments) && row.shipments.length > 0
          ? row.shipments.map((sh: Record<string, any>) => ({
              ...sh,
              pickupLocationId: loc.pickupLocationId,
              originLocationName: locName,
            }))
          : [shipmentsForLocation[idx % shipmentsForLocation.length]],
      }));

    const orderRows = mockOrderService
      .getAllRowsSnapshot()
      .slice(0, 8)
      .map((row: Record<string, any>, idx: number) => ({
        ...row,
        shipments: Array.isArray(row.shipments) && row.shipments.length > 0
          ? row.shipments.map((sh: Record<string, any>) => ({
              ...sh,
              pickupLocationId: loc.pickupLocationId,
              originLocationName: locName,
            }))
          : [shipmentsForLocation[idx % shipmentsForLocation.length]],
      }));

    return {
      relatedPurchaseOrders: poRows,
      relatedOrders: orderRows,
      relatedShipments: shipmentsForLocation.slice(0, 8),
    };
  }, [loc.pickupLocationId, locName, locId]);

  return (
    <ViewPickupLocationDetails
      {...viewPickupLocationDetailsProps}
      purchaseOrdersContent={
        <PurchaseOrderGrid
          rows={relatedPurchaseOrders}
          showActionsColumn={false}
          checkboxSelection={false}
          embedded
          embeddedFrame={false}
          workspacePadding="none"
          columnHeaderHeight={72}
          autoSizeColumns={false}
          disableExport={false}
          disableViews={false}
          defaultViewsOpen={false}
          toolbarFeatures={["views", "filter", "columns", "density", "export", "reset"]}
          height={760}
          minHeight={680}
          gridKey="view-location-related-purchase-orders"
          dataTestId="view-location-related-purchase-orders"
        />
      }
      ordersContent={
        <OrderGrid
          rows={relatedOrders}
          showActionsColumn={false}
          checkboxSelection={false}
          embedded
          embeddedFrame={false}
          workspacePadding="none"
          columnHeaderHeight={72}
          autoSizeColumns={false}
          disableExport={false}
          disableViews={false}
          defaultViewsOpen={false}
          toolbarFeatures={["views", "filter", "columns", "density", "export", "reset"]}
          height={760}
          minHeight={680}
          gridKey="view-location-related-orders"
          dataTestId="view-location-related-orders"
        />
      }
      shipmentsContent={
        <ShipmentsGrid
          rows={relatedShipments}
          showActionsColumn={false}
          checkboxSelection={false}
          embedded
          embeddedFrame={false}
          workspacePadding="none"
          columnHeaderHeight={72}
          autoSizeColumns={false}
          disableExport={false}
          disableViews={false}
          defaultViewsOpen={false}
          toolbarFeatures={["views", "filter", "columns", "density", "export", "reset"]}
          height={760}
          minHeight={680}
          gridKey="view-location-related-shipments"
          dataTestId="view-location-related-shipments"
        />
      }
    />
  );
}
