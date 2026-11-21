import { createContext, useContext, type PropsWithChildren } from "react";
import type { SuperDataGridPreferenceAdapter } from "../hooks/useGridPreference";
import type { SuperDataGridLegacyFilterGroup } from "../types";

const GridPreferenceAdapterContext = createContext<SuperDataGridPreferenceAdapter<SuperDataGridLegacyFilterGroup> | null>(null);

export interface SuperDataGridPreferenceProviderProps extends PropsWithChildren {
  adapter: SuperDataGridPreferenceAdapter<SuperDataGridLegacyFilterGroup>;
}

/** Connects the package's generic preference hook to host-owned storage. */
export function SuperDataGridPreferenceProvider({
  adapter,
  children,
}: Readonly<SuperDataGridPreferenceProviderProps>) {
  return (
    <GridPreferenceAdapterContext.Provider value={adapter}>
      {children}
    </GridPreferenceAdapterContext.Provider>
  );
}

export function useGridPreferenceAdapter(): SuperDataGridPreferenceAdapter<SuperDataGridLegacyFilterGroup> | null {
  return useContext(GridPreferenceAdapterContext);
}
