import type { PackageAccordionListProps } from "@simplishelf/opscards";
import { fetchPackages, fetchProducts } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

/** Each sample package includes five real product variants so the expanded contents are visible. */
const sampleProducts = fetchProducts({ start: 0, end: 20 })
  .filter((product) => product.variants.length > 0)
  .slice(0, 10);

export const samplePackageAccordionGroups = fetchPackages({ start: 0, end: 2 })
  .map((pkg, packageIndex) => {
    const productStart = packageIndex * 5;
    const products = sampleProducts.slice(productStart, productStart + 5).map((product) => {
      const variant = product.variants[packageIndex % product.variants.length];
      return {
        productId: product.productId,
        productVariantId: variant.productVariantId,
        productTitle: product.title,
        variantTitle: variant.sizeLabel,
        colorLabel: variant.colorLabel,
        color: variant.color,
        packagingType: variant.packageType || variant.packagingLabel,
        sku: variant.sku,
        upc: variant.upc,
        length: variant.length,
        breadth: variant.breadth,
        height: variant.height,
        weightKgs: variant.weightKgs,
        images: variant.images,
        imageUrl: product.images[0]?.url,
        quantity: 1,
      };
    });

    return {
      ...pkg.packageAccordionData,
      products,
      totalUnits: products.reduce((total, product) => total + product.quantity, 0),
    };
  });

export const packageAccordionListProps: PackageAccordionListProps = {
  packages: samplePackageAccordionGroups,
  currency: "USD",
  locale: "en-US",
  labels: { boxSingular: "package", boxPlural: "packages" },
  defaultExpanded: [0],
  testId: "package-accordion-list-example",
  style: { width: "min(100%, 720px)" },
  onToggle: (item, index, isOpen) => logToShowcaseConsole(
    `[PackageAccordionList] toggle: index=${index}, package="${item.packageName ?? item.name}", isOpen=${isOpen}`,
  ),
};
