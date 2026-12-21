import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import ContrastOutlinedIcon from "@mui/icons-material/ContrastOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import CircleOutlinedIcon from "@mui/icons-material/CircleOutlined";
import { AppAvatar } from "../Primitives/display";
import { OpsPressable } from "../Primitives/inputs";
import type { NavigationTheme, OpsCardNavigationProps, OpsCardNavigationBarOptions, TopNavigationIcon } from "./types";
import styles from "../../styles/navigation.module.scss";

const defaultIcons: Record<TopNavigationIcon, JSX.Element> = {
  assistant: <SmartToyOutlinedIcon fontSize="small" />,
  todo: <FactCheckOutlinedIcon fontSize="small" />,
  calendar: <CalendarMonthOutlinedIcon fontSize="small" />,
  messages: <ChatBubbleOutlineIcon fontSize="small" />,
  profile: <PersonOutlineIcon fontSize="small" />,
  settings: <SettingsOutlinedIcon fontSize="small" />,
  security: <SecurityOutlinedIcon fontSize="small" />,
  appearance: <ContrastOutlinedIcon fontSize="small" />,
  logout: <LogoutIcon fontSize="small" />,
};

interface NavigationBarProps extends OpsCardNavigationBarOptions {
  brand: OpsCardNavigationProps["brand"];
  labels: OpsCardNavigationProps["labels"];
  navigationOpen: boolean;
  onToggleNavigation: () => void;
  theme?: NavigationTheme;
}

/** Dashboard toolbar with client identity, quick actions and an account menu. */
export function NavigationBar({
  brand, labels, accountLabel = labels.navigation, actions = [], profile, navigationOpen, onToggleNavigation,
  onBrandClick, onAction, onProfileAction, icons, theme,
}: Readonly<NavigationBarProps>): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const vars = {
    ...(theme?.accentColor && { "--nav-accent": theme.accentColor }),
    ...(theme?.accentSoftColor && { "--nav-accent-soft": theme.accentSoftColor }),
    ...(theme?.textColor && { "--nav-text": theme.textColor }),
    ...(theme?.mutedColor && { "--nav-muted": theme.mutedColor }),
    ...(theme?.borderColor && { "--nav-border": theme.borderColor }),
    ...(theme?.surfaceColor && { "--nav-surface": theme.surfaceColor }),
  } as CSSProperties;
  const renderIcon = (icon?: TopNavigationIcon) => icon ? icons?.[icon] ?? defaultIcons[icon] : <CircleOutlinedIcon fontSize="small" />;

  useEffect(() => {
    if (!menuOpen) return;
    const outside = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") { setMenuOpen(false); accountButton.current?.focus(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    menuRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menuOpen]);

  const handleMenuKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
      : (index + (event.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
    items[next]?.focus();
  };

  const identity = <>
    {brand.logoUrl ? <img className={styles.topBrandLogo} src={brand.logoUrl} alt={labels.brandMarkAlt} />
      : <AppAvatar className={styles.topBrandMark}>{brand.mark ?? brand.name.slice(0, 1)}</AppAvatar>}
    <span className={styles.topBrandName}>{brand.name}</span>
  </>;

  return <header className={styles.topNavigation} style={vars} aria-label={labels.navigation}>
    {onToggleNavigation && <OpsPressable type="button" className={styles.topAction}
      aria-label={navigationOpen ? labels.collapse : labels.expand}
      aria-expanded={navigationOpen} onClick={onToggleNavigation}>
      {navigationOpen ? <CloseIcon fontSize="small" /> : <MenuIcon fontSize="small" />}
    </OpsPressable>}
    {onBrandClick ? <OpsPressable type="button" className={styles.topBrand} onClick={onBrandClick}>{identity}</OpsPressable>
      : <div className={styles.topBrand}>{identity}</div>}
    <div className={styles.topActions}>
      {actions.map(action => <OpsPressable key={action.id} type="button" className={styles.topAction}
        aria-label={action.label} title={action.label} disabled={action.disabled} onClick={() => onAction?.(action.id)}>
        {action.customIcon ?? renderIcon(action.icon)}
        {action.count != null && action.count > 0 && <span className={styles.topBadge} aria-hidden="true">{action.count > 99 ? "99+" : action.count}</span>}
      </OpsPressable>)}
    </div>
    {profile && <div className={styles.topAccount} ref={accountRef}>
      <OpsPressable ref={accountButton} type="button" className={styles.topAction} aria-label={accountLabel}
        title={accountLabel} aria-haspopup="menu" aria-expanded={menuOpen} aria-controls={menuOpen ? menuId : undefined}
        onClick={() => setMenuOpen(open => !open)}>{renderIcon("profile")}</OpsPressable>
      {menuOpen && <div id={menuId} ref={menuRef} className={styles.topMenu} role="menu" aria-label={accountLabel} onKeyDown={handleMenuKeys}>
        <div className={styles.topMenuIdentity}>
          <strong>{profile.name}</strong>
          {profile.email && <span>{profile.email}</span>}
          {profile.role && <span>{profile.role}</span>}
        </div>
        {profile.items.map(item => <button key={item.id} type="button"
          role={item.checked == null ? "menuitem" : "menuitemcheckbox"} aria-checked={item.checked}
          className={[styles.topMenuItem, item.danger && styles.topMenuDanger].filter(Boolean).join(" ")}
          disabled={item.disabled} onClick={() => { setMenuOpen(false); accountButton.current?.focus(); onProfileAction?.(item.id); }}>
          <span className={styles.topMenuIcon}>{item.customIcon ?? renderIcon(item.icon)}</span>
          <span className={styles.topMenuCopy}><strong>{item.label}</strong>{item.description && <small>{item.description}</small>}</span>
          {item.checked != null && <span className={styles.topMenuCheck} aria-hidden="true">{item.checked ? "✓" : ""}</span>}
        </button>)}
      </div>}
    </div>}
  </header>;
}
