import { useMemo, useState, useEffect } from "react";
import { FEATURE_GROUPS, TOTAL_CARDS_COUNT } from "./data";
import { CardShowcase } from "./components/CardShowcase";
import { FeatureIcon } from "./components/FeatureIcon";
import { Introduction } from "./components/Introduction";
import type { ComponentDoc, FeatureGroup } from "./types";
import { OpsPressable, TextFieldInput, ToastContainer } from "@simplishelf/opscards";

const INTRODUCTION_ID = "introduction";
const REVIEWED_FEATURE_IDS = new Set([
  "Product",
  "Packaging",
  "FulfillmentCenters",
  "Order",
  "Shipments",
  "Payments",
  "Promotions",
  "Customer",
  "User",
  "Chat",
  "SupportContactUs",
  "Metrics",
  "Charts",
  "Primitives",
  "Navigation",
  "toast",
]);

const FEATURE_NAVIGATION_SECTIONS: { label: string; featureIds: readonly string[] }[] = [
  {
    label: "Commerce & Operations",
    featureIds: ["Product", "Packaging", "FulfillmentCenters", "Order", "Shipments", "Payments", "Promotions"],
  },
  {
    label: "Customers & Communication",
    featureIds: ["Customer", "User", "Chat", "SupportContactUs"],
  },
  {
    label: "Events & Storefront",
    featureIds: ["Events", "EmailReceiptTemplates", "Content"],
  },
  {
    label: "Analytics",
    featureIds: ["Metrics", "Charts"],
  },
  {
    label: "Platform & Components",
    featureIds: ["Dialog", "Miscellaneous", "Integrations", "Navigation", "Primitives", "toast"],
  },
];

function scrollToCardAnchor(targetId: string, behavior: ScrollBehavior, attempt = 0): void {
  const target = document.getElementById(targetId);
  if (target) {
    target.scrollIntoView({ behavior, block: "start" });
    return;
  }

  // The selected feature may need a render before its card anchor exists.
  if (attempt < 12) {
    window.requestAnimationFrame(() => scrollToCardAnchor(targetId, behavior, attempt + 1));
  }
}

export default function App(): JSX.Element {
  const [zoom, setZoom] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("opscards_zoom");
      if (saved) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed) && parsed >= 0.4 && parsed <= 1.5) return parsed;
      }
    }
    return 0.75;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("opscards_zoom", zoom.toString());
      const root = document.getElementById("root");
      if (root) root.style.zoom = zoom.toString();
      document.body.style.zoom = "";
    }
  }, [zoom]);

  // Global keyboard shortcuts for zoom (Cmd - / Cmd + / Cmd 0)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        if (e.key === "-" || e.key === "_") {
          e.preventDefault();
          setZoom((z) => Math.max(0.4, Math.round((z - 0.1) * 10) / 10));
        } else if (e.key === "=" || e.key === "+") {
          e.preventDefault();
          setZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 10) / 10));
        } else if (e.key === "0") {
          e.preventDefault();
          setZoom(1);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const [selectedFeatureId, setSelectedFeatureId] = useState<string>(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const cardId = window.location.hash.replace("#card-", "").replace("#", "");
      for (const group of FEATURE_GROUPS) {
        if (group.components.some(c => c.id === cardId || c.name.toLowerCase() === cardId.toLowerCase())) {
          return group.id;
        }
      }
    }
    return FEATURE_GROUPS[0]?.id ?? "";
  });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const isIntroductionSelected = selectedFeatureId === INTRODUCTION_ID && !searchQuery;
  const sidebarFeatureSections = useMemo(() => {
    const featureById = new Map(FEATURE_GROUPS.map((group) => [group.id, group]));
    const assignedIds = new Set(FEATURE_NAVIGATION_SECTIONS.flatMap((section) => section.featureIds));
    const sections = FEATURE_NAVIGATION_SECTIONS.map((section) => ({
      label: section.label,
      groups: section.featureIds
        .map((id) => featureById.get(id))
        .filter((group): group is FeatureGroup => group !== undefined),
    })).filter((section) => section.groups.length > 0);
    const ungrouped = FEATURE_GROUPS.filter((group) => !assignedIds.has(group.id));
    if (ungrouped.length > 0) sections.push({ label: "Other", groups: ungrouped });
    return sections;
  }, []);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const cardId = hash.replace("#card-", "").replace("#", "");
      for (const group of FEATURE_GROUPS) {
        const component = group.components.find(
          (c) => c.id === cardId || c.name.toLowerCase() === cardId.toLowerCase(),
        );
        if (component) {
          setSelectedFeatureId(group.id);
          setSearchQuery("");
          scrollToCardAnchor(`card-${component.id}`, "auto");
          break;
        }
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("popstate", handleHash);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("popstate", handleHash);
    };
  }, []);

  // Ensure anchor position stabilizes once the active feature's components mount
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const targetId = window.location.hash.replace("#", "");
    const timer = setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "auto", block: "start" });
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [selectedFeatureId]);

  // Filter components across all features if search query is present
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matched: ComponentDoc[] = [];
    for (const group of FEATURE_GROUPS) {
      for (const comp of group.components) {
        const matchName = comp.name.toLowerCase().includes(q);
        const matchDesc = comp.description.toLowerCase().includes(q);
        const matchCategory = comp.category.toLowerCase().includes(q);
        const matchTags = comp.tags?.some((t) => t.toLowerCase().includes(q));

        if (matchName || matchDesc || matchCategory || matchTags) {
          matched.push(comp);
        }
      }
    }
    return matched;
  }, [searchQuery]);

  const activeFeature = useMemo(() => {
    return FEATURE_GROUPS.find((g) => g.id === selectedFeatureId) ?? FEATURE_GROUPS[0];
  }, [selectedFeatureId]);

  const selectFeature = (featureId: string): void => {
    setSelectedFeatureId(featureId);
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="opscards-app">
      {/* Top Navbar */}
      <header className="app-navbar">
        <div className="navbar-brand-section">
          <a
            href="#"
            className="brand-logo-link"
            title="OpsCards — Useful data. Ready to go."
            onClick={(e) => {
              e.preventDefault();
              setSearchQuery("");
            }}
          >
            <img
              src="/opscards-logo.svg"
              alt="OpsCards Logo"
              className="opscards-logo-img"
              height="36"
            />
          </a>
          <span className="version-pill">v0.2.6</span>
        </div>

        {/* Search Bar */}
        <div className="navbar-search-section">
          <div className="search-input-wrapper">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <TextFieldInput
              type="text"
              className="search-input-field"
              placeholder="Search 65+ operational cards by name, tag, or props..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              inputProps={{ className: "search-input", "aria-label": "Search operational cards" }}
            />
            {searchQuery && (
              <OpsPressable
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                ✕
              </OpsPressable>
            )}
          </div>
        </div>

        {/* Global Statistics & Zoom */}
        <div className="navbar-stats-section">
          <div className="navbar-zoom-controls">
            <OpsPressable
              type="button"
              className="zoom-btn"
              title="Zoom out (⌘-)"
              onClick={() => setZoom((z) => Math.max(0.4, Math.round((z - 0.1) * 10) / 10))}
            >
              −
            </OpsPressable>
            <span className="zoom-level-text" title="Current zoom level">
              {Math.round(zoom * 100)}%
            </span>
            <OpsPressable
              type="button"
              className="zoom-btn"
              title="Zoom in (⌘+)"
              onClick={() => setZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 10) / 10))}
            >
              +
            </OpsPressable>
            {zoom !== 1 && (
              <OpsPressable
                type="button"
                className="zoom-reset-btn"
                title="Reset zoom to 100% (⌘0)"
                onClick={() => setZoom(1)}
              >
                100%
              </OpsPressable>
            )}
          </div>
          <div className="stat-pill">
            <span className="stat-number">{TOTAL_CARDS_COUNT}</span>
            <span className="stat-label">Cards</span>
          </div>
          <div className="stat-pill">
            <span className="stat-number">{FEATURE_GROUPS.length}</span>
            <span className="stat-label">Features</span>
          </div>
          <a
            href="https://github.com/nahushr/opscards"
            target="_blank"
            rel="noreferrer"
            className="navbar-github-link"
            title="GitHub Repository"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>
        </div>
      </header>

      {/* Main Container */}
      <div className="app-layout">
        {/* Sidebar */}
        <aside className="app-sidebar">
          <nav className="sidebar-introduction-nav" aria-label="Getting started">
            <OpsPressable
              type="button"
              className={`feature-nav-item introduction-nav-item ${isIntroductionSelected ? "active" : ""}`}
              aria-current={isIntroductionSelected ? "page" : undefined}
              onClick={() => selectFeature(INTRODUCTION_ID)}
            >
              <span className="feature-icon">
                <FeatureIcon name="introduction" size={16} />
              </span>
              <span className="feature-name">Introduction</span>
              {isIntroductionSelected && (
                <span className="feature-nav-current-indicator" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </OpsPressable>
          </nav>
          <div className="sidebar-header">
            <span className="sidebar-title">Feature Modules</span>
          </div>
          <nav className="sidebar-nav" aria-label="Feature modules grouped by area">
            {sidebarFeatureSections.map((section) => (
              <section className="sidebar-nav-section" key={section.label} aria-label={section.label}>
                <div className="sidebar-section-heading">{section.label}</div>
                {section.groups.map((group) => {
                  const isActive = selectedFeatureId === group.id && !searchQuery;
                  const isReviewed = REVIEWED_FEATURE_IDS.has(group.id);
                  return (
                    <OpsPressable
                      key={group.id}
                      type="button"
                      className={`feature-nav-item ${isActive ? "active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => selectFeature(group.id)}
                    >
                      {isReviewed ? (
                        <span
                          className="feature-reviewed-indicator"
                          role="img"
                          aria-label="Reviewed and finalized"
                          title="Reviewed and finalized"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      ) : (
                        <span className="feature-reviewed-spacer" aria-hidden="true" />
                      )}
                      <span className="feature-icon">
                        <FeatureIcon name={group.icon || group.id} size={16} />
                      </span>
                      <span className="feature-name">{group.name}</span>
                      <span className="feature-count-badge">{group.components.length}</span>
                      {isActive && (
                        <span className="feature-nav-current-indicator" aria-hidden="true">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      )}
                    </OpsPressable>
                  );
                })}
              </section>
            ))}
          </nav>

          {!isIntroductionSelected && (
            <div className="sidebar-quick-jump">
              <span className="quick-jump-title">In this feature</span>
              <ul className="quick-jump-list">
                {activeFeature.components.map((comp) => (
                  <li key={comp.id}>
                    <a
                      href={`#card-${comp.id}`}
                      className="quick-jump-link"
                      onClick={(e) => {
                        e.preventDefault();
                        window.history.pushState(null, "", `#card-${comp.id}`);
                        setSelectedFeatureId(activeFeature.id);
                        setSearchQuery("");
                        scrollToCardAnchor(`card-${comp.id}`, "smooth");
                      }}
                    >
                      {comp.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Content Viewer */}
        <main className="app-content">
          {searchResults ? (
            <section className="search-results-section">
              <div className="feature-header-banner">
                <div className="banner-top-row">
                  <span className="feature-large-icon">🔍</span>
                  <div className="banner-meta">
                    <div className="banner-title-line">
                      <h2 className="feature-title">Search Results</h2>
                      <span className="feature-badge">{searchResults.length} Cards Found</span>
                    </div>
                    <p className="feature-desc">
                      Showing matches for query &quot;<strong>{searchQuery}</strong>&quot;.
                    </p>
                  </div>
                </div>
              </div>

              {searchResults.length === 0 ? (
                <div className="no-search-results">
                  <h3>No matching cards found</h3>
                  <p>Try searching for words like &quot;product&quot;, &quot;shipping&quot;, &quot;order&quot;, or &quot;dialog&quot;.</p>
                  <OpsPressable
                    type="button"
                    className="clear-search-action-btn"
                    onClick={() => setSearchQuery("")}
                  >
                    Reset Search
                  </OpsPressable>
                </div>
              ) : (
                <div className="cards-grid-list">
                  {searchResults.map((comp) => (
                    <CardShowcase key={comp.id} component={comp} />
                  ))}
                </div>
              )}
            </section>
          ) : isIntroductionSelected ? (
            <Introduction
              onExploreProducts={() => selectFeature(FEATURE_GROUPS[0]?.id ?? "")}
            />
          ) : (
            <section className="feature-section">
              <div className="feature-header-banner">
                <div className="banner-top-row">
                  <span className="feature-large-icon">
                    <FeatureIcon name={activeFeature.icon || activeFeature.id} size={22} />
                  </span>
                  <div className="banner-meta">
                    <div className="banner-title-line">
                      <h2 className="feature-title">{activeFeature.name}</h2>
                      <span className="feature-badge">{activeFeature.badge}</span>
                    </div>
                    <p className="feature-desc">{activeFeature.description}</p>
                  </div>
                </div>
              </div>

              <div className="cards-grid-list">
                {activeFeature.components.map((comp) => (
                  <CardShowcase key={comp.id} component={comp} />
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
      <ToastContainer closeButtonAriaLabel="Close notification" />
    </div>
  );
}
