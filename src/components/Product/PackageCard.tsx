import { type KeyboardEvent as ReactKeyboardEvent } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import NorthEastOutlinedIcon from "@mui/icons-material/NorthEastOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import { GridChip } from "../Grid/GridChip";
import { ProductStockLocationList, type ProductStockLocation } from "./ProductStockLocationList";
import type { OpsCardProps, PackageCardData } from "../../types";
import {
  formatOpsCurrency,
  formatOpsNumber,
  formatOpsPhoneDisplay,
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
    maxWeight?: number;
    pricePerUnit?: number;
    currency?: string;
    standardCapacity?: number;
    notes?: string;
    locations?: readonly ProductStockLocation[];
  };
}

export type PackageCardProps =
  | (OpsCardProps<PackageCardData> & { mapping?: never; testId?: string })
  | {
      mapping: PackageMappingItem;
      data?: never;
      className?: string;
      style?: React.CSSProperties;
      testId?: string;
    };

const formatPackageType = (type?: string): string => {
  if (!type) return "";
  return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace(/_/g, " ");
};

const getLocale = (): string =>
  typeof navigator === "undefined" ? "en-US" : navigator.language;

export function PackageCard(props: Readonly<PackageCardProps>): JSX.Element {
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
            unit: "cm",
          }
        : undefined;

    cardData = {
      id: String(packageId),
      name: packageDetails?.packageName ?? `Package #${packageId}`,
      code: packageDetails?.packageType
        ? `${formatPackageType(packageDetails.packageType)} · ID ${packageId}`
        : `ID ${packageId}`,
      quantity,
      dimensions,
      weight: packageDetails?.maxWeight,
      weightUnit: "kg",
      capacity: packageDetails?.standardCapacity,
      capacityUnit: "items",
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

  const contactName = (
    cardData.contactName ??
    cardData.recipient ??
    (addressObj?.recipient as string | undefined) ??
    (addressObj?.contactName as string | undefined)
  )?.trim();

  const contactPhone = (
    cardData.contactPhone ??
    cardData.phone ??
    (addressObj?.phone as string | undefined)
  )?.trim();

  const contactCountryCode = (
    cardData.contactCountryCode ??
    (addressObj?.phoneCountryCode as string | undefined)
  )?.trim();

  const phoneDisplay = contactPhone
    ? formatOpsPhoneDisplay(contactPhone, contactCountryCode)
    : undefined;

  const contactEmail = (
    cardData.contactEmail ??
    cardData.email ??
    (addressObj?.email as string | undefined)
  )?.trim();

  const rawLocations = cardData.locations;
  const stockLocations: readonly ProductStockLocation[] = (rawLocations && rawLocations.length > 0)
    ? rawLocations
    : (locationName
        ? [{
            id: 1,
            name: locationName,
            quantity: cardData.totalProducts ?? null,
            packageQuantity: cardData.totalPackages ?? cardData.quantity ?? null,
          }]
        : []);
  const hasLocations = stockLocations.length > 0;

  const hasLocation = Boolean(
    hasLocations ||
    locationName ||
    addressLines.length > 0 ||
    locality ||
    country ||
    contactName ||
    contactPhone ||
    contactEmail ||
    cardData.totalProducts != null ||
    cardData.totalPackages != null
  );

  const totalsSegments = [];
  if (cardData.totalProducts != null) {
    totalsSegments.push({
      label: "Products",
      value: cardData.totalProducts,
      color: "#18815b",
      icon: <Inventory2OutlinedIcon sx={{ fontSize: 13 }} />,
    });
  }
  if (cardData.totalPackages != null) {
    totalsSegments.push({
      label: "Packages",
      value: cardData.totalPackages,
      color: "#7c3aed",
      icon: <AllInboxOutlinedIcon sx={{ fontSize: 13 }} />,
    });
  }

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
      style={passThroughStyle}
      data-test-id={`pickup-location-package-card-${cardData.id ?? testId}`}
      aria-label={`${cardData.name} package specification${isClickable ? ". Press Enter to open." : ""}`}
      tabIndex={isClickable ? 0 : undefined}
      role={isClickable ? "button" : undefined}
      onClick={isClickable ? () => onClickHandler?.(cardData) : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      onPointerEnter={onHoverHandler ? () => onHoverHandler(cardData) : undefined}
    >
      {/* Topline: Package icon tile + Featured Pill + Action Arrow */}
      <div className="ops-package-card__topline ops-card__topline">
        <div className="ops-package-card__topline-left">
          <div className="ops-package-card__icon-tile ops-icon-tile ops-icon-tile--lavender" aria-hidden="true">
            <Inventory2OutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          {cardData.featured && (
            <GridChip
              label="MOST USED"
              color="#7c3aed"
              dot
              testId={`${testId}-featured`}
            />
          )}
        </div>
        {isClickable && (
          <span className="ops-package-card__arrow ops-card__arrow" aria-hidden="true">
            <NorthEastOutlinedIcon sx={{ fontSize: 16 }} />
          </span>
        )}
      </div>

      {/* Heading: Eyebrow + Name + Price */}
      <div className="ops-package-card__heading">
        <div className="ops-package-card__heading-main">
          <span className="ops-package-card__eyebrow ops-eyebrow">
            {cardData.code ?? "PACKAGING SPEC"}
          </span>
          <OpsText kind="heading" component="h3" className="ops-package-card__title">
            {cardData.name}
          </OpsText>
        </div>
        {price && (
          <div className="ops-package-card__price">
            <OpsText kind="body" component="strong" className="ops-package-card__price-amount" sx={{ fontWeight: 700 }}>
              {price}
            </OpsText>
            <span className="ops-package-card__price-label">per pack</span>
          </div>
        )}
      </div>

      {/* 3D Box Diagram */}
      <div className="ops-package-card__diagram" aria-hidden="true">
        <span className="ops-package-card__box">
          <i />
          <b />
          <em />
        </span>
        {dimensions && (
          <span className="ops-package-card__dimensions">
            {dimensions.length} × {dimensions.width} × {dimensions.height}{" "}
            <small>{dimensions.unit ?? "cm"}</small>
          </span>
        )}
      </div>

      {/* Specifications Grid */}
      <div className="ops-package-card__details">
        {cardData.quantity != null && (
          <div className="ops-package-card__stat">
            <span className="ops-package-card__stat-label">
              <AllInboxOutlinedIcon sx={{ fontSize: 15 }} />
              <span>Pack qty</span>
            </span>
            <OpsText kind="body" component="strong" className="ops-package-card__stat-value" sx={{ fontWeight: 700 }}>
              {formatOpsNumber(cardData.quantity, cardData.locale)}{" "}
              <small>units</small>
            </OpsText>
          </div>
        )}
        {cardData.weight != null && (
          <div className="ops-package-card__stat">
            <span className="ops-package-card__stat-label">
              <ScaleOutlinedIcon sx={{ fontSize: 15 }} />
              <span>Weight</span>
            </span>
            <OpsText kind="body" component="strong" className="ops-package-card__stat-value" sx={{ fontWeight: 700 }}>
              {formatOpsNumber(cardData.weight, cardData.locale, {
                maximumFractionDigits: 2,
              })}{" "}
              <small>{cardData.weightUnit ?? "kg"}</small>
            </OpsText>
          </div>
        )}
        {cardData.capacity != null && (
          <div className="ops-package-card__stat">
            <span className="ops-package-card__stat-label">
              <ViewInArOutlinedIcon sx={{ fontSize: 15 }} />
              <span>Capacity</span>
            </span>
            <OpsText kind="body" component="strong" className="ops-package-card__stat-value" sx={{ fontWeight: 700 }}>
              {formatOpsNumber(cardData.capacity, cardData.locale)}{" "}
              <small>{cardData.capacityUnit ?? "items"}</small>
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
          {/* Location Header: Icon + Name / Eyebrow + Totals Dual Chip */}
          <div className="ops-package-card__location-header">
            <div className="ops-package-card__location-title-wrap">
              <span className="ops-package-card__location-icon" aria-hidden="true">
                <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
              </span>
              <div className="ops-package-card__location-title-group">
                <span className="ops-package-card__location-eyebrow">
                  {rawLocations && rawLocations.length > 1
                    ? "STOCK LOCATIONS & INVENTORY"
                    : "LOCATION & INVENTORY"}
                </span>
                {locationName && (!rawLocations || rawLocations.length <= 1) && (
                  <OpsText
                    kind="subtitle"
                    component="h4"
                    className="ops-package-card__location-name"
                  >
                    {locationName}
                  </OpsText>
                )}
              </div>
            </div>

            {totalsSegments.length > 0 && (
              <div className="ops-package-card__location-totals">
                <GridChip
                  kind="dual"
                  segments={totalsSegments}
                  testId={`${testId}-location-totals`}
                  aria-label={`${cardData.totalProducts ?? 0} products and ${cardData.totalPackages ?? 0} packages at ${locationName ?? "this location"}`}
                />
              </div>
            )}
          </div>

          {/* ProductStockLocationList for multi-location inventory */}
          {hasLocations && (
            <div className="ops-package-card__location-list-wrap" data-test-id={`${testId}-locations-list-wrap`}>
              <ProductStockLocationList
                locations={stockLocations}
                showSummary={true}
                showQuantity={true}
                maxHeight={140}
                testId={`${testId}-stock-locations`}
              />
            </div>
          )}

          {/* Address Details & Contact Recipient */}
          {(!rawLocations || rawLocations.length <= 1) && (addressLines.length > 0 || locality || country || contactName) && (
            <div className="ops-package-card__address-body">
              {contactName && (
                <div className="ops-package-card__contact-name">
                  <PersonOutlineOutlinedIcon sx={{ fontSize: 15 }} />
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 650 }}>
                    {contactName}
                  </OpsText>
                </div>
              )}
              {addressLines.map((line, idx) => (
                <OpsText
                  kind="body"
                  component="p"
                  className="ops-package-card__address-line"
                  key={idx}
                >
                  {line}
                </OpsText>
              ))}
              {locality && (
                <OpsText
                  kind="body"
                  component="p"
                  className="ops-package-card__address-locality"
                >
                  {locality}
                </OpsText>
              )}
              {country && (
                <OpsText
                  kind="body"
                  component="p"
                  className="ops-package-card__address-country"
                >
                  {country}
                </OpsText>
              )}
            </div>
          )}

          {/* Contact Links: Reusing AddressCard contact structure & styles */}
          {(phoneDisplay || contactEmail) && (
            <footer className="ops-address-card__contact ops-package-card__contact">
              {phoneDisplay && (
                <AppLink
                  className="ops-address-card__contact-link"
                  href={
                    cardData.contactPhoneHref ??
                    `tel:${contactPhone?.replace(/[^+\d]/g, "")}`
                  }
                  aria-label={`Call ${phoneDisplay.display}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="ops-address-card__contact-icon" aria-hidden="true">
                    <PhoneOutlinedIcon sx={{ fontSize: 15 }} />
                  </span>
                  <span className="ops-address-card__contact-copy">
                    <span className="ops-address-card__contact-label">Phone</span>
                    <strong className="ops-address-card__contact-value">
                      {phoneDisplay.flag && (
                        <span
                          className="ops-address-card__country-flag"
                          role="img"
                          aria-label={`${phoneDisplay.countryCode} flag`}
                        >
                          {phoneDisplay.flag}
                        </span>
                      )}
                      {phoneDisplay.display}
                    </strong>
                  </span>
                </AppLink>
              )}
              {contactEmail && (
                <AppLink
                  className="ops-address-card__contact-link"
                  href={`mailto:${contactEmail}`}
                  aria-label={`Email ${contactEmail}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="ops-address-card__contact-icon" aria-hidden="true">
                    <MailOutlineOutlinedIcon sx={{ fontSize: 15 }} />
                  </span>
                  <span className="ops-address-card__contact-copy">
                    <span className="ops-address-card__contact-label">Email</span>
                    <strong className="ops-address-card__contact-value">
                      {contactEmail}
                    </strong>
                  </span>
                </AppLink>
              )}
            </footer>
          )}
        </div>
      )}

      {/* Footer footnote */}
      <div className="ops-package-card__foot">
        <ViewInArOutlinedIcon sx={{ fontSize: 15 }} />
        <span>Dimensions shown as L × W × H</span>
        {isClickable && <NorthEastOutlinedIcon sx={{ fontSize: 14 }} />}
      </div>
    </article>
  );
}

export { PackageCard as PickupLocationPackageCard };
export default PackageCard;
