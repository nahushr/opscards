import {
  AppBox,
  AppChip,
  AppIconButton as IconButton,
  AppPaper,
  OpsText,
  CalendarToday as CalendarIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  Inventory as PackageIcon,
  Inventory2 as ProductIcon,
  LocationOn as LocationIcon,
  Security as InsuranceIcon,
} from "../Primitives";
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

export interface ShipmentHeaderProps {
  shipment: OptimizationShipment;
  selectedCourier?: CourierOption;
  formatCost?: (value: number) => string;
  isExpanded: boolean;
  isValid: boolean;
  shipmentLabel?: string | null;
  weightSplitLabel?: string | null;
  expectedDeliveryDate?: string;
  onToggleExpand: () => void;
}

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime())
      ? dateStr
      : d.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
  } catch {
    return dateStr;
  }
};

export const ShipmentHeader = ({
  shipment,
  selectedCourier,
  formatCost,
  isExpanded,
  isValid,
  shipmentLabel,
  weightSplitLabel,
  expectedDeliveryDate,
  onToggleExpand,
}: ShipmentHeaderProps): JSX.Element => {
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

  const locationName =
    shipment.pickupLocation?.addressNickName ||
    `Pickup Location #${shipment.pickupLocationId}`;

  const address = shipment.pickupLocation?.address;
  const addressText = address
    ? [address.streetAddress, address.city, address.state, address.postalCode]
        .filter(Boolean)
        .join(", ")
    : null;

  const packagesUsed = shipment.packagesUsed ?? [];
  const products = shipment.products ?? [];
  const availableCouriers = shipment.availableCouriers ?? [];

  const totalBoxes = packagesUsed.reduce(
    (sum, pkg) => sum + (pkg.quantityUsed ?? pkg.totalUnits ?? 0),
    0,
  );
  const packagingCost = packagesUsed.reduce(
    (sum, pkg) => sum + (pkg.totalCost ?? 0),
    0,
  );
  const totalProducts = products.reduce(
    (sum, p) => sum + (p.quantity ?? p.allocatedQuantity ?? 0),
    0,
  );

  const hasPackages = packagesUsed.length > 0;
  const hasCouriers = availableCouriers.length > 0;

  return (
    <AppBox
      className="shipping-optimization-modal__shipment-header"
      onClick={onToggleExpand}
      sx={{ cursor: "pointer" }}
    >
      <AppBox className="shipping-optimization-modal__shipment-header-left">
        <AppBox className="shipping-optimization-modal__shipment-title-row">
          <LocationIcon
            color={isValid ? "primary" : "error"}
            fontSize="small"
          />
          <OpsText kind="subheader"
            variant="subtitle1"
            label={locationName}
            className="shipping-optimization-modal__shipment-location-name"
          />
          {shipmentLabel && (
            <AppChip
              label={shipmentLabel}
              size="small"
              color="primary"
              variant="outlined"
              className="shipping-optimization-modal__shipment-label-chip"
            />
          )}
          {weightSplitLabel && (
            <AppChip
              label={weightSplitLabel}
              size="small"
              color="secondary"
              variant="outlined"
              className="shipping-optimization-modal__shipment-label-chip"
            />
          )}
          {!hasPackages && (
            <AppChip
              label="No Packages"
              size="small"
              color="error"
              className="shipping-optimization-modal__shipment-warning-chip"
            />
          )}
          {hasPackages && !hasCouriers && (
            <AppChip
              label="No Couriers"
              size="small"
              color="warning"
              className="shipping-optimization-modal__shipment-error-chip"
            />
          )}
        </AppBox>

        <OpsText kind="secondary"
          className={`shipping-optimization-modal__shipment-address ${!addressText ? "shipping-optimization-modal__shipment-address--italic" : ""}`}
        >
          {addressText || "Address details not available"}
        </OpsText>

        {expectedDeliveryDate && (
          <AppBox className="shipping-optimization-modal__expected-delivery">
            <CalendarIcon fontSize="inherit" color="action" />
            <OpsText kind="secondary" className="shipping-optimization-modal__expected-delivery-text">
              Est. Delivery: {formatDate(expectedDeliveryDate)}
            </OpsText>
          </AppBox>
        )}

        <AppBox className="shipping-optimization-modal__shipment-chips-row">
          <AppChip
            icon={<ProductIcon />}
            label={`${totalProducts} items (${products.length} ${products.length === 1 ? "product" : "products"})`}
            size="small"
            variant="outlined"
            className="shipping-optimization-modal__shipment-chip"
          />
          <AppChip
            label={`${(shipment.totalWeightKgs ?? 0).toFixed(2)} kg`}
            size="small"
            variant="outlined"
            className="shipping-optimization-modal__shipment-chip"
          />
          {hasPackages ? (
            <>
              <AppChip
                icon={<PackageIcon />}
                label={`${totalBoxes} boxes (${formatAmount(packagingCost)})`}
                size="small"
                variant="outlined"
                color="info"
                className="shipping-optimization-modal__shipment-chip"
              />
              <AppChip
                label={`${availableCouriers.length} couriers`}
                size="small"
                variant="outlined"
                color={hasCouriers ? "success" : "default"}
                className="shipping-optimization-modal__shipment-chip"
              />
            </>
          ) : (
            <AppChip
              label="No packaging solution"
              size="small"
              color="error"
              variant="outlined"
              className="shipping-optimization-modal__shipment-no-packages-chip"
            />
          )}
        </AppBox>
      </AppBox>

      <AppBox className="shipping-optimization-modal__shipment-header-actions" sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        {selectedCourier && (
          <AppPaper
            variant="outlined"
            className="shipping-optimization-modal__selected-courier-summary"
          >
            <OpsText kind="body" className="shipping-optimization-modal__selected-courier-name">
              {selectedCourier.courierName}
            </OpsText>
            <OpsText kind="body" className="shipping-optimization-modal__selected-courier-rate">
              {formatAmount(selectedCourier.rate)}
            </OpsText>
            {selectedCourier.estimatedDeliveryDays && (
              <OpsText kind="secondary" className="shipping-optimization-modal__selected-courier-etd">
                {selectedCourier.estimatedDeliveryDays} days
              </OpsText>
            )}
            {selectedCourier.insuranceCovered && (
              <AppBox className="shipping-optimization-modal__selected-courier-insurance">
                <InsuranceIcon fontSize="inherit" />
                <OpsText kind="inherit" component="span">Insured</OpsText>
              </AppBox>
            )}
          </AppPaper>
        )}

        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand();
          }}
          aria-label={isExpanded ? "Collapse shipment" : "Expand shipment"}
        >
          {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </AppBox>
    </AppBox>
  );
};

export default ShipmentHeader;
