import type React from "react";
import type { GridValidRowModel } from "@mui/x-data-grid";
import { GridIdentifierListCell, type GridIdentifierListLabels } from "./GridIdentifierListCell";

export interface GridExternalIdentifierSource {
  /** Row property that contains an external identifier. */
  field: string;
  /** Provider name shown beside the identifier. */
  label: string;
}

export interface GridExternalIdentifiersCellOptions {
  /** Compact label displayed in the grid cell trigger. */
  triggerLabel: string;
  /** Caller-owned display copy and accessibility templates for the identifier popup. */
  listLabels: GridIdentifierListLabels;
  /** Optional title and supporting text displayed above the identifiers. */
  title?: string;
  subtitle?: string;
  emptyText?: string;
  /** Row field containing the identifier list. Defaults to `externalIds`. */
  field?: string;
  /** Optional legacy/provider fields used when the identifier list is empty. */
  sources?: readonly GridExternalIdentifierSource[];
}

export interface GridExternalIdentifiersCellProps extends GridExternalIdentifiersCellOptions {
  /** Grid record used to read `field` and any configured `sources`. */
  row?: GridValidRowModel;
  /** Direct identifier list override. */
  values?: readonly unknown[];
  /** Direct grid-cell value override; accepts a scalar, array, or provider/value records. */
  value?: unknown;
  /** Opens the popup on mount, useful for component showcases. */
  defaultOpen?: boolean;
  /** Accessible name for the count trigger. */
  ariaLabel?: string;
  className?: string;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function parseIdentifier(value: unknown): string | undefined {
  if (typeof value === "string" || typeof value === "number") {
    const normalized = String(value).trim();
    return normalized || undefined;
  }

  const item = asRecord(value);
  if (!item) return undefined;
  const identifier = item.id ?? item.externalId ?? item.identifier ?? item.value;
  if (identifier == null || String(identifier).trim() === "") return undefined;

  const providerValue = item.provider ?? item.service ?? item.system ?? item.label;
  const provider = typeof providerValue === "string" && providerValue.trim()
    ? providerValue.split(":", 1)[0].trim()
    : "";
  return provider ? `${provider}: ${String(identifier).trim()}` : String(identifier).trim();
}

function parseIdentifierList(value: unknown): string[] {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  return values.flatMap((item) => {
    const identifier = parseIdentifier(item);
    return identifier ? [identifier] : [];
  });
}

function fallbackIdentifiers(
  row: Readonly<Record<string, unknown>> | undefined,
  sources?: readonly GridExternalIdentifierSource[],
): string[] {
  if (!row) return [];
  return (sources ?? []).flatMap(({ field, label }) => {
    const value = row[field];
    if (value == null || String(value).trim() === "") return [];
    return [`${label}: ${String(value).trim()}`];
  });
}

/** Resolves external IDs from a row and falls back to configured provider fields when needed. */
export function getGridExternalIdentifierValues(
  row: GridValidRowModel,
  options: Pick<GridExternalIdentifiersCellOptions, "field" | "sources"> = {},
): string[] {
  const record = row as Record<string, unknown>;
  const values = parseIdentifierList(record[options.field ?? "externalIds"]);
  return values.length ? values : fallbackIdentifiers(record, options.sources);
}

/** Searchable text for a grid column that displays the external-identifier popup. */
export function getGridExternalIdentifierSearchValue(
  row: GridValidRowModel,
  options: Pick<GridExternalIdentifiersCellOptions, "field" | "sources"> = {},
): string {
  return getGridExternalIdentifierValues(row, options).join(" ");
}

/** Compact provider-aware external-ID counter that opens a scrollable identifier popup. */
export function GridExternalIdentifiersCell({
  triggerLabel,
  listLabels,
  title,
  subtitle,
  emptyText,
  field = "externalIds",
  sources,
  row,
  values,
  value,
  defaultOpen,
  ariaLabel,
  className,
}: Readonly<GridExternalIdentifiersCellProps>): React.JSX.Element {
  const record = row as Record<string, unknown> | undefined;
  const directValue = values !== undefined ? values : value;
  const parsedDirectValue = directValue !== undefined ? parseIdentifierList(directValue) : [];
  const identifiers = directValue !== undefined
    ? parsedDirectValue.length ? parsedDirectValue : fallbackIdentifiers(record, sources)
    : row ? getGridExternalIdentifierValues(row, { field, sources }) : [];

  return (
    <GridIdentifierListCell
      ariaLabel={ariaLabel}
      className={className}
      defaultOpen={defaultOpen}
      emptyText={emptyText}
      label={triggerLabel}
      labels={listLabels}
      subtitle={subtitle}
      title={title}
      values={identifiers}
    />
  );
}

export default GridExternalIdentifiersCell;
