import type { PropDoc } from "../types";

export interface PropsTableProps {
  props: PropDoc[];
}

export function PropsTable({ props }: PropsTableProps): JSX.Element {
  if (!props || props.length === 0) {
    return (
      <div className="props-empty-state">
        <p>No configurable props required for this component.</p>
      </div>
    );
  }

  return (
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
          {props.map((p) => (
            <tr key={p.name}>
              <td>
                <code className="prop-name">{p.name}</code>
              </td>
              <td>
                <code className="prop-type">{p.type}</code>
              </td>
              <td>
                {p.required ? (
                  <span className="prop-badge required">Required</span>
                ) : (
                  <span className="prop-badge optional">Optional</span>
                )}
              </td>
              <td>
                <span className="prop-default">{p.default ?? "—"}</span>
              </td>
              <td className="prop-desc">{p.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

