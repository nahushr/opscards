import { GridLogicOperator, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  sortGridRows,
  type SuperDataGridDataRequest,
  type SuperDataGridDataResponse,
  type SuperDataGridEndpoints,
  type SuperDataGridFilterGroup,
  type SuperDataGridFilterModel,
  type SuperDataGridFilterRule,
  type SuperDataGridSaveViewPayload,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import rawViewsData from "../data/views.json";

/**
 * Pattern for mapping UI DataGrid column names (e.g. `productDetails`, `locationName`, `paymentDetails`)
 * to canonical database columns/SQL paths and JSON record property paths.
 */
export interface DbColumnMapping {
  /** Underlying SQL/NoSQL database column name (e.g. `products.title`, `payments.payment_gateway`). */
  dbColumn: string;
  /** Candidate dot-paths on row JSON payloads to evaluate during mock filtering. */
  recordPaths: readonly string[];
  /** Default data type for coercion during mock evaluation and SQL operator formatting. */
  type?: "string" | "number" | "boolean" | "date";
}

export type DbColumnMappingTable = Readonly<Record<string, DbColumnMapping>>;

export interface ServerViewQueryNode {
  id?: string;
  field?: string;
  operator?: string;
  value?: unknown;
  combinator?: "and" | "or" | string;
  rules?: ServerViewQueryNode[];
}

/** Server view schema stored in `examples/src/data/views.json`. */
export interface ServerViewRecord {
  id: string | number;
  gridType: string;
  name: string;
  description?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  query: {
    combinator: "and" | "or" | string;
    rules: ServerViewQueryNode[];
  };
  createdUser?: string;
  createdAt?: string;
  modifiedUser?: string;
  updatedAt?: string;
}

export interface TranslatedDbFilterClause {
  uiField: string;
  dbColumn: string;
  operator: string;
  value: unknown;
  sqlFragment: string;
}

export interface TranslatedDbQuery {
  logicOperator: "AND" | "OR";
  whereClause: string;
  params: Record<string, unknown>;
  clauses: TranslatedDbFilterClause[];
}

const allServerViews = rawViewsData as ServerViewRecord[];

const toGridOperator = (operator?: string): string => {
  switch (operator) {
    case "isAfter": return "after";
    case "isOnOrAfter": return "onOrAfter";
    case "isBefore": return "before";
    case "isOnOrBefore": return "onOrBefore";
    case "isNot": return "not";
    case "isOneOf": return "isAnyOf";
    default: return operator ?? "contains";
  }
};

const toQueryOperator = (operator?: string): string => {
  switch (operator) {
    case "after": return "isAfter";
    case "onOrAfter": return "isOnOrAfter";
    case "before": return "isBefore";
    case "onOrBefore": return "isOnOrBefore";
    case "not": return "isNot";
    case "isAnyOf": return "isOneOf";
    default: return operator ?? "contains";
  }
};

/** Converts a persisted `views.json` record (nested React Query Builder format) into `SuperDataGridView`. */
export function serverViewToSuperDataGridView(view: ServerViewRecord): SuperDataGridView {
  const items: Array<{ id?: string; field: string; operator: string; value?: unknown }> = [];

  const visit = (
    node: { combinator?: string; rules?: ServerViewQueryNode[] },
    path: string,
  ): SuperDataGridFilterGroup => {
    const rules: Array<SuperDataGridFilterGroup | SuperDataGridFilterRule> = [];
    (node.rules ?? []).forEach((entry, index) => {
      const entryPath = `${path}.${index}`;
      if (Array.isArray(entry.rules)) {
        rules.push(visit(entry, entryPath));
      } else if (entry.field) {
        const id = entry.id && entry.id.length > 0 ? entry.id : entryPath;
        const operator = toGridOperator(entry.operator);
        items.push({ id, field: entry.field, operator, value: entry.value });
        rules.push({ id, field: entry.field, operator, value: entry.value });
      }
    });
    return {
      id: path,
      combinator: String(node.combinator ?? "and").toLowerCase() === "or" ? "or" : "and",
      rules,
    };
  };

  const filterQuery = visit(view.query ?? { combinator: "and", rules: [] }, "root");
  const rootCombinator =
    String(view.query?.combinator ?? "and").toLowerCase() === "or"
      ? GridLogicOperator.Or
      : GridLogicOperator.And;

  return {
    id: String(view.id),
    name: view.name,
    ...(view.description ? { notes: view.description } : {}),
    filterModel: {
      items,
      logicOperator: rootCombinator,
      ...(filterQuery.rules.length > 0 ? { filterQuery } : {}),
    },
  };
}

/** Converts a `SuperDataGridFilterModel` back to React Query Builder `query` JSON for API POST requests. */
export function filterModelToServerQuery(
  filterModel: SuperDataGridFilterModel | null | undefined,
): ServerViewRecord["query"] {
  if (filterModel?.filterQuery) {
    const convertGroup = (group: SuperDataGridFilterGroup): ServerViewRecord["query"] => ({
      combinator: group.combinator === "or" ? "or" : "and",
      rules: group.rules.map((entry) =>
        "rules" in entry
          ? convertGroup(entry)
          : {
              ...(entry.id != null ? { id: String(entry.id) } : {}),
              field: entry.field,
              operator: toQueryOperator(entry.operator),
              value: entry.value ?? "",
            },
      ),
    });
    return convertGroup(filterModel.filterQuery);
  }
  return {
    combinator: filterModel?.logicOperator === GridLogicOperator.Or ? "or" : "and",
    rules: (filterModel?.items ?? []).map((item) => ({
      ...(item.id != null ? { id: String(item.id) } : {}),
      field: item.field,
      operator: toQueryOperator(item.operator),
      value: item.value ?? "",
    })),
  };
}

/** Loads active views for a specific `gridType` from `examples/src/data/views.json`. */
export function getInitialViewsForGridType(gridType: string): SuperDataGridView[] {
  return allServerViews
    .filter((v) => v.gridType === gridType && v.isActive !== false && !v.isDeleted)
    .map(serverViewToSuperDataGridView);
}

/** Recursively collects all defined leaf values at a dot-path, traversing nested arrays cleanly. */
export function getValuesByDotPath(obj: unknown, path: string): unknown[] {
  if (!path) return [];
  const segments = path.split(".");

  const walk = (curr: unknown, idx: number): unknown[] => {
    if (curr === undefined || curr === null) return [];
    if (Array.isArray(curr)) {
      return curr.flatMap((item) => walk(item, idx));
    }
    if (idx >= segments.length) return [curr];
    if (typeof curr !== "object") return [];
    const next = (curr as Record<string, unknown>)[segments[idx]];
    return walk(next, idx + 1);
  };

  return walk(obj, 0).filter((v) => v !== undefined && v !== null);
}

function asComparableText(value: unknown): string {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  if (Array.isArray(value)) return value.map(asComparableText).filter(Boolean).join(" ");
  if (typeof value === "object" && value !== null) {
    return Object.values(value as Record<string, unknown>).map(asComparableText).filter(Boolean).join(" ");
  }
  return value == null ? "" : String(value);
}

function parseTimestamp(value: unknown): number | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value === "string" && value.trim()) {
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? null : ms;
  }
  return null;
}

/**
 * Converts a UI `SuperDataGridFilterModel` (including nested `filterQuery` groups)
 * into canonical database column filters & SQL preview using `DbColumnMappingTable`.
 */
export function translateFilterModelToDbQuery(
  filterModel: SuperDataGridFilterModel | null | undefined,
  columnDbMap: DbColumnMappingTable,
): TranslatedDbQuery {
  const logicOperator: "AND" | "OR" =
    (filterModel?.filterQuery?.combinator ?? "").toLowerCase() === "or" ||
    filterModel?.logicOperator === GridLogicOperator.Or
      ? "OR"
      : "AND";
  const params: Record<string, unknown> = {};
  const clauses: TranslatedDbFilterClause[] = [];
  let seq = 0;

  const translateRule = (rule: { field?: string; operator?: string; value?: unknown }): string | null => {
    if (!rule.field || !rule.operator) return null;
    const mapping = columnDbMap[rule.field];
    const dbColumn = mapping?.dbColumn ?? rule.field.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
    const paramKey = `p_${seq++}_${dbColumn.replace(/[^a-zA-Z0-9_]/g, "_")}`;
    params[paramKey] = rule.value;

    const sqlOp =
      rule.operator === "equals" || rule.operator === "=" || rule.operator === "is"
        ? "="
        : rule.operator === "contains" || rule.operator === "startsWith" || rule.operator === "endsWith"
          ? "ILIKE"
          : rule.operator === "greaterThan" || rule.operator === ">" || rule.operator === "after" || rule.operator === "isAfter"
            ? ">"
            : rule.operator === "greaterThanOrEqual" || rule.operator === ">=" || rule.operator === "onOrAfter" || rule.operator === "isOnOrAfter"
              ? ">="
              : rule.operator === "lessThan" || rule.operator === "<" || rule.operator === "before" || rule.operator === "isBefore"
                ? "<"
                : rule.operator === "lessThanOrEqual" || rule.operator === "<=" || rule.operator === "onOrBefore" || rule.operator === "isOnOrBefore"
                  ? "<="
                  : rule.operator === "notEquals" || rule.operator === "!=" || rule.operator === "not" || rule.operator === "isNot"
                    ? "<>"
                    : rule.operator;

    const sqlFragment = `${dbColumn} ${sqlOp} :${paramKey}`;
    clauses.push({
      uiField: rule.field,
      dbColumn,
      operator: rule.operator,
      value: rule.value,
      sqlFragment,
    });
    return sqlFragment;
  };

  const translateGroup = (group: SuperDataGridFilterGroup): string => {
    const op = group.combinator === "or" ? " OR " : " AND ";
    const parts = group.rules
      .map((entry) => ("rules" in entry ? `(${translateGroup(entry)})` : translateRule(entry)))
      .filter((s): s is string => Boolean(s && s !== "()"));
    return parts.join(op);
  };

  let whereClause = "1 = 1";
  if (filterModel?.filterQuery?.rules?.length) {
    whereClause = translateGroup(filterModel.filterQuery) || "1 = 1";
  } else if (filterModel?.items?.length) {
    const parts = filterModel.items.map(translateRule).filter((s): s is string => Boolean(s));
    if (parts.length) whereClause = parts.join(` ${logicOperator} `);
  }

  return { logicOperator, whereClause, params, clauses };
}

/** Evaluates a single rule against raw candidate values (supports BaseFilterQueryBuilder operators). */
export function evaluateValuesAgainstOperator(
  values: readonly unknown[],
  operator: string | undefined,
  target: unknown,
  fieldType?: DbColumnMapping["type"],
): boolean {
  const op = String(operator ?? "contains").toLowerCase();

  if (op === "isempty" || op === "is_empty") {
    return values.length === 0 || values.every((v) => asComparableText(v).trim() === "");
  }
  if (op === "isnotempty" || op === "is_not_empty") {
    return values.some((v) => asComparableText(v).trim() !== "");
  }
  if (target === undefined || target === null || target === "") return true;

  const targetStr = asComparableText(target).trim().toLowerCase();
  const targetNum = Number(target);
  const targetMs = parseTimestamp(target);

  if (["isoneof", "isanyof", "isnotoneof", "containsoneof"].includes(op)) {
    const candidates = (Array.isArray(target) ? target : targetStr.split(/[;,]/))
      .map((item) => asComparableText(item).trim().toLowerCase())
      .filter(Boolean);
    if (candidates.length === 0) return true;
    const flatActuals = values.map((v) => asComparableText(v).trim().toLowerCase());
    const found = candidates.some((c) =>
      flatActuals.some((a) => (op === "containsoneof" ? a.includes(c) : a === c)),
    );
    return op === "isnotoneof" ? !found : found;
  }

  if (op === "greaterthan" || op === ">" || op === "gt" || op === "after" || op === "isafter") {
    if (fieldType === "date" || (op.includes("after") && targetMs !== null)) {
      return targetMs !== null && values.some((v) => {
        const ms = parseTimestamp(v);
        return ms !== null && ms > targetMs;
      });
    }
    return Number.isFinite(targetNum) && values.some((v) => Number.isFinite(Number(v)) && Number(v) > targetNum);
  }
  if (op === "lessthan" || op === "<" || op === "lt" || op === "before" || op === "isbefore") {
    if (fieldType === "date" || (op.includes("before") && targetMs !== null)) {
      return targetMs !== null && values.some((v) => {
        const ms = parseTimestamp(v);
        return ms !== null && ms < targetMs;
      });
    }
    return Number.isFinite(targetNum) && values.some((v) => Number.isFinite(Number(v)) && Number(v) < targetNum);
  }
  if (op === "greaterthanorequal" || op === ">=" || op === "gte" || op === "onorafter" || op === "isonorafter") {
    if (fieldType === "date" || (op.includes("after") && targetMs !== null)) {
      return targetMs !== null && values.some((v) => {
        const ms = parseTimestamp(v);
        return ms !== null && ms >= targetMs;
      });
    }
    return Number.isFinite(targetNum) && values.some((v) => Number.isFinite(Number(v)) && Number(v) >= targetNum);
  }
  if (op === "lessthanorequal" || op === "<=" || op === "lte" || op === "onorbefore" || op === "isonorbefore") {
    if (fieldType === "date" || (op.includes("before") && targetMs !== null)) {
      return targetMs !== null && values.some((v) => {
        const ms = parseTimestamp(v);
        return ms !== null && ms <= targetMs;
      });
    }
    return Number.isFinite(targetNum) && values.some((v) => Number.isFinite(Number(v)) && Number(v) <= targetNum);
  }

  if (op === "equals" || op === "=" || op === "eq" || op === "is") {
    return values.some((v) => {
      if (typeof v === "boolean" || typeof target === "boolean") {
        return String(Boolean(v === true || String(v).toLowerCase() === "true")) ===
          String(Boolean(target === true || targetStr === "true"));
      }
      if (fieldType === "number" && Number.isFinite(targetNum) && Number.isFinite(Number(v))) {
        return Number(v) === targetNum;
      }
      return asComparableText(v).trim().toLowerCase() === targetStr;
    });
  }

  if (op === "notequals" || op === "!=" || op === "neq" || op === "not" || op === "isnot") {
    return values.every((v) => {
      if (typeof v === "boolean" || typeof target === "boolean") {
        return String(Boolean(v === true || String(v).toLowerCase() === "true")) !==
          String(Boolean(target === true || targetStr === "true"));
      }
      if (fieldType === "number" && Number.isFinite(targetNum) && Number.isFinite(Number(v))) {
        return Number(v) !== targetNum;
      }
      return asComparableText(v).trim().toLowerCase() !== targetStr;
    });
  }

  if (op === "startswith") {
    return values.some((v) => asComparableText(v).toLowerCase().startsWith(targetStr));
  }
  if (op === "endswith") {
    return values.some((v) => asComparableText(v).toLowerCase().endsWith(targetStr));
  }
  // Default "contains"
  return values.some((v) => asComparableText(v).toLowerCase().includes(targetStr));
}

export function matchesRuleWithDbMap(
  row: Record<string, unknown>,
  rule: { field?: string; operator?: string; value?: unknown },
  columnDbMap: DbColumnMappingTable,
): boolean {
  const field = rule.field ?? "";
  const mapping = columnDbMap[field];
  const candidatePaths = mapping?.recordPaths?.length ? mapping.recordPaths : [field];
  const values = candidatePaths.flatMap((p) => getValuesByDotPath(row, p));
  return evaluateValuesAgainstOperator(values, rule.operator, rule.value, mapping?.type);
}

/** Recursively evaluates a `SuperDataGridFilterModel` (supporting both nested `filterQuery` and flat `items`). */
export function evaluateFilterModelWithDbMap(
  row: Record<string, unknown>,
  filterModel: SuperDataGridFilterModel | null | undefined,
  columnDbMap: DbColumnMappingTable,
  customRuleMatcher?: (
    row: Record<string, unknown>,
    rule: { field?: string; operator?: string; value?: unknown },
  ) => boolean | undefined,
): boolean {
  const evalRule = (rule: { field?: string; operator?: string; value?: unknown }): boolean => {
    const custom = customRuleMatcher?.(row, rule);
    if (typeof custom === "boolean") return custom;
    return matchesRuleWithDbMap(row, rule, columnDbMap);
  };

  if (filterModel?.filterQuery) {
    const evalGroup = (group: SuperDataGridFilterGroup): boolean => {
      if (!group.rules.length) return true;
      const results = group.rules.map((entry) =>
        "rules" in entry ? evalGroup(entry) : evalRule(entry),
      );
      return group.combinator === "or" ? results.some(Boolean) : results.every(Boolean);
    };
    return evalGroup(filterModel.filterQuery);
  }

  const items = filterModel?.items?.filter((item) => item.field && item.operator) ?? [];
  if (!items.length) return true;
  const isOr = filterModel?.logicOperator === GridLogicOperator.Or;
  return isOr ? items.some(evalRule) : items.every(evalRule);
}

export interface MockEntityGridServiceConfig<Row extends GridValidRowModel = GridValidRowModel> {
  entityName: string;
  /** Key in `examples/src/data/views.json` (`gridType`) used to seed views automatically. Defaults to `entityName`. */
  gridType?: string;
  initialRows: readonly Row[];
  initialViews?: readonly SuperDataGridView[];
  columnDbMap: DbColumnMappingTable;
  delayMs?: number;
  /** Optional entity-specific filter evaluator (e.g., ProductGrid's variant-scoped QueryBuilder parity). */
  customFilterRows?: (
    rows: readonly Row[],
    filterModel: SuperDataGridFilterModel,
    columnDbMap: DbColumnMappingTable,
  ) => Row[];
  onQueryLog?: (info: {
    entityName: string;
    viewId: string | null;
    ignoredAdHocFilter: boolean;
    translatedQuery: TranslatedDbQuery;
    page: number;
    pageSize: number;
    totalCount: number;
  }) => void;
}

export interface MockEntityGridService<Row extends GridValidRowModel = GridValidRowModel> {
  entityName: string;
  gridType: string;
  columnDbMap: DbColumnMappingTable;
  getViews: () => Promise<SuperDataGridView[]>;
  getInitialViews: () => SuperDataGridView[];
  addEditView: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView: (viewId: string) => Promise<void>;
  fetchData: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<Row> & {
    translatedQuery: TranslatedDbQuery;
    appliedViewId: string | null;
  }>;
  endpoints: SuperDataGridEndpoints<Row>;
  getAllRowsSnapshot: () => Row[];
  appendRows: (rows: readonly Row[]) => number;
  replaceRows: (rows: readonly Row[]) => number;
}

/**
 * Factory creating a realistic mock server service with View CRUD endpoints (`getViews`, `addEditView`,
 * `deleteView` backed by `views.json`), database column translation, nested AND/OR group evaluation,
 * pagination, and strict `viewId` precedence.
 */
export function createMockEntityGridService<Row extends GridValidRowModel = GridValidRowModel>(
  config: MockEntityGridServiceConfig<Row>,
): MockEntityGridService<Row> {
  let serviceRows: Row[] = [...config.initialRows];
  const gridType = config.gridType ?? config.entityName;
  const seededViews =
    config.initialViews !== undefined
      ? config.initialViews
      : getInitialViewsForGridType(gridType);

  let savedViews: SuperDataGridView[] = seededViews.map((view) => ({
    ...view,
    filterModel: {
      ...view.filterModel,
      items: view.filterModel.items.map((item) => ({ ...item })),
    },
  }));
  let viewSeq = 1;
  const delayMs = config.delayMs ?? 120;
  const wait = () => new Promise((resolve) => setTimeout(resolve, delayMs));

  const getViews = async (): Promise<SuperDataGridView[]> => {
    await wait();
    return savedViews.map((v) => ({ ...v }));
  };

  const addEditView = async (payload: SuperDataGridSaveViewPayload): Promise<SuperDataGridView> => {
    await wait();
    const clonedFilterModel: SuperDataGridFilterModel = {
      ...payload.filterModel,
      items: payload.filterModel.items.map((item) => ({ ...item })),
    };

    if (payload.viewId) {
      const idx = savedViews.findIndex((v) => v.id === payload.viewId);
      const updated: SuperDataGridView = {
        id: payload.viewId,
        name: payload.name,
        ...(payload.notes ? { notes: payload.notes } : {}),
        filterModel: clonedFilterModel,
      };
      savedViews =
        idx >= 0
          ? savedViews.map((v, i) => (i === idx ? updated : v))
          : [...savedViews, updated];
      return updated;
    }

    const created: SuperDataGridView = {
      id: `${config.entityName}-view-${Date.now()}-${viewSeq++}`,
      name: payload.name,
      ...(payload.notes ? { notes: payload.notes } : {}),
      filterModel: clonedFilterModel,
    };
    savedViews = [...savedViews, created];
    return created;
  };

  const deleteView = async (viewId: string): Promise<void> => {
    await wait();
    savedViews = savedViews.filter((v) => v.id !== viewId);
  };

  const fetchData = async (request: SuperDataGridDataRequest) => {
    await wait();
    const page = Math.max(0, Number(request.page) || 0);
    const pageSize = Math.max(1, Math.min(500, Number(request.pageSize) || 10));
    const includeDeleted = Boolean(request.includeDeleted);
    const activeView = request.viewId
      ? savedViews.find((v) => v.id === request.viewId) ?? null
      : null;

    const ignoredAdHocFilter = Boolean(request.viewId && request.filterModel?.items?.length);
    const effectiveFilterModel = request.viewId
      ? activeView?.filterModel ?? null
      : request.filterModel ?? null;

    const translatedQuery = translateFilterModelToDbQuery(effectiveFilterModel, config.columnDbMap);

    let working = serviceRows.filter((row) => includeDeleted || !row.isDeleted);

    if (effectiveFilterModel && (effectiveFilterModel.filterQuery?.rules?.length || effectiveFilterModel.items?.length)) {
      if (config.customFilterRows) {
        working = config.customFilterRows(working, effectiveFilterModel, config.columnDbMap);
      } else {
        working = working.filter((row) =>
          evaluateFilterModelWithDbMap(row as Record<string, unknown>, effectiveFilterModel, config.columnDbMap),
        );
      }
    }

    if (request.sortModel?.length) {
      working = sortGridRows(working, request.sortModel as GridSortModel) as Row[];
    }

    const offset = page * pageSize;
    const rows = working.slice(offset, offset + pageSize);

    config.onQueryLog?.({
      entityName: config.entityName,
      viewId: request.viewId ?? null,
      ignoredAdHocFilter,
      translatedQuery,
      page,
      pageSize,
      totalCount: working.length,
    });

    return {
      rows,
      rowCount: working.length,
      translatedQuery,
      appliedViewId: activeView?.id ?? request.viewId ?? null,
    };
  };

  const getInitialViews = (): SuperDataGridView[] => savedViews.map((v) => ({ ...v }));
  const appendRows = (rows: readonly Row[]): number => {
    const knownIds = new Set(serviceRows.map((row) => String(row.id)));
    const additions = rows.filter((row) => {
      const id = String(row.id);
      if (knownIds.has(id)) return false;
      knownIds.add(id);
      return true;
    });
    serviceRows = [...serviceRows, ...additions];
    return additions.length;
  };

  const replaceRows = (rows: readonly Row[]): number => {
    serviceRows = [...rows];
    return serviceRows.length;
  };

  return {
    entityName: config.entityName,
    gridType,
    columnDbMap: config.columnDbMap,
    getViews,
    getInitialViews,
    addEditView,
    deleteView,
    fetchData,
    endpoints: {
      fetchData,
      getViews,
      addEditView,
      deleteView,
    },
    getAllRowsSnapshot: () => [...serviceRows],
    appendRows,
    replaceRows,
  };
}
