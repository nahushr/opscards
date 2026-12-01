import React, { Component, type ErrorInfo, useEffect, useState } from "react";
import type { ComponentDoc } from "../types";
import { CodeBlock } from "./CodeBlock";
import { PropsTable } from "./PropsTable";
import { DeviceFrame, type ViewportMode } from "./DeviceFrame";
import { ShowcaseConsole, JsonTreeNode } from "./ShowcaseConsole";
import { showcaseConsole, logToShowcaseConsole } from "../utils/showcaseLogger";
import { openInSandbox } from "../utils/sandbox";
import { OpsPressable } from "@simplishelf/opscards";

export interface CardShowcaseProps {
  component: ComponentDoc;
}

type TabType = "preview" | "code" | "props" | "data" | "console";

const externalProjectComponentIds = new Set([
  "todo-list",
  "calendar-event-form-card",
  "custom-shipment-allocation-card",
  "fulfillment-shipment-card",
  "available-couriers-card",
  "review-thread",
  "sheet-ingest",
  "sheet-ingest-card",
  "sheet-ingest-id-card",
  "storefront-saved-payment-method-card",
  "storefront-address-book-card",
  "storefront-checkout-page",
  "storefront-checkout",
]);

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
  const [activeTab, setActiveTab] = useState<TabType>("preview");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");

  const topFiveCategorySet = new Set([
    "product",
    "products",
    "packaging",
    "fulfillment",
    "fulfillmentcenters",
    "fulfillment centers",
    "order",
    "orders",
    "order & shipments",
    "payments",
  ]);
  const isStorefrontCheckout =
    component.id === "storefront-checkout-page" ||
    component.id === "storefront-checkout" ||
    component.name.toLowerCase().includes("storefrontcheckout");
  const hasPayloadConsole = component.id === "add-edit-purchase-order" || component.id === "add-edit-product" || component.id === "add-edit-package" || component.id === "add-edit-fulfillment-center";
  const hasShowcaseConsole = isStorefrontCheckout || hasPayloadConsole || topFiveCategorySet.has((component.category ?? "").toLowerCase());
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

  const componentSearchText = `${component.id} ${component.name} ${(component.tags ?? []).join(" ")}`.toLowerCase();
  const isGridOrProspectFinder =
    component.id.includes("grid") ||
    component.name.toLowerCase().includes("grid") ||
    component.id.includes("prospect-finder") ||
    component.name.toLowerCase().includes("prospectfinder") ||
    component.name.toLowerCase().includes("prospect finder");
  const hasExternalProjectButton =
    externalProjectComponentIds.has(component.id) ||
    /sheet[\s_-]?ingest/.test(componentSearchText) ||
    isGridOrProspectFinder ||
    component.id.includes("checkout");
  const contentSizedGridPreview =
    viewport === "desktop" &&
    ["grid-no-rows-overlay", "super-data-grid-loading-overlay", "table-as-json"].includes(component.id);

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
            {hasExternalProjectButton && (
              <OpsPressable
                type="button"
                className="external-project-btn"
                disabled
                aria-label="External Project"
                title="External Project"
              >
                <span>External Project</span>
              </OpsPressable>
            )}
            <OpsPressable
              type="button"
              className="sandbox-btn"
              onClick={() => openInSandbox(component.name, component.code)}
              title="Open full interactive workspace in CodeSandbox / StackBlitz"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              <span>Open in Sandbox</span>
            </OpsPressable>
          </div>
        </div>
        <p className="card-description">{component.description}</p>

        {/* Tab & Viewport Toolbar */}
        <div className="card-toolbar">
          <div className="card-tabs" role="tablist">
            <OpsPressable
              type="button"
              role="tab"
              aria-selected={activeTab === "preview"}
              className={`tab-btn ${activeTab === "preview" ? "active" : ""}`}
              onClick={() => setActiveTab("preview")}
            >
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              <span>Live Preview</span>
            </OpsPressable>
            <OpsPressable
              type="button"
              role="tab"
              aria-selected={activeTab === "code"}
              className={`tab-btn ${activeTab === "code" ? "active" : ""}`}
              onClick={() => setActiveTab("code")}
            >
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              <span>React Code</span>
            </OpsPressable>
            <OpsPressable
              type="button"
              role="tab"
              aria-selected={activeTab === "props"}
              className={`tab-btn ${activeTab === "props" ? "active" : ""}`}
              onClick={() => setActiveTab("props")}
            >
              <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              <span>API</span>
            </OpsPressable>
          </div>

          {(activeTab === "preview" || hasDataPreview || hasShowcaseConsole) && (
            <div className="card-toolbar-right">
              {activeTab === "preview" && (
                <div className="viewport-controls">
                  <span className="viewport-label">Device:</span>
                  <OpsPressable
                    type="button"
                    className={`viewport-btn ${viewport === "desktop" ? "active" : ""}`}
                    onClick={() => setViewport("desktop")}
                    title="Desktop (100% full width)"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="3" width="20" height="14" rx="2" />
                      <line x1="8" y1="21" x2="16" y2="21" />
                      <line x1="12" y1="17" x2="12" y2="21" />
                    </svg>
                    <span>Desktop</span>
                  </OpsPressable>
                  <OpsPressable
                    type="button"
                    className={`viewport-btn ${viewport === "tablet" ? "active" : ""}`}
                    onClick={() => setViewport("tablet")}
                    title="Tablet Mockup (iPad ~768px)"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="2" width="16" height="20" rx="2.5" />
                      <line x1="12" y1="18" x2="12.01" y2="18" />
                    </svg>
                    <span>Tablet</span>
                  </OpsPressable>
                  <OpsPressable
                    type="button"
                    className={`viewport-btn ${viewport === "mobile" ? "active" : ""}`}
                    onClick={() => setViewport("mobile")}
                    title="Mobile Mockup (iPhone ~390px)"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="5" y="2" width="14" height="20" rx="2.5" />
                      <line x1="12" y1="18" x2="12.01" y2="18" />
                    </svg>
                    <span>Mobile</span>
                  </OpsPressable>
                </div>
              )}

              {(hasDataPreview || hasShowcaseConsole) && (
                <div className="viewport-controls inspector-controls" role="tablist" aria-label="Data and Console tools">
                  {hasDataPreview && (
                    <OpsPressable
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "data"}
                      className={`viewport-btn ${activeTab === "data" ? "active" : ""}`}
                      onClick={() => setActiveTab((prev) => (prev === "data" ? "preview" : "data"))}
                      title={activeTab === "data" ? "Back to Live Preview" : "View form JSON data"}
                    >
                      <span style={{ fontFamily: "ui-monospace, monospace", fontWeight: 700, fontSize: 11 }}>{"{ }"}</span>
                      <span>Data</span>
                    </OpsPressable>
                  )}
                  {hasShowcaseConsole && (
                    <OpsPressable
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "console"}
                      className={`viewport-btn viewport-btn--console ${activeTab === "console" ? "active" : ""}`}
                      onClick={() => setActiveTab((prev) => (prev === "console" ? "preview" : "console"))}
                      title={activeTab === "console" ? "Back to Live Preview" : "View Console Log"}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="4 17 10 11 4 5" />
                        <line x1="12" y1="19" x2="20" y2="19" />
                      </svg>
                      <span>Console Log</span>
                      <ShowcaseConsoleBadge />
                    </OpsPressable>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="card-showcase-body">
        {activeTab === "preview" && (
          <div
            className={`preview-container${contentSizedGridPreview ? " preview-container--content-left" : ""}`}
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
            <DeviceFrame viewport={viewport}>
              <ShowcaseErrorBoundary fallbackTitle={component.name}>
                <ComponentPreview render={component.render} />
              </ShowcaseErrorBoundary>
            </DeviceFrame>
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
          <ShowcaseConsole onBackToPreview={() => setActiveTab("preview")} />
        )}

        {activeTab === "code" && (
          <div className="code-view-container">
            <ShowcaseErrorBoundary fallbackTitle={`${component.name} Code`}>
              <CodeBlock code={component.code} language="tsx" />
            </ShowcaseErrorBoundary>
          </div>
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
