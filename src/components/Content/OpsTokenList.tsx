import { OpsText } from "../Primitives/typography";
export interface OpsTokenListProps {
  label?: string;
  title?: string;
  tokens: Array<string | { label?: string; value?: string }>;
  className?: string;
  variant?: "default" | "flat";
}

/** Static, copyable-looking merge-token reference list styled by OpsCards. */
export function OpsTokenList({ label, title, tokens = [], className, variant = "default" }: OpsTokenListProps) {
  const heading = label ?? title ?? "Tokens";
  return (
    <section
      className={[
        "ops-token-list",
        variant === "flat" ? "ops-token-list--flat" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={heading}
    >
      <OpsText kind="heading" component="h3" className="ops-token-list__label">{heading}</OpsText>
      {tokens.length ? (
        <div className="ops-token-list__items">
          {tokens.map((token, index) => {
            const text =
              typeof token === "string"
                ? token
                : token.value
                  ? `${token.label ? `${token.label}: ` : ""}${token.value}`
                  : (token.label ?? "");
            const key =
              typeof token === "string"
                ? `${token}-${index}`
                : `${token.label ?? ""}-${token.value ?? ""}-${index}`;
            return (
              <OpsText kind="inherit" component="span" className="ops-pill ops-pill--blue ops-pill--code" key={key}>
                {`{{${text}}}`}
              </OpsText>
            );
          })}
        </div>
      ) : (
        <OpsText kind="body" component="p" className="ops-token-list__empty">No required tokens</OpsText>
      )}
    </section>
  );
}

export default OpsTokenList;
