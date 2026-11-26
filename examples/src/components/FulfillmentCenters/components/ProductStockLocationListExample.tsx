import { ProductStockLocationList } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleProductStockLocationLabels,
  sampleStockLocations,
} from "../data/productstocklocationlist-data";

export default function ProductStockLocationListExample(): JSX.Element {
  return (
    <div
      style={{ width: "min(100%, 480px)" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ProductStockLocationList] click: "${text}"`);
      }}
    >
      <ProductStockLocationList
        labels={sampleProductStockLocationLabels}
        locations={sampleStockLocations}
        maxHeight={280}
        showQuantity
        testId="product-inventory-by-location-example"
      />
    </div>
  );
}
