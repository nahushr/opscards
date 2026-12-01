import React, { useState } from "react";
import type { PropDoc, DataSchemaDoc } from "../types";
import { renderHighlightedCode } from "../utils/syntaxHighlighter";
import { OpsPressable } from "@simplishelf/opscards";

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
  const [copiedTs, setCopiedTs] = useState(false);
  const safeProps = Array.isArray(props) ? props : [];
  const schema = dataSchema ?? buildFallbackSchema(componentName, safeProps);

  const handleCopyTs = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
      setCopiedTs(true);
      setTimeout(() => setCopiedTs(false), 2000);
    });
  };

  const schemaFields = Array.isArray(schema?.fields) ? schema!.fields : [];

  return (
    <div className="api-doc-container">
      {/* 1. Component React Props Section */}
      <section className="api-section">
        <div className="api-section-header">
          <div className="api-section-title-wrap">
            <span className="api-badge props-badge">Component Props</span>
            <h4 className="api-section-title">&lt;{componentName} /&gt;</h4>
          </div>
          <p className="api-section-subtitle">
            Direct React element attributes, event callbacks, and presentation flags.
          </p>
        </div>

        {safeProps.length === 0 ? (
          <div className="props-empty-state">
            <p>No additional configurable props required for this component.</p>
          </div>
        ) : (
          <div className="props-table-wrapper">
            <table className="props-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Type</th>
                  <th>Required</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {safeProps.map((p, idx) => (
                  <tr key={p?.name || idx}>
                    <td>
                      <code className="prop-name">{p?.name ?? "prop"}</code>
                    </td>
                    <td>
                      <code className="prop-type">{p?.type ?? "unknown"}</code>
                    </td>
                    <td>
                      {p?.required ? (
                        <span className="prop-badge required">Required</span>
                      ) : (
                        <span className="prop-badge optional">Optional</span>
                      )}
                    </td>
                    <td>
                      <span className="prop-default">{p?.default ?? "—"}</span>
                    </td>
                    <td className="prop-desc">{p?.description ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 2. Expected Data Structure Schema Section */}
      {schema && (
        <section className="api-section api-section--schema">
          {schema.name && (
            <div className="api-section-header">
              <div className="api-section-title-wrap">
                <span className="api-badge schema-badge">Expected Data Schema</span>
                <h4 className="api-section-title">{schema.name}</h4>
              </div>
              {schema.description && (
                <p className="api-schema-description">{schema.description}</p>
              )}
            </div>
          )}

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
                <tbody>
                  {schemaFields.map((f, idx) => (
                    <tr key={f?.name || idx}>
                      <td>
                        <code className="prop-name schema-field-name">{f?.name ?? "field"}</code>
                      </td>
                      <td>
                        <code className="prop-type">{f?.type ?? "unknown"}</code>
                      </td>
                      <td>
                        {f?.required ? (
                          <span className="prop-badge required">Required</span>
                        ) : (
                          <span className="prop-badge optional">Optional</span>
                        )}
                      </td>
                      <td>
                        <span className="prop-default">{f?.default ?? "—"}</span>
                      </td>
                      <td className="prop-desc">{f?.description ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TypeScript Interface preview */}
          {schema.typescriptInterface && (
            <div className="api-typescript-preview">
              <div className="api-ts-header">
                <span className="api-ts-label">TypeScript Interface Definition</span>
                <OpsPressable
                  type="button"
                  className={`copy-code-btn api-ts-copy-btn ${copiedTs ? "copied" : ""}`}
                  onClick={() => handleCopyTs(schema!.typescriptInterface!)}
                >
                  {copiedTs ? "✓ Copied" : "Copy Interface"}
                </OpsPressable>
              </div>
              <pre className="code-block-pre">
                <code>{renderHighlightedCode(schema.typescriptInterface)}</code>
              </pre>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
