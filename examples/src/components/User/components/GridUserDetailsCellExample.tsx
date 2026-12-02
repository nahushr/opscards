import { GridUserDetailsCell } from "@simplishelf/opscards";
import { sampleGridUser, sampleGridUserAddressLabels } from "../data";

export default function GridUserDetailsCellExample() {
  return (
    <div style={{ width: "min(100%, 620px)" }}>
      <GridUserDetailsCell user={sampleGridUser} addressLabels={sampleGridUserAddressLabels} card />
    </div>
  );
}
