import { ProductCard } from "@simplishelf/opscards";
import { productCardProps } from "../data";

export default function ProductCardExample(): JSX.Element {
  return <ProductCard {...productCardProps} />;
}
