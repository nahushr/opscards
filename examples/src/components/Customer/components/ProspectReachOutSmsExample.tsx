import { ProspectReachOutSms } from "@simplishelf/opscards";
import { prospectReachOutSmsProps } from "../data";

export default function ProspectReachOutSmsExample(): JSX.Element {
  return (
    <div style={{ width: "100%", padding: 20, background: "#fff", border: "1px solid #dce9df", borderRadius: 14 }}>
      <ProspectReachOutSms {...prospectReachOutSmsProps} />
    </div>
  );
}
