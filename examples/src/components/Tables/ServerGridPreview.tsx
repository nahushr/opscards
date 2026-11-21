import { useEffect, useState, type ComponentType } from "react";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import { GridActionButton, OpsText, toast, type EntityGridProps, type SuperDataGridFilterGroup, type SuperDataGridFilterModel, type SuperDataGridFilterRule } from "@simplishelf/opscards";
import { tableGridLabels, tableGridPreviewLabels } from "./data";
import { sampleProductImageGalleryLabels } from "../Product/data";

interface ServerGridPreviewProps {
  gridName: string;
  Grid: ComponentType<EntityGridProps>;
  rows: GridValidRowModel[];
  labels: typeof tableGridLabels;
  imageGalleryLabels: typeof sampleProductImageGalleryLabels;
  copy: typeof tableGridPreviewLabels;
  responseDelayMs: number;
  selectors?: boolean;
}

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

function readPath(row: GridValidRowModel, field: string): unknown {
  return field.split(".").reduce<unknown>((value, segment) => {
    if (typeof value !== "object" || value === null) return undefined;
    return (value as Record<string, unknown>)[segment];
  }, row);
}

function asText(value: unknown): string {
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
    const found = candidates.some((item) => actualText.includes(item));
    return op === "isnotoneof" ? !found : found;
  }
  if (op === "equals" || op === "is" || op === "=") return actualText === expectedText;
  if (op === "not" || op === "!=") return actualText !== expectedText;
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

function applyFilters(rows: GridValidRowModel[], model: SuperDataGridFilterModel): GridValidRowModel[] {
  if (model.filterQuery) return rows.filter((row) => matchesGroup(row, model.filterQuery!));
  const active = model.items.filter((item) => item.field && item.operator);
  if (active.length === 0) return rows;
  return rows.filter((row) => {
    const checks = active.map((item) => compareValue(readPath(row, item.field), item.operator, item.value));
    return model.logicOperator === GridLogicOperator.Or ? checks.some(Boolean) : checks.every(Boolean);
  });
}

function sortRows(rows: GridValidRowModel[], model: GridSortModel): GridValidRowModel[] {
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

/** Demonstrates the same controlled request/response loop used by an API-backed table. */
export function ServerGridPreview({ gridName, Grid, rows: sourceRows, labels, imageGalleryLabels, copy, responseDelayMs, selectors = false }: ServerGridPreviewProps) {
  const [page, setPage] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [pageRows, setPageRows] = useState<GridValidRowModel[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => {
      const filtered = applyFilters(sourceRows, filterModel);
      const sorted = sortRows(filtered, sortModel);
      setRowCount(sorted.length);
      setPageRows(sorted.slice(page.page * page.pageSize, (page.page + 1) * page.pageSize));
      setLoading(false);
    }, responseDelayMs);
    return () => window.clearTimeout(timer);
  }, [filterModel, page, sortModel, sourceRows, responseDelayMs]);

  const entityName = gridName.toLowerCase();
  const actionLabels = {
    entity: gridName,
  };

  const actions = (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <GridActionButton appearance="primary" size="small" onClick={() => toast.info(interpolate(copy.addToastTemplate, actionLabels))}>{interpolate(copy.addActionTemplate, actionLabels)}</GridActionButton>
      <GridActionButton appearance="secondary" size="small" onClick={() => toast.info(interpolate(copy.importToastTemplate, actionLabels))}>{copy.importAction}</GridActionButton>
    </div>
  );

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
        <OpsText kind="secondary">{interpolate(copy.requestDescriptionTemplate, { records: String(sourceRows.length), delay: String(responseDelayMs) })}</OpsText>
        <OpsText kind="secondary">{selectors ? copy.selectorsEnabled : copy.selectorsDisabled}</OpsText>
      </div>
      <Grid
        rows={pageRows}
        labels={labels}
        imageGalleryLabels={imageGalleryLabels}
        totalCount={rowCount}
        loading={loading}
        filterMode="server"
        paginationMode="server"
        sortingMode="server"
        filterModel={filterModel}
        onFilterModelChange={(nextModel) => {
          setFilterModel(nextModel);
          setPage((current) => ({ ...current, page: 0 }));
        }}
        paginationModel={page}
        onPaginationModelChange={setPage}
        sortModel={sortModel}
        onSortModelChange={(nextModel) => {
          setSortModel(nextModel);
          setPage((current) => ({ ...current, page: 0 }));
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection={selectors}
        gridKey={`tables-showcase-${entityName.replace(/\s+/g, "-")}`}
        gridPreferenceDefaultPageSize={5}
        cardHeaderActions={actions}
        minHeight={440}
        height={500}
        onAction={() => toast.info(interpolate(copy.rowActionToastTemplate, actionLabels))}
      />
    </div>
  );
}
