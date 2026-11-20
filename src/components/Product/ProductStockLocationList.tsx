import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import styles from "../../styles/grid.module.scss";

export interface ProductStockLocation {
  id?: number | string;
  name: string;
  quantity?: number | null;
  packageQuantity?: number | null;
}

export interface ProductStockLocationListProps {
  locations: readonly ProductStockLocation[];
  /** Optional heading displayed beside the inventory totals. */
  title?: string;
  /** Maximum visible list height in pixels. The list scrolls when it exceeds this height. */
  maxHeight?: number;
  /** Show the total number of locations and their combined product quantity. */
  showSummary?: boolean;
  /** Show a product-count chip, or a product/package dual chip when packageQuantity is supplied. */
  showQuantity?: boolean;
  emptyText?: string;
  testId?: string;
  className?: string;
}

const nativeStyles = StyleSheet.create({
  list: { width: "100%", flexGrow: 0 },
  content: { gap: 4, padding: 1 },
  header: { minWidth: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingBottom: 8 },
  headerTitle: { minWidth: 0, flexShrink: 1, color: "#34483b", fontSize: 15, fontWeight: "700" },
  summary: { flexShrink: 0, overflow: "hidden", paddingHorizontal: 9, paddingVertical: 5, color: "#456353", backgroundColor: "#f0f7f1", borderWidth: 1, borderColor: "#dcebe0", borderRadius: 999, fontSize: 11, fontWeight: "600" },
  row: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "#e7ede8",
    borderRadius: 9,
    backgroundColor: "#fbfdfb",
  },
  name: { minWidth: 0, flex: 1, flexDirection: "row", alignItems: "center", gap: 5 },
  pin: { color: "#16815b", fontSize: 14, lineHeight: 18 },
  nameText: { minWidth: 0, flex: 1, color: "#587064", fontSize: 13 },
  stock: { flexDirection: "row", alignItems: "center", gap: 5 },
  stockChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: "#b9ddc5", borderRadius: 999, backgroundColor: "#f0f8f1" },
  dualStockChip: { flexDirection: "row", alignItems: "center", gap: 3, padding: 3, borderWidth: 1, borderColor: "#d8d3e7", borderRadius: 999, backgroundColor: "#fff" },
  dualStockSegment: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 999 },
  productSegment: { backgroundColor: "#edf7ef" },
  packageSegment: { backgroundColor: "#f2edfb" },
  dualStockLabel: { color: "#536257", fontSize: 10, fontWeight: "600" },
  quantity: { color: "#14764f", fontSize: 13, fontWeight: "700", fontVariant: ["tabular-nums"] },
  packageQuantity: { color: "#6d28d9", fontSize: 13, fontWeight: "700", fontVariant: ["tabular-nums"] },
  units: { color: "#718176", fontSize: 11 },
  empty: { paddingVertical: 8, color: "#718176", fontSize: 12 },
});

/** Cardless, scrollable inventory location rows shared by product grid and variant details. */
export function ProductStockLocationList({
  locations,
  title,
  maxHeight = 116,
  showSummary = true,
  showQuantity = true,
  emptyText = "No locations assigned",
  testId = "product-stock-location-list",
  className,
}: Readonly<ProductStockLocationListProps>): JSX.Element {
  const hasProductQuantities = locations.some(
    (location) => typeof location.quantity === "number" && Number.isFinite(location.quantity),
  );
  const hasCompleteQuantities = locations.length > 0 && locations.every(
    (location) => typeof location.quantity === "number" && Number.isFinite(location.quantity),
  );
  const totalQuantity = locations.reduce((total, location) => total + (location.quantity ?? 0), 0);
  const locationCount = `${locations.length} ${locations.length === 1 ? "location" : "locations"}`;
  const productCount = !hasProductQuantities
    ? undefined
    : hasCompleteQuantities
      ? `${totalQuantity.toLocaleString()} products`
      : "product count unavailable";

  const hasPackageQuantities = locations.some(
    (location) => typeof location.packageQuantity === "number" && Number.isFinite(location.packageQuantity),
  );
  const hasCompletePackageQuantities = locations.length > 0 && locations.every(
    (location) => typeof location.packageQuantity === "number" && Number.isFinite(location.packageQuantity),
  );
  const totalPackages = locations.reduce((total, location) => total + (location.packageQuantity ?? 0), 0);
  const packageCount = !hasPackageQuantities
    ? undefined
    : hasCompletePackageQuantities
      ? `${totalPackages.toLocaleString()} packages`
      : "package count incomplete";

  const summaryText = [locationCount, productCount, packageCount].filter(Boolean).join(" · ");

  if (Platform.OS === "web") {
    return (
      <div className={styles.gridProductItemLocationList}>
        {(title || showSummary) && (
          <div className={styles.gridProductItemLocationHeader}>
            {title && (
              <OpsText kind="subtitle" component="h4" className={styles.gridProductItemLocationTitle}>
                <PlaceOutlinedIcon aria-hidden="true" />
                <span>{title}</span>
              </OpsText>
            )}
            {showSummary && (
              <OpsText kind="caption" component="span" className={styles.gridProductItemLocationSummary}>
                {summaryText}
              </OpsText>
            )}
          </div>
        )}
        <div
          className={`${styles.gridProductItemLocations} ${className ?? ""}`.trim()}
          style={{ maxHeight }}
          data-test-id={testId}
          role="list"
          aria-label="Inventory"
        >
          {locations.length ? locations.map((location, index) => {
            const id = location.id ?? `${location.name}-${index}`;
            const hasBoth = location.packageQuantity != null && location.quantity != null;
            return (
              <div
                key={id}
                className={styles.gridProductItemLocationRow}
                data-test-id={`${testId}-location-${id}`}
                title={location.name}
                role="listitem"
              >
                <span className={styles.gridProductItemLocationName}>
                  <PlaceOutlinedIcon aria-hidden="true" />
                  <OpsText kind="inherit" component="span">{location.name}</OpsText>
                </span>
                {showQuantity && (
                  hasBoth ? (
                    <GridChip
                      kind="dual"
                      segments={[
                        { label: "Products", value: location.quantity ?? "—", color: "#18815b", icon: <Inventory2OutlinedIcon /> },
                        { label: "Packages", value: location.packageQuantity!, color: "#7c3aed", icon: <AllInboxOutlinedIcon /> },
                      ]}
                      className={styles.gridProductItemLocationDualCount}
                      testId={`${testId}-counts-${id}`}
                      aria-label={`${location.quantity ?? "Unknown"} products and ${location.packageQuantity} packages at ${location.name}`}
                    />
                  ) : location.packageQuantity != null ? (
                    <GridChip
                      kind="count"
                      value={location.packageQuantity}
                      countLabel="package"
                      zeroLabel="0 packages"
                      color="#7c3aed"
                      size="small"
                      className={styles.gridProductItemLocationCount}
                      testId={`${testId}-quantity-${id}`}
                      aria-label={`${location.packageQuantity} packages at ${location.name}`}
                    />
                  ) : (
                    <GridChip
                      kind="count"
                      value={location.quantity ?? 0}
                      countLabel="product"
                      zeroLabel={location.quantity == null ? "—" : "0 products"}
                      color="#18815b"
                      size="small"
                      className={styles.gridProductItemLocationCount}
                      testId={`${testId}-quantity-${id}`}
                      aria-label={location.quantity == null ? "Product count unavailable" : `${location.quantity} products at ${location.name}`}
                    />
                  )
                )}
              </div>
            );
          }) : <OpsText kind="caption" component="span">{emptyText}</OpsText>}
        </div>
      </div>
    );
  }

  return (
    <View style={{ width: "100%" }}>
      {(title || showSummary) && (
        <View style={nativeStyles.header}>
          {title && <Text style={nativeStyles.headerTitle} numberOfLines={1}><Text style={nativeStyles.pin}>⌖</Text>{title}</Text>}
          {showSummary && <Text style={nativeStyles.summary} numberOfLines={1}>{summaryText}</Text>}
        </View>
      )}
      <ScrollView
        style={[nativeStyles.list, { maxHeight }]}
        contentContainerStyle={nativeStyles.content}
        nestedScrollEnabled
        showsVerticalScrollIndicator
        testID={testId}
        accessibilityLabel="Inventory"
      >
        {locations.length ? locations.map((location, index) => {
          const hasBoth = location.packageQuantity != null && location.quantity != null;
          return (
            <View style={nativeStyles.row} key={location.id ?? `${location.name}-${index}`}>
              <View style={nativeStyles.name}>
                <Text style={nativeStyles.pin} accessibilityElementsHidden>⌖</Text>
                <Text style={nativeStyles.nameText} numberOfLines={1}>{location.name}</Text>
              </View>
              {showQuantity && (
                hasBoth ? (
                  <View style={nativeStyles.dualStockChip} accessibilityLabel={`${location.quantity} products and ${location.packageQuantity} packages at ${location.name}`}>
                    <View style={[nativeStyles.dualStockSegment, nativeStyles.productSegment]}>
                      <Text style={nativeStyles.dualStockLabel}>Products</Text>
                      <Text style={nativeStyles.quantity}>{location.quantity ?? "—"}</Text>
                    </View>
                    <View style={[nativeStyles.dualStockSegment, nativeStyles.packageSegment]}>
                      <Text style={nativeStyles.dualStockLabel}>Packages</Text>
                      <Text style={nativeStyles.packageQuantity}>{location.packageQuantity}</Text>
                    </View>
                  </View>
                ) : location.packageQuantity != null ? (
                  <View style={[nativeStyles.stock, nativeStyles.stockChip]}>
                    <Text style={nativeStyles.packageQuantity}>{location.packageQuantity}</Text>
                    <Text style={nativeStyles.units}>{location.packageQuantity === 1 ? "package" : "packages"}</Text>
                  </View>
                ) : (
                  <View style={[nativeStyles.stock, nativeStyles.stockChip]}>
                    <Text style={nativeStyles.quantity}>{location.quantity ?? "—"}</Text>
                    <Text style={nativeStyles.units}>{location.quantity === 1 ? "product" : "products"}</Text>
                  </View>
                )
              )}
            </View>
          );
        }) : <Text style={nativeStyles.empty}>{emptyText}</Text>}
      </ScrollView>
    </View>
  );
}

export default ProductStockLocationList;
