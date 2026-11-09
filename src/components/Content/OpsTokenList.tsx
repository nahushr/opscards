export interface OpsTokenListProps {
  label: string;
  tokens: string[];
  className?: string;
  variant?: "default" | "flat";
}

/** Static, copyable-looking merge-token reference list styled by OpsCards. */
export function OpsTokenList({ label, tokens, className, variant = "default" }: OpsTokenListProps) {
  return (
    <section
      className={[
        "ops-token-list",
        variant === "flat" ? "ops-token-list--flat" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={label}
    >
      <h3 className="ops-token-list__label">{label}</h3>
      {tokens.length ? (
        <div className="ops-token-list__items">
          {tokens.map((token) => (
            <span className="ops-pill ops-pill--blue ops-pill--code" key={token}>
              {`{{${token}}}`}
            </span>
          ))}
        </div>
      ) : (
        <p className="ops-token-list__empty">No required tokens</p>
      )}
    </section>
  );
}

export default OpsTokenList;
