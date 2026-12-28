import type { ComponentDoc, FeatureGroup } from "../../types";
import { makeMcpGuide } from "../mcpGuides";
import {
  OpsText,
  StorefrontPressable,
} from "@simplishelf/opscards";

export const primitivesComponents: ComponentDoc[] = [
  {
    id: "ops-text",
    name: "OpsText",
    category: "Primitives",
    description: "A typography primitive with display, title, heading, subtitle, body, caption, and overline treatments.",
    tags: ["Typography", "Text", "Headings", "Caption"],
    props: [
      { name: "kind", type: "'display' | 'title' | 'heading' | 'subtitle' | 'subheader' | 'body' | 'secondary' | 'caption' | 'overline'", required: false, default: "'body'", description: "Semantic text style and default size, weight, and color." },
      { name: "label", type: "ReactNode", required: false, description: "Section title content; also accepts children." },
      { name: "action", type: "ReactNode", required: false, description: "Optional action shown beside a subheader." },
      { name: "variant", type: "TypographyProps['variant']", required: false, description: "Optional MUI typography variant override." },
    ],
    code: `import React from "react";
import { OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsTextExample() {
  return (
    <div style={{ display: "grid", width: "100%", maxWidth: 820, margin: "0 auto", gap: 12, padding: 24, background: "#fff", border: "1px solid #e3ebe2", borderRadius: 18, boxShadow: "0 12px 30px rgba(25, 36, 28, 0.06)" }}>
      <OpsText kind="overline">Typography scale</OpsText>
      <OpsText kind="display">Operations at a glance</OpsText>
      <OpsText kind="title">Consignment manifest</OpsText>
      <OpsText kind="heading">Dispatch overview</OpsText>
      <OpsText kind="subtitle">Review shipment status and operational details.</OpsText>
      <OpsText kind="subheader" label="Shipment summary" action={<span style={{ color: "#28714e", fontSize: 13, fontWeight: 700 }}>Updated now</span>} />
      <OpsText kind="body">Package ready for dispatch with all required documents.</OpsText>
      <OpsText kind="secondary">Supporting information · UTC-05:00</OpsText>
      <OpsText kind="caption">Last synced 2 minutes ago</OpsText>
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "grid", width: "100%", maxWidth: 820, margin: "0 auto", gap: 12, padding: 24, background: "#fff", border: "1px solid #e3ebe2", borderRadius: 18, boxShadow: "0 12px 30px rgba(25, 36, 28, 0.06)" }}>
        <OpsText kind="overline">Typography scale</OpsText>
        <OpsText kind="display">Operations at a glance</OpsText>
        <OpsText kind="title">Consignment manifest</OpsText>
        <OpsText kind="heading">Dispatch overview</OpsText>
        <OpsText kind="subtitle">Review shipment status and operational details.</OpsText>
        <OpsText kind="subheader" label="Shipment summary" action={<span style={{ color: "#28714e", fontSize: 13, fontWeight: 700 }}>Updated now</span>} />
        <OpsText kind="body">Package ready for dispatch with all required documents.</OpsText>
        <OpsText kind="secondary">Supporting information · UTC-05:00</OpsText>
        <OpsText kind="caption">Last synced 2 minutes ago</OpsText>
      </div>
    ),
  },
  {
    id: "storefront-pressable",
    name: "StorefrontPressable",
    category: "Primitives",
    description: "Platform-agnostic pressable interaction surface supporting touch states, hover elevations, and keyboard activation.",
    tags: ["Pressable", "Interactive Surface", "Storefront"],
    props: [
      { name: "onPress", type: "() => void", required: false, description: "Press event callback." },
      { name: "children", type: "ReactNode", required: true, description: "Inner clickable elements." },
    ],
    code: `import React from "react";
import { StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function StorefrontPressableExample() {
  return (
    <div style={{ width: "100%", maxWidth: 820, margin: "0 auto", padding: 24, background: "#fff", border: "1px solid #e3ebe2", borderRadius: 18, boxShadow: "0 12px 30px rgba(25, 36, 28, 0.06)" }}>
      <StorefrontPressable
        onPress={() => alert("Surface pressed!")}
        style={{ padding: 16, background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer" }}
      >
        Clickable interactive surface with active touch feedback
      </StorefrontPressable>
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%", maxWidth: 820, margin: "0 auto", padding: 24, background: "#fff", border: "1px solid #e3ebe2", borderRadius: 18, boxShadow: "0 12px 30px rgba(25, 36, 28, 0.06)" }}>
        <StorefrontPressable
          onPress={() => alert("Surface pressed!")}
          style={{ padding: 16, background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer" }}
        >
          Clickable interactive surface with active touch feedback
        </StorefrontPressable>
      </div>
    ),
  },
];

export const primitivesCategory: FeatureGroup = {
  id: "Primitives",
  name: "Primitives & Typography",
  icon: "cube",
  badge: `${primitivesComponents.length} Cards`,
  description: "Core UI atoms including dialogs, unified typography, and pressables.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "primitives",
    "opscards-primitives",
    "Primitives & Typography contains reusable text treatments and pressable interaction surfaces for composing OpsCards experiences. Connect AI to the primitives catalog only (--scope primitives) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: primitivesComponents,
};
