import { useEffect, useState } from "react";
import { ProductSearchCard, type ProductPickerProduct } from "@simplishelf/opscards";
import { getProductSuggestionsApi, searchProductsServerApi } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function ProductSearchCardExample(): JSX.Element {
  const [initialProducts, setInitialProducts] = useState<ProductPickerProduct[]>([]);
  const [totalCount, setTotalCount] = useState(1000);

  useEffect(() => {
    let active = true;
    searchProductsServerApi("", { limit: 6 }).then((res) => {
      if (!active) return;
      setInitialProducts(res.products);
      setTotalCount(res.total);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
      <ProductSearchCard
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
        products={initialProducts}
        totalCount={totalCount}
        resultsCount={initialProducts.length}
        onAddProduct={(product, variantId, qty, price) =>
          logToShowcaseConsole(
            `[ProductSearchCard] onAddProduct: ${product.title} (Variant #${variantId ?? "default"}, Qty: ${qty}, Price: $${price})`,
          )
        }
        onCustomConsoleLog={(event, payload) =>
          logToShowcaseConsole(`[ProductSearchCard] ${event}: ${JSON.stringify(payload)}`)
        }
      />
    </div>
  );
}
