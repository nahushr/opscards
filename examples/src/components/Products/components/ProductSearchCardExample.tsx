import { ProductSearchCard } from "@simplishelf/opscards";
import { getProductSuggestionsApi, searchProductsServerApi } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { productSearchCardTestId } from "../data/productsearchcard-data";

export default function ProductSearchCardExample(): JSX.Element {
  return (
    <ProductSearchCard
      testId={productSearchCardTestId}
      variant="card"
      pageSize={6}
      placeholder="Search 1,000 products by title, brand, SKU, or category… (press Enter or click Search)"
      searchApi={async (query, options) => {
        logToShowcaseConsole(
          `[ProductSearchCard] searchApi query="${query}" page=${options?.page ?? 1} limit=${options?.limit ?? 6}`,
        );
        const res = await searchProductsServerApi(query, options);
        logToShowcaseConsole(
          `[ProductSearchCard] received ${res.products.length}/${res.total} matches in ${res.serverTimeMs}ms`,
        );
        return {
          products: res.products,
          total: res.total,
          serverTimeMs: res.serverTimeMs,
        };
      }}
      suggestionsApi={async (query) => {
        logToShowcaseConsole(`[ProductSearchCard] suggestionsApi query="${query}"`);
        return getProductSuggestionsApi(query);
      }}
      onAddProduct={(product, variantId, qty, price) =>
        logToShowcaseConsole(
          `[ProductSearchCard] onAddProduct: ${product.title} (Variant #${variantId ?? "default"}, Qty: ${qty}, Price: $${price})`,
        )
      }
    />
  );
}
