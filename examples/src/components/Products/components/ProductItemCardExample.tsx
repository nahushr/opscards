import { ProductItemCard } from "@simplishelf/opscards";
import { productItemCardProps } from "../data";

export default function ProductItemCardExample(): JSX.Element {
  return <ProductItemCard {...productItemCardProps} />;
}
