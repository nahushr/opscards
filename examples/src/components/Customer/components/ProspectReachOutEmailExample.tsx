import { ProspectReachOutEmail } from "@simplishelf/opscards";
import { prospectReachOutEmailProps } from "../data";

export default function ProspectReachOutEmailExample(): JSX.Element {
  return (
    <div style={{ width: "100%", padding: 20, background: "#fff", border: "1px solid #dce9df", borderRadius: 14 }}>
      <ProspectReachOutEmail {...prospectReachOutEmailProps} />
    </div>
  );
}
