import {
  ReturnPolicyCard,
  WarrantyInformationCard,
  type ReturnPolicyCardProps,
  type WarrantyInformationCardProps,
} from "@simplishelf/opscards";
import type { ComponentDoc } from "../../types";

const warrantyInformationProps: WarrantyInformationCardProps = {
  title: "Warranty information",
  html: "<h2>One-year limited warranty</h2><p>Ridge Line Pro covers <strong>Alpine Down Hooded Jacket</strong> against defects in materials and workmanship for one year from purchase.</p>",
  emptyValue: "No warranty information supplied.",
  icon: "warranty",
  testId: "warranty-information-card-example",
};

const returnPolicyProps: ReturnPolicyCardProps = {
  title: "Return policy",
  html: "<h2>45-day return policy</h2><p>Unworn items with original tags may be returned within 45 days of delivery.</p>",
  emptyValue: "No return policy supplied.",
  icon: "returns",
  testId: "return-policy-card-example",
};

function WarrantyInformationExample(): JSX.Element {
  return <div style={{ width: "100%", maxWidth: 900, margin: "0 auto" }}><WarrantyInformationCard {...warrantyInformationProps} /></div>;
}

function ReturnPolicyExample(): JSX.Element {
  return <div style={{ width: "100%", maxWidth: 900, margin: "0 auto" }}><ReturnPolicyCard {...returnPolicyProps} /></div>;
}

export const policyCardComponents: ComponentDoc[] = [
  {
    id: "warranty-information-card",
    name: "WarrantyInformationCard",
    category: "Miscellaneous",
    description: "A reusable, read-only warranty card with caller-supplied heading, sanitized rich text, empty state, and an optional semantic icon key or icon node.",
    tags: ["Warranty", "Product", "Policy", "Rich text"],
    props: [
      { name: "title", type: "ReactNode", required: true, description: "Card heading supplied by the host." },
      { name: "html", type: "string | null", required: false, description: "Warranty copy rendered as sanitized rich HTML." },
      { name: "emptyValue", type: "ReactNode", required: true, description: "Displayed when no warranty HTML is supplied." },
      { name: "icon", type: "ReactNode | string", required: false, description: "Optional semantic icon key or icon node." },
      { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Optional root styling and test selector." },
    ],
    dataSchema: {
      name: "WarrantyInformationCardProps",
      description: "Caller-controlled warranty title, content, empty state, icon, and root attributes.",
      typescriptInterface: `export type WarrantyInformationCardProps = ProductPolicyCardProps;` ,
    },
    code: [
      `import { WarrantyInformationCard, type WarrantyInformationCardProps } from "@simplishelf/opscards";`,
      `import "@simplishelf/opscards/style.css";`,
      ``,
      `const props: WarrantyInformationCardProps = ${JSON.stringify(warrantyInformationProps, null, 2)};`,
      ``,
      `export default function WarrantyExample() {`,
      `  return <WarrantyInformationCard {...props} />;`,
      `}`,
    ].join("\n"),
    render: () => <WarrantyInformationExample />,
  },
  {
    id: "return-policy-card",
    name: "ReturnPolicyCard",
    category: "Miscellaneous",
    description: "A reusable, read-only return policy card with caller-supplied heading, sanitized rich text, empty state, and an optional semantic icon key or icon node.",
    tags: ["Returns", "Product", "Policy", "Rich text"],
    props: [
      { name: "title", type: "ReactNode", required: true, description: "Card heading supplied by the host." },
      { name: "html", type: "string | null", required: false, description: "Return policy copy rendered as sanitized rich HTML." },
      { name: "emptyValue", type: "ReactNode", required: true, description: "Displayed when no return policy HTML is supplied." },
      { name: "icon", type: "ReactNode | string", required: false, description: "Optional semantic icon key or icon node." },
      { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Optional root styling and test selector." },
    ],
    dataSchema: {
      name: "ReturnPolicyCardProps",
      description: "Caller-controlled return policy title, content, empty state, icon, and root attributes.",
      typescriptInterface: `export type ReturnPolicyCardProps = ProductPolicyCardProps;` ,
    },
    code: [
      `import { ReturnPolicyCard, type ReturnPolicyCardProps } from "@simplishelf/opscards";`,
      `import "@simplishelf/opscards/style.css";`,
      ``,
      `const props: ReturnPolicyCardProps = ${JSON.stringify(returnPolicyProps, null, 2)};`,
      ``,
      `export default function ReturnPolicyExample() {`,
      `  return <ReturnPolicyCard {...props} />;`,
      `}`,
    ].join("\n"),
    render: () => <ReturnPolicyExample />,
  },
];
