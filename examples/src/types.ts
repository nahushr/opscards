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
}

export interface DataSchemaDoc {
  name: string;
  description?: string;
  typescriptInterface?: string;
  fields: DataFieldDoc[];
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
  render: () => ReactNode;
}

export interface FeatureGroup {
  id: string;
  name: string;
  icon: string;
  badge: string;
  description: string;
  components: ComponentDoc[];
}
