import { PromoGrid } from "@simplishelf/opscards";
import { promoGridProps } from "../data/promogrid-data";

export default function PromoGridExample(): JSX.Element {
  return <PromoGrid {...promoGridProps} />;
}
