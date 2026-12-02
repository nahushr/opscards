import { ProductGrid } from "@simplishelf/opscards";
import { productGridProps } from "../data/productgrid-data";

export default function ProductGridExample(): JSX.Element {
  return <ProductGrid {...productGridProps} />;
}
