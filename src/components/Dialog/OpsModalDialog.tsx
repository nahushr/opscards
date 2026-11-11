import { OpsPressable } from "../Primitives/inputs";
import { useId, useState, type KeyboardEvent, type MouseEventHandler, type ReactNode } from "react";
import {
  OpsModal,
  OpsModalActions,
  OpsModalContent,
} from "../Dialog/OpsModal";

export interface OpsModalDialogClassNames {
  paper?: string;
  header?: string;
  title?: string;
  subtitle?: string;
  closeButton?: string;
  content?: string;
  tabs?: string;
  tab?: string;
  tabPanel?: string;
  actions?: string;
}

export interface OpsModalDialogTab {
  id: string;
  text: string;
  count?: number | string;
  icon?: ReactNode;
  testId?: string;
  countTestId?: string;
}

export interface OpsModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl" | false;
  fullWidth?: boolean;
  closeButtonLabel?: string;
  closeButtonTestId?: string;
  disableCloseButton?: boolean;
  dataTestId?: string;
  tabs?: readonly OpsModalDialogTab[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  tabListLabel?: string;
  onClickCapture?: MouseEventHandler<HTMLDivElement>;
  classNames?: OpsModalDialogClassNames;
}

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

/** Opinionated OpsCards dialog shell for forms, previews, and confirmations. */
export function OpsModalDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  actions,
  maxWidth = "md",
  fullWidth = true,
  closeButtonLabel = "Close dialog",
  closeButtonTestId,
  disableCloseButton = false,
  dataTestId,
  tabs,
  activeTab,
  onTabChange,
  tabListLabel = "Dialog sections",
  onClickCapture,
  classNames = {},
}: Readonly<OpsModalDialogProps>): JSX.Element {
  const tabsId = useId();
  const [uncontrolledActiveTab, setUncontrolledActiveTab] = useState(tabs?.[0]?.id);
  const selectedTab = tabs?.find((tab) => tab.id === (activeTab ?? uncontrolledActiveTab)) ?? tabs?.[0];
  const selectedTabIndex = selectedTab ? tabs?.findIndex((tab) => tab.id === selectedTab.id) ?? -1 : -1;
  const panelId = `${tabsId}-panel`;

  const selectTab = (tabId: string): void => {
    setUncontrolledActiveTab(tabId);
    onTabChange?.(tabId);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (!tabs?.length) return;
    const { key } = event;
    if (key !== "ArrowRight" && key !== "ArrowLeft" && key !== "Home" && key !== "End") return;
    event.preventDefault();
    const nextIndex = key === "Home"
      ? 0
      : key === "End"
        ? tabs.length - 1
        : (selectedTabIndex + (key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
    const nextTab = tabs[nextIndex];
    if (!nextTab) return;
    selectTab(nextTab.id);
    document.getElementById(`${tabsId}-tab-${nextIndex}`)?.focus();
  };

  return (
    <OpsModal
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      title={title}
      subtitle={subtitle}
      closeButtonLabel={closeButtonLabel}
      closeButtonTestId={closeButtonTestId}
      hideCloseButton={disableCloseButton}
      surfaceClassName={classNames.paper}
      headerClassName={classNames.header}
      titleClassName={classNames.title}
      subtitleClassName={classNames.subtitle}
      closeButtonClassName={classNames.closeButton}
      data-test-id={dataTestId}
      onClickCapture={onClickCapture}
    >
      {tabs != null && tabs.length > 0 && (
        <div
          className={joinClasses("ops-modal__tabs", classNames.tabs)}
          role="tablist"
          aria-label={tabListLabel}
        >
          {tabs.map((tab, index) => {
            const selected = tab.id === selectedTab?.id;
            return (
              <OpsPressable
                key={tab.id}
                type="button"
                id={`${tabsId}-tab-${index}`}
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                className={joinClasses("ops-modal__tab", classNames.tab)}
                data-active={selected ? "true" : undefined}
                data-test-id={tab.testId}
                onClick={() => selectTab(tab.id)}
                onKeyDown={handleTabKeyDown}
              >
                {tab.icon != null && (
                  <span className="ops-modal__tab-icon" aria-hidden="true">{tab.icon}</span>
                )}
                <span>{tab.text}</span>
                {tab.count != null && (
                  <span
                    className="ops-modal__tab-count"
                    data-test-id={tab.countTestId}
                    aria-label={`${tab.count} ${tab.text.toLowerCase()}`}
                  >
                    {tab.count}
                  </span>
                )}
              </OpsPressable>
            );
          })}
        </div>
      )}
      <OpsModalContent className={classNames.content}>
        {selectedTab ? (
          <div
            className={joinClasses("ops-modal__tab-panel", classNames.tabPanel)}
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${tabsId}-tab-${selectedTabIndex}`}
            tabIndex={0}
          >
            {children}
          </div>
        ) : children}
      </OpsModalContent>
      {actions != null && (
        <OpsModalActions className={classNames.actions}>{actions}</OpsModalActions>
      )}
    </OpsModal>
  );
}

export default OpsModalDialog;
