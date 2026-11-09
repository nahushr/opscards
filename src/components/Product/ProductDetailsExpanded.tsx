import DOMPurify from "dompurify";

export interface ProductDetailsExpandedItem {
  productId?: number;
  productVariantId?: number;
  product?: {
    color?: string;
    model?: string;
    upc?: string;
    countryOfManufacture?: string;
    length?: number;
    breadth?: number;
    height?: number;
    weightKgs?: number;
    warrantyInformation?: string;
    returnPolicy?: string;
    returnPolicies?: Array<{ returnPolicy?: string }>;
    returnWindowDays?: number;
  };
  variant?: {
    sku?: string;
    certificate?: string;
    hsCode?: string;
    color?: string;
    model?: string;
    upc?: string;
    countryOfManufacture?: string;
    length?: number;
    breadth?: number;
    height?: number;
    weightKgs?: number;
  };
}

export interface ProductDetailsExpandedProps {
  item: ProductDetailsExpandedItem;
}

const displayValue = (value: unknown): string | undefined => {
  if (value === null || value === undefined || value === "") return undefined;
  return String(value);
};

export const ProductDetailsExpanded = ({
  item,
}: ProductDetailsExpandedProps): JSX.Element => {
  const product = item?.product;
  const variant = item?.variant;
  const colorValue = displayValue(variant?.color ?? product?.color);
  const productInformation = [
    ["SKU", displayValue(variant?.sku)],
    ["Certificate", displayValue(variant?.certificate)],
    ["HS code", displayValue(variant?.hsCode)],
    [
      "Country",
      displayValue(
        variant?.countryOfManufacture ?? product?.countryOfManufacture,
      ),
    ],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const dimensions = [
    variant?.length ?? product?.length,
    variant?.breadth ?? product?.breadth,
    variant?.height ?? product?.height,
  ];
  const specifications = [
    [
      "Dimensions",
      dimensions.every((value) => value != null)
        ? `${dimensions[0]} × ${dimensions[1]} × ${dimensions[2]} cm`
        : undefined,
    ],
    [
      "Weight",
      displayValue(variant?.weightKgs ?? product?.weightKgs)
        ? `${variant?.weightKgs ?? product?.weightKgs} kg`
        : undefined,
    ],
    ["Color value", colorValue],
    [
      "Model / UPC",
      [variant?.model ?? product?.model, variant?.upc ?? product?.upc]
        .map(displayValue)
        .filter((value): value is string => Boolean(value))
        .join(" / ") || undefined,
    ],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const warrantyHtml = DOMPurify.sanitize(product?.warrantyInformation ?? "");
  const returnPolicy =
    product?.returnPolicy ??
    product?.returnPolicies?.[product.returnPolicies.length - 1]?.returnPolicy ??
    "";
  const returnPolicyHtml = DOMPurify.sanitize(returnPolicy);
  const policyTestId = `purchase-order-product-policy-${item.productId ?? "item"}-${item.productVariantId ?? "legacy"}`;

  const renderRows = (
    values: Array<[string, string]>,
    showColorSwatch = false,
  ): JSX.Element[] =>
    values.map(([label, value]) => (
      <div className="product-details-expanded__spec-row" key={label}>
        <dt>{label}</dt>
        <dd>
          {showColorSwatch && label === "Color value" && colorValue && (
            <svg
              className="product-details-expanded__color-swatch"
              viewBox="0 0 12 12"
              aria-hidden="true"
            >
              <circle cx="6" cy="6" r="5.5" fill={colorValue} />
            </svg>
          )}
          {value}
        </dd>
      </div>
    ));

  return (
    <div
      className="product-details-expanded"
      data-test-id={`purchase-order-product-details-${item.productId ?? "item"}-${item.productVariantId ?? "legacy"}`}
    >
      <div className="product-details-expanded__spec-grid">
        {productInformation.length > 0 && (
          <section aria-label="Product information">
            <h4 className="product-details-expanded__section-title">
              Product information
            </h4>
            <dl className="product-details-expanded__spec-list">
              {renderRows(productInformation)}
            </dl>
          </section>
        )}
        {specifications.length > 0 && (
          <section aria-label="Specifications">
            <h4 className="product-details-expanded__section-title">
              Specifications
            </h4>
            <dl className="product-details-expanded__spec-list">
              {renderRows(specifications, true)}
            </dl>
          </section>
        )}
      </div>

      {(warrantyHtml || returnPolicyHtml) && (
        <div className="product-details-expanded__policies" data-test-id={policyTestId}>
          {warrantyHtml && (
            <div className="product-details-expanded__policy">
              <h5 className="product-details-expanded__policy-title">
                <span className="product-details-expanded__policy-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </span>
                Warranty information
              </h5>
              <div
                className="product-details-expanded__policy-body"
                dangerouslySetInnerHTML={{ __html: warrantyHtml }}
              />
            </div>
          )}
          {returnPolicyHtml && (
            <div className="product-details-expanded__policy">
              <h5 className="product-details-expanded__policy-title">
                <span className="product-details-expanded__policy-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <polyline points="1 4 1 10 7 10" />
                    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                  </svg>
                </span>
                Return policy
              </h5>
              <div
                className="product-details-expanded__policy-body"
                dangerouslySetInnerHTML={{ __html: returnPolicyHtml }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductDetailsExpanded;

