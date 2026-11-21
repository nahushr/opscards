import { AppBox, GridChip } from "../../internal";
import styles from "../../styles/resource-cells.module.css";

export interface ProductGridPriceCellProps {
  price?: number;
  discount?: number;
  currency: string;
  isDiscountPercent?: boolean;
  locale?: string;
  emptyText: string;
  formatCurrency?: (amount: number, currency?: string) => string;
}

interface ProductPriceInfo {
  originalPrice: number;
  finalPrice: number;
  discountAmount: number;
  discountLabel: string;
}

function defaultFormatCurrency(amount: number, currency: string, locale?: string): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

const getProductPriceInfo = (
  {
    price,
    discount,
    currency,
    isDiscountPercent = false,
  }: ProductGridPriceCellProps,
  formatter: (amount: number, currency?: string) => string,
): ProductPriceInfo | null => {
  if (price == null || !Number.isFinite(price)) return null;

  const originalPrice = Math.max(0, price);
  const discountValue =
    discount != null && Number.isFinite(discount) ? Math.max(0, discount) : 0;
  const appliedPercentage = Math.min(discountValue, 100);
  const discountAmount = isDiscountPercent
    ? (originalPrice * appliedPercentage) / 100
    : Math.min(discountValue, originalPrice);

  return {
    originalPrice,
    finalPrice: Math.max(0, originalPrice - discountAmount),
    discountAmount,
    discountLabel: isDiscountPercent
      ? `-${appliedPercentage}%`
      : `-${formatter(discountAmount, currency)}`,
  };
};

/**
 * The standard discounted-price presentation cell used throughout product listings.
 */
export function ProductGridPriceCell(
  props: Readonly<ProductGridPriceCellProps>,
): JSX.Element {
  const formatter = props.formatCurrency ?? ((amount: number, currency = props.currency) =>
    defaultFormatCurrency(amount, currency, props.locale));
  const priceInfo = getProductPriceInfo(props, formatter);

  if (!priceInfo) return <AppBox component="span">{props.emptyText}</AppBox>;

  const hasDiscount = priceInfo.discountAmount > 0;

  return (
    <AppBox className={styles.priceContainer}>
      {hasDiscount && (
        <AppBox component="span" className={styles.originalPrice}>
          {formatter(priceInfo.originalPrice, props.currency)}
        </AppBox>
      )}
      {hasDiscount && (
        <GridChip
          label={priceInfo.discountLabel}
          tone="success"
          size="small"
          className={styles.discountChip}
        />
      )}
      <AppBox component="span" className={styles.finalPrice}>
        {formatter(priceInfo.finalPrice, props.currency)}
      </AppBox>
    </AppBox>
  );
}

export default ProductGridPriceCell;
