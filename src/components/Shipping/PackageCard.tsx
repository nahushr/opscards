import { OpsText } from "../Primitives/typography";
import type { OpsCardProps, PackageCardData } from "../../types";
import { formatOpsCurrency, formatOpsNumber } from "../../utils/formatters";
import { CardFrame, Eyebrow, Icon, Pill } from "../Content/shared";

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
  | (OpsCardProps<PackageCardData> & { mapping?: never })
  | {
      mapping: PackageMappingItem;
      data?: never;
      className?: string;
      style?: React.CSSProperties;
    };

const formatPackageType = (type?: string): string => {
  if (!type) return "";
  return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase().replace(/_/g, " ");
};

const getLocale = (): string =>
  typeof navigator === "undefined" ? "en-US" : navigator.language;

export function PackageCard(props: PackageCardProps) {
  let cardData: PackageCardData;
  let passThroughProps: Record<string, unknown> = {};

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
    passThroughProps = {
      className: props.className,
      style: props.style,
    };
  } else {
    cardData = props.data;
    const { data: _, ...rest } = props;
    passThroughProps = rest;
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

  return (
    <CardFrame
      data={cardData}
      variant="package"
      ariaLabel={`${cardData.name} package specification`}
      data-test-id={`pickup-location-package-card-${cardData.id}`}
      {...passThroughProps}
    >
      <div className="ops-card__topline">
        <div className="ops-icon-tile ops-icon-tile--lavender">
          <Icon name="package" />
        </div>
        {cardData.featured && <Pill tone="violet">MOST USED</Pill>}
      </div>
      <div className="ops-package-card__heading">
        <div>
          <Eyebrow>{cardData.code ?? "PACKAGING SPEC"}</Eyebrow>
          <OpsText kind="heading" component="h3">{cardData.name}</OpsText>
        </div>
        {price && (
          <div className="ops-package-card__price">
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{price}</OpsText>
            <OpsText kind="caption" component="small">per pack</OpsText>
          </div>
        )}
      </div>
      <div className="ops-package-card__diagram" aria-hidden="true">
        <span className="ops-package-card__box">
          <i />
          <b />
          <em />
        </span>
        {dimensions && (
          <OpsText kind="inherit" component="span" className="ops-package-card__dimensions">
            {dimensions.length} × {dimensions.width} × {dimensions.height}{" "}
            <OpsText kind="caption" component="small">{dimensions.unit ?? "cm"}</OpsText>
          </OpsText>
        )}
      </div>
      <div className="ops-package-card__details">
        {cardData.quantity != null && (
          <div>
            <OpsText kind="inherit" component="span">
              <Icon name="box" size={15} />
              Pack quantity
            </OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
              {formatOpsNumber(cardData.quantity, cardData.locale)}{" "}
              <OpsText kind="caption" component="small">units</OpsText>
            </OpsText>
          </div>
        )}
        {cardData.weight != null && (
          <div>
            <OpsText kind="inherit" component="span">
              <Icon name="weight" size={15} />
              Package weight
            </OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
              {formatOpsNumber(cardData.weight, cardData.locale, {
                maximumFractionDigits: 2,
              })}{" "}
              <OpsText kind="caption" component="small">{cardData.weightUnit ?? "kg"}</OpsText>
            </OpsText>
          </div>
        )}
        {cardData.capacity != null && (
          <div>
            <OpsText kind="inherit" component="span">
              <Icon name="cube" size={15} />
              Item capacity
            </OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
              {formatOpsNumber(cardData.capacity, cardData.locale)}{" "}
              <OpsText kind="caption" component="small">{cardData.capacityUnit ?? "items"}</OpsText>
            </OpsText>
          </div>
        )}
      </div>
      <div className="ops-package-card__foot">
        <Icon name="cube" size={15} />
        <OpsText kind="inherit" component="span">Dimensions shown as L × W × H</OpsText>
        <Icon name="arrow-up-right" size={16} />
      </div>
    </CardFrame>
  );
}

export { PackageCard as PickupLocationPackageCard };
export default PackageCard;
