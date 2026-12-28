/** Creates the concise host integration snippet shown beside each component's data preview. */
export function propDrivenComponentCode(componentName: string): string {
  return `import type { ComponentProps } from "react";
import { ${componentName} } from "@simplishelf/opscards";

export default function ${componentName}Example(
  props: ComponentProps<typeof ${componentName}>,
): JSX.Element {
  return <${componentName} {...props} />;
}`;
}
