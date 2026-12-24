import { useMemo } from "react";
import { OrderGrid, PurchaseOrderGrid, ViewPackageDetails } from "@simplishelf/opscards";
import { mockOrderService } from "../../../mockservices/mockOrderService";
import { mockPurchaseOrderService } from "../../../mockservices/mockPurchaseOrderService";
import { viewPackageDetailsProps } from "../data/viewpackagedetails-data";

export default function ViewPackageDetailsExample(): JSX.Element {
  const pkg = viewPackageDetailsProps.data;

  const { relatedPurchaseOrders, relatedOrders } = useMemo(() => {
    const pkgEntry = {
      packageName: pkg.name,
      packageType: pkg.type,
      length: pkg.length,
      breadth: pkg.breadth,
      height: pkg.height,
      maxWeight: pkg.maxWeight,
      capacity: pkg.capacity,
      quantity: 1,
    };

    const poRows = mockPurchaseOrderService
      .getAllRowsSnapshot()
      .slice(0, 8)
      .map((row: Record<string, any>) => ({
        ...row,
        packages: Array.isArray(row.packages) ? [pkgEntry, ...row.packages] : [pkgEntry],
      }));

    const orderRows = mockOrderService
      .getAllRowsSnapshot()
      .slice(0, 8)
      .map((row: Record<string, any>) => ({
        ...row,
        packages: Array.isArray(row.packages) ? [pkgEntry, ...row.packages] : [pkgEntry],
      }));

    return { relatedPurchaseOrders: poRows, relatedOrders: orderRows };
  }, [pkg]);

  return (
    <ViewPackageDetails
      {...viewPackageDetailsProps}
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
          gridKey="view-package-related-purchase-orders"
          dataTestId="view-package-related-purchase-orders"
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
          gridKey="view-package-related-orders"
          dataTestId="view-package-related-orders"
        />
      }
    />
  );
}
