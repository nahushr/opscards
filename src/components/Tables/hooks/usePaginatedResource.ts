import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface GridPageResponse<T> {
  data: T[];
  totalDataCount: number;
}

export type GridPageLoader<T, TRequest> = (
  request: TRequest,
) => Promise<GridPageResponse<T>>;

export interface PaginatedGridResource<T, TRequest> {
  rows: T[];
  totalCount: number;
  loading: boolean;
  error: unknown;
  fetchRows: (
    request: TRequest,
  ) => Promise<GridPageResponse<T> | undefined>;
  updateRows: (updater: (rows: T[]) => T[]) => void;
  reset: () => void;
}

/** Stale-safe server pagination state for a grid, independent of API models. */
export const usePaginatedResource = <T, TRequest>(
  loader: GridPageLoader<T, TRequest>,
): PaginatedGridResource<T, TRequest> => {
  const [response, setResponse] = useState<GridPageResponse<T> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const requestId = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      requestId.current += 1;
    };
  }, []);

  const fetchRows = useCallback(
    async (
      request: TRequest,
    ): Promise<GridPageResponse<T> | undefined> => {
      const currentRequest = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const nextResponse = await loader(request);
        if (!mounted.current || currentRequest !== requestId.current) {
          return undefined;
        }
        setResponse(nextResponse);
        return nextResponse;
      } catch (nextError: unknown) {
        if (mounted.current && currentRequest === requestId.current) {
          setError(nextError);
        }
        return undefined;
      } finally {
        if (mounted.current && currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    },
    [loader],
  );

  const updateRows = useCallback(
    (updater: (rows: T[]) => T[]): void => {
      requestId.current += 1;
      if (!mounted.current) return;
      setResponse((current) => ({
        data: updater(current?.data ?? []),
        totalDataCount: current?.totalDataCount ?? 0,
      }));
      setLoading(false);
    },
    [],
  );

  const reset = useCallback((): void => {
    requestId.current += 1;
    if (!mounted.current) return;
    setResponse(null);
    setError(null);
    setLoading(false);
  }, []);

  return useMemo(
    () => ({
      rows: response?.data ?? [],
      totalCount: response?.totalDataCount ?? 0,
      loading,
      error,
      fetchRows,
      updateRows,
      reset,
    }),
    [error, fetchRows, loading, reset, response, updateRows],
  );
};
