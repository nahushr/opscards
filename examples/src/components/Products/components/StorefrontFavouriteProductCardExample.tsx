import { useState } from "react";
import {
  StorefrontFavouriteProductCard,
  type StorefrontFavouriteProductItem,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleFavouriteProductSubDetailsLabels,
  sampleStorefrontFavouriteItems,
  sampleStorefrontFavouriteProductCardLabels,
  storefrontFavouriteProductCardTestId,
} from "../data/storefrontfavouriteproductcard-data";

export default function StorefrontFavouriteProductCardExample(): JSX.Element {
  const [items, setItems] = useState<StorefrontFavouriteProductItem[]>(sampleStorefrontFavouriteItems);

  return (
    <StorefrontFavouriteProductCard
      testId={storefrontFavouriteProductCardTestId}
      items={items}
      labels={sampleStorefrontFavouriteProductCardLabels}
      productDetailsLabels={sampleFavouriteProductSubDetailsLabels}
      onMoveToCart={(item) =>
        logToShowcaseConsole(`[StorefrontFavouriteProductCard] moveToCart: ${item?.product?.title ?? "item"}`)
      }
      onRemove={(item) => {
        setItems((curr) => curr.filter((entry) => entry.product.productId !== item?.product?.productId));
        logToShowcaseConsole(`[StorefrontFavouriteProductCard] remove: ${item?.product?.title ?? "item"}`);
      }}
      onQuantityChange={(quantity, item) =>
        logToShowcaseConsole(
          `[StorefrontFavouriteProductCard] quantityChange: ${item?.product?.title ?? "item"} -> ${quantity}`,
        )
      }
      onImageClick={(image, item) =>
        logToShowcaseConsole(
          `[StorefrontFavouriteProductCard] imageClick: ${item?.product?.title ?? "item"} (${image.label})`,
        )
      }
      onWarrantyClick={(_warranty, item) =>
        logToShowcaseConsole(`[StorefrontFavouriteProductCard] warrantyClick: ${item?.product?.title ?? "item"}`)
      }
      onReturnPolicyClick={(_policy, days, item) =>
        logToShowcaseConsole(
          `[StorefrontFavouriteProductCard] returnPolicyClick: ${item?.product?.title ?? "item"} (${days}d)`,
        )
      }
    />
  );
}
