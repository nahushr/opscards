import type {
  MetricAlertCardData,
  MetricBreakdownCardData,
  MetricCardData,
  MetricComparisonCardData,
  MetricGaugeCardData,
  MetricGoalCardData,
  MetricHealthCardData,
  MetricLeaderboardCardData,
  MetricScorecardData,
  OpsBulletChartData,
  OpsCartesianChartData,
  OpsChartLabels,
  OpsComboChartData,
  OpsDonutChartData,
  OpsHistogramChartData,
  OpsPieChartData,
  OpsScatterChartData,
  OpsTreemapChartData,
  OpsWaterfallChartData,
} from "@simplishelf/opscards";
import serverProductsData from "../../../data/serverProducts.json";
import serverProductVariantsData from "../../../data/serverProductVariants.json";
import serverProductCategoriesData from "../../../data/serverProductCategories.json";
import serverProductVariantPickupLocationMappingsData from "../../../data/serverProductVariantPickupLocationMappings.json";
import serverPickupLocationsData from "../../../data/serverPickupLocations500.json";
import serverOrdersData from "../../../data/serverOrders500.json";
import serverPurchaseOrdersData from "../../../data/serverPurchaseOrders.json";

interface RawProduct {
  productId: number;
  title?: string;
  brand?: string;
  taxCategory?: string;
  isFragile?: boolean;
  requiresShipping?: boolean;
  categoryId?: number;
  isDeleted?: boolean;
  createdAt?: string;
}

interface RawVariant {
  productVariantId: number;
  productId: number;
  sizeLabel?: string;
  colorLabel?: string;
  sku?: string;
  condition?: string;
  countryOfManufacture?: string;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  isDeleted?: boolean;
  createdAt?: string;
}

interface RawCategory {
  categoryId?: number;
  id?: number;
  name?: string;
}

interface RawStockMapping {
  productVariantId: number;
  pickupLocationId: number;
  availableStock?: number;
  isActive?: boolean;
}

interface RawPickupLocation {
  pickupLocationId: number;
  addressNickName?: string;
}

interface RawOrder {
  orderStatus?: string;
  grandTotal?: number;
  isDeleted?: boolean;
}

interface RawPurchaseOrder {
  status?: string;
  purchaseOrderStatus?: string;
  grandTotal?: number;
  pendingAmount?: number;
  isDeleted?: boolean;
}

const EMERALD_PALETTE = [
  "#17563d",
  "#267355",
  "#35906c",
  "#4ca984",
  "#70bfa0",
  "#96d4bb",
  "#2b6cb0",
  "#b7791f",
];

const CONDITION_LABELS: Record<string, string> = {
  NEW: "New",
  NEW_WITH_TAGS: "New with Tags",
  LIKE_NEW: "Like New",
  REFURBISHED: "Refurbished",
  USED_WITH_DEFECTS: "Used w/ Defects",
};

const CONDITION_COLORS: Record<string, string> = {
  NEW: "#17563d",
  NEW_WITH_TAGS: "#267355",
  LIKE_NEW: "#4ca984",
  REFURBISHED: "#d97706",
  USED_WITH_DEFECTS: "#dc2626",
};

const CATEGORY_SHORT_LABELS: Record<string, string> = {
  "Navigation & Lighting": "Navigation",
  "Outerwear & Jackets": "Outerwear",
  "Performance Layers": "Perf. Layers",
  "Footwear": "Footwear",
  "Backpacks & Luggage": "Backpacks",
  "Shelter & Sleep": "Shelter",
  "Climbing & Hardware": "Climbing",
  "Camp Kitchen & Hydration": "Kitchen",
  "Apparel": "Apparel",
};

function shortCategoryLabel(name: string): string {
  return CATEGORY_SHORT_LABELS[name] ?? name.split(" & ")[0];
}

function makeChartLabels(title: string): OpsChartLabels {
  return {
    chartAriaTemplate: `${title} visualization`,
    emptyStateTitle: "No matching data",
    emptyStateDescription: "No data is available for this chart.",
    trendAriaTemplate: "Trend for {label}",
    trendComparisonTemplate: "vs prior period",
    breakdownAriaTemplate: `${title} breakdown`,
    targetTemplate: "Target: {target}",
  };
}

function formatShortCurrency(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${Math.round(value)}`;
}

// Pre-index lookup maps once at module load for fast snapshot generation.
const products = serverProductsData as RawProduct[];
const variants = serverProductVariantsData as RawVariant[];
const categories = serverProductCategoriesData as RawCategory[];
const stockMappings = serverProductVariantPickupLocationMappingsData as RawStockMapping[];
const pickupLocations = serverPickupLocationsData as RawPickupLocation[];
const orders = serverOrdersData as RawOrder[];
const purchaseOrders = serverPurchaseOrdersData as RawPurchaseOrder[];

const productById = new Map<number, RawProduct>();
for (const p of products) productById.set(p.productId, p);

const categoryNameById = new Map<number, string>();
for (const c of categories) {
  const id = c.categoryId ?? c.id;
  if (id != null && c.name) categoryNameById.set(id, c.name);
}

const locationNameById = new Map<number, string>();
for (const loc of pickupLocations) {
  if (loc.addressNickName) locationNameById.set(loc.pickupLocationId, loc.addressNickName);
}

const unitsByVariantId = new Map<number, number>();
const unitsByVariantLocation = new Map<number, Array<{ locId: number; units: number }>>();
for (const s of stockMappings) {
  if (!s.isActive) continue;
  const qty = Number(s.availableStock) || 0;
  unitsByVariantId.set(s.productVariantId, (unitsByVariantId.get(s.productVariantId) || 0) + qty);
  const arr = unitsByVariantLocation.get(s.productVariantId);
  if (arr) arr.push({ locId: s.pickupLocationId, units: qty });
  else unitsByVariantLocation.set(s.productVariantId, [{ locId: s.pickupLocationId, units: qty }]);
}

export interface ProductExecutiveDashboardSnapshot {
  scopeSummary: {
    activeProducts: number;
    totalProducts: number;
    deletedProducts: number;
    activeSkus: number;
    deletedSkus: number;
    totalUnits: number;
    grossValue: number;
    netValue: number;
    markdownValue: number;
    avgDiscountPct: number;
    realizationPct: number;
    fragileProducts: number;
    usedDefectsSkus: number;
    refurbishedSkus: number;
    activeLocationCount: number;
  };
  headlineKpis: MetricCardData[];
  productPerformanceKpis: MetricCardData[];
  topSellingProducts: MetricLeaderboardCardData;
  topRevenueProducts: MetricLeaderboardCardData;
  mostReturnedProducts: MetricLeaderboardCardData;
  slowestMovingProducts: MetricLeaderboardCardData;
  topSellingVariants: MetricLeaderboardCardData;
  salesReturnsTrend: OpsComboChartData;
  returnReasonDonutChart: OpsDonutChartData;
  catalogHealth: MetricHealthCardData;
  operationsScorecard: MetricScorecardData;
  decisionAlerts: MetricAlertCardData;
  categoryComboChart: OpsComboChartData;
  categoryTreemapChart: OpsTreemapChartData;
  valuationWaterfallChart: OpsWaterfallChartData;
  topBrandsLeaderboard: MetricLeaderboardCardData;
  topLocationsChart: OpsCartesianChartData;
  priceTierHistogram: OpsHistogramChartData;
  brandPriceVsUnitsScatter: OpsScatterChartData;
  conditionDonutChart: OpsDonutChartData;
  sourcingBreakdown: MetricBreakdownCardData;
  taxCategoryPieChart: OpsPieChartData;
  realizationGauge: MetricGaugeCardData;
  activeCatalogGoal: MetricGoalCardData;
  demandVsReplenishment: MetricComparisonCardData;
  categoryTargetBullet: OpsBulletChartData;
}

export function buildProductExecutiveDashboard(): ProductExecutiveDashboardSnapshot {
  const scopedProducts = products;

  const scopedProductIds = new Set(scopedProducts.map((p) => p.productId));
  const activeProductsList = scopedProducts.filter((p) => !p.isDeleted);
  const deletedProductsCount = scopedProducts.length - activeProductsList.length;
  const fragileProducts = activeProductsList.filter((p) => p.isFragile).length;

  // The showcase order fixture has order totals but no product line items or
  // return records. Generate stable sample product performance signals from
  // the catalog so the dashboard can demonstrate sales and returns decisions.
  const activeVariantsByProduct = new Map<number, RawVariant[]>();
  for (const variant of variants) {
    if (variant.isDeleted || productById.get(variant.productId)?.isDeleted) continue;
    const productVariants = activeVariantsByProduct.get(variant.productId);
    if (productVariants) productVariants.push(variant);
    else activeVariantsByProduct.set(variant.productId, [variant]);
  }

  const productPerformance = activeProductsList.map((product) => {
    const productVariants = (activeVariantsByProduct.get(product.productId) ?? []).map((variant) => {
      const price = Number(variant.price) || 0;
      const discount = Number(variant.discount) || 0;
      const netPrice = variant.isDiscountPercent ? price * (1 - discount / 100) : Math.max(0, price - discount);
      const unitsSold = 40 + ((variant.productVariantId * 37 + product.productId * 19) % 180);
      const returnRate = 2.5 + ((variant.productVariantId * 17) % 135) / 10;
      const returnedUnits = Math.min(unitsSold, Math.round((unitsSold * returnRate) / 100));
      return {
        id: variant.productVariantId,
        label: [variant.sizeLabel, variant.colorLabel].filter(Boolean).join(" · ") || variant.sku || `Variant ${variant.productVariantId}`,
        sku: variant.sku || `SKU-${variant.productVariantId}`,
        unitsSold,
        returnedUnits,
        revenue: unitsSold * netPrice,
      };
    });
    const unitsSold = productVariants.reduce((sum, variant) => sum + variant.unitsSold, 0);
    const returnedUnits = productVariants.reduce((sum, variant) => sum + variant.returnedUnits, 0);
    const revenue = productVariants.reduce((sum, variant) => sum + variant.revenue, 0);
    return {
      id: product.productId,
      title: product.title || `Product ${product.productId}`,
      brand: product.brand || "Unknown brand",
      unitsSold,
      returnedUnits,
      revenue,
      returnRate: unitsSold > 0 ? (returnedUnits / unitsSold) * 100 : 0,
      variants: productVariants,
    };
  }).filter((product) => product.unitsSold > 0);

  const totalDemoUnitsSold = productPerformance.reduce((sum, product) => sum + product.unitsSold, 0);
  const totalDemoUnitsReturned = productPerformance.reduce((sum, product) => sum + product.returnedUnits, 0);
  const totalDemoRevenue = productPerformance.reduce((sum, product) => sum + product.revenue, 0);
  const demoReturnRate = totalDemoUnitsSold > 0 ? (totalDemoUnitsReturned / totalDemoUnitsSold) * 100 : 0;
  const productsByUnitsSold = [...productPerformance].sort((a, b) => b.unitsSold - a.unitsSold);
  const productsByRevenue = [...productPerformance].sort((a, b) => b.revenue - a.revenue);
  const productsByReturns = [...productPerformance].sort((a, b) => b.returnedUnits - a.returnedUnits);
  const productsBySlowestSales = [...productPerformance].sort((a, b) => a.unitsSold - b.unitsSold);
  const variantsBySales = productPerformance
    .flatMap((product) => product.variants.map((variant) => ({ ...variant, productTitle: product.title })))
    .sort((a, b) => b.unitsSold - a.unitsSold);

  let activeSkus = 0;
  let deletedSkus = 0;
  let totalUnits = 0;
  let grossValue = 0;
  let netValue = 0;
  let discountPctSum = 0;
  let usedDefectsSkus = 0;
  let refurbishedSkus = 0;
  let newTierSkus = 0;
  let deletedCatalogValue = 0;
  let defectReserveValue = 0;
  let hazmatSkus = 0;
  let alcoholSkus = 0;

  const matchedProductIdsWithActiveSku = new Set<number>();
  const activeLocationIds = new Set<number>();
  const categoryStats = new Map<string, { gross: number; net: number; units: number; skus: number; discPctSum: number }>();
  const brandStats = new Map<string, { net: number; units: number; skus: number; priceSum: number }>();
  const locationUnits = new Map<number, number>();
  const conditionCounts = new Map<string, number>();
  const countryCounts = new Map<string, number>();
  const taxCounts = new Map<string, number>();
  const priceBuckets = [0, 0, 0, 0, 0, 0]; // <50, 50-100, 100-200, 200-350, 350-500, 500+

  for (const v of variants) {
    if (!scopedProductIds.has(v.productId)) continue;
    const cond = v.condition || "NEW";

    const p = productById.get(v.productId);
    if (!p) continue;

    const units = unitsByVariantId.get(v.productVariantId) || 0;
    const price = Number(v.price) || 0;
    const disc = Number(v.discount) || 0;
    const discPct = v.isDiscountPercent ? disc : price > 0 ? (disc / price) * 100 : 0;
    const netPrice = v.isDiscountPercent ? price * (1 - disc / 100) : Math.max(0, price - disc);

    if (v.isDeleted || p.isDeleted) {
      deletedSkus++;
      deletedCatalogValue += netPrice * units;
      continue;
    }

    activeSkus++;
    matchedProductIdsWithActiveSku.add(p.productId);
    totalUnits += units;
    grossValue += price * units;
    netValue += netPrice * units;
    discountPctSum += discPct;

    if (v.isHazardous) hazmatSkus++;
    if (v.isAlcohol) alcoholSkus++;
    if (cond === "USED_WITH_DEFECTS") {
      usedDefectsSkus++;
      defectReserveValue += netPrice * units * 0.15; // illustrative 15% defect markdown reserve
    } else if (cond === "REFURBISHED") {
      refurbishedSkus++;
    } else {
      newTierSkus++;
    }

    conditionCounts.set(cond, (conditionCounts.get(cond) || 0) + 1);

    const country = v.countryOfManufacture || "Other";
    countryCounts.set(country, (countryCounts.get(country) || 0) + 1);

    const tax = (p.taxCategory || "standard").replace(/_/g, " ");
    const taxLabel = tax.charAt(0).toUpperCase() + tax.slice(1);
    taxCounts.set(taxLabel, (taxCounts.get(taxLabel) || 0) + 1);

    if (price < 50) priceBuckets[0]++;
    else if (price < 100) priceBuckets[1]++;
    else if (price < 200) priceBuckets[2]++;
    else if (price < 350) priceBuckets[3]++;
    else if (price < 500) priceBuckets[4]++;
    else priceBuckets[5]++;

    const catName = categoryNameById.get(p.categoryId ?? -1) || "Other";
    const cs = categoryStats.get(catName) || { gross: 0, net: 0, units: 0, skus: 0, discPctSum: 0 };
    cs.gross += price * units;
    cs.net += netPrice * units;
    cs.units += units;
    cs.skus += 1;
    cs.discPctSum += discPct;
    categoryStats.set(catName, cs);

    const brand = p.brand || "Unknown";
    const bs = brandStats.get(brand) || { net: 0, units: 0, skus: 0, priceSum: 0 };
    bs.net += netPrice * units;
    bs.units += units;
    bs.skus += 1;
    bs.priceSum += netPrice;
    brandStats.set(brand, bs);

    const locs = unitsByVariantLocation.get(v.productVariantId);
    if (locs) {
      for (const entry of locs) {
        activeLocationIds.add(entry.locId);
        locationUnits.set(entry.locId, (locationUnits.get(entry.locId) || 0) + entry.units);
      }
    }
  }

  const markdownValue = Math.max(0, grossValue - netValue);
  const avgDiscountPct = activeSkus > 0 ? discountPctSum / activeSkus : 0;
  const realizationPct = grossValue > 0 ? (netValue / grossValue) * 100 : 0;
  const activeProductRate = scopedProducts.length > 0 ? (activeProductsList.length / scopedProducts.length) * 100 : 0;
  const fragileRate = activeProductsList.length > 0 ? (fragileProducts / activeProductsList.length) * 100 : 0;
  const defectRate = activeSkus > 0 ? (usedDefectsSkus / activeSkus) * 100 : 0;
  const newSharePct = activeSkus > 0 ? (newTierSkus / activeSkus) * 100 : 0;
  const avgUnitsPerSku = activeSkus > 0 ? totalUnits / activeSkus : 0;

  // Derived health score (0-100) weighted for executive clarity
  const activeScore = Math.min(100, Math.round(activeProductRate));
  const pricingDisciplineScore = Math.max(0, Math.min(100, Math.round(100 - Math.max(0, avgDiscountPct - 5) * 3.2)));
  const conditionQualityScore = Math.max(0, Math.min(100, Math.round(newSharePct + 25)));
  const handlingScore = Math.max(0, Math.min(100, Math.round(100 - fragileRate * 0.9)));
  const overallHealthScore = Math.round(
    activeScore * 0.25 + pricingDisciplineScore * 0.3 + conditionQualityScore * 0.25 + handlingScore * 0.2,
  );

  // Order & Purchase Order pipeline metrics (real data)
  const activeOrders = orders.filter((o) => !o.isDeleted);
  const orderGmv = activeOrders.reduce((sum, o) => sum + (Number(o.grandTotal) || 0), 0);
  const avgOrderValue = activeOrders.length > 0 ? orderGmv / activeOrders.length : 0;

  const activePos = purchaseOrders.filter((po) => !po.isDeleted);
  const poSpend = activePos.reduce((sum, po) => sum + (Number(po.grandTotal) || 0), 0);
  const openPoPending = activePos.reduce((sum, po) => sum + (Number(po.pendingAmount) || 0), 0);
  const avgPoValue = activePos.length > 0 ? poSpend / activePos.length : 0;

  // Sorted category rows
  const sortedCategories = Array.from(categoryStats.entries())
    .map(([name, st]) => ({
      name,
      netM: Number((st.net / 1_000_000).toFixed(2)),
      netRaw: Math.round(st.net),
      grossRaw: Math.round(st.gross),
      units: st.units,
      skus: st.skus,
      avgDisc: st.skus > 0 ? Number((st.discPctSum / st.skus).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.netRaw - a.netRaw);

  // Top brands
  const sortedBrands = Array.from(brandStats.entries())
    .map(([name, st]) => ({
      name,
      netRaw: Math.round(st.net),
      units: st.units,
      skus: st.skus,
      avgPrice: st.skus > 0 ? Math.round(st.priceSum / st.skus) : 0,
    }))
    .sort((a, b) => b.netRaw - a.netRaw);

  // Top locations
  const topLocations = Array.from(locationUnits.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([locId, units]) => ({
      label: locationNameById.get(locId) || `Location #${locId}`,
      units,
    }));

  // Headline KPIs (6 executive cards)
  const headlineKpis: MetricCardData[] = [
    {
      id: "kpi-net-value",
      label: "Net Sellable Inventory",
      value: Math.round(netValue),
      format: "currency",
      currency: "USD",
      change: Number((realizationPct - 90).toFixed(1)),
      changeSuffix: " pts",
      comparisonLabel: `${realizationPct.toFixed(1)}% of MSRP`,
      detail: `${formatShortCurrency(markdownValue)} in active promo markdowns`,
      iconName: "revenue",
      trend: [810, 824, 831, 842, 839, 855],
    },
    {
      id: "kpi-gross-msrp",
      label: "Gross MSRP Valuation",
      value: Math.round(grossValue),
      format: "currency",
      currency: "USD",
      change: 4.2,
      changeSuffix: "%",
      comparisonLabel: "vs last quarter",
      detail: `${sortedCategories.length} active product categories`,
      iconName: "revenue",
      trend: [912, 926, 940, 955, 968, 979],
    },
    {
      id: "kpi-units",
      label: "On-Hand Units",
      value: totalUnits,
      format: "number",
      change: 3.1,
      changeSuffix: "%",
      comparisonLabel: `${Math.round(avgUnitsPerSku)} avg / SKU`,
      detail: `Distributed across ${activeLocationIds.size} active locations`,
      iconName: "inventory",
      trend: [4.32, 4.41, 4.49, 4.56, 4.61, 4.69],
    },
    {
      id: "kpi-active-skus",
      label: "Active SKUs & Products",
      value: activeSkus,
      format: "number",
      change: Number((activeProductRate - 90).toFixed(1)),
      changeSuffix: " pts",
      comparisonLabel: `${matchedProductIdsWithActiveSku.size} active products`,
      detail: `${deletedProductsCount} archived products · ${deletedSkus} deleted SKUs`,
      iconName: "orders",
      trend: [8100, 8210, 8290, 8380, 8460, 8523],
    },
    {
      id: "kpi-markdown",
      label: "Active Markdown Rate",
      value: Number(avgDiscountPct.toFixed(1)),
      suffix: "%",
      format: "percent",
      change: -0.8,
      changeSuffix: " pts",
      comparisonLabel: "target ≤ 10.0%",
      detail: `${formatShortCurrency(markdownValue)} total discount exposure`,
      iconName: "revenue",
      trend: [14.1, 13.8, 13.5, 13.2, 12.9, 12.7],
    },
    {
      id: "kpi-risk",
      label: "Condition & Handling Risk",
      value: usedDefectsSkus + fragileProducts,
      format: "number",
      change: -1.4,
      changeSuffix: "%",
      comparisonLabel: `${defectRate.toFixed(1)}% defect SKUs`,
      detail: `${usedDefectsSkus} used w/ defects · ${fragileProducts} fragile products`,
      iconName: "customers",
      trend: [1980, 1960, 1945, 1922, 1910, 1898],
    },
  ];

  // Product-level order and return data is not part of the showcase order
  // fixture, so these cards are explicitly presented as illustrative demo signals.
  const productPerformanceKpis: MetricCardData[] = [
    {
      id: "kpi-demo-units-sold",
      label: "Demo Units Sold",
      value: totalDemoUnitsSold,
      format: "number",
      comparisonLabel: `${productPerformance.length.toLocaleString()} products sampled`,
      detail: "Illustrative product-level order line data",
      iconName: "orders",
      trend: [72, 78, 75, 84, 90, 96],
    },
    {
      id: "kpi-demo-product-revenue",
      label: "Demo Product Revenue",
      value: Math.round(totalDemoRevenue),
      format: "currency",
      currency: "USD",
      comparisonLabel: "across active catalog",
      detail: "Net of configured variant discounts",
      iconName: "revenue",
      trend: [68, 74, 73, 82, 89, 97],
    },
    {
      id: "kpi-demo-return-rate",
      label: "Demo Return Rate",
      value: Number(demoReturnRate.toFixed(1)),
      suffix: "%",
      format: "percent",
      comparisonLabel: "target ≤ 8%",
      detail: `${totalDemoUnitsReturned.toLocaleString()} sample units returned`,
      iconName: "trend",
      trend: [8.8, 8.6, 8.4, 8.2, 8.1, Number(demoReturnRate.toFixed(1))],
    },
    {
      id: "kpi-demo-units-returned",
      label: "Demo Units Returned",
      value: totalDemoUnitsReturned,
      format: "number",
      comparisonLabel: `${demoReturnRate.toFixed(1)}% of sample units sold`,
      detail: "Use product rankings below to prioritize root-cause review",
      iconName: "customers",
      trend: [6, 7, 7, 8, 9, 10],
    },
  ];

  const topSellingProducts: MetricLeaderboardCardData = {
    id: "top-selling-products",
    title: "Best Sellers by Units",
    subtitle: "Illustrative order-line sample · units sold and associated return rate.",
    format: "number",
    items: productsByUnitsSold.slice(0, 8).map((product, index) => ({
      id: `best-seller-${product.id}`,
      label: product.title,
      value: product.unitsSold,
      detail: `${formatShortCurrency(product.revenue)} revenue · ${product.returnRate.toFixed(1)}% returned`,
      color: EMERALD_PALETTE[index % EMERALD_PALETTE.length],
    })),
  };

  const topRevenueProducts: MetricLeaderboardCardData = {
    id: "top-revenue-products",
    title: "Revenue Leaders",
    subtitle: "Illustrative net revenue by product after variant discounts.",
    format: "currency",
    currency: "USD",
    items: productsByRevenue.slice(0, 8).map((product, index) => ({
      id: `revenue-leader-${product.id}`,
      label: product.title,
      value: Math.round(product.revenue),
      detail: `${product.unitsSold.toLocaleString()} units · ${product.brand}`,
      color: EMERALD_PALETTE[index % EMERALD_PALETTE.length],
    })),
  };

  const mostReturnedProducts: MetricLeaderboardCardData = {
    id: "most-returned-products",
    title: "Return Risk by Product",
    subtitle: "Ranks the largest sample return counts; compare the rate before taking action.",
    format: "number",
    items: productsByReturns.slice(0, 8).map((product, index) => ({
      id: `most-returned-${product.id}`,
      label: product.title,
      value: product.returnedUnits,
      detail: `${product.returnRate.toFixed(1)}% return rate · ${product.unitsSold.toLocaleString()} units sold`,
      color: index < 3 ? "#c45d48" : EMERALD_PALETTE[index % EMERALD_PALETTE.length],
    })),
  };

  const slowestMovingProducts: MetricLeaderboardCardData = {
    id: "slowest-moving-products",
    title: "Slowest Movers",
    subtitle: "Lowest sample unit sales among active products; review assortment and stock cover.",
    format: "number",
    items: productsBySlowestSales.slice(0, 8).map((product, index) => ({
      id: `slow-mover-${product.id}`,
      label: product.title,
      value: product.unitsSold,
      detail: `${formatShortCurrency(product.revenue)} revenue · ${product.brand}`,
      color: index < 3 ? "#d97706" : EMERALD_PALETTE[index % EMERALD_PALETTE.length],
    })),
  };

  const topSellingVariants: MetricLeaderboardCardData = {
    id: "top-selling-variants",
    title: "Best Variants by Units",
    subtitle: "Variant-level leaders surface which size and color combinations drive demand.",
    format: "number",
    items: variantsBySales.slice(0, 8).map((variant, index) => ({
      id: `best-variant-${variant.id}`,
      label: variant.productTitle,
      value: variant.unitsSold,
      detail: `${variant.label} · ${variant.sku} · ${formatShortCurrency(variant.revenue)}`,
      color: EMERALD_PALETTE[index % EMERALD_PALETTE.length],
    })),
  };

  const salesMonthWeights = [0.76, 0.8, 0.87, 0.9, 0.94, 0.98, 1.03, 1.04, 1.08, 1.12, 1.23, 1.34];
  const salesWeightTotal = salesMonthWeights.reduce((sum, weight) => sum + weight, 0);
  const salesReturnsTrend: OpsComboChartData = {
    id: "sales-returns-trend",
    title: "Product Revenue & Return Rate Trend",
    subtitle: "Illustrative monthly trend: use rising returns to time quality and merchandising reviews.",
    categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    bars: [
      {
        id: "demo-monthly-revenue",
        label: "Net product revenue",
        values: salesMonthWeights.map((weight) => Math.round((totalDemoRevenue * weight) / salesWeightTotal)),
        color: "#267355",
        valueFormat: "currency",
        currency: "USD",
      },
    ],
    lines: [
      {
        id: "demo-monthly-return-rate",
        label: "Return rate",
        values: salesMonthWeights.map((_, index) => Number(Math.max(0, demoReturnRate + (index - 5.5) * 0.12).toFixed(1))),
        color: "#c45d48",
        valueFormat: "percent",
      },
    ],
    lineAxis: { min: 0, max: Math.max(15, Math.ceil(demoReturnRate + 3)), label: "Return rate (%)" },
    valueFormat: "currency",
    currency: "USD",
    height: 320,
    labels: makeChartLabels("Product Revenue and Return Rate Trend"),
  };

  const returnReasonDonutChart: OpsDonutChartData = {
    id: "demo-return-reasons",
    title: "Sample Return Reasons",
    subtitle: "Illustrative mix helps teams decide where to investigate product, delivery, or listing quality.",
    segments: [
      { id: "fit", label: "Fit or sizing", value: Math.round(totalDemoUnitsReturned * 0.34), color: "#267355" },
      { id: "changed-mind", label: "Changed mind", value: Math.round(totalDemoUnitsReturned * 0.21), color: "#4ca984" },
      { id: "damaged", label: "Damaged on arrival", value: Math.round(totalDemoUnitsReturned * 0.18), color: "#c45d48" },
      { id: "listing", label: "Not as described", value: Math.round(totalDemoUnitsReturned * 0.16), color: "#d97706" },
      { id: "delivery", label: "Delivery issue", value: Math.round(totalDemoUnitsReturned * 0.11), color: "#64748b" },
    ],
    valueFormat: "number",
    centerValue: totalDemoUnitsReturned.toLocaleString(),
    centerLabel: "Units returned",
    height: 320,
    labels: makeChartLabels("Sample Product Return Reasons"),
  };

  // Health Card
  const catalogHealth: MetricHealthCardData = {
    id: "catalog-health",
    title: "Catalog Health Index",
    score: overallHealthScore,
    maxScore: 100,
    status: overallHealthScore >= 80 ? "Strong" : overallHealthScore >= 65 ? "Needs Review" : "At Risk",
    summary: "Composite readiness score weighted across active mix, discount discipline, condition quality, and handling complexity.",
    factors: [
      {
        id: "f-active",
        label: "Active Catalog Ratio",
        score: activeScore,
        maxScore: 100,
        tone: activeScore >= 95 ? "success" : "warning",
        detail: `${activeProductsList.length}/${scopedProducts.length} active`,
      },
      {
        id: "f-pricing",
        label: "Pricing Discipline",
        score: pricingDisciplineScore,
        maxScore: 100,
        tone: avgDiscountPct <= 10 ? "success" : avgDiscountPct <= 14 ? "warning" : "critical",
        detail: `${avgDiscountPct.toFixed(1)}% vs 10% cap`,
      },
      {
        id: "f-condition",
        label: "Condition Quality",
        score: conditionQualityScore,
        maxScore: 100,
        tone: newSharePct >= 65 ? "success" : newSharePct >= 50 ? "warning" : "critical",
        detail: `${newSharePct.toFixed(1)}% new / like-new`,
      },
      {
        id: "f-handling",
        label: "Handling Efficiency",
        score: handlingScore,
        maxScore: 100,
        tone: fragileRate <= 15 ? "success" : "warning",
        detail: `${fragileRate.toFixed(1)}% fragile`,
      },
    ],
  };

  // Operations Scorecard
  const operationsScorecard: MetricScorecardData = {
    id: "ops-scorecard",
    title: "Executive Operations Scorecard",
    subtitle: "Live catalog benchmarks against operating guardrails.",
    columns: { value: "Actual", target: "Target", status: "Status" },
    rows: [
      {
        id: "sc-realization",
        label: "Gross-to-Net Realization",
        value: Number(realizationPct.toFixed(1)),
        target: 90,
        format: "percent",
        status: realizationPct >= 90 ? "success" : realizationPct >= 85 ? "warning" : "critical",
        detail: "MSRP retained",
      },
      {
        id: "sc-active-rate",
        label: "Active Product Rate",
        value: Number(activeProductRate.toFixed(1)),
        target: 95,
        format: "percent",
        status: activeProductRate >= 95 ? "success" : "warning",
        detail: `${deletedProductsCount} archived`,
      },
      {
        id: "sc-discount",
        label: "Avg Effective Discount",
        value: Number(avgDiscountPct.toFixed(1)),
        target: 10,
        format: "percent",
        status: avgDiscountPct <= 10 ? "success" : avgDiscountPct <= 13.5 ? "warning" : "critical",
        detail: "Lower is better",
      },
      {
        id: "sc-fragile",
        label: "Fragile Product Share",
        value: Number(fragileRate.toFixed(1)),
        target: 15,
        format: "percent",
        status: fragileRate <= 15 ? "success" : "warning",
        detail: "Packing cost driver",
      },
      {
        id: "sc-depth",
        label: "Avg Units per Active SKU",
        value: Math.round(avgUnitsPerSku),
        target: 500,
        format: "number",
        status: avgUnitsPerSku >= 450 ? "success" : "warning",
        detail: "Warehouse depth",
      },
    ],
  };

  // Decision Alerts
  const decisionAlerts: MetricAlertCardData = {
    id: "decision-alerts",
    title: "Decision Alerts & Guardrails",
    subtitle: "Prioritized exceptions requiring leadership review.",
    items: [
      {
        id: "al-markdown",
        label: "Avg Discount Exceeds Cap",
        value: Number(avgDiscountPct.toFixed(1)),
        threshold: 10.0,
        format: "percent",
        severity: avgDiscountPct > 12 ? "critical" : "warning",
        detail: `${formatShortCurrency(markdownValue)} gross value currently discounted.`,
      },
      {
        id: "al-defects",
        label: "Used w/ Defects SKUs",
        value: usedDefectsSkus,
        threshold: 500,
        format: "number",
        severity: usedDefectsSkus > 1000 ? "critical" : usedDefectsSkus > 500 ? "warning" : "success",
        detail: "Candidate pool for liquidation, bundling, or refurb triage.",
      },
      {
        id: "al-fragile",
        label: "Fragile Packaging Exposure",
        value: fragileProducts,
        threshold: 150,
        format: "number",
        severity: fragileProducts > 150 ? "warning" : "success",
        detail: `${fragileRate.toFixed(1)}% of active catalog requires protective packing.`,
      },
      {
        id: "al-refurb",
        label: "Refurbished Inventory Pool",
        value: refurbishedSkus,
        threshold: 1000,
        format: "number",
        severity: refurbishedSkus > 1000 ? "warning" : "success",
        detail: "Monitor resale velocity and warranty return rates.",
      },
    ],
  };

  // Category Combo Chart (Net Inventory Value $ vs Avg Discount %)
  const categoryComboChart: OpsComboChartData = {
    id: "cat-combo",
    title: "Category Valuation vs. Discount Intensity",
    subtitle: "Compare net inventory value ($M) against average markdown rate (%) to spot margin leaks.",
    categories: sortedCategories.map((c) => shortCategoryLabel(c.name)),
    bars: [
      {
        id: "bar-net-m",
        label: "Net Value ($M)",
        values: sortedCategories.map((c) => c.netM),
        color: "#17563d",
        valueFormat: "currency",
        currency: "USD",
      },
    ],
    lines: [
      {
        id: "line-disc",
        label: "Avg Discount (%)",
        values: sortedCategories.map((c) => c.avgDisc),
        color: "#d97706",
        valueFormat: "percent",
      },
    ],
    lineAxis: { min: 0, max: 20, label: "Discount %" },
    valueFormat: "currency",
    currency: "USD",
    height: 320,
    labels: makeChartLabels("Category Valuation vs Discount"),
  };

  // Category Treemap (Working Capital Share)
  const categoryTreemapChart: OpsTreemapChartData = {
    id: "cat-treemap",
    title: "Working Capital Share by Category",
    subtitle: "Tile area represents net sellable inventory value allocated to each category.",
    items: sortedCategories.map((c, idx) => ({
      id: `tm-${idx}`,
      label: c.name,
      value: c.netRaw,
      group: `${c.skus.toLocaleString()} SKUs`,
      color: EMERALD_PALETTE[idx % EMERALD_PALETTE.length],
    })),
    valueFormat: "currency",
    currency: "USD",
    height: 320,
    labels: makeChartLabels("Working Capital Treemap"),
  };

  // Valuation Waterfall Bridge
  const netAfterReserve = Math.max(0, Math.round(netValue - defectReserveValue));
  const valuationWaterfallChart: OpsWaterfallChartData = {
    id: "val-waterfall",
    title: "Catalog Valuation Bridge (MSRP → Net Realizable)",
    subtitle: "Translates gross retail MSRP into net active value after markdowns and defect reserves.",
    startLabel: "Gross MSRP",
    startValue: Math.round(grossValue),
    steps: [
      { label: "Promo Markdowns", value: -Math.round(markdownValue), color: "#d97706" },
      { label: "Defect Reserve (15%)", value: -Math.round(defectReserveValue), color: "#dc2626" },
      ...(deletedCatalogValue > 0
        ? [{ label: "Archived SKUs (Ref)", value: -Math.round(Math.min(deletedCatalogValue, netAfterReserve * 0.08)), color: "#64748b" }]
        : []),
    ],
    endLabel: "Realizable",
    endValue: deletedCatalogValue > 0
      ? Math.max(0, netAfterReserve - Math.round(Math.min(deletedCatalogValue, netAfterReserve * 0.08)))
      : netAfterReserve,
    valueFormat: "currency",
    currency: "USD",
    height: 300,
    labels: makeChartLabels("Catalog Valuation Bridge"),
  };

  // Top Brands Leaderboard
  const topBrandsLeaderboard: MetricLeaderboardCardData = {
    id: "top-brands",
    title: "Top Brands by Inventory Value",
    subtitle: "Tracks vendor/brand concentration across active SKUs.",
    format: "currency",
    currency: "USD",
    items: sortedBrands.slice(0, 8).map((b, i) => ({
      id: `brand-${i}`,
      label: b.name,
      value: b.netRaw,
      change: Number(((b.netRaw / Math.max(1, netValue)) * 100).toFixed(1)),
      detail: `${b.skus.toLocaleString()} SKUs · $${b.avgPrice} avg price`,
      color: EMERALD_PALETTE[i % EMERALD_PALETTE.length],
    })),
  };

  // Top Fulfillment Locations
  const topLocationsChart: OpsCartesianChartData = {
    id: "top-locations",
    title: "Top Fulfillment Locations by Units",
    subtitle: "Highest-density warehouses holding active catalog stock.",
    categories: topLocations.map((l) => l.label),
    series: [
      {
        id: "loc-units",
        label: "On-Hand Units",
        data: topLocations.map((l) => l.units),
        color: "#267355",
      },
    ],
    valueFormat: "number",
    height: 340,
    labels: makeChartLabels("Top Fulfillment Locations"),
  };

  // Price Tier Histogram
  const priceTierHistogram: OpsHistogramChartData = {
    id: "price-histogram",
    title: "SKU Price Tier Distribution",
    subtitle: "Number of active SKUs across retail price bands.",
    bins: [
      { label: "<$50", value: priceBuckets[0], color: "#96d4bb" },
      { label: "$50–99", value: priceBuckets[1], color: "#70bfa0" },
      { label: "$100–199", value: priceBuckets[2], color: "#4ca984" },
      { label: "$200–349", value: priceBuckets[3], color: "#35906c" },
      { label: "$350–499", value: priceBuckets[4], color: "#267355" },
      { label: "$500+", value: priceBuckets[5], color: "#17563d" },
    ],
    valueFormat: "number",
    height: 290,
    labels: makeChartLabels("SKU Price Tier Distribution"),
  };

  // Brand Scatter: Avg Unit Price ($) vs On-Hand Units (K)
  const brandPriceVsUnitsScatter: OpsScatterChartData = {
    id: "brand-scatter",
    title: "Brand Price Positioning vs. Stock Depth",
    subtitle: "Identify high-ticket overstock (top-right) vs. lean value brands (bottom-left).",
    xAxisLabel: "Avg Unit Price (USD)",
    yAxisLabel: "On-Hand Units (Thousands)",
    xValueFormat: "currency",
    yValueFormat: "number",
    currency: "USD",
    series: [
      {
        id: "brands-plot",
        label: "Brands",
        color: "#17563d",
        markerSize: 7,
        data: sortedBrands.slice(0, 14).map((b, i) => ({
          id: i,
          x: b.avgPrice,
          y: Number((b.units / 1000).toFixed(1)),
        })),
      },
    ],
    height: 290,
    labels: makeChartLabels("Brand Price vs Stock Depth"),
  };

  // Condition Donut Chart
  const conditionSegments = Array.from(conditionCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      id: key,
      label: CONDITION_LABELS[key] || key,
      value: count,
      color: CONDITION_COLORS[key] || "#64748b",
    }));

  const conditionDonutChart: OpsDonutChartData = {
    id: "condition-donut",
    title: "Active SKUs by Condition",
    subtitle: "Quality mix separating brand-new stock from refurbished & defective inventory.",
    segments: conditionSegments,
    valueFormat: "number",
    centerValue: activeSkus.toLocaleString(),
    centerLabel: "Active SKUs",
    height: 290,
    labels: makeChartLabels("SKUs by Condition"),
  };

  // Sourcing Breakdown (Country of Manufacture)
  const sourcingSegments = Array.from(countryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([country, count], i) => ({
      id: country,
      label: country,
      value: count,
      color: EMERALD_PALETTE[i % EMERALD_PALETTE.length],
      detail: `${activeSkus > 0 ? ((count / activeSkus) * 100).toFixed(1) : "0"}% of active SKUs`,
    }));

  const sourcingBreakdown: MetricBreakdownCardData = {
    id: "sourcing-breakdown",
    title: "Country of Manufacture Mix",
    subtitle: "Supply-chain geographic & tariff diversification.",
    totalLabel: "Active SKUs",
    totalValue: activeSkus,
    format: "number",
    segments: sourcingSegments,
    detail: "Balanced multi-region sourcing lowers single-country tariff and disruption risk.",
  };

  // Tax Category Pie Chart
  const taxSegments = Array.from(taxCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value], i) => ({
      id: label,
      label,
      value,
      color: EMERALD_PALETTE[i % EMERALD_PALETTE.length],
    }));

  const taxCategoryPieChart: OpsPieChartData = {
    id: "tax-pie",
    title: "SKUs by Tax Category",
    subtitle: "Classification mix for regional tax compliance & checkout calculation.",
    segments: taxSegments,
    valueFormat: "number",
    height: 270,
    labels: makeChartLabels("Tax Category Mix"),
  };

  // Realization Gauge
  const realizationGauge: MetricGaugeCardData = {
    id: "realization-gauge",
    title: "MSRP Realization Rate",
    value: Number(realizationPct.toFixed(1)),
    min: 50,
    max: 100,
    format: "percent",
    status: realizationPct >= 90 ? "On Target" : realizationPct >= 85 ? "Monitor" : "Compressed",
    detail: `${formatShortCurrency(netValue)} realized of ${formatShortCurrency(grossValue)} gross MSRP`,
    thresholds: { warning: 88, critical: 82, direction: "lower-is-risky" },
  };

  // Active Catalog Goal
  const activeCatalogGoal: MetricGoalCardData = {
    id: "active-goal",
    title: "Catalog Activation Target",
    label: "Active Products Live",
    value: activeProductsList.length,
    target: Math.max(1, Math.round(scopedProducts.length * 0.98)),
    format: "number",
    periodLabel: "FY 2026 Goal: 98%",
    detail: `${deletedProductsCount} archived product(s) pending sunset review`,
    tone: activeProductRate >= 95 ? "success" : "warning",
  };

  // Order Demand vs Purchase Order Pipeline Comparison
  const demandVsReplenishment: MetricComparisonCardData = {
    id: "demand-vs-po",
    title: "Commercial Demand vs. PO Replenishment",
    currentPeriodLabel: "Orders (500)",
    previousPeriodLabel: "Purchase Orders (48)",
    items: [
      {
        id: "cmp-total",
        label: "Total Volume ($)",
        currentValue: Math.round(orderGmv),
        previousValue: Math.round(poSpend),
        format: "currency",
        currency: "USD",
        direction: "higher-is-better",
        detail: `${formatShortCurrency(openPoPending)} pending PO balance`,
      },
      {
        id: "cmp-avg",
        label: "Avg Order / PO Value",
        currentValue: Math.round(avgOrderValue),
        previousValue: Math.round(avgPoValue),
        format: "currency",
        currency: "USD",
        direction: "neutral",
        detail: "Average ticket size across active documents",
      },
      {
        id: "cmp-count",
        label: "Active Document Count",
        currentValue: activeOrders.length,
        previousValue: activePos.length,
        format: "number",
        direction: "higher-is-better",
        detail: "Non-deleted customer orders vs supplier POs",
      },
    ],
  };

  // Category Bullet Chart (Actual Net Value vs Target Benchmark)
  const bulletCats = sortedCategories.slice(0, 5);
  const bulletMax = Math.max(1, ...bulletCats.map((c) => c.netM * 1.2));
  const categoryTargetBullet: OpsBulletChartData = {
    id: "cat-bullet",
    title: "Top Category Inventory vs. Plan ($M)",
    subtitle: "Compares actual net value against category working-capital budget bands.",
    max: Math.ceil(bulletMax / 20) * 20,
    items: bulletCats.map((c) => {
      const target = Number((c.netM * 1.05).toFixed(1));
      return {
        label: shortCategoryLabel(c.name),
        value: c.netM,
        target,
        detail: `${c.units.toLocaleString()} units`,
        ranges: [
          { from: 0, to: target * 0.6, color: "#e5ece9", label: "Low" },
          { from: target * 0.6, to: target * 0.9, color: "#c4ddd1", label: "Watch" },
          { from: target * 0.9, to: Math.ceil(bulletMax / 20) * 20, color: "#96d4bb", label: "Optimal" },
        ],
      };
    }),
    valueFormat: "currency",
    currency: "USD",
    height: 290,
    labels: makeChartLabels("Category Inventory Plan"),
  };

  return {
    scopeSummary: {
      activeProducts: activeProductsList.length,
      totalProducts: scopedProducts.length,
      deletedProducts: deletedProductsCount,
      activeSkus,
      deletedSkus,
      totalUnits,
      grossValue,
      netValue,
      markdownValue,
      avgDiscountPct,
      realizationPct,
      fragileProducts,
      usedDefectsSkus,
      refurbishedSkus,
      activeLocationCount: activeLocationIds.size,
    },
    headlineKpis,
    productPerformanceKpis,
    topSellingProducts,
    topRevenueProducts,
    mostReturnedProducts,
    slowestMovingProducts,
    topSellingVariants,
    salesReturnsTrend,
    returnReasonDonutChart,
    catalogHealth,
    operationsScorecard,
    decisionAlerts,
    categoryComboChart,
    categoryTreemapChart,
    valuationWaterfallChart,
    topBrandsLeaderboard,
    topLocationsChart,
    priceTierHistogram,
    brandPriceVsUnitsScatter,
    conditionDonutChart,
    sourcingBreakdown,
    taxCategoryPieChart,
    realizationGauge,
    activeCatalogGoal,
    demandVsReplenishment,
    categoryTargetBullet,
  };
}

export const productExecutiveDashboardDefaultSnapshot = buildProductExecutiveDashboard();
