import { GridLogicOperator, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  filterGridRows,
  sortGridRows,
  type SuperDataGridDataRequest,
  type SuperDataGridDataResponse,
  type SuperDataGridEndpoints,
  type SuperDataGridFilterModel,
  type SuperDataGridFilterRule,
  type SuperDataGridSaveViewPayload,
  type SuperDataGridView,
} from "@simplishelf/opscards";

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

function getByDotPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((curr, segment) => {
    if (curr == null || typeof curr !== "object") return undefined;
    return (curr as Record<string, unknown>)[segment];
  }, obj);
}

/**
 * Converts a UI `SuperDataGridFilterModel` into canonical database column filters & SQL preview
 * using an entity's `DbColumnMappingTable`.
 */
export function translateFilterModelToDbQuery(
  filterModel: SuperDataGridFilterModel | null | undefined,
  columnDbMap: DbColumnMappingTable,
): TranslatedDbQuery {
  const items = filterModel?.items ?? [];
  const logicOperator: "AND" | "OR" =
    filterModel?.logicOperator === GridLogicOperator.Or ? "OR" : "AND";
  const params: Record<string, unknown> = {};
  const clauses: TranslatedDbFilterClause[] = [];

  items.forEach((item, index) => {
    if (!item.field || !item.operator) return;
    const mapping = columnDbMap[item.field];
    const dbColumn = mapping?.dbColumn ?? item.field.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
    const paramKey = `p_${index}_${dbColumn.replace(/[^a-zA-Z0-9_]/g, "_")}`;
    params[paramKey] = item.value;

    const sqlOp =
      item.operator === "equals" || item.operator === "="
        ? "="
        : item.operator === "contains"
          ? "ILIKE"
          : item.operator === "startsWith"
            ? "ILIKE"
            : item.operator === "greaterThan" || item.operator === ">"
              ? ">"
              : item.operator === "lessThan" || item.operator === "<"
                ? "<"
                : item.operator;

    clauses.push({
      uiField: item.field,
      dbColumn,
      operator: item.operator,
      value: item.value,
      sqlFragment: `${dbColumn} ${sqlOp} :${paramKey}`,
    });
  });

  return {
    logicOperator,
    whereClause: clauses.length ? clauses.map((c) => c.sqlFragment).join(` ${logicOperator} `) : "1 = 1",
    params,
    clauses,
  };
}

function matchesRuleWithDbMap(
  row: Record<string, unknown>,
  rule: { field?: string; operator?: string; value?: unknown },
  columnDbMap: DbColumnMappingTable,
): boolean {
  const mapping = columnDbMap[rule.field ?? ""];
  const candidatePaths = mapping?.recordPaths?.length
    ? mapping.recordPaths
    : [rule.field ?? ""];

  const values = candidatePaths
    .map((p) => getByDotPath(row, p))
    .filter((v) => v !== undefined && v !== null);
  const firstValue = values[0];
  const op = String(rule.operator ?? "contains").toLowerCase();
  const target = rule.value;

  if (op === "isempty" || op === "is_empty") return values.length === 0 || values.every((v) => String(v).trim() === "");
  if (op === "isnotempty" || op === "is_not_empty") return values.some((v) => String(v).trim() !== "");
  if (target === undefined || target === null || target === "") return true;

  const targetStr = String(target).toLowerCase();
  const targetNum = Number(target);

  if (op === "greaterthan" || op === ">" || op === "gt") {
    return Number.isFinite(targetNum) && values.some((v) => Number(v) > targetNum);
  }
  if (op === "lessthan" || op === "<" || op === "lt") {
    return Number.isFinite(targetNum) && values.some((v) => Number(v) < targetNum);
  }
  if (op === "greaterthanorequal" || op === ">=" || op === "gte") {
    return Number.isFinite(targetNum) && values.some((v) => Number(v) >= targetNum);
  }
  if (op === "lessthanorequal" || op === "<=" || op === "lte") {
    return Number.isFinite(targetNum) && values.some((v) => Number(v) <= targetNum);
  }
  if (op === "equals" || op === "=" || op === "eq" || op === "is") {
    if (typeof firstValue === "boolean") return String(firstValue) === targetStr;
    return values.some((v) => String(v).toLowerCase() === targetStr);
  }
  if (op === "notequals" || op === "!=" || op === "neq" || op === "not") {
    return values.every((v) => String(v).toLowerCase() !== targetStr);
  }
  if (op === "startswith") {
    return values.some((v) => String(v).toLowerCase().startsWith(targetStr));
  }
  if (op === "endswith") {
    return values.some((v) => String(v).toLowerCase().endsWith(targetStr));
  }
  // Default "contains"
  return values.some((v) => String(v).toLowerCase().includes(targetStr));
}

export interface MockEntityGridServiceConfig<Row extends GridValidRowModel = GridValidRowModel> {
  entityName: string;
  initialRows: readonly Row[];
  initialViews?: readonly SuperDataGridView[];
  columnDbMap: DbColumnMappingTable;
  delayMs?: number;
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
}

/**
 * Factory creating a realistic mock server service with View CRUD endpoints (`getViews`, `addEditView`,
 * `deleteView`), database column translation, pagination, and strict `viewId` precedence.
 */
export function createMockEntityGridService<Row extends GridValidRowModel = GridValidRowModel>(
  config: MockEntityGridServiceConfig<Row>,
): MockEntityGridService<Row> {
  let savedViews: SuperDataGridView[] = (config.initialViews ?? []).map((view) => ({
    ...view,
    filterModel: {
      ...view.filterModel,
      items: view.filterModel.items.map((item) => ({ ...item })),
    },
  }));
  let viewSeq = 1;
  const delayMs = config.delayMs ?? 160;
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
      if (idx >= 0) {
        savedViews = savedViews.map((v, i) => (i === idx ? updated : v));
      } else {
        savedViews = [...savedViews, updated];
      }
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

    // Strict Task 1 contract: when `viewId` is passed, ignore external ad-hoc `filterModel` and filter via the saved view only.
    const ignoredAdHocFilter = Boolean(request.viewId && request.filterModel?.items?.length);
    const effectiveFilterModel = request.viewId
      ? activeView?.filterModel ?? null
      : request.filterModel ?? null;

    const translatedQuery = translateFilterModelToDbQuery(effectiveFilterModel, config.columnDbMap);

    let working = config.initialRows.filter((row) => includeDeleted || !row.isDeleted);

    if (effectiveFilterModel?.items?.length) {
      const rules = effectiveFilterModel.items;
      const isOr = effectiveFilterModel.logicOperator === GridLogicOperator.Or;
      const mappedMatch = working.filter((row) => {
        const record = row as Record<string, unknown>;
        return isOr
          ? rules.some((rule) => matchesRuleWithDbMap(record, rule, config.columnDbMap))
          : rules.every((rule) => matchesRuleWithDbMap(record, rule, config.columnDbMap));
      });
      // Fall back to library's generic filterGridRows only if custom dot-path lookup didn't find mapped fields
      working = (mappedMatch.length > 0 ? mappedMatch : filterGridRows(working, effectiveFilterModel)) as Row[];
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

  const getInitialViews = (): SuperDataGridView[] => (config.initialViews ?? []).map((v) => ({ ...v }));

  return {
    entityName: config.entityName,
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
    getAllRowsSnapshot: () => [...config.initialRows],
  };
}
