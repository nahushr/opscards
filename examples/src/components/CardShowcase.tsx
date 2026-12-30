import React, { Component, type ErrorInfo, useEffect, useState } from "react";
import * as OpsCardsLibrary from "@simplishelf/opscards";
import { PolyFormComponentCard, PolyFormPressable } from "@simplishelf/polyform";
import type { ComponentDoc } from "../types";
import { PropsTable } from "./PropsTable";
import { ShowcaseConsole, JsonTreeNode } from "./ShowcaseConsole";
import { showcaseConsole, logToShowcaseConsole } from "../utils/showcaseLogger";
import { openInSandbox } from "../utils/sandbox";

export interface CardShowcaseProps {
  component: ComponentDoc;
}

type TabType = "component" | "props" | "data" | "console";

const resolveOpsCardsModule = (specifier: string): unknown => {
  if (specifier === "@simplishelf/opscards") return OpsCardsLibrary;
  throw new Error(`The OpsCards example cannot resolve ${specifier}.`);
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ShowcaseErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ShowcaseErrorBoundary caught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", color: "#991b1b" }}>
          <strong>Error in {this.props.fallbackTitle ?? "component"}:</strong> {this.state.error?.message || "Unknown error"}
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Isolated component runner so that hook invocations inside `component.render()`
 * are isolated to this child fiber and never cause hook-count mismatches in CardShowcase
 * when tabs are toggled.
 */
function ComponentPreview({ render }: { render: () => React.ReactNode }) {
  return <>{render()}</>;
}

function ShowcaseConsoleBadge(): JSX.Element | null {
  const [logCount, setLogCount] = useState<number>(() => showcaseConsole.getLogs().length);

  useEffect(() => {
    return showcaseConsole.subscribe((logs) => {
      setLogCount(logs.length);
    });
  }, []);

  return logCount > 0 ? <span className="viewport-badge">{logCount}</span> : null;
}

export function CardShowcase({ component }: CardShowcaseProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<TabType>("component");

  const hasPayloadConsole = true;
  const hasShowcaseConsole = true;
  const hasDataPreview = component.dataPreview !== undefined;

  useEffect(() => {
    if (!hasPayloadConsole) return;
    const handleOpenConsole = (event: Event): void => {
      const detail = (event as CustomEvent<{ componentId?: string }>).detail;
      if (detail?.componentId !== component.id) return;
      setActiveTab("console");
    };
    window.addEventListener("opscards:showcase-console-open", handleOpenConsole);
    return () => window.removeEventListener("opscards:showcase-console-open", handleOpenConsole);
  }, [component.id, hasPayloadConsole]);

  return (
    <article className="card-showcase" id={`card-${component.id}`}>
      <header className="card-showcase-header">
        <div className="card-showcase-title-row">
          <div className="title-with-pill">
            <h3 className="card-title">{component.name}</h3>
            <span className="category-pill">{component.category}</span>
            <span className="status-pill ready">Plug & Play</span>
          </div>
          <div className="card-actions-quick">
            <PolyFormPressable
              type="button"
              className="sandbox-btn"
              onPress={() => openInSandbox(component.name, component.code)}
              title="Open full interactive workspace in CodeSandbox / StackBlitz"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              <span>Open in Sandbox</span>
            </PolyFormPressable>
          </div>
        </div>
        <p className="card-description">{component.description}</p>

        {/* Component, API, and payload tools */}
        <div className="card-toolbar">
          <div className="card-tabs" role="tablist">
            <PolyFormPressable
              type="button"
              role="tab"
              aria-selected={activeTab === "component"}
              className={`tab-btn ${activeTab === "component" ? "active" : ""}`}
              onPress={() => setActiveTab("component")}
            >
              <span>Component</span>
            </PolyFormPressable>
            <PolyFormPressable
              type="button"
              role="tab"
              aria-selected={activeTab === "props"}
              className={`tab-btn ${activeTab === "props" ? "active" : ""}`}
              onPress={() => setActiveTab("props")}
            >
              <span>API</span>
            </PolyFormPressable>
          </div>

          {(hasDataPreview || hasShowcaseConsole) && (
            <div className="card-toolbar-right">
              <div className="viewport-controls inspector-controls" role="tablist" aria-label="Data and Console tools">
                {hasDataPreview && (
                  <PolyFormPressable
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "data"}
                    className={`viewport-btn ${activeTab === "data" ? "active" : ""}`}
                    onPress={() => setActiveTab((prev) => (prev === "data" ? "component" : "data"))}
                    title={activeTab === "data" ? "Back to component" : "View form JSON data"}
                  >
                    <span style={{ fontFamily: "ui-monospace, monospace", fontWeight: 700, fontSize: 11 }}>{"{ }"}</span>
                    <span>Data</span>
                  </PolyFormPressable>
                )}
                {hasShowcaseConsole && (
                  <PolyFormPressable
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "console"}
                    className={`viewport-btn viewport-btn--console ${activeTab === "console" ? "active" : ""}`}
                    onPress={() => setActiveTab((prev) => (prev === "console" ? "component" : "console"))}
                    title={activeTab === "console" ? "Back to component" : "View Console Log"}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="4 17 10 11 4 5" />
                      <line x1="12" y1="19" x2="20" y2="19" />
                    </svg>
                    <span>Console Log</span>
                    <ShowcaseConsoleBadge />
                  </PolyFormPressable>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="card-showcase-body">
        {activeTab === "component" && (
          <div
            className="preview-container"
            onClickCapture={(event) => {
              if (!hasShowcaseConsole) return;
              const target = (event.target as HTMLElement | null)?.closest("button, [role='button'], [role='tab'], [role='menuitem'], a, input[type='checkbox'], input[type='radio'], select");
              if (!target) return;
              const label = target.getAttribute("aria-label") || target.getAttribute("name") || target.textContent?.trim()?.slice(0, 48) || target.tagName.toLowerCase();
              logToShowcaseConsole(`[${component.name}] click: ${JSON.stringify({ element: target.tagName.toLowerCase(), label })}`);
            }}
            onChangeCapture={(event) => {
              if (!hasShowcaseConsole) return;
              const el = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
              if (!el) return;
              const fieldName = el.getAttribute("name") || el.getAttribute("aria-label") || el.id || el.tagName.toLowerCase();
              const value = el.type === "checkbox" ? (el as HTMLInputElement).checked : el.value;
              logToShowcaseConsole(`[${component.name}] change: ${JSON.stringify({ field: fieldName, value })}`);
            }}
          >
            <PolyFormComponentCard
              title={component.name}
              subtitle={component.description}
              code={component.code}
              preview={() => (
                <ShowcaseErrorBoundary fallbackTitle={component.name}>
                  <ComponentPreview render={component.render} />
                </ShowcaseErrorBoundary>
              )}
              resolveModule={resolveOpsCardsModule}
              showHeading={false}
              showModeTabs
              showDeviceTabs
            />
          </div>
        )}

        {activeTab === "data" && hasDataPreview && (
          <div className="showcase-data-preview" role="region" aria-label={`${component.name} JSON data`}>
            <div className="showcase-data-header">
              <div>
                <strong>{component.name} · JSON data</strong>
                <span>Schema and sample payload passed to the form</span>
              </div>
            </div>
            <div className="devtools-console-body" style={{ padding: "12px 16px", background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0", maxHeight: 540, overflow: "auto" }}>
              <JsonTreeNode name="data" value={component.dataPreview} depth={0} />
            </div>
          </div>
        )}

        {activeTab === "console" && hasShowcaseConsole && (
          <ShowcaseConsole onBackToPreview={() => setActiveTab("component")} />
        )}

        {activeTab === "props" && (
          <div className="props-view-container">
            <ShowcaseErrorBoundary fallbackTitle={`${component.name} API`}>
              <PropsTable
                componentName={component.name}
                props={component.props}
                dataSchema={component.dataSchema}
              />
            </ShowcaseErrorBoundary>
          </div>
        )}
      </main>
    </article>
  );
}
