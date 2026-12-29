import { StorefrontProductLandingPage } from "@simplishelf/opscards";
import { viewProductDetailsProps } from "../data/viewproductdetails-data";
import { additionalReviews, productReviewProps } from "../data/productreview-data";
import { sampleProductSubDetailsLabels } from "../data/productsubdetailscomponent-data";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";
import { searchGifs } from "../../../integrations/giphyService";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function StorefrontProductLandingPageExample(): JSX.Element {
  return (
    <StorefrontProductLandingPage
      data={viewProductDetailsProps.data}
      subDetailsLabels={sampleProductSubDetailsLabels}
      imageGalleryLabels={viewProductDetailsProps.imageGalleryLabels}
      inventoryDialog={pickupLocationInventoryDialog}
      productReviewProps={{
        ...productReviewProps,
        mode: "customer",
        allowAttachments: true,
        allowGif: true,
        onSearchGifs: searchGifs,
        onLoadMore: async ({ offset, limit }) => {
          logToShowcaseConsole(`[ProductReview] load reviews: offset ${offset}, limit ${limit}`);
          const start = Math.max(0, offset - productReviewProps.data.comments.length);
          const comments = additionalReviews.slice(start, start + limit);
          return { comments, hasMore: start + comments.length < additionalReviews.length };
        },
        onSubmitComment: (payload) => {
          logToShowcaseConsole(`[ProductReview] submit: ${JSON.stringify(payload)}`);
        },
        onReact: (comment, emoji) => {
          logToShowcaseConsole(`[ProductReview] reaction ${emoji} on ${comment.id}`);
        },
      }}
      onAddToCart={(payload) => logToShowcaseConsole(payload, "Added product to cart")}
      onBuyNow={(payload) => logToShowcaseConsole(payload, "Buy now checkout initiated")}
      onToggleWishlist={(productId, wishlisted) => logToShowcaseConsole({ productId, wishlisted }, "Toggled product wishlist")}
      onShare={(product, variant) => logToShowcaseConsole({ productId: product.productId, sku: variant?.sku }, "Share product requested")}
    />
  );
}
