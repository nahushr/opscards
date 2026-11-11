import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsText,
  StorefrontPressable,
} from "@simplishelf/opscards";

export const primitivesComponents: ComponentDoc[] = [
  {
    id: "ops-text",
    name: "OpsText",
    category: "Primitives",
    description: "One text component with subheader, body, and secondary styles plus an optional section action.",
    tags: ["Typography", "Text", "Subheader"],
    props: [
      { name: "kind", type: "'subheader' | 'body' | 'secondary'", required: false, default: "'body'", description: "Text treatment." },
      { name: "label", type: "ReactNode", required: false, description: "Section title content; also accepts children." },
      { name: "action", type: "ReactNode", required: false, description: "Optional action shown beside a subheader." },
      { name: "variant", type: "TypographyProps['variant']", required: false, description: "Optional MUI typography variant override." },
    ],
    code: `import React from "react";
import { OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsTextExample() {
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 520 }}>
      <OpsText kind="subheader" label="Consignment Manifest" />
      <OpsText kind="body">Package ready for dispatch with all required documents.</OpsText>
      <OpsText kind="secondary">Last synced 2 minutes ago · UTC-05:00</OpsText>
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "grid", gap: 16, maxWidth: 520 }}>
        <OpsText kind="subheader" label="Consignment Manifest" />
        <OpsText kind="body">Package ready for dispatch with all required documents.</OpsText>
        <OpsText kind="secondary">Last synced 2 minutes ago · UTC-05:00</OpsText>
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
    <StorefrontPressable
      onPress={() => alert("Surface pressed!")}
      style={{ padding: 16, background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer" }}
    >
      Clickable interactive surface with active touch feedback
    </StorefrontPressable>
  );
}`,
    render: () => (
      <StorefrontPressable
        onPress={() => alert("Surface pressed!")}
        style={{ padding: 16, background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer" }}
      >
        Clickable interactive surface with active touch feedback
      </StorefrontPressable>
    ),
  },
];

export const primitivesCategory: FeatureGroup = {
  id: "Primitives",
  name: "Primitives & Typography",
  icon: "cube",
  badge: `${primitivesComponents.length} Cards`,
  description: "Core UI atoms including dialogs, unified typography, and pressables.",
  components: primitivesComponents,
};
