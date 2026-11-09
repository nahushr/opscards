import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  AppButton,
  AppDialog,
  Subheader,
  BodyText,
  SecondaryFont,
  StorefrontPressable,
} from "@simplishelf/opscards";

export const primitivesComponents: ComponentDoc[] = [
  {
    id: "app-button",
    name: "AppButton",
    category: "Primitives",
    description: "Standard primary, secondary, text, and outlined action button primitive styled with theme elevation.",
    tags: ["Button", "Action", "Primitive"],
    props: [
      { name: "variant", type: "'contained' | 'outlined' | 'text'", required: false, default: "'contained'", description: "Button appearance." },
      { name: "color", type: "'primary' | 'secondary' | 'error' | 'inherit'", required: false, default: "'primary'", description: "Color theme." },
      { name: "disabled", type: "boolean", required: false, default: "false", description: "Disabled state." },
      { name: "children", type: "ReactNode", required: true, description: "Button label." },
    ],
    code: `import React from "react";
import { AppButton } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function AppButtonExample() {
  return (
    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
      <AppButton variant="contained" color="primary">Primary Action</AppButton>
      <AppButton variant="outlined" color="primary">Outlined Option</AppButton>
      <AppButton variant="text" color="inherit">Cancel</AppButton>
      <AppButton variant="contained" color="error">Delete</AppButton>
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
        <AppButton variant="contained" color="primary">Primary Action</AppButton>
        <AppButton variant="outlined" color="primary">Outlined Option</AppButton>
        <AppButton variant="text" color="inherit">Cancel</AppButton>
        <AppButton variant="contained" color="error">Delete</AppButton>
      </div>
    ),
  },
  {
    id: "subheader",
    name: "Subheader",
    category: "Primitives",
    description: "Semantic section header with optional trailing action button and typography styling.",
    tags: ["Typography", "Header", "Section"],
    props: [
      { name: "label", type: "string", required: true, description: "Headline text." },
      { name: "action", type: "ReactNode", required: false, description: "Trailing button or link slot." },
    ],
    code: `import React from "react";
import { Subheader, AppButton } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function SubheaderExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <Subheader
        label="Consignment Manifest"
        action={<AppButton size="small" variant="text">Download CSV</AppButton>}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <Subheader
          label="Consignment Manifest"
          action={<AppButton size="small" variant="text">Download CSV</AppButton>}
        />
      </div>
    ),
  },
  {
    id: "body-text",
    name: "BodyText",
    category: "Primitives",
    description: "Typography component for body copy with consistent line-height and contrast ratio.",
    tags: ["Typography", "Body", "Text"],
    props: [
      { name: "children", type: "ReactNode", required: true, description: "Text content." },
    ],
    code: `import React from "react";
import { BodyText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function BodyTextExample() {
  return (
    <BodyText>
      Standardized body typography designed for long-form operations manuals and technical inspection notes.
    </BodyText>
  );
}`,
    render: () => (
      <BodyText>
        Standardized body typography designed for long-form operations manuals and technical inspection notes.
      </BodyText>
    ),
  },
  {
    id: "secondary-font",
    name: "SecondaryFont",
    category: "Primitives",
    description: "Caption and metadata typography styled with muted slate tones for secondary dates, IDs, and footnotes.",
    tags: ["Typography", "Caption", "Secondary"],
    props: [
      { name: "children", type: "ReactNode", required: true, description: "Caption content." },
    ],
    code: `import React from "react";
import { SecondaryFont } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function SecondaryFontExample() {
  return (
    <SecondaryFont>
      Last synced with warehouse automated sorters 2 minutes ago · UTC-05:00
    </SecondaryFont>
  );
}`,
    render: () => (
      <SecondaryFont>
        Last synced with warehouse automated sorters 2 minutes ago · UTC-05:00
      </SecondaryFont>
    ),
  },
  {
    id: "app-dialog",
    name: "AppDialog",
    category: "Primitives",
    description: "Core modal dialog primitive wrapping native dialog behaviors with accessible ARIA focus management.",
    tags: ["Dialog", "Modal", "Primitive"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Dialog visibility." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback." },
      { name: "children", type: "ReactNode", required: true, description: "Dialog contents." },
    ],
    code: `import React, { useState } from "react";
import { AppDialog, AppButton } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function AppDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <AppButton onClick={() => setOpen(true)}>Open Base Dialog</AppButton>
      <AppDialog open={open} onClose={() => setOpen(false)}>
        <div style={{ padding: 24, minWidth: 320 }}>
          <h3>AppDialog Primitive</h3>
          <p>Base modal dialog with built-in accessibility focus trap.</p>
          <AppButton onClick={() => setOpen(false)}>Close</AppButton>
        </div>
      </AppDialog>
    </div>
  );
}`,
    render: function RenderAppDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: 16 }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Base Dialog
          </button>
          <AppDialog open={open} onClose={() => setOpen(false)}>
            <div style={{ padding: 24, minWidth: 320 }}>
              <h3 style={{ margin: "0 0 8px" }}>AppDialog Primitive</h3>
              <p style={{ margin: "0 0 16px", color: "#64748b" }}>Base modal dialog with built-in accessibility focus trap.</p>
              <button
                type="button"
                className="sandbox-btn"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
          </AppDialog>
        </div>
      );
    },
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
  badge: "6 Cards",
  description: "Core UI atoms including styled action buttons, dialogs, subheaders, body typography, and pressables.",
  components: primitivesComponents,
};
