import { SentSmsCard } from "@simplishelf/opscards";
import { sentSmsCardProps } from "../data";

export default function SentSmsCardExample(): JSX.Element {
  return (
    <div
      style={{
        width: "100%",
        height: 640,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        border: "1px solid #dce9df",
        borderRadius: 14,
        background: "#fff",
        boxShadow: "0 1px 3px rgb(28 56 38 / 5%)",
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <SentSmsCard {...sentSmsCardProps} />
    </div>
  );
}
