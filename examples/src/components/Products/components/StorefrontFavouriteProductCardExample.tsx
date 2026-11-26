import { useState } from "react";
import {
  StorefrontFavouriteProductCard,
  type StorefrontFavouriteProductItem,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleFavouriteImageGalleryLabels,
  sampleFavouriteProductSubDetailsLabels,
  sampleStorefrontFavouriteProductCardLabels,
  sampleStorefrontProduct,
} from "../data/storefrontfavouriteproductcard-data";

const initialFavouriteItems: StorefrontFavouriteProductItem[] = [
  {
    product: sampleStorefrontProduct as never,
    imageUrl: sampleStorefrontProduct.mainImageUrl,
    images: sampleStorefrontProduct.images,
    imageVariants: sampleStorefrontProduct.imageVariants as never,
    priceLabel: "$189.00",
    originalPriceLabel: "$236.25",
    stockState: "in-stock",
    currentInCart: 0,
    maxQuantity: 12,
  },
  {
    product: {
      ...sampleStorefrontProduct,
      productId: 202,
      title: "Insulated Alpine Gloves",
      sku: "GLV-ALP-002",
      sizeLabel: "Large",
      colorLabel: "Obsidian",
    } as never,
    imageUrl: sampleStorefrontProduct.mainImageUrl,
    images: sampleStorefrontProduct.images,
    imageVariants: sampleStorefrontProduct.imageVariants as never,
    priceLabel: "$64.00",
    originalPriceLabel: "$80.00",
    stockState: "low-stock",
    currentInCart: 1,
    maxQuantity: 8,
  },
];

export default function StorefrontFavouriteProductCardExample(): JSX.Element {
  const [items, setItems] = useState<StorefrontFavouriteProductItem[]>(initialFavouriteItems);

  return (
    <div style={{ width: "100%" }}>
      <StorefrontFavouriteProductCard
        items={items}
        labels={sampleStorefrontFavouriteProductCardLabels}
        productDetailsLabels={sampleFavouriteProductSubDetailsLabels}
        imageGalleryLabels={sampleFavouriteImageGalleryLabels}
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
        onCustomConsoleLog={(event, payload) =>
          logToShowcaseConsole(`[StorefrontFavouriteProductCard] ${event}: ${JSON.stringify(payload)}`)
        }
      />
    </div>
  );
}
