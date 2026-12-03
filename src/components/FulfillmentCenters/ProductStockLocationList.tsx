import { useState, type MouseEvent } from "react";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { PickupLocationInventoryGrid, type PickupLocationInventoryDialogOptions } from "./PickupLocationInventoryGrid";
import type { OpsBaseComponentProps } from "../../models";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_PRODUCT_STOCK_LOCATION_LABELS } from "../Tables/defaultGridLabels";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import styles from "../../styles/grid.module.scss";

export interface ProductStockLocation {
  id?: number | string;
  name: string;
  quantity?: number | null;
  packageQuantity?: number | null;
}

/** User-facing terms and accessibility templates for the inventory list. */
export interface ProductStockLocationListLabels {
  title: string;
  locationSingular: string;
  locationPlural: string;
  productSingular: string;
  productPlural: string;
  packageSingular: string;
  packagePlural: string;
  productsLabel: string;
  packagesLabel: string;
  unavailableProductSummary: string;
  incompletePackageSummary: string;
  unknownCount: string;
  emptyText: string;
  summarySeparator: string;
  inventoryAriaLabel: string;
  dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string;
  unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}

export interface ProductStockLocationListProps extends OpsBaseComponentProps {
  locations: readonly ProductStockLocation[];
  labels?: Partial<ProductStockLocationListLabels>;
  /** Optional heading displayed beside the inventory totals. */
  title?: string;
  /** Whether to show the header title and icon. Defaults to true. */
  showTitle?: boolean;
  /** Override color for count chips. Defaults to #18815b for products and #7c3aed for packages. */
  chipColor?: string;
  /** Maximum visible list height in pixels. The list scrolls when it exceeds this height. */
  maxHeight?: number;
  /** Show the total number of locations and their combined product quantity. */
  showSummary?: boolean;
  /** Show a product-count chip, or a product/package dual chip when packageQuantity is supplied. */
  showQuantity?: boolean;
  /** Configures the tabbed Products & Packages inventory modal opened when clicking a location chip. */
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  /** Optional callback fired when a location's inventory chip is clicked. */
  onLocationCountsClick?: (location: ProductStockLocation) => void;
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
  labels: labelsInput,
  title: titleProp,
  showTitle = true,
  chipColor,
  maxHeight = 116,
  showSummary = true,
  showQuantity = true,
  testId = "product-stock-location-list",
  className,
  style,
  disabledBgCard = false,
  inventoryDialog,
  onLocationCountsClick,
}: Readonly<ProductStockLocationListProps>): JSX.Element {
  const [selectedLocation, setSelectedLocation] = useState<ProductStockLocation | null>(null);
  const [activeInventoryTab, setActiveInventoryTab] = useState<string>("products");
  const labels: ProductStockLocationListLabels = {
    ...DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
    ...labelsInput,
  };
  const title = titleProp ?? labels.title;
  const hasProductQuantities = locations.some(
    (location) => typeof location.quantity === "number" && Number.isFinite(location.quantity),
  );
  const hasCompleteQuantities = locations.length > 0 && locations.every(
    (location) => typeof location.quantity === "number" && Number.isFinite(location.quantity),
  );
  const totalQuantity = locations.reduce((total, location) => total + (location.quantity ?? 0), 0);
  const locationCount = `${locations.length} ${locations.length === 1 ? labels.locationSingular : labels.locationPlural}`;
  const productCount = !hasProductQuantities
    ? undefined
    : hasCompleteQuantities
      ? `${totalQuantity.toLocaleString()} ${labels.productPlural}`
      : labels.unavailableProductSummary;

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
      ? `${totalPackages.toLocaleString()} ${labels.packagePlural}`
      : labels.incompletePackageSummary;

  const summaryText = [locationCount, productCount, packageCount].filter(Boolean).join(labels.summarySeparator);
  const ariaText = (template: string, values: Record<string, string | number>) =>
    template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
  const hasTitle = showTitle && Boolean(title);

  const cardStyle = disabledBgCard
    ? style
    : {
        padding: 18,
        border: "1px solid #e2ebe4",
        borderRadius: 16,
        backgroundColor: "#ffffff",
        boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
        ...style,
      };

  const isChipClickable = Boolean(inventoryDialog || onLocationCountsClick);

  const handleChipClick = (location: ProductStockLocation, defaultTab: "products" | "packages") => (event: MouseEvent) => {
    if (!isChipClickable) return;
    event.stopPropagation();
    onLocationCountsClick?.(location);
    if (inventoryDialog) {
      setActiveInventoryTab(defaultTab);
      setSelectedLocation(location);
    }
  };

  const renderInventoryTab = (variant: "products" | "packages") => {
    if (!selectedLocation || !inventoryDialog) return null;
    const counts = {
      products: Number(selectedLocation.quantity ?? 0),
      packages: Number(selectedLocation.packageQuantity ?? 0),
    };
    const locationRow = {
      id: selectedLocation.id ?? selectedLocation.name,
      pickupLocationId: selectedLocation.id,
      locationName: selectedLocation.name,
      name: selectedLocation.name,
      productCount: counts.products,
      packageCount: counts.packages,
    };
    if (variant === "products") {
      const { rows: rowsSource, ...options } = inventoryDialog.productGrid;
      const resolvedRows = typeof rowsSource === "function" ? rowsSource(locationRow, counts) : rowsSource;
      return (
        <PickupLocationInventoryGrid
          variant="products"
          rows={resolvedRows}
          options={options}
          fillHeight
          testId={`${testId}-inventory-products-grid`}
        />
      );
    }
    const { rows: rowsSource, ...options } = inventoryDialog.packageGrid;
    const resolvedRows = typeof rowsSource === "function" ? rowsSource(locationRow, counts) : rowsSource;
    return (
      <PickupLocationInventoryGrid
        variant="packages"
        rows={resolvedRows}
        options={options}
        fillHeight
        testId={`${testId}-inventory-packages-grid`}
      />
    );
  };

  if (Platform.OS === "web") {
    return (
      <div className={styles.gridProductItemLocationList} style={cardStyle}>
        {(hasTitle || showSummary) && (
          <div className={styles.gridProductItemLocationHeader}>
            {hasTitle && (
              <OpsText kind="subtitle" component="h4" className={styles.gridProductItemLocationTitle} data-testid={`${testId}-title`} data-test-id={`${testId}-title`}>
                <PlaceOutlinedIcon aria-hidden="true" />
                <span>{title}</span>
              </OpsText>
            )}
            {showSummary && (
              <OpsText kind="caption" component="span" className={styles.gridProductItemLocationSummary} data-testid={`${testId}-summary`} data-test-id={`${testId}-summary`}>
                {summaryText}
              </OpsText>
            )}
          </div>
        )}
        <div
          className={`${styles.gridProductItemLocations} ${className ?? ""}`.trim()}
          style={{ maxHeight }}
          data-test-id={testId}
          data-testid={testId}
          role="list"
          aria-label={labels.inventoryAriaLabel}
        >
          {locations.length ? locations.map((location, index) => {
            const id = location.id ?? `${location.name}-${index}`;
            const hasBoth = location.packageQuantity != null && location.quantity != null;
            return (
              <div
                key={id}
                className={styles.gridProductItemLocationRow}
                data-testid={`${testId}-location-${id}`}
                data-test-id={`${testId}-location-${id}`}
                title={location.name}
                role="listitem"
              >
                <span
                  className={styles.gridProductItemLocationName}
                  data-testid={`${testId}-location-${id}-name`}
                  data-test-id={`${testId}-location-${id}-name`}
                >
                  <PlaceOutlinedIcon aria-hidden="true" />
                  <OpsText kind="inherit" component="span">{location.name}</OpsText>
                </span>
                {showQuantity && (
                  hasBoth ? (
                    <GridChip
                      kind="dual"
                      segments={[
                        { label: labels.productsLabel, value: location.quantity ?? labels.unknownCount, color: chipColor ?? "#18815b", icon: <Inventory2OutlinedIcon /> },
                        { label: labels.packagesLabel, value: location.packageQuantity!, color: chipColor ?? "#7c3aed", icon: <AllInboxOutlinedIcon /> },
                      ]}
                      className={styles.gridProductItemLocationDualCount}
                      testId={`${testId}-counts-${id}`}
                      aria-label={ariaText(labels.dualCountAtLocationAriaLabel, { products: location.quantity ?? labels.unknownCount, packages: location.packageQuantity!, location: location.name })}
                      disabled={!isChipClickable}
                      onClick={isChipClickable ? handleChipClick(location, "products") : undefined}
                    />
                  ) : location.packageQuantity != null ? (
                    <GridChip
                      kind="count"
                      value={location.packageQuantity}
                      countLabel={labels.packageSingular}
                      zeroLabel={`0 ${labels.packagePlural}`}
                      color={chipColor ?? "#7c3aed"}
                      leadingIcon={<AllInboxOutlinedIcon />}
                      size="small"
                      className={styles.gridProductItemLocationCount}
                      testId={`${testId}-quantity-${id}`}
                      aria-label={ariaText(labels.packageCountAtLocationAriaLabel, { count: location.packageQuantity, location: location.name })}
                      disabled={!isChipClickable}
                      onClick={isChipClickable ? handleChipClick(location, "packages") : undefined}
                    />
                  ) : (
                    <GridChip
                      kind="count"
                      value={location.quantity ?? 0}
                      countLabel={labels.productSingular}
                      zeroLabel={location.quantity == null ? labels.unknownCount : `0 ${labels.productPlural}`}
                      color={chipColor ?? "#18815b"}
                      size="small"
                      className={styles.gridProductItemLocationCount}
                      testId={`${testId}-quantity-${id}`}
                      aria-label={location.quantity == null
                        ? ariaText(labels.unavailableProductCountAtLocationAriaLabel, { location: location.name })
                        : ariaText(labels.productCountAtLocationAriaLabel, { count: location.quantity, location: location.name })}
                      disabled={!isChipClickable}
                      onClick={isChipClickable ? handleChipClick(location, "products") : undefined}
                    />
                  )
                )}
              </div>
            );
          }) : <OpsText kind="caption" component="span">{labels.emptyText}</OpsText>}
        </div>
        {selectedLocation && inventoryDialog && (
          <OpsModalWithTabs
            open
            onClose={() => setSelectedLocation(null)}
            labels={{
              ...(inventoryDialog.productGrid.imageGalleryLabels ?? DEFAULT_IMAGE_GALLERY_LABELS),
              modalTabsAriaLabel: inventoryDialog.labels.tabsAriaLabel,
              closeModalLabel: inventoryDialog.labels.closeButtonLabel,
            }}
            title={inventoryDialog.labels.titleTemplate
              .replace("{location}", selectedLocation.name)
              .replace("{products}", String(selectedLocation.quantity ?? 0))
              .replace("{packages}", String(selectedLocation.packageQuantity ?? 0))}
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
      </div>
    );
  }

  return (
    <View style={{ width: "100%" }}>
      {(hasTitle || showSummary) && (
        <View style={nativeStyles.header}>
          {hasTitle && <Text style={nativeStyles.headerTitle} numberOfLines={1}><Text style={nativeStyles.pin}>⌖</Text>{title}</Text>}
          {showSummary && <Text style={nativeStyles.summary} numberOfLines={1}>{summaryText}</Text>}
        </View>
      )}
      <ScrollView
        style={[nativeStyles.list, { maxHeight }]}
        contentContainerStyle={nativeStyles.content}
        nestedScrollEnabled
        showsVerticalScrollIndicator
        testID={testId}
        accessibilityLabel={labels.inventoryAriaLabel}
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
                  <View style={nativeStyles.dualStockChip} accessibilityLabel={ariaText(labels.dualCountAtLocationAriaLabel, { products: location.quantity ?? labels.unknownCount, packages: location.packageQuantity!, location: location.name })}>
                  <View style={[nativeStyles.dualStockSegment, nativeStyles.productSegment]}>
                      <Text style={nativeStyles.dualStockLabel}>{labels.productsLabel}</Text>
                      <Text style={nativeStyles.quantity}>{location.quantity ?? labels.unknownCount}</Text>
                    </View>
                    <View style={[nativeStyles.dualStockSegment, nativeStyles.packageSegment]}>
                      <Text style={nativeStyles.dualStockLabel}>{labels.packagesLabel}</Text>
                      <Text style={nativeStyles.packageQuantity}>{location.packageQuantity}</Text>
                    </View>
                  </View>
                ) : location.packageQuantity != null ? (
                  <View style={[nativeStyles.stock, nativeStyles.stockChip]} accessibilityLabel={ariaText(labels.packageCountAtLocationAriaLabel, { count: location.packageQuantity, location: location.name })}>
                    <Text style={nativeStyles.packageQuantity}>{location.packageQuantity}</Text>
                    <Text style={nativeStyles.units}>{location.packageQuantity === 1 ? labels.packageSingular : labels.packagePlural}</Text>
                  </View>
                ) : (
                  <View style={[nativeStyles.stock, nativeStyles.stockChip]} accessibilityLabel={location.quantity == null
                    ? ariaText(labels.unavailableProductCountAtLocationAriaLabel, { location: location.name })
                    : ariaText(labels.productCountAtLocationAriaLabel, { count: location.quantity, location: location.name })}>
                    <Text style={nativeStyles.quantity}>{location.quantity ?? labels.unknownCount}</Text>
                    <Text style={nativeStyles.units}>{location.quantity === 1 ? labels.productSingular : labels.productPlural}</Text>
                  </View>
                )
              )}
            </View>
          );
        }) : <Text style={nativeStyles.empty}>{labels.emptyText}</Text>}
      </ScrollView>
    </View>
  );
}

export default ProductStockLocationList;
