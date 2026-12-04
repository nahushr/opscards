import { StorefrontFavouriteProductCard } from "@simplishelf/opscards";
import { storefrontFavouriteProductCardProps } from "../data/storefrontfavouriteproductcard-data";

export default function StorefrontFavouriteProductCardExample(): JSX.Element {
  return <StorefrontFavouriteProductCard {...storefrontFavouriteProductCardProps} />;
}
