import type React from "react";
import type { StorefrontCardProps } from "./StorefrontCard";
import { StorefrontCard } from "./StorefrontCard";

/** Shared OpsCards surface for composed storefront forms such as address and payment entry. */
export const StorefrontFormCard = (
  props: StorefrontCardProps,
): React.JSX.Element => <StorefrontCard {...props} />;

export default StorefrontFormCard;
