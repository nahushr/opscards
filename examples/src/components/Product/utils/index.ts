export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function generateProductSnippet(componentName: string, propsJson: string): string {
  return `import React from "react";
import { ${componentName} } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function Demo() {
  return (
    <${componentName}
      ${propsJson}
    />
  );
}`;
}

