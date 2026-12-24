import type { ReactNode } from "react";

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
}

export interface DataFieldDoc {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
  children?: DataFieldDoc[];
}

export interface DataSchemaDoc {
  name?: string;
  description?: string;
  typescriptInterface?: string;
  /** Optional exported interface/type to use as the root for the expandable schema tree. */
  rootType?: string;
  fields?: DataFieldDoc[];
}

export interface ComponentDoc {
  id: string;
  name: string;
  category: string;
  description: string;
  tags?: string[];
  code: string;
  props: PropDoc[];
  dataSchema?: DataSchemaDoc;
  /** Optional JSON payload/schema shown next to the showcase console. */
  dataPreview?: unknown;
  render: () => ReactNode;
}

export interface FeatureMcpGuide {
  scope: string;
  serverName: string;
  overview: string;
  moduleCommand: string;
  globalCommand: string;
  moduleConfigJson: string;
  globalConfigJson: string;
  tools: string[];
}

export interface FeatureGroup {
  id: string;
  name: string;
  icon: string;
  badge: string;
  description: string;
  mcpEnabled?: boolean;
  mcpGuide?: FeatureMcpGuide;
  components: ComponentDoc[];
}
