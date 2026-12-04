import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import type { OpsCardProps } from "../../types";
import { getInitials } from "../../utils/formatters";

type CardFrameProps<TData> = OpsCardProps<TData> & {
  children: ReactNode;
  variant: string;
  ariaLabel?: string;
  allowNestedInteractions?: boolean;
  testId?: string;
  "data-testid"?: string;
  "data-test-id"?: string;
};

export function CardFrame<TData>({
  data,
  children,
  variant,
  className = "",
  style,
  onClick,
  onHover,
  ariaLabel,
  allowNestedInteractions = false,
  disabledBgCard = false,
  testId,
  "data-testid": suppliedTestId,
  "data-test-id": suppliedDataTestId,
}: CardFrameProps<TData>) {
  const cardClassName = `ops-card ops-card--${variant} ${onClick ? "ops-card--clickable" : ""} ${className}`.trim();
  const cardStyle = disabledBgCard
    ? { background: "transparent", border: "none", boxShadow: "none", ...style }
    : style;
  const handleHover = onHover ? () => onHover(data) : undefined;
  const resolvedTestId = testId ?? suppliedTestId ?? suppliedDataTestId;
  const handleNestedCardKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!allowNestedInteractions || !onClick || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick(data);
    }
  };

  if (onClick && !allowNestedInteractions) {
    return (
      <OpsPressable
        type="button"
        className={cardClassName}
        style={{ display: "block", ...cardStyle }}
        aria-label={ariaLabel}
        data-testid={resolvedTestId}
        data-test-id={resolvedTestId}
        onClick={() => onClick(data)}
        onPointerEnter={handleHover}
      >
        {children}
      </OpsPressable>
    );
  }

  return (
    <article
      className={cardClassName}
      style={cardStyle}
      aria-label={ariaLabel}
      data-testid={resolvedTestId}
      data-test-id={resolvedTestId}
      tabIndex={onClick && allowNestedInteractions ? 0 : undefined}
      aria-keyshortcuts={onClick && allowNestedInteractions ? "Enter Space" : undefined}
      onClick={onClick ? () => onClick(data) : undefined}
      onPointerEnter={handleHover}
      onKeyDown={handleNestedCardKeyDown}
    >
      {children}
    </article>
  );
}

export type IconName =
  | "arrow-up-right"
  | "barcode"
  | "box"
  | "calendar"
  | "check"
  | "chevron-left"
  | "chevron-right"
  | "clock"
  | "currency"
  | "cube"
  | "globe"
  | "headset"
  | "mail"
  | "map-pin"
  | "package"
  | "palette"
  | "percent"
  | "phone"
  | "ruler"
  | "shirt"
  | "shield-check"
  | "spark"
  | "tag"
  | "trend"
  | "trash"
  | "user"
  | "weight";

export function Icon({
  name,
  size = 18,
}: {
  name: IconName;
  size?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    "arrow-up-right": <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
    barcode: <><path d="M4 5v14M7 5v14M10 5v14M14 5v14M17 5v14M20 5v14" /><path d="M2 8h2M20 16h2" /></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8" /><path d="M12 13v9" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    "chevron-left": <path d="m15 18-6-6 6-6" />,
    "chevron-right": <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    currency: <><circle cx="12" cy="12" r="9" /><path d="M15 8.5c-.7-.7-1.7-1-3-1-1.6 0-2.7.8-2.7 2s1 1.8 2.7 2.3 2.7 1.2 2.7 2.4-1.1 2.2-2.9 2.2c-1.2 0-2.4-.4-3.2-1.2M12 6v12" /></>,
    cube: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.5 7.5 4 7.5-4M12 12v9" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
    headset: <><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><path d="M4 13h3v6H6a2 2 0 0 1-2-2v-4ZM20 13h-3v6h1a2 2 0 0 0 2-2v-4Z" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    "map-pin": <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    package: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.5 7.5 4 7.5-4M12 12v9" /><path d="m8 5.2 8 4.4" /></>,
    palette: <><path d="M12 3a9 9 0 1 0 0 18h1.1a2 2 0 0 0 1.6-3.2 1.7 1.7 0 0 1 1.4-2.8H18a3 3 0 0 0 3-3c0-5-4-9-9-9Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="15" cy="8" r="1" /></>,
    percent: <><circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="18" r="2.2" /><path d="m19 5-14 14" /></>,
    phone: <path d="M7.2 3.5h2.6l1.3 4.1-1.8 1.8a14 14 0 0 0 5.3 5.3l1.8-1.8 4.1 1.3v2.6a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 5.2 5.7a2 2 0 0 1 2-2.2Z" />,
    ruler: <><path d="M4 4h16v16H4z" /><path d="M8 4v4m4-4v2m4-2v4m4-4v2M4 12h4m-4 4h2m-2 4h4" /></>,
    "shield-check": <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    shirt: <><path d="m8 4 4 2 4-2 5 3-3 5-2-1v9H8v-9l-2 1-3-5 5-3Z" /><path d="M10 5.2a2 2 0 0 0 4 0" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
    tag: <><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7.2-7.2a2 2 0 0 1 0-2.8L10.6 3.4H20v9.4Z" /><circle cx="15.5" cy="8.5" r="1" /></>,
    trend: <><path d="m3 17 6-6 4 4 8-9" /><path d="M15 6h6v6" /></>,
    trash: <><path d="M4 7h16" /><path d="M10 11v6m4-6v6" /><path d="m6 7 1 14h10l1-14" /><path d="M9 7V4h6v3" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    weight: <><path d="M6 7h12l2 14H4L6 7Z" /><path d="M9 7a3 3 0 1 1 6 0" /><path d="m12 11 2 3" /></>,
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <OpsText kind="inherit" component="span" className="ops-eyebrow">{children}</OpsText>;
}

export function Pill({
  children,
  tone = "neutral",
  dot = false,
  testId,
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "amber" | "red" | "blue" | "violet";
  dot?: boolean;
  testId?: string;
}) {
  return <OpsText kind="inherit" component="span" className={`ops-pill ops-pill--${tone}`} data-testid={testId} data-test-id={testId}>{dot && <span className="ops-pill__dot" />}{children}</OpsText>;
}

export function Avatar({ name, src, size = "normal" }: { name: string; src?: string; size?: "normal" | "small" }) {
  return (
    <span className={`ops-avatar ops-avatar--${size}`} aria-hidden="true">
      {src ? <img src={src} alt="" /> : getInitials(name)}
    </span>
  );
}

export function getStatusTone(status = ""): "neutral" | "green" | "amber" | "red" | "blue" | "violet" {
  const value = status.toLowerCase();
  if (/resolved|complete|available|in stock|confirmed|paid|shipped|healthy/.test(value)) return "green";
  if (/urgent|critical|out of stock|overdue|blocked/.test(value)) return "red";
  if (/waiting|low|restock|pending|medium/.test(value)) return "amber";
  if (/progress|scheduled|open|active|processing/.test(value)) return "blue";
  if (/high|vip|featured/.test(value)) return "violet";
  return "neutral";
}

export function ProductImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  return (
    <div className={`ops-product-image ${className}`.trim()}>
      {src ? <img src={src} alt={alt} /> : <span className="ops-product-image__fallback"><Icon name="cube" size={32} /></span>}
    </div>
  );
}
