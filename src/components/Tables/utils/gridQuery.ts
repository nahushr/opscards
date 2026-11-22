import { GridLogicOperator, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import type { SuperDataGridFilterGroup, SuperDataGridFilterModel, SuperDataGridFilterRule } from "../types";

/** Utilities for implementing local data sources or simulated server queries. Server-mode grids do not invoke these automatically. */
function readPath(row: GridValidRowModel, field: string): unknown {
  const read = (value: unknown, segments: string[]): unknown => {
    if (!segments.length) return value;
    if (Array.isArray(value)) return value.map(item => read(item, segments)).flat();
    if (typeof value !== "object" || value === null) return undefined;
    return read((value as Record<string, unknown>)[segments[0]], segments.slice(1));
  };
  return read(row, field.split("."));
}

function asText(value: unknown): string {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  if (Array.isArray(value)) return value.map(asText).join(" ");
  if (typeof value === "object" && value !== null) return Object.values(value as Record<string, unknown>).map(asText).join(" ");
  return value == null ? "" : String(value);
}

function compareValue(actual: unknown, operator: string, expected: unknown): boolean {
  const op = operator.toLowerCase();
  const actualText = asText(actual).toLowerCase();
  const expectedText = asText(expected).toLowerCase();
  if (op === "isempty") return actual == null || actualText.trim() === "";
  if (op === "isnotempty") return actual != null && actualText.trim() !== "";
  if (expected == null || expectedText === "") return true;

  const numericActual = Number(actual);
  const numericExpected = Number(expected);
  if (!Number.isNaN(numericActual) && !Number.isNaN(numericExpected) && /^(=|!=|>|>=|<|<=)$/.test(operator)) {
    if (operator === "=") return numericActual === numericExpected;
    if (operator === "!=") return numericActual !== numericExpected;
    if (operator === ">") return numericActual > numericExpected;
    if (operator === ">=") return numericActual >= numericExpected;
    if (operator === "<") return numericActual < numericExpected;
    return numericActual <= numericExpected;
  }
  if (["isanyof", "isoneof", "isnotoneof", "containsoneof"].includes(op)) {
    const candidates = (Array.isArray(expected) ? expected : expectedText.split(";")).map((item) => asText(item).trim().toLowerCase()).filter(Boolean);
    const actualValues = (Array.isArray(actual) ? actual : [actual]).map(item => asText(item).trim().toLowerCase());
    const found = candidates.some(item => actualValues.some(value => op === "containsoneof" ? value.includes(item) : value === item));
    return op === "isnotoneof" ? !found : found;
  }
  if (op === "equals" || op === "is" || op === "=") return Array.isArray(actual) ? actual.some(value => asText(value).toLowerCase() === expectedText) : actualText === expectedText;
  if (op === "not" || op === "!=") return Array.isArray(actual) ? actual.every(value => asText(value).toLowerCase() !== expectedText) : actualText !== expectedText;
  if (op === "startswith") return actualText.startsWith(expectedText);
  if (op === "endswith") return actualText.endsWith(expectedText);
  if (op === "after" || op === "onorafter" || op === "before" || op === "onorbefore") {
    const left = new Date(asText(actual)).getTime();
    const right = new Date(asText(expected)).getTime();
    if (Number.isNaN(left) || Number.isNaN(right)) return false;
    if (op === "after") return left > right;
    if (op === "onorafter") return left >= right;
    if (op === "before") return left < right;
    return left <= right;
  }
  return actualText.includes(expectedText);
}

function matchesRule(row: GridValidRowModel, rule: SuperDataGridFilterRule): boolean {
  return compareValue(readPath(row, rule.field), rule.operator, rule.value);
}

function matchesGroup(row: GridValidRowModel, group: SuperDataGridFilterGroup): boolean {
  if (group.rules.length === 0) return true;
  const matches = group.rules.map((rule) => "rules" in rule ? matchesGroup(row, rule) : matchesRule(row, rule));
  return group.combinator === "or" ? matches.some(Boolean) : matches.every(Boolean);
}

export function filterGridRows(rows: GridValidRowModel[], model: SuperDataGridFilterModel): GridValidRowModel[] {
  if (model.filterQuery) return rows.filter((row) => matchesGroup(row, model.filterQuery!));
  const active = model.items.filter((item) => item.field && item.operator);
  if (active.length === 0) return rows;
  return rows.filter((row) => {
    const checks = active.map((item) => compareValue(readPath(row, item.field), item.operator, item.value));
    return model.logicOperator === GridLogicOperator.Or ? checks.some(Boolean) : checks.every(Boolean);
  });
}

export function sortGridRows(rows: GridValidRowModel[], model: GridSortModel): GridValidRowModel[] {
  if (model.length === 0) return rows;
  const [{ field, sort }] = model;
  if (!sort) return rows;
  return [...rows].sort((left, right) => {
    const a = readPath(left, field);
    const b = readPath(right, field);
    const aNumber = Number(a);
    const bNumber = Number(b);
    const order = a != null && b != null && !Number.isNaN(aNumber) && !Number.isNaN(bNumber)
      ? aNumber - bNumber
      : asText(a).localeCompare(asText(b), undefined, { numeric: true, sensitivity: "base" });
    return sort === "asc" ? order : -order;
  });
}

