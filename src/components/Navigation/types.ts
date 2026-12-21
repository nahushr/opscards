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

export interface OpsCardNavigationProps {
  brand: { name: string; mark?: string; logoUrl?: string };
  sections: NavigationSection[];
  footerEntries?: NavigationEntry[];
  activeEntryId?: string;
  collapsed?: boolean;
  /** Maximum sidebar height in pixels or CSS units. Defaults to min(70vh, 640px). */
  sidebarMaxHeight?: number | string;
  labels: { navigation: string; collapse: string; expand: string; brandMarkAlt: string };
  theme?: NavigationTheme;
  onNavigate?: (entry: NavigationEntry) => void;
  onCollapsedChange?: (collapsed: boolean) => void;
  children?: ReactNode;
  className?: string;
  topBar?: OpsCardNavigationBarOptions;
}

export type TopNavigationIcon = "assistant" | "todo" | "calendar" | "messages" | "profile" | "settings" | "security" | "appearance" | "logout";

export interface TopNavigationAction {
  id: string;
  label: string;
  icon?: TopNavigationIcon;
  customIcon?: ReactNode;
  count?: number;
  disabled?: boolean;
}

export interface TopNavigationProfileItem extends TopNavigationAction {
  description?: string;
  checked?: boolean;
  danger?: boolean;
}

export interface OpsCardNavigationBarOptions {
  accountLabel?: string;
  actions?: readonly TopNavigationAction[];
  profile?: { name: string; email?: string; role?: string; items: readonly TopNavigationProfileItem[] };
  onBrandClick?: () => void;
  onAction?: (id: string) => void;
  onProfileAction?: (id: string) => void;
  icons?: Partial<Record<TopNavigationIcon, ReactNode>>;
}
