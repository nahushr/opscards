import { type KeyboardEvent as ReactKeyboardEvent } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import NorthEastOutlinedIcon from "@mui/icons-material/NorthEastOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { OpsText } from "../Primitives/typography";
import { ProductStockLocationList, type ProductStockLocation, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import { ProductImageGallery, type ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import {
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
} from "../Tables/defaultGridLabels";
import type { OpsCardProps, PackageCardData } from "../../types";
import {
  formatOpsCurrency,
  formatOpsNumber,
} from "../../utils/formatters";

export interface PackageMappingItem {
  packageId: number;
  quantity: number;
  packageDetails?: {
    packageName?: string;
    packageType?: string;
    length?: number;
    breadth?: number;
    height?: number;
    dimensionUnit?: string;
    maxWeight?: number;
    weightUnit?: string;
    pricePerUnit?: number;
    currency?: string;
    standardCapacity?: number;
    capacityUnit?: string;
    notes?: string;
    locations?: readonly ProductStockLocation[];
  };
}

export interface PackageCardLabels {
  imageGalleryLabels: ProductImageGalleryLabels;
  rootAriaLabelTemplate: string;
  clickableInstruction: string;
  packageNameTemplate: string;
  packageIdTemplate: string;
  packageTypeAndIdTemplate: string;
  priceUnitLabel: string;
  quantityLabel: string;
  unitsLabel: string;
  weightLabel: string;
  capacityLabel: string;
  locationInventoryLabel: string;
  stockLocationsInventoryLabel: string;
}

export const DEFAULT_PACKAGE_CARD_LABELS: PackageCardLabels = {
  imageGalleryLabels: DEFAULT_IMAGE_GALLERY_LABELS,
  rootAriaLabelTemplate: "{name} {instruction}",
  clickableInstruction: "(click to view)",
  packageNameTemplate: "Package #{packageId}",
  packageIdTemplate: "ID #{packageId}",
  packageTypeAndIdTemplate: "{packageType} · #{packageId}",
  priceUnitLabel: "per unit",
  quantityLabel: "Quantity",
  unitsLabel: "units",
  weightLabel: "Max weight",
  capacityLabel: "Capacity",
  locationInventoryLabel: "Fulfillment location",
  stockLocationsInventoryLabel: "Fulfillment locations",
};

export type PackageCardProps =
  | (OpsCardProps<PackageCardData> & {
      mapping?: never;
      labels?: Partial<PackageCardLabels>;
      stockLocationLabels?: ProductStockLocationListLabels;
      inventoryDialog?: PickupLocationInventoryDialogOptions;
      testId?: string;
      /** Whether to show the inner "Inventory" title header inside the stock location list. Defaults to false. */
      showInventoryTitle?: boolean;
      /** Color of the stock location count chips. Defaults to "#7c3aed" (purple). */
      inventoryChipColor?: string;
      /** Maximum height for the stock location list in pixels. Defaults to 180. */
      stockLocationMaxHeight?: number;
    })
  | {
      mapping: PackageMappingItem;
      labels?: Partial<PackageCardLabels>;
      stockLocationLabels?: ProductStockLocationListLabels;
      inventoryDialog?: PickupLocationInventoryDialogOptions;
      data?: never;
      className?: string;
      style?: React.CSSProperties;
      disabledBgCard?: boolean;
      testId?: string;
      /** Whether to show the inner "Inventory" title header inside the stock location list. Defaults to false. */
      showInventoryTitle?: boolean;
      /** Color of the stock location count chips. Defaults to "#7c3aed" (purple). */
      inventoryChipColor?: string;
      /** Maximum height for the stock location list in pixels. Defaults to 180. */
      stockLocationMaxHeight?: number;
    };

const formatPackageType = (type?: string): string => {
  if (!type) return "";
  return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace(/_/g, " ");
};

const getLocale = (): string =>
  typeof navigator === "undefined" ? "en-US" : navigator.language;

export function PackageCard(props: Readonly<PackageCardProps>): JSX.Element {
  const labels: PackageCardLabels = { ...DEFAULT_PACKAGE_CARD_LABELS, ...props.labels };
  const stockLocationLabels = props.stockLocationLabels ?? DEFAULT_PRODUCT_STOCK_LOCATION_LABELS;
  let cardData: PackageCardData;
  let passThroughClassName = "";
  let passThroughStyle: React.CSSProperties | undefined;
  let onClickHandler: ((data: PackageCardData) => void) | undefined;
  let onHoverHandler: ((data: PackageCardData) => void) | undefined;
  let testId = "package-card";

  if ("mapping" in props && props.mapping) {
    const { packageId, quantity, packageDetails } = props.mapping;
    const dimensions =
      packageDetails?.length != null &&
      packageDetails.breadth != null &&
      packageDetails.height != null
        ? {
            length: packageDetails.length,
            width: packageDetails.breadth,
            height: packageDetails.height,
            unit: packageDetails?.dimensionUnit,
          }
        : undefined;

    cardData = {
      id: String(packageId),
      name: packageDetails?.packageName ?? labels.packageNameTemplate.replace("{packageId}", String(packageId)),
      code: packageDetails?.packageType
        ? labels.packageTypeAndIdTemplate
            .replace("{packageType}", formatPackageType(packageDetails.packageType))
            .replace("{packageId}", String(packageId))
        : labels.packageIdTemplate.replace("{packageId}", String(packageId)),
      quantity,
      dimensions,
      weight: packageDetails?.maxWeight,
      weightUnit: packageDetails?.weightUnit,
      capacity: packageDetails?.standardCapacity,
      capacityUnit: packageDetails?.capacityUnit,
      price: packageDetails?.pricePerUnit,
      currency: packageDetails?.currency,
      locale: getLocale(),
      locations: packageDetails?.locations,
    };
    passThroughClassName = props.className ?? "";
    passThroughStyle = props.style;
    if (props.testId) testId = props.testId;
  } else {
    cardData = props.data;
    passThroughClassName = props.className ?? "";
    passThroughStyle = props.style;
    onClickHandler = props.onClick;
    onHoverHandler = props.onHover;
    if (props.testId) testId = props.testId;
  }

  const dimensions = cardData.dimensions;
  const price =
    cardData.price == null
      ? undefined
      : formatOpsCurrency(cardData.price, {
          locale: cardData.locale,
          currency: cardData.currency,
          currencyDisplay: cardData.currencyDisplay,
          amountInMinorUnits: cardData.amountInMinorUnits,
          minorUnits: cardData.minorUnits,
        });

  const isClickable = Boolean(onClickHandler);

  const rawAddress = cardData.address;
  const isAddressObj = Boolean(rawAddress && typeof rawAddress === "object");
  const addressObj = isAddressObj ? (rawAddress as Record<string, unknown>) : undefined;

  const locationName = (
    cardData.locationName ??
    (addressObj?.type as string | undefined) ??
    (addressObj?.nickname as string | undefined)
  )?.trim();

  const streetAddress = (
    cardData.streetAddress ??
    (addressObj?.streetAddress as string | undefined) ??
    (typeof rawAddress === "string" ? rawAddress : undefined)
  )?.trim();

  const streetAddress2 = (
    cardData.streetAddress2 ??
    (addressObj?.streetAddress2 as string | undefined)
  )?.trim();

  const streetAddress3 = (
    cardData.streetAddress3 ??
    (addressObj?.streetAddress3 as string | undefined)
  )?.trim();

  const city = (cardData.city ?? (addressObj?.city as string | undefined))?.trim();
  const state = (cardData.state ?? (addressObj?.state as string | undefined))?.trim();
  const postalCode = (cardData.postalCode ?? (addressObj?.postalCode as string | undefined))?.trim();
  const country = (cardData.country ?? (addressObj?.country as string | undefined))?.trim();

  const locality = [city, state, postalCode].filter(Boolean).join(", ");
  const addressLines = [streetAddress, streetAddress2, streetAddress3].filter(Boolean) as string[];

  const rawLocations = cardData.locations;
  const stockLocations: readonly ProductStockLocation[] = (rawLocations && rawLocations.length > 0)
    ? rawLocations
    : (locationName
        ? [{
            id: 1,
            name: locationName,
            quantity: cardData.totalProducts ?? null,
            productCount: cardData.totalProducts ?? null,
            packageCount: cardData.totalPackages ?? cardData.quantity ?? null,
            packageQuantity: cardData.totalPackages ?? cardData.quantity ?? null,
          }]
        : []);
  const hasLocations = stockLocations.length > 0;

  const packageStockLocations = stockLocations.map((loc) => ({
    id: loc.id,
    name: loc.name,
    packageCount: loc.packageCount ?? loc.packageQuantity ?? loc.quantity,
    packageQuantity: loc.packageQuantity ?? loc.quantity,
    quantity: null,
  }));

  const packageImages = cardData.images ?? [];

  const hasLocation = Boolean(
    hasLocations ||
    locationName ||
    addressLines.length > 0 ||
    locality ||
    country ||
    cardData.totalProducts != null ||
    cardData.totalPackages != null
  );

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!onClickHandler || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClickHandler(cardData);
    }
  };

  return (
    <article
      className={`ops-package-card ops-card ops-card--package ${isClickable ? "ops-package-card--clickable ops-card--clickable" : ""} ${passThroughClassName}`.trim()}
      style={props.disabledBgCard ? { background: "transparent", border: "none", boxShadow: "none", ...passThroughStyle } : passThroughStyle}
      data-test-id={testId}
      data-testid={testId}
      aria-label={labels.rootAriaLabelTemplate
        .replace("{name}", cardData.name)
        .replace("{instruction}", isClickable ? labels.clickableInstruction : "")}
      tabIndex={isClickable ? 0 : undefined}
      role={isClickable ? "button" : undefined}
      onClick={isClickable ? () => onClickHandler?.(cardData) : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      onPointerEnter={onHoverHandler ? () => onHoverHandler(cardData) : undefined}
    >
      {/* Topline: Package icon tile + Title + Action Arrow */}
      <div className="ops-package-card__topline ops-card__topline">
        <div className="ops-package-card__topline-left">
          <div className="ops-package-card__icon-tile ops-icon-tile ops-icon-tile--lavender" aria-hidden="true">
            <Inventory2OutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          <OpsText kind="heading" component="h3" className="ops-package-card__title" data-testid={`${testId}-title`} data-test-id={`${testId}-title`}>
            {cardData.name}
          </OpsText>
        </div>
        {isClickable && (
          <span className="ops-package-card__arrow ops-card__arrow" aria-hidden="true">
            <NorthEastOutlinedIcon sx={{ fontSize: 16 }} />
          </span>
        )}
      </div>

      {/* Package Image Gallery, Dimensions & Price */}
      <div className="ops-package-card__diagram" data-testid={`${testId}-diagram`} data-test-id={`${testId}-diagram`}>
        <div className="ops-package-card__diagram-left">
          <ProductImageGallery
            labels={labels.imageGalleryLabels}
            images={packageImages}
            title={cardData.name}
            displayMode="thumbnail"
            size={68}
            className="ops-package-card__gallery-thumb"
            testId={`${testId}-gallery`}
          />
          {dimensions && (
            <span className="ops-package-card__dimensions" data-testid={`${testId}-dimensions`} data-test-id={`${testId}-dimensions`}>
                {dimensions.length} × {dimensions.width} × {dimensions.height}{" "}
                {dimensions.unit && <small data-testid={`${testId}-dimensions-unit`} data-test-id={`${testId}-dimensions-unit`}>{dimensions.unit}</small>}
            </span>
          )}
        </div>
        {price && (
          <div className="ops-package-card__price" data-testid={`${testId}-price`} data-test-id={`${testId}-price`}>
            <OpsText kind="body" component="strong" className="ops-package-card__price-amount" sx={{ fontWeight: 700 }} data-testid={`${testId}-price-value`} data-test-id={`${testId}-price-value`}>
              {price}
            </OpsText>
            <span className="ops-package-card__price-label" data-testid={`${testId}-price-label`} data-test-id={`${testId}-price-label`}>{labels.priceUnitLabel}</span>
          </div>
        )}
      </div>

      {/* Specifications Grid */}
      <div className="ops-package-card__details" data-testid={`${testId}-details`} data-test-id={`${testId}-details`}>
        {cardData.quantity != null && (
          <div className="ops-package-card__stat" data-testid={`${testId}-quantity`} data-test-id={`${testId}-quantity`}>
            <span className="ops-package-card__stat-label" data-testid={`${testId}-quantity-label`} data-test-id={`${testId}-quantity-label`}>
              <AllInboxOutlinedIcon sx={{ fontSize: 15 }} />
              <span data-testid={`${testId}-quantity-label-text`} data-test-id={`${testId}-quantity-label-text`}>{labels.quantityLabel}</span>
            </span>
            <OpsText kind="body" component="strong" className="ops-package-card__stat-value" sx={{ fontWeight: 700 }} data-testid={`${testId}-quantity-value`} data-test-id={`${testId}-quantity-value`}>
              <span data-testid={`${testId}-quantity-count`} data-test-id={`${testId}-quantity-count`}>{formatOpsNumber(cardData.quantity, cardData.locale)}</span>{" "}
              <small data-testid={`${testId}-quantity-units`} data-test-id={`${testId}-quantity-units`}>{labels.unitsLabel}</small>
            </OpsText>
          </div>
        )}
        {cardData.weight != null && (
          <div className="ops-package-card__stat" data-testid={`${testId}-weight`} data-test-id={`${testId}-weight`}>
            <span className="ops-package-card__stat-label" data-testid={`${testId}-weight-label`} data-test-id={`${testId}-weight-label`}>
              <ScaleOutlinedIcon sx={{ fontSize: 15 }} />
              <span data-testid={`${testId}-weight-label-text`} data-test-id={`${testId}-weight-label-text`}>{labels.weightLabel}</span>
            </span>
            <OpsText kind="body" component="strong" className="ops-package-card__stat-value" sx={{ fontWeight: 700 }} data-testid={`${testId}-weight-value`} data-test-id={`${testId}-weight-value`}>
              {formatOpsNumber(cardData.weight, cardData.locale, {
                maximumFractionDigits: 2,
              })}{" "}
              {cardData.weightUnit && <small data-testid={`${testId}-weight-unit`} data-test-id={`${testId}-weight-unit`}>{cardData.weightUnit}</small>}
            </OpsText>
          </div>
        )}
        {cardData.capacity != null && (
          <div className="ops-package-card__stat" data-testid={`${testId}-capacity`} data-test-id={`${testId}-capacity`}>
            <span className="ops-package-card__stat-label" data-testid={`${testId}-capacity-label`} data-test-id={`${testId}-capacity-label`}>
              <ViewInArOutlinedIcon sx={{ fontSize: 15 }} />
              <span data-testid={`${testId}-capacity-label-text`} data-test-id={`${testId}-capacity-label-text`}>{labels.capacityLabel}</span>
            </span>
            <OpsText kind="body" component="strong" className="ops-package-card__stat-value" sx={{ fontWeight: 700 }} data-testid={`${testId}-capacity-value`} data-test-id={`${testId}-capacity-value`}>
              {formatOpsNumber(cardData.capacity, cardData.locale)}{" "}
              {cardData.capacityUnit && <small data-testid={`${testId}-capacity-unit`} data-test-id={`${testId}-capacity-unit`}>{cardData.capacityUnit}</small>}
            </OpsText>
          </div>
        )}
      </div>

      {/* Location, Address, Contact & Inventory Totals */}
      {hasLocation && (
        <div
          className="ops-package-card__location-card"
          data-test-id={`${testId}-location-card`}
        >
          {/* Location Header: Icon + Name / Eyebrow */}
          <div className="ops-package-card__location-header">
            <div className="ops-package-card__location-title-wrap">
              <span className="ops-package-card__location-icon" aria-hidden="true">
                <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
              </span>
              <div className="ops-package-card__location-title-group">
                <span
                  className="ops-package-card__location-eyebrow"
                  data-testid={`${testId}-location-eyebrow`}
                  data-test-id={`${testId}-location-eyebrow`}
                >
                  {rawLocations && rawLocations.length > 1
                    ? labels.stockLocationsInventoryLabel
                    : labels.locationInventoryLabel}
                </span>
                {locationName && (!rawLocations || rawLocations.length <= 1) && (
                  <OpsText
                    kind="subtitle"
                    component="h4"
                    className="ops-package-card__location-name"
                    data-testid={`${testId}-location-name`}
                    data-test-id={`${testId}-location-name`}
                  >
                    {locationName}
                  </OpsText>
                )}
              </div>
            </div>
          </div>

          {/* ProductStockLocationList for multi-location inventory (single purple packages chip per location) */}
          {hasLocations && (
            <div className="ops-package-card__location-list-wrap" data-test-id={`${testId}-locations-list-wrap`}>
              <ProductStockLocationList
                labels={stockLocationLabels}
                inventoryDialog={props.inventoryDialog}
                inventoryMode="packages"
                locations={packageStockLocations}
                showTitle={props.showInventoryTitle ?? false}
                chipColor={props.inventoryChipColor ?? "#7c3aed"}
                showSummary={false}
                showQuantity={true}
                maxHeight={props.stockLocationMaxHeight ?? 180}
                disabledBgCard
                testId={`${testId}-stock-locations`}
              />
            </div>
          )}

          {/* Address details */}
          {(!rawLocations || rawLocations.length <= 1) && (addressLines.length > 0 || locality || country) && (
            <div
              className="ops-package-card__address-body"
              data-testid={`${testId}-address`}
              data-test-id={`${testId}-address`}
            >
              {addressLines.map((line, idx) => (
                <OpsText
                  kind="body"
                  component="p"
                  className="ops-package-card__address-line"
                  key={idx}
                  data-testid={`${testId}-address-line-${idx}`}
                  data-test-id={`${testId}-address-line-${idx}`}
                >
                  {line}
                </OpsText>
              ))}
              {locality && (
                <OpsText
                  kind="body"
                  component="p"
                  className="ops-package-card__address-locality"
                  data-testid={`${testId}-address-locality`}
                  data-test-id={`${testId}-address-locality`}
                >
                  {locality}
                </OpsText>
              )}
              {country && (
                <OpsText
                  kind="body"
                  component="p"
                  className="ops-package-card__address-country"
                  data-testid={`${testId}-address-country`}
                  data-test-id={`${testId}-address-country`}
                >
                  {country}
                </OpsText>
              )}
            </div>
          )}

        </div>
      )}
    </article>
  );
}

export { PackageCard as PickupLocationPackageCard };
export default PackageCard;
