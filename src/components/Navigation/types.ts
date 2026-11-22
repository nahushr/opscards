import type { ReactNode } from "react";

export interface NavigationTheme {
  accentColor?: string;
  accentSoftColor?: string;
  textColor?: string;
  mutedColor?: string;
  borderColor?: string;
  surfaceColor?: string;
}

export interface NavigationEntry {
  id: string;
  label: string;
  icon?: string;
  customIcon?: ReactNode;
  count?: string | number;
  badge?: string;
  disabled?: boolean;
}

export interface NavigationSection {
  id: string;
  label?: string;
  entries: NavigationEntry[];
}

export interface UltimateCompanySidebarNavigationProps {
  brand: { name: string; mark?: string; logoUrl?: string };
  sections: NavigationSection[];
  footerEntries?: NavigationEntry[];
  activeEntryId?: string;
  collapsed?: boolean;
  labels: { navigation: string; collapse: string; expand: string; brandMarkAlt: string };
  theme?: NavigationTheme;
  onNavigate?: (entry: NavigationEntry) => void;
  onCollapsedChange?: (collapsed: boolean) => void;
}

export interface EmailTemplateSidebarNavigationProps {
  title: string;
  sections: NavigationSection[];
  activeEntryId?: string;
  searchValue?: string;
  labels: {
    navigation: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    emptySearch: string;
    clearSearch: string;
  };
  theme?: NavigationTheme;
  onNavigate?: (entry: NavigationEntry) => void;
  onSearchChange?: (value: string) => void;
}

export interface OpsCardsSidebarNavigationProps {
  title: string;
  sections: NavigationSection[];
  quickLinks?: NavigationEntry[];
  activeEntryId?: string;
  completedEntryIds?: string[];
  labels: { navigation: string; modules: string; quickLinks: string; completed: string };
  theme?: NavigationTheme;
  onNavigate?: (entry: NavigationEntry) => void;
}

export interface ProductModalTopNavigationBarProps {
  title: string;
  count?: string | number;
  subtitle?: string;
  icon?: ReactNode;
  labels: { close: string; countTemplate: string };
  theme?: NavigationTheme;
  onClose?: () => void;
}
