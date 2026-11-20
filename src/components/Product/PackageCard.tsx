import { type KeyboardEvent as ReactKeyboardEvent } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import ViewInArOutlinedIcon from "@mui/icons-material/ViewInArOutlined";
import NorthEastOutlinedIcon from "@mui/icons-material/NorthEastOutlined";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";
import type { OpsCardProps, PackageCardData } from "../../types";
import { formatOpsCurrency, formatOpsNumber } from "../../utils/formatters";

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
