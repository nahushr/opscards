import { ProductSearchCard } from "@simplishelf/opscards";
import { productSearchCardProps } from "../data/productsearchcard-data";

export default function ProductSearchCardExample(): JSX.Element {
  return <ProductSearchCard {...productSearchCardProps} />;
}
