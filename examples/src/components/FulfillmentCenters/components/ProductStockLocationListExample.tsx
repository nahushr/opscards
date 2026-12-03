import { ProductStockLocationList } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleStockLocations } from "../data/productstocklocationlist-data";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../data/pickuplocationgrid-data";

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
        locations={sampleStockLocations}
        maxHeight={280}
        showQuantity
        inventoryDialog={{
          labels: {
            titleTemplate: "Inventory · {location}",
            tabsAriaLabel: "Location inventory",
            productsTab: "Products",
            packagesTab: "Packages",
            closeButtonLabel: "Close location inventory",
          },
          productGrid: {
            ...pickupLocationInventoryProductGridOptions,
            rows: pickupLocationInventoryProductRows,
          },
          packageGrid: {
            ...pickupLocationInventoryPackageGridOptions,
            rows: pickupLocationInventoryPackageRows,
          },
        }}
        testId="product-inventory-by-location-example"
      />
    </div>
  );
}
