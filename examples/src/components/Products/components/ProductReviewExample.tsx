import { useState } from "react";
import { ProductReview } from "@simplishelf/opscards";
import { additionalReviews, productReviewProps } from "../data/productreview-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { searchGifs } from "../../../integrations/giphyService";

export default function ProductReviewExample(): JSX.Element {
  const [mode, setMode] = useState<"store" | "customer">("store");
  return <div style={{ width: "100%", maxWidth: 960 }}>
    <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
      Review mode
      <select value={mode} onChange={event => setMode(event.target.value as "store" | "customer")}>
        <option value="store">Store</option>
        <option value="customer">Customer</option>
      </select>
    </label>
    <ProductReview {...productReviewProps} mode={mode} allowAttachments allowGif onSearchGifs={searchGifs}
      onLoadMore={async ({ offset, limit }) => {
        logToShowcaseConsole(`[ProductReview] load reviews: offset ${offset}, limit ${limit}`);
        const start = Math.max(0, offset - productReviewProps.data.comments.length);
        const comments = additionalReviews.slice(start, start + limit);
        return { comments, hasMore: start + comments.length < additionalReviews.length };
      }}
      onSubmitComment={payload => {
        logToShowcaseConsole(`[ProductReview] submit: ${JSON.stringify(payload)}`);
      }}
      onReact={(comment, emoji) => {
        logToShowcaseConsole(`[ProductReview] reaction ${emoji} on ${comment.id}`);
      }}
    />
  </div>;
}
