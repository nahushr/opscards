import {
  AppBox,
  AppChip,
  AppPaper,
  OpsText,
  Inventory as PackageIcon,
  Scale as WeightIcon,
  Straighten as DimensionsIcon,
} from "../Primitives";
import { ProductImageGallery } from "../Product/ProductImageGallery";
import { formatOpsCurrency } from "../../utils/formatters";

export interface CourierOption {
  courierCompanyId: number;
  courierName: string;
  rate: number;
  courierType?: string;
  minWeight?: number;
  deliveryPerformance?: number;
  pickupPerformance?: number;
  rtoPerformance?: number;
  estimatedDeliveryDays?: string;
  etd?: string;
  insuranceCovered?: boolean;
  courierMetadata?: string;
}

export interface OptimizationShipmentProduct {
  productId?: number;
  quantity?: number;
  allocatedQuantity?: number;
  totalWeight?: number;
  weightKgs?: number;
  product?: {
    productId?: number;
    title?: string;
    weightKgs?: number;
    currency?: string;
    images?: Array<{ url: string; label?: string }>;
    primaryImage?: string;
  };
}

export interface OptimizationShipmentPackage {
  packageId?: number;
  quantityUsed?: number;
  totalUnits?: number;
  costPerUnit?: number;
  totalCost?: number;
  packageName?: string;
  packageType?: string;
  length?: number;
  breadth?: number;
  height?: number;
  maxWeight?: number;
  packageInfo?: {
    packageId?: number;
    packageName?: string;
    packageType?: string;
    length?: number;
    breadth?: number;
    height?: number;
    maxWeight?: number;
    pricePerUnit?: number;
  };
  productDetails?: Array<{
    productId?: number;
    quantity?: number;
  }>;
}

export interface OptimizationShipment {
  pickupLocationId?: number;
  pickupLocation?: {
    pickupLocationId?: number;
    addressNickName?: string;
    address?: {
      streetAddress?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    };
  };
  products?: OptimizationShipmentProduct[];
  packagesUsed?: OptimizationShipmentPackage[];
  availableCouriers?: CourierOption[];
  totalWeightKgs?: number;
  totalQuantity?: number;
  packagingCost?: number;
  shippingCost?: number;
  totalCost?: number;
  expectedDeliveryDate?: string;
  selectedCourierMetadata?: string;
  insurancePurchased?: boolean;
  insuranceFee?: number;
  insuranceCurrency?: string;
}

export interface ShipmentPackagesListProps {
  shipment: OptimizationShipment;
  formatCost?: (value: number) => string;
}

export const ShipmentPackagesList = ({
  shipment,
  formatCost,
}: ShipmentPackagesListProps): JSX.Element => {
  const currency =
    shipment.pickupLocation?.address?.country?.toUpperCase() === "INDIA"
      ? "INR"
      : "USD";

  const formatAmount = (value: number): string =>
    formatCost
      ? formatCost(value)
      : formatOpsCurrency(value, {
          currency,
          locale: typeof navigator !== "undefined" ? navigator.language : "en-US",
        });

  type ShipmentProduct = NonNullable<NonNullable<OptimizationShipment["products"]>[number]["product"]>;
  type PackageInfo = NonNullable<NonNullable<OptimizationShipment["packagesUsed"]>[number]["packageInfo"]>;
  type GroupedPackage = {
    packageInfo: PackageInfo;
    totalBoxes: number;
    totalCost: number;
    productQuantities: Map<
      number,
      { product: ShipmentProduct; quantity: number }
    >;
  };

  const productMap = new Map<number, ShipmentProduct>();
  (shipment.products ?? []).forEach((p) => {
    const prodId = p.productId ?? p.product?.productId;
    if (prodId != null && p.product) {
      productMap.set(prodId, p.product);
    }
  });

  const groupedPackagesMap = new Map<number, GroupedPackage>();

  (shipment.packagesUsed ?? []).forEach((pkg) => {
    const pkgId = pkg.packageId ?? pkg.packageInfo?.packageId ?? 0;
    const existing = groupedPackagesMap.get(pkgId);
    const quantityUsed = pkg.quantityUsed ?? pkg.totalUnits ?? 1;
    const totalCost = pkg.totalCost ?? 0;
    const packageInfo: PackageInfo = pkg.packageInfo ?? {
      packageId: pkg.packageId,
      packageName: pkg.packageName,
      packageType: pkg.packageType,
      length: pkg.length,
      breadth: pkg.breadth,
      height: pkg.height,
      maxWeight: pkg.maxWeight,
      pricePerUnit: pkg.costPerUnit,
    };
    const productDetails = pkg.productDetails ?? [];

    if (existing) {
      existing.totalBoxes += quantityUsed;
      existing.totalCost += totalCost;

      productDetails.forEach((pd) => {
        const prod = pd.productId != null ? productMap.get(pd.productId) : undefined;
        if (!prod || pd.productId == null) return;

        const current = existing.productQuantities.get(pd.productId);
        if (current) {
          current.quantity += pd.quantity ?? 1;
        } else {
          existing.productQuantities.set(pd.productId, {
            product: prod,
            quantity: pd.quantity ?? 1,
          });
        }
      });
    } else {
      const prodQuantities = new Map<
        number,
        { product: ShipmentProduct; quantity: number }
      >();

      productDetails.forEach((pd) => {
        const prod = pd.productId != null ? productMap.get(pd.productId) : undefined;
        if (prod && pd.productId != null) {
          prodQuantities.set(pd.productId, {
            product: prod,
            quantity: pd.quantity ?? 1,
          });
        }
      });

      groupedPackagesMap.set(pkgId, {
        packageInfo,
        totalBoxes: quantityUsed,
        totalCost,
        productQuantities: prodQuantities,
      });
    }
  });

  const groupedPackages = Array.from(groupedPackagesMap.values());

  if (groupedPackages.length === 0) {
    return (
      <AppBox className="shipping-optimization-modal__empty-state">
        <OpsText kind="secondary">No package details available for this shipment.</OpsText>
      </AppBox>
    );
  }

  return (
    <AppBox>
      <AppBox className="shipping-optimization-modal__shipment-packages-header">
        <PackageIcon fontSize="small" color="primary" />
        <OpsText kind="subheader"
          variant="subtitle2"
          label={`Packages Assigned (${groupedPackages.reduce((sum, g) => sum + g.totalBoxes, 0)} total boxes)`}
        />
      </AppBox>

      <AppBox className="shipping-optimization-modal__shipment-packages-list">
        {groupedPackages.map((grouped, index) => {
          const { packageInfo, totalBoxes, totalCost, productQuantities } = grouped;
          const products = Array.from(productQuantities.values());

          return (
            <AppBox
              key={packageInfo.packageId || `pkg-${index}`}
              className="shipping-optimization-modal__shipment-package-card"
            >
              <AppBox className="shipping-optimization-modal__shipment-package-card-header">
                <AppBox className="shipping-optimization-modal__shipment-package-title-row">
                  <OpsText kind="body" sx={{ fontWeight: 600 }}>
                    {packageInfo.packageName}
                  </OpsText>
                  {packageInfo.packageType && (
                    <AppChip
                      label={packageInfo.packageType}
                      size="small"
                      variant="outlined"
                    />
                  )}
                  <AppChip
                    label={`${totalBoxes} ${totalBoxes === 1 ? "box" : "boxes"}`}
                    size="small"
                    color="primary"
                  />
                </AppBox>
                <OpsText kind="body" sx={{ fontWeight: 600, color: "success.main" }}>
                  {formatAmount(totalCost)}
                </OpsText>
              </AppBox>

              <AppPaper
                variant="outlined"
                className="shipping-optimization-modal__shipment-package-paper"
              >
                <AppBox className="shipping-optimization-modal__shipment-package-details-row">
                  {packageInfo.length != null &&
                    packageInfo.breadth != null &&
                    packageInfo.height != null && (
                      <AppBox className="shipping-optimization-modal__shipment-package-info-item">
                        <DimensionsIcon fontSize="small" color="action" />
                        <OpsText kind="inherit" component="span" className="shipping-optimization-modal__shipment-package-info-label">
                          Dimensions:
                        </OpsText>
                        <OpsText kind="inherit" component="span" className="shipping-optimization-modal__shipment-package-info-value">
                          {packageInfo.length} × {packageInfo.breadth} × {packageInfo.height} cm
                        </OpsText>
                      </AppBox>
                    )}

                  {packageInfo.maxWeight != null && (
                    <AppBox className="shipping-optimization-modal__shipment-package-info-item">
                      <WeightIcon fontSize="small" color="action" />
                      <OpsText kind="inherit" component="span" className="shipping-optimization-modal__shipment-package-info-label">
                        Max Weight:
                      </OpsText>
                      <OpsText kind="inherit" component="span" className="shipping-optimization-modal__shipment-package-info-value">
                        {packageInfo.maxWeight} kg
                      </OpsText>
                    </AppBox>
                  )}

                  {packageInfo.pricePerUnit != null && (
                    <AppBox className="shipping-optimization-modal__shipment-package-info-item shipping-optimization-modal__shipment-package-info-item--price">
                      <OpsText kind="inherit" component="span" className="shipping-optimization-modal__shipment-package-info-label">
                        Price/box:
                      </OpsText>
                      <OpsText kind="inherit" component="span" className="shipping-optimization-modal__shipment-package-info-value">
                        {formatAmount(packageInfo.pricePerUnit)}
                      </OpsText>
                    </AppBox>
                  )}
                </AppBox>
              </AppPaper>

              {products.length > 0 && (
                <AppBox sx={{ mt: 1 }}>
                  <OpsText kind="secondary" className="shipping-optimization-modal__shipment-package-products-heading">
                    Products in this package type:
                  </OpsText>
                  <AppBox className="shipping-optimization-modal__shipment-package-table-container">
                    <table className="shipping-optimization-modal__shipment-package-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th style={{ textAlign: "center" }}>Per Box</th>
                          <th style={{ textAlign: "right" }}>Total Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map(({ product, quantity: totalQty }) => {
                          const perBox = Math.round(totalQty / totalBoxes);
                          const images = product.images ?? (product.primaryImage ? [{ url: product.primaryImage, label: product.title }] : []);

                          return (
                            <tr key={product.productId}>
                              <td>
                                <AppBox className="shipping-optimization-modal__shipment-package-product-cell">
                                  {images.length > 0 && (
                                    <ProductImageGallery
                                      images={images}
                                      title={product.title ?? "Product"}
                                      size={32}
                                      fallbackLabel={product.title?.[0] ?? "P"}
                                    />
                                  )}
                                  <OpsText kind="inherit" component="span" className="shipping-optimization-modal__shipment-package-product-title">
                                    {product.title}
                                  </OpsText>
                                </AppBox>
                              </td>
                              <td style={{ textAlign: "center" }}>
                                <AppChip
                                  label={`${perBox}/box`}
                                  size="small"
                                  variant="outlined"
                                />
                              </td>
                              <td style={{ textAlign: "right", fontWeight: 600 }}>
                                {totalQty}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </AppBox>
                </AppBox>
              )}
            </AppBox>
          );
        })}
      </AppBox>
    </AppBox>
  );
};

export default ShipmentPackagesList;
