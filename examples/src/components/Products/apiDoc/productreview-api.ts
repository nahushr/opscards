import type { ComponentDoc } from "../../../types";

export const productReviewApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-review",
  name: "ProductReview",
  description: "Product reviews with ratings, photos, reactions, pagination, and store replies.",
  tags: ["Products", "Reviews", "Ratings", "Replies"],
  props: [
    { name: "data", type: "ThreadCraftData", required: true, description: "Product title, brand name, reviews, and pagination metadata. Supply averageRating and totalRootComments for overall totals." },
    { name: "labels", type: "ThreadCraftLabels", required: true, description: "Localized labels and accessibility text." },
    { name: "reactionEmojis", type: "readonly string[]", required: false, description: "Customize the five quick reaction glyphs or aliases. Default choices fill remaining slots." },
    { name: "mode", type: "'store' | 'customer'", required: false, default: "customer", description: "Store mode allows replies to customer reviews." },
    { name: "currentUser / identityFields", type: "string / ThreadCraftIdentityFields", required: false, description: "Author name and optional identity inputs." },
    { name: "showHeader / showRating / allowRatingInput", type: "boolean", required: false, description: "Control the product header and rating display or input." },
    { name: "allowNewComments / allowReplies / allowReactions / allowAttachments", type: "boolean", required: false, description: "Control review composition, replies, reactions, and photo attachments." },
    { name: "allowCustomReactions", type: "boolean", required: false, default: "true", description: "Show the searchable emoji picker for reactions beyond the five quick choices." },
    { name: "maxCustomReactions", type: "number", required: false, default: "3", description: "Maximum additional distinct emoji types shown and added per message." },
    { name: "initialRootLimit / loadMoreCount", type: "number", required: false, description: "Control review pagination." },
    { name: "onLoadMore", type: "(request) => Promise<ThreadCraftLoadMoreResult>", required: false, description: "Load more reviews." },
    { name: "onSubmitComment", type: "(payload) => Promise<ThreadCraftComment | void>", required: false, description: "Save a review or store reply with its attachments." },
    { name: "onReact", type: "(comment, emoji) => void", required: false, description: "Handle a reaction toggle." },
    { name: "controlledComments", type: "boolean", required: false, description: "Control incoming comment state from the host." },
  ],
};
