import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  GridColumnVisibilityModel,
  GridDensity,
  GridSortModel,
} from "@mui/x-data-grid";

export interface SuperDataGridPreferenceState<TFilterModel = unknown> {
  density: GridDensity;
  pageSize: number;
  activeFilterModel: TFilterModel;
  sortModel: GridSortModel;
  columnVisibilityModel: GridColumnVisibilityModel;
  includeDeleted: boolean;
  includeExpired: boolean;
}

/** Persistence is supplied by the host so SuperDataGrid stays backend-agnostic. */
export interface SuperDataGridPreferenceAdapter<TFilterModel = unknown> {
  load: (
    gridKey: string,
  ) => Promise<Partial<SuperDataGridPreferenceState<TFilterModel>> | null>;
  save: (
    gridKey: string,
    state: SuperDataGridPreferenceState<TFilterModel>,
  ) => Promise<void>;
  reset: (gridKey: string) => Promise<void>;
}

export interface UseGridPreferenceOptions<TFilterModel = unknown> {
  gridKey: string;
  enabled?: boolean;
  defaultPageSize: number;
  defaultDensity?: GridDensity;
  defaultFilterModel: TFilterModel;
  defaultSortModel?: GridSortModel;
  defaultColumnVisibilityModel?: GridColumnVisibilityModel;
  defaultIncludeDeleted?: boolean;
  defaultIncludeExpired?: boolean;
  allowedPageSizes?: number[];
  adapter?: SuperDataGridPreferenceAdapter<TFilterModel>;
  cloneFilterModel?: (model: TFilterModel) => TFilterModel;
}

export interface UseGridPreferenceResult<TFilterModel = unknown>
  extends SuperDataGridPreferenceState<TFilterModel> {
  isHydrated: boolean;
  setDensity: (density: GridDensity) => void;
  setPageSize: (pageSize: number) => void;
  setActiveFilterModel: (model: TFilterModel) => void;
  setSortModel: (model: GridSortModel) => void;
  setColumnVisibilityModel: (model: GridColumnVisibilityModel) => void;
  setIncludeDeleted: (value: boolean) => void;
  setIncludeExpired: (value: boolean) => void;
  persist: (overrides?: Partial<SuperDataGridPreferenceState<TFilterModel>>) => void;
  reset: () => Promise<void>;
}

const DEFAULT_ALLOWED_PAGE_SIZES = [5, 10, 25, 50, 100];
const VALID_DENSITIES: GridDensity[] = ["compact", "standard", "comfortable"];

const defaultClone = <T,>(value: T): T => {
  if (value == null || typeof value !== "object") return value;
  if (typeof structuredClone === "function") return structuredClone(value);
  if (Array.isArray(value)) return value.slice() as T;
  return { ...value };
};

const isObjectRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isColumnVisibilityModel = (
  value: unknown,
): value is GridColumnVisibilityModel =>
  isObjectRecord(value) &&
  Object.values(value).every((visible) => typeof visible === "boolean");

/**
 * Owns preference hydration, validation, debounced persistence, and reset behavior.
 * API transport and storage schemas belong to the host-provided adapter.
 */
export const useGridPreference = <TFilterModel = unknown>(
  options: UseGridPreferenceOptions<TFilterModel>,
): UseGridPreferenceResult<TFilterModel> => {
  const {
    gridKey,
    defaultPageSize,
    defaultDensity = "standard",
    defaultFilterModel,
    defaultSortModel = [],
    defaultColumnVisibilityModel = {},
    defaultIncludeDeleted = false,
    defaultIncludeExpired = false,
    allowedPageSizes = DEFAULT_ALLOWED_PAGE_SIZES,
    adapter,
    cloneFilterModel = defaultClone,
  } = options;
  const enabled = options.enabled ?? true;
  const allowedPageSizesKey = allowedPageSizes.join(",");
  const stableAllowedPageSizes = useMemo(
    () =>
      allowedPageSizesKey === ""
        ? []
        : allowedPageSizesKey.split(",").map(Number),
    [allowedPageSizesKey],
  );
  const defaultsRef = useRef<SuperDataGridPreferenceState<TFilterModel>>({
    density: defaultDensity,
    pageSize: defaultPageSize,
    activeFilterModel: cloneFilterModel(defaultFilterModel),
    sortModel: [...defaultSortModel],
    columnVisibilityModel: { ...defaultColumnVisibilityModel },
    includeDeleted: defaultIncludeDeleted,
    includeExpired: defaultIncludeExpired,
  });
  const [state, setState] = useState(defaultsRef.current);
  const [isHydrated, setIsHydrated] = useState(false);
  const stateRef = useRef(state);
  const hydratedRef = useRef(false);
  const requestIdRef = useRef(0);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    hydratedRef.current = false;
    setIsHydrated(false);
    setState(defaultsRef.current);
    stateRef.current = defaultsRef.current;

    if (!enabled || !adapter) {
      hydratedRef.current = true;
      setIsHydrated(true);
      return undefined;
    }

    void adapter
      .load(gridKey)
      .then((loaded) => {
        if (requestId !== requestIdRef.current) return;
        if (loaded == null) return;
        const nextState: SuperDataGridPreferenceState<TFilterModel> = {
          density:
            loaded.density != null && VALID_DENSITIES.includes(loaded.density)
              ? loaded.density
              : defaultsRef.current.density,
          pageSize:
            loaded.pageSize != null &&
            stableAllowedPageSizes.includes(loaded.pageSize)
              ? loaded.pageSize
              : defaultsRef.current.pageSize,
          activeFilterModel:
            loaded.activeFilterModel === undefined
              ? defaultsRef.current.activeFilterModel
              : cloneFilterModel(loaded.activeFilterModel),
          sortModel: Array.isArray(loaded.sortModel)
            ? loaded.sortModel
            : defaultsRef.current.sortModel,
          columnVisibilityModel: isColumnVisibilityModel(
            loaded.columnVisibilityModel,
          )
            ? loaded.columnVisibilityModel
            : defaultsRef.current.columnVisibilityModel,
          includeDeleted:
            loaded.includeDeleted ?? defaultsRef.current.includeDeleted,
          includeExpired:
            loaded.includeExpired ?? defaultsRef.current.includeExpired,
        };
        stateRef.current = nextState;
        setState(nextState);
      })
      .catch(() => {
        // Preference storage is best-effort; a failure leaves code defaults usable.
      })
      .finally(() => {
        if (requestId !== requestIdRef.current) return;
        hydratedRef.current = true;
        setIsHydrated(true);
      });

    return () => {
      requestIdRef.current += 1;
      if (saveTimeoutRef.current != null) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
    };
  }, [adapter, cloneFilterModel, enabled, gridKey, stableAllowedPageSizes]);

  const saveState = useCallback(
    (nextState: SuperDataGridPreferenceState<TFilterModel>): void => {
      if (!enabled || !adapter || !hydratedRef.current) return;
      if (saveTimeoutRef.current != null) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        saveTimeoutRef.current = null;
        void adapter.save(gridKey, nextState).catch(() => {
          // Preference persistence never blocks regular grid use.
        });
      }, 250);
    },
    [adapter, enabled, gridKey],
  );

  const updateState = useCallback(
    (
      overrides: Partial<SuperDataGridPreferenceState<TFilterModel>>,
      shouldPersist: boolean,
    ): void => {
      const nextState = { ...stateRef.current, ...overrides };
      stateRef.current = nextState;
      setState(nextState);
      if (shouldPersist) saveState(nextState);
    },
    [saveState],
  );

  const persist = useCallback(
    (
      overrides: Partial<SuperDataGridPreferenceState<TFilterModel>> = {},
    ): void => {
      const nextState = { ...stateRef.current, ...overrides };
      stateRef.current = nextState;
      setState(nextState);
      saveState(nextState);
    },
    [saveState],
  );

  const reset = useCallback(async (): Promise<void> => {
    if (saveTimeoutRef.current != null) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    stateRef.current = defaultsRef.current;
    setState(defaultsRef.current);
    if (!enabled || !adapter) return;
    try {
      await adapter.reset(gridKey);
    } catch {
      // A reset outage does not leave the current grid in an unusable state.
    }
  }, [adapter, enabled, gridKey]);

  return {
    ...state,
    isHydrated,
    setDensity: (density) => updateState({ density }, true),
    setPageSize: (pageSize) => {
      if (stableAllowedPageSizes.includes(pageSize)) {
        updateState({ pageSize }, true);
      }
    },
    setActiveFilterModel: (activeFilterModel) =>
      updateState(
        { activeFilterModel: cloneFilterModel(activeFilterModel) },
        false,
      ),
    setSortModel: (sortModel) => updateState({ sortModel }, true),
    setColumnVisibilityModel: (columnVisibilityModel) =>
      updateState({ columnVisibilityModel }, true),
    setIncludeDeleted: (includeDeleted) =>
      updateState({ includeDeleted }, true),
    setIncludeExpired: (includeExpired) =>
      updateState({ includeExpired }, true),
    persist,
    reset,
  };
};
