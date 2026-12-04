import { ProductPickerCard } from "@simplishelf/opscards";
import { productPickerCardProps } from "../data";

export default function ProductPickerCardExample(): JSX.Element {
  return <ProductPickerCard {...productPickerCardProps} />;
}
