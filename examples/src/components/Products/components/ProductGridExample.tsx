import { ProductGrid } from "@simplishelf/opscards";
import { productGridProps } from "../data";

export default function ProductGridExample(): JSX.Element {
  return <ProductGrid {...productGridProps} />;
}
