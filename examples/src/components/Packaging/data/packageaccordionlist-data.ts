import type { PackageAccordionItem } from "@simplishelf/opscards";
import { mockPackageService, mockProductService } from "../../../services";

const packages = mockPackageService.getAllRowsSnapshot().slice(0, 2);
const products = mockProductService.getAllRowsSnapshot().slice(0, 4);

export const samplePackageAccordionGroups: PackageAccordionItem[] = packages.map((pkg, idx) => {
  const pkgProducts = idx === 0 ? products.slice(0, 2) : products.slice(2, 3);
  const boxCount = idx === 0 ? 2 : 1;
  const packedProducts = pkgProducts.map((product, pIdx) => {
    const firstVariant = Array.isArray(product.variants) ? product.variants[0] : undefined;
    return {
      title: String(product.title),
      sizeLabel: firstVariant?.sizeLabel,
      colorLabel: firstVariant?.colorLabel,
      color: firstVariant?.color,
      packagingType: firstVariant?.packageType ?? firstVariant?.packagingLabel,
      sku: String(firstVariant?.sku ?? product.sku),
      upc: firstVariant?.upc ? String(firstVariant.upc) : undefined,
      length: firstVariant?.length,
      breadth: firstVariant?.breadth,
      height: firstVariant?.height,
      weightKgs: firstVariant?.weightKgs,
      images: firstVariant?.images ?? product.images,
      imageUrl: firstVariant?.images?.main ?? product.mainImageUrl,
      quantity: idx === 0 ? (pIdx === 0 ? 6 : 2) : 6,
    };
  });
  const totalUnits = packedProducts.reduce((sum, item) => sum + item.quantity, 0);
  const maxWeight = Number(pkg.maxWeight);
  const unitPrice = Number(pkg.pricePerUnit);

  return {
    packageId: Number(pkg.packageId ?? pkg.id),
    packageName: String(pkg.packageName),
    packageType: String(pkg.packageType),
    images: pkg.images,
    boxCount,
    totalCost: Number((unitPrice * boxCount).toFixed(2)),
    totalUnits,
    dimensions: `${pkg.length} × ${pkg.breadth} × ${pkg.height} cm`,
    weightLimit: `${maxWeight} ${pkg.weightUnit}`,
    packedWeight: `${(maxWeight * 0.65).toFixed(1)} ${pkg.weightUnit}`,
    products: packedProducts,
  };
});
