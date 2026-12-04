import React, { useState } from "react";
import { OpsPressable } from "@simplishelf/opscards";
import type { PropDoc, DataSchemaDoc, DataFieldDoc } from "../types";
import { buildSchemaTree } from "../utils/schemaTree";

function buildFallbackSchema(componentName: string, props: PropDoc[]): DataSchemaDoc {
  const dataProp = props.find((p) => p && (p.name === "data" || p.name === "item" || p.name?.endsWith("Data")));
  const schemaName = dataProp ? dataProp.type : `${componentName}Props`;
  return {
    name: schemaName,
    description: `Props and data contract for ${componentName}.`,
    typescriptInterface: `export interface ${schemaName.replace(/[^A-Za-z0-9_]/g, "")} {\n${props.map((p) => `  ${p.name}${p.required ? "" : "?"}: ${p.type};`).join("\n")}\n}`,
    fields: props.map((p) => ({
      name: p.name,
      type: p.type,
      required: p.required,
      default: p.default,
      description: p.description,
    })),
  };
}

export interface PropsTableProps {
  componentName?: string;
  props?: PropDoc[];
  dataSchema?: DataSchemaDoc;
}

export function PropsTable({
  componentName = "Component",
  props = [],
  dataSchema,
}: PropsTableProps): JSX.Element {
  const [expandedSchemaPaths, setExpandedSchemaPaths] = useState<Set<string>>(() => new Set());
  const safeProps = Array.isArray(props) ? props : [];
  const schema = dataSchema ?? buildFallbackSchema(componentName, safeProps);

  const schemaFields = schema ? buildSchemaTree(schema, safeProps) : [];

  const toggleSchemaPath = (path: string): void => {
    setExpandedSchemaPaths((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const renderSchemaRows = (fields: DataFieldDoc[], parentPath = "", depth = 0): React.ReactNode[] =>
    fields.flatMap((field, index) => {
      const path = parentPath ? `${parentPath}.${field.name}` : field.name;
      const children = field.children ?? [];
      const isExpandable = children.length > 0;
      const isExpanded = expandedSchemaPaths.has(path);
      const row = (
        <tr key={path || index}>
          <td>
            <span style={{ display: "inline-flex", alignItems: "center", paddingLeft: depth * 18, gap: 5 }}>
              {isExpandable ? (
                <OpsPressable
                  type="button"
                  className="schema-tree-toggle"
                  aria-expanded={isExpanded}
                  aria-label={`${isExpanded ? "Collapse" : "Expand"} ${path}`}
                  data-testid={`api-tree-toggle-${path.replaceAll(/[^a-zA-Z0-9_-]/g, "-")}`}
                  data-test-id={`api-tree-toggle-${path.replaceAll(/[^a-zA-Z0-9_-]/g, "-")}`}
                  onClick={() => toggleSchemaPath(path)}
                >
                  {isExpanded ? "▾" : "▸"}
                </OpsPressable>
              ) : <span aria-hidden="true" style={{ width: 18, display: "inline-block" }} />}
              <code className="prop-name schema-field-name">{field.name}</code>
            </span>
          </td>
          <td><code className="prop-type">{field.type}</code></td>
          <td>
            {field.required
              ? <span className="prop-badge required">Required</span>
              : <span className="prop-badge optional">Optional</span>}
          </td>
          <td><span className="prop-default">{field.default ?? "—"}</span></td>
          <td className="prop-desc">{field.description || (isExpandable ? "Expand to inspect nested properties." : "—")}</td>
        </tr>
      );
      return isExpandable && isExpanded
        ? [row, ...renderSchemaRows(children, path, depth + 1)]
        : [row];
    });

  return (
    <div className="api-doc-container">
      {/* Show the full component contract as an expandable tree. */}
      {schema && (
        <section className="api-section api-section--schema">
          <div className="api-section-header">
            <div className="api-section-title-wrap">
              <span className="api-badge schema-badge">Expandable API</span>
              <h4 className="api-section-title">{schema.name || `${componentName} API`}</h4>
            </div>
            {schema.description && (
              <p className="api-schema-description">{schema.description}</p>
            )}
          </div>

          {schemaFields.length > 0 && (
            <div className="props-table-wrapper">
              <table className="props-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Required</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>{renderSchemaRows(schemaFields)}</tbody>
              </table>
            </div>
          )}

        </section>
      )}
    </div>
  );
}
