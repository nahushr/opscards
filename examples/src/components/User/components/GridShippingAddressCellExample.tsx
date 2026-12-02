import { GridShippingAddressCell } from "@simplishelf/opscards";
import { sampleGridShippingAddress, sampleGridShippingAddressLabels } from "../data";

export default function GridShippingAddressCellExample() {
  return (
    <div style={{ width: "min(100%, 460px)" }}>
      <GridShippingAddressCell
        data={sampleGridShippingAddress}
        labels={sampleGridShippingAddressLabels}
        card
      />
    </div>
  );
}
