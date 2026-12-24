import serverPackagesData from "../data/serverPackages500.json";
import serverPackageMappingsData from "../data/serverPackagePickupLocationMappings.json";
import serverVariantMappingsData from "../data/serverProductVariantPickupLocationMappings.json";
import serverPickupLocationsData from "../data/serverPickupLocations500.json";
import serverOrdersData from "../data/serverOrders500.json";
import serverPurchaseOrdersData from "../data/serverPurchaseOrders.json";
import serverShipmentsData from "../data/serverShipments400.json";
import serverPaymentsData from "../data/serverPayments500.json";
import {
  EXEC_PALETTE,
  formatShortUsd,
  makeExecChartLabels,
  type ExecutiveDashboardConfig,
} from "./ExecutiveDashboardPrimitives";

type Rec = Record<string, any>;

function countBy<T>(rows: T[], keyFn: (row: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row)?.trim() || "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function sumBy<T>(rows: T[], keyFn: (row: T) => string, valueFn: (row: T) => number): Array<[string, number]> {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row)?.trim() || "Unknown";
    totals.set(key, (totals.get(key) ?? 0) + (Number(valueFn(row)) || 0));
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1]);
}

function dateMonth(value: unknown): string | null {
  const date = new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  const shortMonth = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));
  return `${shortMonth} '${String(year).slice(-2)}`;
}

function groupMonthly<T>(rows: T[], dateFn: (row: T) => unknown): Array<[string, T[]]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = dateMonth(dateFn(row));
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function money(value: number): number {
  return Math.round(value * 100) / 100;
}

/* 1. PACKAGING */
export function buildPackagingDashboard(): ExecutiveDashboardConfig {
  const packages = (serverPackagesData as Rec[]).filter((pkg) => !pkg.isDeleted);
  const activeLocationIds = new Set(
    (serverPickupLocationsData as Rec[])
      .filter((location) => !location.isDeleted)
      .map((location) => Number(location.pickupLocationId)),
  );
  const packageById = new Map(packages.map((pkg) => [Number(pkg.packageId), pkg]));
  const mappings = (serverPackageMappingsData as Rec[]).filter((mapping) =>
    packageById.has(Number(mapping.packageId)) && activeLocationIds.has(Number(mapping.pickupLocationId)),
  );
  const mappedUnitsByPackage = new Map<number, number>();
  const mappedUnitsByType = new Map<string, number>();
  const mappedLocations = new Set<number>();

  for (const mapping of mappings) {
    const packageId = Number(mapping.packageId);
    const packageRecord = packageById.get(packageId);
    if (!packageRecord) continue;
    const units = Number(mapping.availableQuantity) || 0;
    const packageType = String(packageRecord.packageType || "Other");
    mappedUnitsByPackage.set(packageId, (mappedUnitsByPackage.get(packageId) ?? 0) + units);
    mappedUnitsByType.set(packageType, (mappedUnitsByType.get(packageType) ?? 0) + units);
    mappedLocations.add(Number(mapping.pickupLocationId));
  }

  const typeCounts = countBy(packages, (pkg) => String(pkg.packageType || "Other"));
  const totalMappedUnits = [...mappedUnitsByPackage.values()].reduce((total, value) => total + value, 0);
  const extendedListedValue = packages.reduce(
    (total, pkg) => total + (Number(pkg.pricePerUnit) || 0) * (mappedUnitsByPackage.get(Number(pkg.packageId)) ?? 0),
    0,
  );
  const averageUnitPrice = packages.length
    ? packages.reduce((total, pkg) => total + (Number(pkg.pricePerUnit) || 0), 0) / packages.length
    : 0;
  const averageCapacity = packages.length
    ? packages.reduce((total, pkg) => total + (Number(pkg.standardCapacity) || 0), 0) / packages.length
    : 0;
  const unitsByPackage = packages.map((pkg) => ({
    pkg,
    units: mappedUnitsByPackage.get(Number(pkg.packageId)) ?? 0,
  }));
  const mostStocked = [...unitsByPackage].sort((a, b) => b.units - a.units).slice(0, 6);
  const leastStocked = [...unitsByPackage].sort((a, b) => a.units - b.units).slice(0, 6);
  const mostExpensive = [...packages].sort((a, b) => Number(b.pricePerUnit) - Number(a.pricePerUnit)).slice(0, 6);
  const costPerCapacity = [...packages]
    .filter((pkg) => Number(pkg.standardCapacity) > 0)
    .sort((a, b) => Number(a.pricePerUnit) / Number(a.standardCapacity) - Number(b.pricePerUnit) / Number(b.standardCapacity))
    .slice(0, 6);
  const typeLabels = typeCounts.map(([label]) => label);
  const inventoryForTypes = typeLabels.map((label) => mappedUnitsByType.get(label) ?? 0);
  const skuCountForTypes = typeLabels.map((label) => typeCounts.find(([type]) => type === label)?.[1] ?? 0);

  return {
    id: "packaging-exec-dashboard",
    headlineTitle: "Packaging Portfolio & Inventory",
    headlineSubtitle: "Catalog breadth, mapped on-hand quantities, and unit economics from package and location records.",
    kpis: [
      { id: "pkg-skus", label: "Active Package SKUs", value: packages.length, format: "number", iconName: "inventory" },
      { id: "pkg-stock", label: "Mapped Package Units", value: totalMappedUnits, format: "number", detail: `${mappings.length.toLocaleString()} package-location records`, iconName: "orders" },
      { id: "pkg-listed-value", label: "Stock at Listed Price", value: Math.round(extendedListedValue), format: "currency", currency: "USD", detail: "Unit price × mapped quantity", iconName: "revenue" },
      { id: "pkg-avg-price", label: "Average Unit Price", value: money(averageUnitPrice), format: "currency", currency: "USD", detail: "Across active package SKUs", iconName: "revenue" },
      { id: "pkg-capacity", label: "Avg. Standard Capacity", value: money(averageCapacity), format: "number", suffix: " units", detail: "Per package SKU", iconName: "inventory" },
    ],
    leadersTitle: "Inventory Coverage & Cost Outliers",
    leadersSubtitle: "Use mapped quantities to plan replenishment and compare unit price against standard capacity.",
    leaderboards: [
      {
        id: "pkg-stock-high",
        title: "Most Units on Hand by Package",
        subtitle: "Mapped available quantity summed across locations.",
        format: "number",
        items: mostStocked.map(({ pkg, units }, index) => ({
          id: `pkg-stock-high-${index}`,
          label: String(pkg.packageName || `Package #${pkg.packageId}`),
          value: units,
          detail: `${pkg.packageType} · ${pkg.standardCapacity} standard units`,
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "pkg-stock-low",
        title: "Lowest Units on Hand by Package",
        subtitle: "Review stock placement and replenishment by SKU; no reorder threshold is defined in this fixture.",
        format: "number",
        items: leastStocked.map(({ pkg, units }, index) => ({
          id: `pkg-stock-low-${index}`,
          label: String(pkg.packageName || `Package #${pkg.packageId}`),
          value: units,
          detail: `${pkg.packageType} · ${pkg.currency} ${Number(pkg.pricePerUnit).toFixed(2)}/unit`,
          color: index < 2 ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "pkg-cost-capacity",
        title: "Lowest Price per Standard Capacity",
        subtitle: "Catalog unit price divided by the package's standard capacity.",
        format: "currency",
        currency: "USD",
        items: costPerCapacity.map((pkg, index) => ({
          id: `pkg-cost-capacity-${index}`,
          label: String(pkg.packageName || `Package #${pkg.packageId}`),
          value: money(Number(pkg.pricePerUnit) / Number(pkg.standardCapacity)),
          detail: `$${Number(pkg.pricePerUnit).toFixed(2)} per package · ${pkg.standardCapacity} capacity`,
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "pkg-cost-high",
        title: "Highest Unit-Price Packages",
        subtitle: "Compare premium formats and their assigned stock levels.",
        format: "currency",
        currency: "USD",
        items: mostExpensive.map((pkg, index) => ({
          id: `pkg-cost-high-${index}`,
          label: String(pkg.packageName || `Package #${pkg.packageId}`),
          value: Number(pkg.pricePerUnit) || 0,
          detail: `${pkg.packageType} · ${mappedUnitsByPackage.get(Number(pkg.packageId)) ?? 0} mapped units`,
          color: "#d97706",
        })),
      },
    ],
    chartsTitle: "Package Format & Stock Mix",
    chartsSubtitle: `${mappedLocations.size} fulfillment locations have package inventory records.`,
    comboCharts: [
      {
        id: "pkg-inventory-by-type",
        title: "Mapped Units and SKU Count by Package Type",
        subtitle: "Inventory units are shown as bars; package catalog count uses the line axis.",
        categories: typeLabels,
        bars: [{ id: "units", label: "Mapped units", values: inventoryForTypes, color: "#17563d", valueFormat: "number" }],
        lines: [{ id: "skus", label: "Package SKUs", values: skuCountForTypes, color: "#d97706", valueFormat: "number" }],
        lineAxis: { min: 0, max: Math.max(...skuCountForTypes, 1) * 1.15, label: "Package SKUs" },
        height: 330,
        labels: makeExecChartLabels("Package inventory and catalog by type"),
      },
    ],
    donutCharts: [
      {
        id: "pkg-type-share",
        title: "Active Package SKUs by Type",
        subtitle: "Catalog share by package format.",
        segments: typeCounts.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(packages.length),
        centerLabel: "SKUs",
        height: 300,
        labels: makeExecChartLabels("Package SKU format share"),
      },
    ],
  };
}

/* 2. FULFILLMENT CENTERS */
export function buildFulfillmentCentersDashboard(): ExecutiveDashboardConfig {
  const locations = (serverPickupLocationsData as Rec[]).filter((location) => !location.isDeleted);
  const activeLocationIds = new Set(locations.map((location) => Number(location.pickupLocationId)));
  const inventoryPositions = (serverVariantMappingsData as Rec[]).filter(
    (mapping) => mapping.isActive && activeLocationIds.has(Number(mapping.pickupLocationId)),
  );
  const activePackageIds = new Set(
    (serverPackagesData as Rec[])
      .filter((pkg) => !pkg.isDeleted)
      .map((pkg) => Number(pkg.packageId)),
  );
  const packageMappings = (serverPackageMappingsData as Rec[]).filter(
    (mapping) => activePackageIds.has(Number(mapping.packageId)) && activeLocationIds.has(Number(mapping.pickupLocationId)),
  );
  const locationById = new Map(locations.map((location) => [Number(location.pickupLocationId), location]));
  const inventoryUnits = inventoryPositions.reduce((total, mapping) => total + (Number(mapping.availableStock) || 0), 0);
  const belowReorder = inventoryPositions.filter((mapping) => Number(mapping.availableStock) <= Number(mapping.reorderLevel));
  const atOrBelowMinimum = inventoryPositions.filter((mapping) => Number(mapping.availableStock) <= Number(mapping.minStockLevel));
  const locationsWithStock = new Set(inventoryPositions.map((mapping) => Number(mapping.pickupLocationId)));
  const packageUnits = packageMappings.reduce((total, mapping) => total + (Number(mapping.availableQuantity) || 0), 0);
  const shippoConnected = locations.filter((location) => Boolean(location.shippoAddressId)).length;
  const shipRocketConnected = locations.filter((location) => Boolean(location.shipRocketPickupLocationId)).length;
  const positionsByLocation = new Map<number, Rec[]>();
  for (const position of inventoryPositions) {
    const locationId = Number(position.pickupLocationId);
    positionsByLocation.set(locationId, [...(positionsByLocation.get(locationId) ?? []), position]);
  }
  const locationStock = [...positionsByLocation.entries()].map(([locationId, positions]) => ({
    location: locationById.get(locationId),
    positions,
    units: positions.reduce((total, position) => total + (Number(position.availableStock) || 0), 0),
    riskPositions: positions.filter((position) => Number(position.availableStock) <= Number(position.reorderLevel)).length,
  }));
  const topInventoryLocations = [...locationStock].sort((a, b) => b.units - a.units).slice(0, 8);
  const riskLocations = [...locationStock].sort((a, b) => b.riskPositions - a.riskPositions).slice(0, 8);
  const riskPositionPct = inventoryPositions.length ? (belowReorder.length / inventoryPositions.length) * 100 : 0;
  const topLocationLabels = topInventoryLocations.map(({ location }, index) =>
    String(location?.addressNickName || `Location ${index + 1}`),
  );
  const topLocationUnits = topInventoryLocations.map(({ units }) => units);
  const topRiskCounts = topInventoryLocations.map(({ location }) =>
    locationStock.find((item) => Number(item.location?.pickupLocationId) === Number(location?.pickupLocationId))?.riskPositions ?? 0,
  );

  return {
    id: "fc-exec-dashboard",
    headlineTitle: "Fulfillment Network Capacity & Inventory Risk",
    headlineSubtitle: "Facility coverage, product inventory positions, package allocation, and replenishment exceptions.",
    kpis: [
      { id: "fc-locations", label: "Active Fulfillment Centers", value: locations.length, format: "number", detail: `${locationsWithStock.size} have active product inventory`, iconName: "inventory" },
      { id: "fc-products", label: "Active Inventory Positions", value: inventoryPositions.length, format: "number", detail: "Product variant × location records", iconName: "orders" },
      { id: "fc-units", label: "Available Product Units", value: inventoryUnits, format: "number", detail: "Sum of availableStock", iconName: "inventory" },
      { id: "fc-reorder", label: "Positions at or Below Reorder", value: belowReorder.length, format: "number", detail: `${riskPositionPct.toFixed(1)}% of positions · ${atOrBelowMinimum.length} at/below minimum`, iconName: "customers" },
      { id: "fc-package-stock", label: "Available Package Units", value: packageUnits, format: "number", detail: `${packageMappings.length.toLocaleString()} package-location records`, iconName: "orders" },
      { id: "fc-integrations", label: "Shippo-Connected Centers", value: shippoConnected, format: "number", detail: `${shipRocketConnected} also have ShipRocket IDs`, iconName: "revenue" },
    ],
    leadersTitle: "Inventory Concentration & Replenishment Risk",
    leadersSubtitle: "Compare hub stock volume with the number of active product positions at or below reorder level.",
    leaderboards: [
      {
        id: "fc-location-stock",
        title: "Largest Product Stock by Center",
        subtitle: "Available product units across active mapped variants.",
        format: "number",
        items: topInventoryLocations.map(({ location, units }, index) => ({
          id: `fc-stock-${index}`,
          label: String(location?.addressNickName || `Location ${index + 1}`),
          value: units,
          detail: `${locationStock.find((item) => item.location === location)?.positions.length ?? 0} active positions`,
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "fc-location-risk",
        title: "Most Reorder-Level Exceptions",
        subtitle: "Active product positions with available stock at or below their configured reorder level.",
        format: "number",
        items: riskLocations.map(({ location, riskPositions, positions }, index) => ({
          id: `fc-risk-${index}`,
          label: String(location?.addressNickName || `Location ${index + 1}`),
          value: riskPositions,
          detail: `${positions.length} active positions · ${location?.pickupLocationId ?? "ID unavailable"}`,
          color: riskPositions > 0 ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
    ],
    chartsTitle: "Facility Inventory Footprint",
    chartsSubtitle: `${atOrBelowMinimum.length} active product positions are at or below minimum stock in the current fixture. Shipment pickup IDs are not joined to this facility master.`,
    comboCharts: [
      {
        id: "fc-stock-risk-by-location",
        title: "Top Stocked Centers and Reorder Exceptions",
        subtitle: "Bars show available product units; line shows product positions at or below reorder level.",
        categories: topLocationLabels,
        bars: [{ id: "units", label: "Available units", values: topLocationUnits, valueFormat: "number", color: "#17563d" }],
        lines: [{ id: "risk", label: "At/below reorder", values: topRiskCounts, valueFormat: "number", color: "#d97706" }],
        lineAxis: { min: 0, max: Math.max(...topRiskCounts, 1) * 1.2, label: "Reorder-level positions" },
        height: 340,
        labels: makeExecChartLabels("Facility stock and replenishment exceptions"),
      },
    ],
    donutCharts: [
      {
        id: "fc-reorder-share",
        title: "Active Positions by Reorder State",
        subtitle: "Inventory positions with stock above vs at or below the configured reorder point.",
        segments: [
          { id: "above-reorder", label: "Above reorder", value: inventoryPositions.length - belowReorder.length, color: "#17563d" },
          { id: "at-below-reorder", label: "At/below reorder", value: belowReorder.length, color: "#d97706" },
        ],
        valueFormat: "number",
        centerValue: String(inventoryPositions.length),
        centerLabel: "Positions",
        height: 300,
        labels: makeExecChartLabels("Inventory position reorder status"),
      },
    ],
  };
}

/* 3. ORDERS & PURCHASE ORDERS */
export function buildOrdersDashboard(): ExecutiveDashboardConfig {
  const orders = (serverOrdersData as Rec[]).filter((order) => !order.isDeleted);
  const purchaseOrders = (serverPurchaseOrdersData as Rec[]).filter((order) => !order.isDeleted);
  const capturedOrders = orders.filter((order) => String(order.paymentStatus).toLowerCase() === "captured");
  const capturedOrderValue = capturedOrders.reduce((total, order) => total + (Number(order.grandTotal) || 0), 0);
  const uncapturedOrderValue = orders
    .filter((order) => String(order.paymentStatus).toLowerCase() !== "captured")
    .reduce((total, order) => total + (Number(order.grandTotal) || 0), 0);
  const cancelledOrders = orders.filter((order) => String(order.orderStatus).toLowerCase() === "cancelled");
  const cancelledShare = orders.length ? (cancelledOrders.length / orders.length) * 100 : 0;
  const committedPOs = purchaseOrders.filter((order) => /approved|partially received/i.test(String(order.status || order.purchaseOrderStatus)));
  const committedPOValue = committedPOs.reduce((total, order) => total + (Number(order.grandTotal) || 0), 0);
  const openPOBalance = purchaseOrders.reduce((total, order) => total + (Number(order.pendingAmount) || 0), 0);
  const capturedRevenueByCustomer = sumBy(capturedOrders, (order) => String(order.customerName || "Unknown customer"), (order) => Number(order.grandTotal) || 0);
  const committedPOByVendor = sumBy(committedPOs, (order) => String(order.vendorName || order.vendor || "Unknown vendor"), (order) => Number(order.grandTotal) || 0);
  const orderedProducts = committedPOs.flatMap((order) => Array.isArray(order.products) ? order.products : []);
  const poUnitsByProduct = sumBy(
    orderedProducts,
    (line) => String(line.product?.title || line.product?.name || `Product ${line.productId ?? "unknown"}`),
    (line) => Number(line.quantity) || 0,
  );
  const statusOrders = countBy(orders, (order) => String(order.orderStatus || "Unknown"));
  const paymentStates = countBy(orders, (order) => String(order.paymentStatus || "Unknown"));
  const poStatuses = countBy(purchaseOrders, (order) => String(order.status || order.purchaseOrderStatus || "Unknown"));
  const channelRevenue = sumBy(capturedOrders, (order) => String(order.channel || "Unknown channel"), (order) => Number(order.grandTotal) || 0);
  const stateRevenue = sumBy(capturedOrders, (order) => String(order.shippingAddress?.state || "Unknown state"), (order) => Number(order.grandTotal) || 0);
  const channelCounts = countBy(capturedOrders, (order) => String(order.channel || "Unknown channel"));
  const orderMonths = groupMonthly(orders, (order) => order.createdAt);
  const poMonths = groupMonthly(committedPOs, (order) => order.createdAt);
  const monthlyLabels = orderMonths.map(([month]) => monthLabel(month));
  const monthlyCapturedValue = orderMonths.map(([, rows]) => rows
    .filter((order) => String(order.paymentStatus).toLowerCase() === "captured")
    .reduce((total, order) => total + (Number(order.grandTotal) || 0), 0));
  const monthlyOrderCount = orderMonths.map(([, rows]) => rows.length);
  const monthlyQualifiedPOValue = poMonths.map(([, rows]) => rows.reduce((total, order) => total + (Number(order.grandTotal) || 0), 0));
  const monthlyQualifiedPOCount = poMonths.map(([, rows]) => rows.length);
  const monthlyPOLabels = poMonths.map(([month]) => monthLabel(month));
  const revenueByChannelLabels = channelRevenue.slice(0, 6).map(([label]) => label);
  const revenueByChannel = channelRevenue.slice(0, 6).map(([, value]) => value);
  const ordersByChannel = revenueByChannelLabels.map((label) => channelCounts.find(([channel]) => channel === label)?.[1] ?? 0);

  return {
    id: "orders-exec-dashboard",
    headlineTitle: "Order Demand, Collection & Procurement",
    headlineSubtitle: "Separate captured order value from payment exposure, and track approved procurement commitments.",
    kpis: [
      { id: "ord-count", label: "Order Records", value: orders.length, format: "number", iconName: "orders" },
      { id: "ord-captured", label: "Captured Order Value", value: Math.round(capturedOrderValue), format: "currency", currency: "USD", detail: `${capturedOrders.length} orders with captured payment status`, iconName: "revenue" },
      { id: "ord-aov", label: "Avg. Captured Order", value: Math.round(capturedOrders.length ? capturedOrderValue / capturedOrders.length : 0), format: "currency", currency: "USD", detail: "Captured value ÷ captured orders", iconName: "orders" },
      { id: "ord-cancel", label: "Cancelled Orders", value: cancelledOrders.length, format: "number", detail: `${cancelledShare.toFixed(1)}% of order records`, iconName: "customers" },
      { id: "ord-exposure", label: "Value Outside Captured Status", value: Math.round(uncapturedOrderValue), format: "currency", currency: "USD", detail: "Pending, authorized, or voided order payment status", iconName: "revenue" },
      { id: "ord-po-commit", label: "Committed PO Value", value: Math.round(committedPOValue), format: "currency", currency: "USD", detail: `${committedPOs.length} approved or part-received POs · $${Math.round(openPOBalance).toLocaleString()} open balance`, iconName: "inventory" },
    ],
    leadersTitle: "Customer, Vendor & Procurement Drivers",
    leadersSubtitle: "Use captured demand and committed PO records to prioritize account and supplier conversations.",
    leaderboards: [
      {
        id: "ord-customer-captured",
        title: "Top Customers by Captured Order Value",
        subtitle: "Order totals are included only where paymentStatus is Captured.",
        format: "currency",
        currency: "USD",
        items: capturedRevenueByCustomer.slice(0, 6).map(([label, value], index) => ({ id: `ord-customer-${index}`, label, value: Math.round(value), color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
      {
        id: "ord-vendors",
        title: "Vendor Commitments",
        subtitle: "Approved and partially received purchase orders, ranked by recorded PO value.",
        format: "currency",
        currency: "USD",
        items: committedPOByVendor.slice(0, 6).map(([label, value], index) => ({ id: `ord-vendor-${index}`, label, value: Math.round(value), color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
      {
        id: "ord-po-products",
        title: "Most Ordered Products on Committed POs",
        subtitle: "Units from product lines on approved and partially received purchase orders.",
        format: "number",
        items: poUnitsByProduct.slice(0, 6).map(([label, value], index) => ({ id: `ord-product-${index}`, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
    ],
    chartsTitle: "Demand Trend, Order State & Channel Mix",
    chartsSubtitle: "Monthly values represent fixture records by creation month; no prior-period comparator is inferred.",
    comboCharts: [
      {
        id: "ord-monthly-captured",
        title: "Monthly Captured Order Value & Order Count",
        subtitle: "Bars show captured order value; line shows all order records created in each month.",
        categories: monthlyLabels,
        bars: [{ id: "captured-value", label: "Captured order value", values: monthlyCapturedValue, valueFormat: "currency", currency: "USD", color: "#17563d" }],
        lines: [{ id: "orders", label: "Order records", values: monthlyOrderCount, valueFormat: "number", color: "#d97706" }],
        lineAxis: { min: 0, max: Math.max(...monthlyOrderCount, 1) * 1.15, label: "Order records" },
        valueFormat: "currency",
        currency: "USD",
        height: 340,
        labels: makeExecChartLabels("Monthly captured orders"),
      },
      {
        id: "ord-po-monthly",
        title: "Monthly Committed Purchase Order Value",
        subtitle: "PO value by creation month for approved and partially received records.",
        categories: monthlyPOLabels,
        bars: [{ id: "po-value", label: "Committed PO value", values: monthlyQualifiedPOValue, valueFormat: "currency", currency: "USD", color: "#267355" }],
        lines: [{ id: "po-count", label: "Committed POs", values: monthlyQualifiedPOCount, valueFormat: "number", color: "#d97706" }],
        lineAxis: { min: 0, max: Math.max(...monthlyQualifiedPOCount, 1) * 1.15, label: "Committed POs" },
        valueFormat: "currency",
        currency: "USD",
        height: 320,
        labels: makeExecChartLabels("Monthly committed purchase orders"),
      },
      {
        id: "ord-channel-value",
        title: "Captured Value by Sales Channel",
        subtitle: "Bars show captured order value; line shows captured order count for context.",
        categories: revenueByChannelLabels,
        bars: [{ id: "channel-value", label: "Captured value", values: revenueByChannel, valueFormat: "currency", currency: "USD", color: "#17563d" }],
        lines: [{ id: "channel-orders", label: "Captured orders", values: ordersByChannel, valueFormat: "number", color: "#2b6cb0" }],
        lineAxis: { min: 0, max: Math.max(...ordersByChannel, 1) * 1.15, label: "Captured orders" },
        height: 340,
        labels: makeExecChartLabels("Captured value by channel"),
      },
    ],
    donutCharts: [
      {
        id: "ord-status",
        title: "Orders by Lifecycle Status",
        segments: statusOrders.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(orders.length),
        centerLabel: "Orders",
        height: 300,
        labels: makeExecChartLabels("Orders by lifecycle status"),
      },
      {
        id: "po-status",
        title: "Purchase Orders by Status",
        segments: poStatuses.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(purchaseOrders.length),
        centerLabel: "Purchase orders",
        height: 300,
        labels: makeExecChartLabels("Purchase orders by status"),
      },
    ],
    pieCharts: [
      {
        id: "ord-payment-state",
        title: "Order Payment Status Mix",
        subtitle: "Payment status is tracked separately from order lifecycle status.",
        segments: paymentStates.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Order payment status mix"),
      },
    ],
    horizontalBarCharts: [
      {
        id: "ord-captured-by-state",
        title: "Captured Order Value by Destination State",
        subtitle: "Order value uses only records with Captured payment status.",
        categories: stateRevenue.slice(0, 8).map(([label]) => label),
        series: [{ id: "value", label: "Captured order value", data: stateRevenue.slice(0, 8).map(([, value]) => Math.round(value)), color: "#267355" }],
        valueFormat: "currency",
        currency: "USD",
        height: 320,
        labels: makeExecChartLabels("Captured order value by state"),
      },
    ],
  };
}

/* 4. SHIPMENTS */
export function buildShipmentsDashboard(): ExecutiveDashboardConfig {
  const shipments = (serverShipmentsData as Rec[]).filter((shipment) => !shipment.isDeleted);
  const carriers = countBy(shipments, (shipment) => String(shipment.selectedCourierName || "Unassigned"));
  const statuses = countBy(shipments, (shipment) => String(shipment.status || "Unknown"));
  const sources = countBy(shipments, (shipment) => String(shipment.sourceType || "Unknown"));
  const destinationStates = countBy(shipments, (shipment) => String(shipment.deliveryAddress?.state || "Unknown"));
  const claimStatuses = countBy(shipments, (shipment) => String(shipment.claimStatus || "No claim status"));
  const deliveredCount = shipments.filter((shipment) => String(shipment.status || "").toLowerCase() === "delivered").length;
  const returnCount = shipments.filter((shipment) => Boolean(shipment.isReturn)).length;
  const openClaims = shipments.filter((shipment) => /open|under review/i.test(String(shipment.claimStatus || ""))).length;
  const totalRecordedCost = shipments.reduce((total, shipment) => total + (Number(shipment.totalCost) || 0), 0);
  const shippingCost = shipments.reduce((total, shipment) => total + (Number(shipment.shippingCost) || 0), 0);
  const packagingCost = shipments.reduce((total, shipment) => total + (Number(shipment.packagingCost) || 0), 0);
  const months = groupMonthly(shipments, (shipment) => shipment.createdAt);
  const monthLabels = months.map(([month]) => monthLabel(month));
  const monthlyRecordedCost = months.map(([, rows]) => rows.reduce((total, shipment) => total + (Number(shipment.totalCost) || 0), 0));
  const monthlyShipments = months.map(([, rows]) => rows.length);

  return {
    id: "shipments-exec-dashboard",
    headlineTitle: "Shipment Flow, Cost & Exceptions",
    headlineSubtitle: "Track current shipment status, reverse-logistics volume, claims, and recorded transportation costs.",
    kpis: [
      { id: "sh-total", label: "Shipment Records", value: shipments.length, format: "number", iconName: "inventory" },
      { id: "sh-delivered", label: "Currently Delivered", value: deliveredCount, format: "number", detail: `${shipments.length ? ((deliveredCount / shipments.length) * 100).toFixed(1) : 0}% of this snapshot`, iconName: "orders" },
      { id: "sh-returns", label: "Return Shipments", value: returnCount, format: "number", detail: `${shipments.length ? ((returnCount / shipments.length) * 100).toFixed(1) : 0}% of shipment records`, iconName: "customers" },
      { id: "sh-claims", label: "Open / Under-Review Claims", value: openClaims, format: "number", detail: "Current claimStatus records", iconName: "customers" },
      { id: "sh-cost", label: "Recorded Shipment Cost", value: Math.round(totalRecordedCost), format: "currency", currency: "USD", detail: `${formatShortUsd(totalRecordedCost)} totalCost across records`, iconName: "revenue" },
      { id: "sh-average-cost", label: "Avg. Recorded Cost / Shipment", value: money(shipments.length ? totalRecordedCost / shipments.length : 0), format: "currency", currency: "USD", detail: "Uses the totalCost field", iconName: "revenue" },
    ],
    leadersTitle: "Carrier & Destination Concentration",
    leadersSubtitle: "Use the current shipment snapshot to review carrier reliance and high-volume destination states.",
    leaderboards: [
      {
        id: "sh-carriers",
        title: "Carrier Volume",
        subtitle: "Shipment records per selected courier.",
        format: "number",
        items: carriers.map(([label, value], index) => ({ id: `sh-carrier-${index}`, label, value, detail: `${shipments.length ? ((value / shipments.length) * 100).toFixed(1) : 0}% of records`, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
      {
        id: "sh-states",
        title: "Top Destination States",
        subtitle: "Delivery-address state frequency.",
        format: "number",
        items: destinationStates.slice(0, 8).map(([label, value], index) => ({ id: `sh-state-${index}`, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
    ],
    chartsTitle: "Shipment Progress & Spend",
    chartsSubtitle: "The fixture has expected delivery dates but no actual delivery timestamps, so an on-time SLA is not calculated.",
    comboCharts: [
      {
        id: "sh-monthly-cost-volume",
        title: "Monthly Recorded Cost & Shipment Volume",
        subtitle: "Bars show recorded totalCost; line shows shipment records created in the month.",
        categories: monthLabels,
        bars: [{ id: "cost", label: "Recorded shipment cost", values: monthlyRecordedCost, valueFormat: "currency", currency: "USD", color: "#17563d" }],
        lines: [{ id: "volume", label: "Shipment records", values: monthlyShipments, valueFormat: "number", color: "#d97706" }],
        lineAxis: { min: 0, max: Math.max(...monthlyShipments, 1) * 1.15, label: "Shipment records" },
        height: 340,
        labels: makeExecChartLabels("Monthly shipment cost and volume"),
      },
    ],
    horizontalBarCharts: [
      {
        id: "sh-cost-components",
        title: "Recorded Cost Components",
        subtitle: "Sum of recorded cost fields; totalCost may include other charges beyond these components.",
        categories: ["Shipping cost", "Packaging cost", "Other / total difference"],
        series: [{
          id: "costs",
          label: "USD",
          data: [shippingCost, packagingCost, Math.max(0, totalRecordedCost - shippingCost - packagingCost)].map(money),
          color: "#267355",
        }],
        valueFormat: "currency",
        currency: "USD",
        height: 280,
        labels: makeExecChartLabels("Recorded shipment cost components"),
      },
    ],
    donutCharts: [
      {
        id: "sh-status",
        title: "Shipments by Current Status",
        segments: statuses.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(shipments.length),
        centerLabel: "Shipments",
        height: 300,
        labels: makeExecChartLabels("Shipment status mix"),
      },
      {
        id: "sh-claims",
        title: "Claim Status",
        segments: claimStatuses.map(([label, value], index) => ({ id: label, label, value, color: /open|under review/i.test(label) ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(openClaims),
        centerLabel: "Open / review",
        height: 300,
        labels: makeExecChartLabels("Shipment claim status"),
      },
    ],
    pieCharts: [
      {
        id: "sh-source",
        title: "Shipments by Source Type",
        segments: sources.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Shipment source type"),
      },
    ],
  };
}

/* 5. PAYMENTS */
export function buildPaymentsDashboard(): ExecutiveDashboardConfig {
  const payments = (serverPaymentsData as Rec[]).filter((payment) => !payment.isDeleted);
  const usdPayments = payments.filter((payment) => String(payment.currency).toUpperCase() === "USD");
  const inrPayments = payments.filter((payment) => String(payment.currency).toUpperCase() === "INR");
  const usdAttempted = usdPayments.reduce((total, payment) => total + (Number(payment.orderAmount) || 0), 0);
  const usdPaid = usdPayments.reduce((total, payment) => total + (Number(payment.amountPaid) || 0), 0);
  const usdRefunded = usdPayments.reduce((total, payment) => total + (Number(payment.amountRefunded) || 0), 0);
  const usdNet = usdPaid - usdRefunded;
  const inrAttempted = inrPayments.reduce((total, payment) => total + (Number(payment.orderAmount) || 0), 0);
  const paymentStatuses = countBy(payments, (payment) => String(payment.paymentStatus || "Unknown"));
  const settlementStatuses = countBy(payments, (payment) => String(payment.settlementStatus || "Unknown"));
  const gatewayCounts = countBy(payments, (payment) => String(payment.paymentGateway || "Unknown"));
  const paymentMethods = countBy(payments, (payment) => String(payment.paymentMethod || "Unknown"));
  const failedPayments = payments.filter((payment) => String(payment.paymentStatus).toUpperCase() === "FAILED");
  const failureByGateway = gatewayCounts.map(([gateway, count]) => {
    const failures = failedPayments.filter((payment) => String(payment.paymentGateway) === gateway).length;
    return { gateway, count, failures, rate: count ? (failures / count) * 100 : 0 };
  }).sort((a, b) => b.rate - a.rate);
  const usdCustomerNet = sumBy(
    usdPayments,
    (payment) => String(payment.customerName || "Unknown customer"),
    (payment) => (Number(payment.amountPaid) || 0) - (Number(payment.amountRefunded) || 0),
  ).filter(([, value]) => value > 0);
  const usdMonths = groupMonthly(usdPayments, (payment) => payment.createdAt);
  const monthLabels = usdMonths.map(([month]) => monthLabel(month));
  const monthlyAttempted = usdMonths.map(([, rows]) => rows.reduce((total, payment) => total + (Number(payment.orderAmount) || 0), 0));
  const monthlyNet = usdMonths.map(([, rows]) => rows.reduce((total, payment) => total + (Number(payment.amountPaid) || 0) - (Number(payment.amountRefunded) || 0), 0));
  const settled = payments.filter((payment) => String(payment.settlementStatus).toUpperCase() === "SETTLED").length;
  const failedShare = payments.length ? (failedPayments.length / payments.length) * 100 : 0;

  return {
    id: "payments-exec-dashboard",
    headlineTitle: "Payment Collection, Refunds & Gateway Health",
    headlineSubtitle: "USD and INR remain separate; value metrics use orderAmount, amountPaid, and amountRefunded from the payment records.",
    kpis: [
      { id: "pay-usd-attempted", label: "USD Payment Amount Attempted", value: Math.round(usdAttempted), format: "currency", currency: "USD", detail: `${usdPayments.length} USD records`, iconName: "revenue" },
      { id: "pay-usd-net", label: "USD Paid Less Refunds", value: Math.round(usdNet), format: "currency", currency: "USD", detail: `${formatShortUsd(usdPaid)} paid · ${formatShortUsd(usdRefunded)} refunded`, iconName: "revenue" },
      { id: "pay-refunds", label: "USD Refund Amount", value: Math.round(usdRefunded), format: "currency", currency: "USD", detail: "Recorded amountRefunded", iconName: "customers" },
      { id: "pay-inr-attempted", label: "INR Payment Amount Attempted", value: Math.round(inrAttempted), format: "currency", currency: "INR", detail: `${inrPayments.length} INR records`, iconName: "revenue" },
      { id: "pay-failed", label: "Failed Transactions", value: failedPayments.length, format: "number", detail: `${failedShare.toFixed(1)}% of payment records`, iconName: "customers" },
      { id: "pay-settled", label: "Settled Transactions", value: settled, format: "number", detail: `${payments.length ? ((settled / payments.length) * 100).toFixed(1) : 0}% of records`, iconName: "orders" },
    ],
    leadersTitle: "Gateway Reliability & Customer Value",
    leadersSubtitle: "Gateway failure rate is based on failed transaction counts; customer totals are net USD paid less refunds.",
    leaderboards: [
      {
        id: "pay-gateway-failures",
        title: "Gateway Failure Rate",
        subtitle: "Failed records divided by records assigned to each gateway.",
        format: "percent",
        items: failureByGateway.map(({ gateway, rate, failures, count }, index) => ({
          id: `pay-gateway-${index}`,
          label: gateway,
          value: Number(rate.toFixed(1)),
          detail: `${failures} failed / ${count} transactions`,
          color: rate >= 20 ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "pay-customers-net",
        title: "Highest Net USD Customer Payments",
        subtitle: "Paid amount less recorded refunds, ranked by customer.",
        format: "currency",
        currency: "USD",
        items: usdCustomerNet.slice(0, 6).map(([label, value], index) => ({ id: `pay-customer-${index}`, label, value: Math.round(value), color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
    ],
    chartsTitle: "Collection Trend, Gateway & Settlement Mix",
    chartsSubtitle: "Currency-specific totals are kept separate to avoid combining USD and INR.",
    comboCharts: [
      {
        id: "pay-monthly-usd",
        title: "Monthly USD Amount Attempted vs Net Paid",
        subtitle: "Bars show orderAmount; line shows amountPaid less amountRefunded.",
        categories: monthLabels,
        bars: [{ id: "attempted", label: "Amount attempted", values: monthlyAttempted, valueFormat: "currency", currency: "USD", color: "#267355" }],
        lines: [{ id: "net", label: "Paid less refunds", values: monthlyNet, valueFormat: "currency", currency: "USD", color: "#2b6cb0" }],
        valueFormat: "currency",
        currency: "USD",
        height: 340,
        labels: makeExecChartLabels("Monthly USD payment collection"),
      },
    ],
    donutCharts: [
      {
        id: "pay-gateway-mix",
        title: "Transactions by Gateway",
        segments: gatewayCounts.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(payments.length),
        centerLabel: "Payments",
        height: 300,
        labels: makeExecChartLabels("Transactions by gateway"),
      },
      {
        id: "pay-settlement-mix",
        title: "Settlement Status",
        segments: settlementStatuses.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(settled),
        centerLabel: "Settled",
        height: 300,
        labels: makeExecChartLabels("Payment settlement status"),
      },
    ],
    pieCharts: [
      {
        id: "pay-method-mix",
        title: "Transactions by Payment Method",
        segments: paymentMethods.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Transactions by payment method"),
      },
      {
        id: "pay-status-mix",
        title: "Transactions by Payment Status",
        segments: paymentStatuses.map(([label, value], index) => ({ id: label, label, value, color: /fail|pending/i.test(label) ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Transactions by payment status"),
      },
    ],
  };
}
