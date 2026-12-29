#!/usr/bin/env node
/**
 * OpsCards MCP Server (stdio JSON-RPC 2.0)
 *
 * Usage:
 *   node mcp/server.mjs --scope products   # Connect to Products tab only
 *   node mcp/server.mjs --scope navigation # Connect to Navigation tab only
 *   node mcp/server.mjs --scope content-storefront # Connect to Content & Storefront only
 *   node mcp/server.mjs --scope all        # Connect to the entire OpsCards project (default)
 *
 * Zero external dependencies — works directly with Claude Desktop, Claude Code,
 * Cursor, Windsurf, and Antigravity.
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

// Parse CLI flags:
//   --scope products | navigation | all (default: "all")
//   --data-dir /path/to/json     (optional host directory containing serverProducts.json, etc.)
function readFlag(argv, name) {
  const idx = argv.indexOf(`--${name}`);
  if (idx >= 0 && argv[idx + 1]) return argv[idx + 1].trim();
  const eqArg = argv.find((a) => a.startsWith(`--${name}=`));
  if (eqArg) return eqArg.slice(name.length + 3).trim();
  return null;
}

const argv = process.argv.slice(2);
const SCOPE = (readFlag(argv, "scope") || process.env.OPSCARDS_MCP_SCOPE || "all").toLowerCase();
const IS_PRODUCTS_ONLY = SCOPE === "products" || SCOPE === "product";
const IS_NAVIGATION_ONLY = SCOPE === "navigation" || SCOPE === "nav";

// Resolve optional data directory (never assumes `examples/` exists in the npm package).
const explicitDataDir = readFlag(argv, "data-dir") || process.env.OPSCARDS_DATA_DIR || null;
const DATA_DIR = explicitDataDir ? path.resolve(explicitDataDir) : null;

// Load JSON datasets lazily from host-supplied --data-dir (OPSCARDS_DATA_DIR)
const cache = new Map();
function loadJson(filename) {
  if (!DATA_DIR) {
    throw new Error(
      `No data directory configured for "${filename}". Pass --data-dir <path> or set OPSCARDS_DATA_DIR to enable live catalog queries.`,
    );
  }
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Dataset not found at ${filePath}.`);
  }
  if (!cache.has(filename)) {
    cache.set(filename, JSON.parse(fs.readFileSync(filePath, "utf8")));
  }
  return cache.get(filename);
}

const PRODUCT_COMPONENTS = [
  { id: "product-executive-dashboard", name: "ProductExecutiveDashboard", tags: ["Dashboard", "Executive", "KPI", "Charts"], summary: "Executive portfolio & working capital dashboard with live Category and Condition slicing across 9 KPI cards and 9 charts." },
  { id: "grid-product-details-cell", name: "GridProductDetailsCell", tags: ["Grid", "Cell"], summary: "Compact DataGrid cell displaying product thumbnail, title, brand, SKU, and category." },
  { id: "product-details-photo-gallery", name: "ProductDetailsPhotoGallery", tags: ["Gallery", "Media"], summary: "Interactive multi-photo viewer with zoom preview for product detail pages." },
  { id: "product-image-gallery", name: "ProductImageGallery", tags: ["Gallery", "Thumbnails"], summary: "Compact thumbnail strip and active image switcher for variant media." },
  { id: "product-sub-details-component", name: "ProductSubDetailsComponent", tags: ["Variants", "Sub-Details"], summary: "Structured read-only specification and policy summary block for products." },
  { id: "product-variant-grid-details", name: "ProductVariantGridDetails", tags: ["Variants", "DataGrid"], summary: "Expandable DataGrid row panel displaying variant SKUs, pricing, dimensions, and location stock." },
  { id: "product-card", name: "ProductCard", tags: ["Card", "Storefront"], summary: "Primary catalog card with pricing, discount badge, media, and quick action slots." },
  { id: "product-item-card", name: "ProductItemCard", tags: ["Card", "Line Item"], summary: "Horizontal product line-item card for orders, carts, and purchase order summaries." },
  { id: "product-search-card", name: "ProductSearchCard", tags: ["Search", "Autocomplete"], summary: "Compact search result card displaying product match, brand, category, and stock signal." },
  { id: "storefront-favourite-product-card", name: "StorefrontFavouriteProductCard", tags: ["Storefront", "Wishlist"], summary: "Customer wishlist/favourite product card with variant selectors and add-to-cart action." },
  { id: "product-allocation-queue", name: "ProductAllocationQueue", tags: ["Fulfillment", "Queue"], summary: "Interactive allocation queue for assigning product units across fulfillment locations." },
  { id: "product-review", name: "ProductReview", tags: ["Reviews", "Feedback"], summary: "Full-width customer review thread with star ratings, reactions, emojis, and store replies." },
  { id: "storefront-product-landing-page", name: "StorefrontProductLandingPage", tags: ["PDP", "Buy Now", "Add to Cart", "Storefront"], summary: "Full-width product landing page with image gallery, color/size variant pickers, live stock status, quantity stepper, Add to Cart, Buy Now, trust strip, tabbed specs/reviews, and related products." },
  { id: "product-variant-modal", name: "ProductVariantModal", tags: ["Modal", "Variants", "Packaging", "Scale 100+"], summary: "Scalable multi-attribute product variant and packaging inspector modal (formerly OpsProductVariantModal) for 100+ SKU combinations." },
  { id: "product-grid", name: "ProductGrid", tags: ["DataGrid", "Server", "Saved Views"], summary: "Server-capable catalog DataGrid with nested filtering, saved views, sorting, pagination, and variant expansion." },
  { id: "add-edit-product", name: "AddEditProduct", tags: ["Form", "CRUD"], summary: "Multi-section product & variant editor with rich HTML descriptions, policies, media upload, and location stock." },
  { id: "view-product-details", name: "ViewProductDetails", tags: ["View", "Detail"], summary: "Read-only product view with specs, policies, variants, linked Orders & Purchase Orders grids, internal notes, and audit trail." },
];

const NAVIGATION_COMPONENTS = [
  { id: "opscard-feature-sidebar", name: "OpsCardFeatureSidebar", tags: ["Sidebar", "Feature navigation", "Quick links"], summary: "Grouped feature navigation with reviewed and MCP markers, counts, active destinations, and component quick links." },
  { id: "email-template-sidebar-navigation", name: "EmailTemplateSidebarNavigation", tags: ["Email", "Receipt", "Templates", "Sidebar"], summary: "Compact grouped email and receipt template navigation with selection and a scrollable list." },
  { id: "horizontal-tabs-navigation", name: "HorizontalTabsNavigation", tags: ["Tabs", "Company settings", "Keyboard navigation"], summary: "Responsive horizontal section tabs with caller-supplied icons and counts, active state, and keyboard navigation." },
  { id: "website-project-sidebar-navigation", name: "WebsiteProjectEditor Sidebar", tags: ["Website project", "File explorer", "Sidebar"], summary: "Navigation showcase of the exact PolyForm WebsiteProjectEditor component, including its Explorer actions, project tree, and file selection." },
  { id: "ops-card-navigation", name: "OpsCardNavigation", tags: ["Application", "Top bar", "Sidebar"], summary: "Application navigation with a top bar, collapsible sidebar, grouped destinations, and page content." },
  { id: "grid-views-panel", name: "GridViewsPanel", tags: ["Grid", "Saved views", "Navigation"], summary: "Reusable saved-views sidebar with selection, inline add and rename, and host-provided view actions." },
];

const FEATURE_MODULES = [
  { id: "Product", scope: "products", name: "Products", count: 15, mcpEnabled: true, description: "Product cards, pricing, visual galleries, variants, executive dashboard, and catalog grids." },
  { id: "Packaging", scope: "packaging", name: "Packaging", count: 7, mcpEnabled: true, description: "Package specs, executive dashboard, grids, and linked Order/PO views." },
  { id: "FulfillmentCenters", scope: "fulfillment-centers", name: "Fulfillment Centers", count: 7, mcpEnabled: true, description: "Pickup location profiles, executive dashboard, inventory grids, and linked Order/PO/Shipment views." },
  { id: "Order", scope: "orders", name: "Orders", count: 11, mcpEnabled: true, description: "Order & PO executive dashboard, grids, summaries, approval cards, and detail views." },
  { id: "Shipments", scope: "shipments", name: "Shipments", count: 9, mcpEnabled: true, description: "Carrier tracking, executive dashboard, allocations, insurance photos, and shipment grids." },
  { id: "Payments", scope: "payments", name: "Payments", count: 11, mcpEnabled: true, description: "Payments executive dashboard, checkout pages, summaries, completion cards, and grids." },
  { id: "Promotions", scope: "promotions", name: "Promotions", count: 4, mcpEnabled: true, description: "Promotions executive dashboard, promo cards, grids, and add/edit forms." },
  { id: "Customer", scope: "customers", name: "Customer/Leads", count: 22, mcpEnabled: true, description: "Customer & leads executive dashboard, ClientLandingPage (100 clients + search + pagination), company settings, integrations, and CRM grids." },
  { id: "User", scope: "users", name: "User & Identity", count: 17, mcpEnabled: true, description: "Workforce executive dashboard, users, groups, permissions, audit logs, and detail views." },
  { id: "Chat", scope: "chat", name: "Chat & Discussions", count: 9, mcpEnabled: true, description: "Messaging executive dashboard, threaded discussions, AI bot chat, and messages grid." },
  { id: "SupportContactUs", scope: "support", name: "Support/Contact Us", count: 6, mcpEnabled: true, description: "Support executive dashboard, queue overview, ticket cards, add/edit form, and ticket detail view." },
  { id: "Events", scope: "meetings", name: "Meetings", count: 4, mcpEnabled: true, description: "Meeting calendar, event forms and details, and an executive dashboard for scheduling volume, categories, start times, and invitation responses." },
  { id: "EmailReceiptTemplates", scope: "email-receipt-templates", name: "Email & Receipt Templates", count: 1, mcpEnabled: true, description: "Transactional email and receipt templates, merge variables, HTML content, and rendered previews." },
  { id: "Content", scope: "content-storefront", name: "Content & Storefront", count: 4, mcpEnabled: true, description: "Storefront template summaries, responsive footer content, web-template editing, and live website project previews." },
  { id: "Metrics", scope: "metrics", name: "Metrics & KPIs", count: 17, mcpEnabled: true, description: "Prop-driven KPI cards, health scores, scorecards, leaderboards, distributions, and alerts." },
  { id: "Charts", scope: "charts", name: "Charts & Graphs", count: 26, mcpEnabled: true, description: "Prop-driven combo, treemap, waterfall, donut, histogram, scatter, and bullet charts." },
  { id: "UIPrimitives", scope: "ui-primitives", name: "UI Primitives & Feedback", count: 4, mcpEnabled: true, description: "Core UI building blocks shared across modules: OpsModal, OpsModalWithTabs, ToastContainer notifications, and semantic OpsText typography." },
  { id: "Miscellaneous", scope: "miscellaneous", name: "Miscellaneous", count: 3, mcpEnabled: true, description: "Reusable operational utilities, including task lists, resource lists, and JSON payload inspection." },
  { id: "Navigation", scope: "navigation", name: "Navigation", count: 6, mcpEnabled: true, description: "Reusable feature navigation, template navigation, horizontal tabs, website project sidebars, application navigation, and saved grid views." },
];

function computeExecutiveMetrics({ category, condition } = {}) {
  const products = loadJson("serverProducts.json");
  const variants = loadJson("serverProductVariants.json");
  const categories = loadJson("serverProductCategories.json");
  const stockMappings = loadJson("serverProductVariantPickupLocationMappings.json");

  const catById = new Map(categories.map((c) => [c.categoryId ?? c.id, c.name]));
  const prodById = new Map(products.map((p) => [p.productId, p]));
  const unitsByVar = new Map();
  for (const s of stockMappings) {
    if (!s.isActive) continue;
    unitsByVar.set(s.productVariantId, (unitsByVar.get(s.productVariantId) || 0) + (Number(s.availableStock) || 0));
  }

  const catNorm = category ? String(category).toLowerCase() : null;
  const condNorm = condition ? String(condition).toUpperCase() : null;

  let activeProducts = 0;
  let activeSkus = 0;
  let totalUnits = 0;
  let grossValue = 0;
  let netValue = 0;
  let discountSum = 0;
  const byCategory = new Map();
  const byBrand = new Map();
  const byCondition = new Map();

  for (const p of products) {
    if (p.isDeleted) continue;
    const catName = catById.get(p.categoryId) || "Other";
    if (catNorm && !catName.toLowerCase().includes(catNorm)) continue;
    activeProducts++;
  }

  for (const v of variants) {
    if (v.isDeleted) continue;
    const p = prodById.get(v.productId);
    if (!p || p.isDeleted) continue;
    const catName = catById.get(p.categoryId) || "Other";
    if (catNorm && !catName.toLowerCase().includes(catNorm)) continue;
    const cond = (v.condition || "NEW").toUpperCase();
    if (condNorm && cond !== condNorm) continue;

    const units = unitsByVar.get(v.productVariantId) || 0;
    const price = Number(v.price) || 0;
    const disc = Number(v.discount) || 0;
    const discPct = v.isDiscountPercent ? disc : price > 0 ? (disc / price) * 100 : 0;
    const netPrice = v.isDiscountPercent ? price * (1 - disc / 100) : Math.max(0, price - disc);

    activeSkus++;
    totalUnits += units;
    grossValue += price * units;
    netValue += netPrice * units;
    discountSum += discPct;

    byCategory.set(catName, (byCategory.get(catName) || 0) + netPrice * units);
    const brand = p.brand || "Unknown";
    byBrand.set(brand, (byBrand.get(brand) || 0) + netPrice * units);
    byCondition.set(cond, (byCondition.get(cond) || 0) + 1);
  }

  return {
    scope: { category: category || "ALL", condition: condition || "ALL" },
    activeProducts,
    activeSkus,
    totalUnits,
    grossValueUsd: Math.round(grossValue),
    netValueUsd: Math.round(netValue),
    markdownExposureUsd: Math.round(Math.max(0, grossValue - netValue)),
    avgDiscountPercent: activeSkus > 0 ? Number((discountSum / activeSkus).toFixed(2)) : 0,
    msrpRealizationPercent: grossValue > 0 ? Number(((netValue / grossValue) * 100).toFixed(2)) : 0,
    topCategoriesByNetValue: Array.from(byCategory.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, val]) => ({ name, netValueUsd: Math.round(val) })),
    topBrandsByNetValue: Array.from(byBrand.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, val]) => ({ name, netValueUsd: Math.round(val) })),
    skuConditionMix: Object.fromEntries(byCondition.entries()),
  };
}

// Tool definitions
const PRODUCTS_TOOLS = [
  {
    name: "list_products_components",
    description: "List all 15 OpsCards Products tab UI components with their IDs, names, tags, and summaries.",
    inputSchema: { type: "object", properties: { tag: { type: "string", description: "Optional tag filter (e.g. DataGrid, Dashboard, Card, Form)." } } },
  },
  {
    name: "get_product_component_info",
    description: "Get summary metadata and import usage for a specific Products component by id or name.",
    inputSchema: {
      type: "object",
      properties: { component: { type: "string", description: "Component name or id (e.g. ProductGrid, ViewProductDetails, ProductExecutiveDashboard)." } },
      required: ["component"],
    },
  },
  {
    name: "search_products_catalog",
    description: "Search the OpsCards product catalog (1,000 products, 8,872 variants) by keyword, category, brand, or condition.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keyword matching title, brand, or SKU." },
        category: { type: "string", description: "Category name filter (e.g. Outerwear, Footwear, Navigation)." },
        brand: { type: "string", description: "Brand filter." },
        condition: { type: "string", description: "Variant condition filter (NEW, NEW_WITH_TAGS, LIKE_NEW, REFURBISHED, USED_WITH_DEFECTS)." },
        limit: { type: "number", description: "Maximum number of products to return (default 10, max 50)." },
      },
    },
  },
  {
    name: "get_product_details",
    description: "Fetch full details, variants, pricing, and on-hand stock totals for a product by productId or SKU.",
    inputSchema: {
      type: "object",
      properties: {
        productId: { type: "number", description: "Numeric productId (e.g. 1000)." },
        sku: { type: "string", description: "Variant SKU to look up." },
      },
    },
  },
  {
    name: "get_product_executive_metrics",
    description: "Compute live executive KPIs for the Products catalog: Net/Gross valuation, total units, markdown exposure, realization rate, top categories, top brands, and condition mix.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", description: "Optional category name slice." },
        condition: { type: "string", description: "Optional condition slice (NEW, REFURBISHED, USED_WITH_DEFECTS, etc.)." },
      },
    },
  },
];

const NAVIGATION_TOOLS = [
  {
    name: "list_navigation_components",
    description: "List the six reusable OpsCards Navigation tab components with IDs, names, tags, and summaries.",
    inputSchema: {
      type: "object",
      properties: { tag: { type: "string", description: "Optional tag filter (e.g. Sidebar, Tabs, Saved views, File explorer)." } },
    },
  },
  {
    name: "get_navigation_component_info",
    description: "Get summary metadata and an import example for a specific Navigation component by ID or name.",
    inputSchema: {
      type: "object",
      properties: { component: { type: "string", description: "Component name or ID, such as HorizontalTabsNavigation or WebsiteProjectEditor Sidebar." } },
      required: ["component"],
    },
  },
  {
    name: "search_navigation_components",
    description: "Search the six Navigation components by name, ID, tags, or summary text.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", description: "Text to match against component names, IDs, tags, or summaries." } },
      required: ["query"],
    },
  },
];

const GLOBAL_TOOLS = [
  {
    name: "list_feature_modules",
    description: "List all feature modules in the OpsCards library along with card counts and MCP coverage status.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_all_mcp_servers",
    description: "List available OpsCards MCP connection scopes (individual module servers vs. unified entire-project server).",
    inputSchema: { type: "object", properties: {} },
  },
];

const CUSTOMER_COMPONENTS = [
  { id: "customer-leads-executive-dashboard", name: "CustomerLeadsExecutiveDashboard", tags: ["Dashboard", "Executive", "Customers", "Leads"], summary: "Executive customer & CRM dashboard with LTV rankings, lead pipeline stages, acquisition sources, and segments." },
  { id: "client-landing-page", name: "ClientLandingPage", tags: ["Clients", "Directory", "Landing Page", "Search", "Pagination"], summary: "Paginated client directory landing page with 100 searchable ClientCards, status filter pills, and SuperDataGrid-style pagination." },
  { id: "company-settings-form", name: "CompanySettingsForm", tags: ["Settings", "Integrations", "Support"], summary: "Company profile, addresses, feature flags, third-party integrations, and embedded support tickets." },
  { id: "leads-grid", name: "LeadsGrid", tags: ["DataGrid", "CRM", "Leads"], summary: "Server-capable CRM leads grid with saved views and pipeline actions." },
  { id: "view-lead-details", name: "ViewLeadDetails", tags: ["View", "CRM", "Leads"], summary: "Read-only CRM lead detail view with contacts, notes, and audit trail." },
];

const CONTENT_COMPONENTS = [
  { id: "storefront-template-card", name: "StorefrontTemplateCard", tags: ["Storefront", "Web Templates", "Website", "Actions"], summary: "Storefront identity card with a configurable icon, linked website, status chip, and actions." },
  { id: "storefront-footer", name: "StorefrontFooter", tags: ["Storefront", "Footer", "Branding", "Navigation"], summary: "Responsive storefront footer with brand identity, navigation links, trust badges, and configurable colors." },
  { id: "add-edit-web-template", name: "AddEditWebTemplate", tags: ["Storefront", "Website", "Editor", "Form"], summary: "Storefront template editor for identity, payment and catalog settings, product selection, notes, and website project files." },
  { id: "website-project-editor", name: "WebsiteProjectEditor", tags: ["Storefront", "Website project", "Code editor", "Live preview"], summary: "Storefront file explorer and code editor with a live rendered website preview." },
];

const MODULE_TOOL = {
  name: "get_module_overview",
  description: "Return overview metadata, scope, card count, and MCP status for the active OpsCards module (or all modules when --scope all).",
  inputSchema: {
    type: "object",
    properties: {
      scope: { type: "string", description: "Optional module scope filter (e.g. products, packaging, fulfillment-centers, orders, shipments, payments, promotions, customers, users, chat, support, meetings, email-receipt-templates, content-storefront, metrics, charts, ui-primitives, miscellaneous, navigation)." },
    },
  },
};

const ACTIVE_TOOLS = IS_PRODUCTS_ONLY
  ? PRODUCTS_TOOLS
  : IS_NAVIGATION_ONLY
    ? [...NAVIGATION_TOOLS, MODULE_TOOL, ...GLOBAL_TOOLS]
  : SCOPE === "all"
    ? [...PRODUCTS_TOOLS, ...NAVIGATION_TOOLS, MODULE_TOOL, ...GLOBAL_TOOLS]
    : [MODULE_TOOL, ...GLOBAL_TOOLS];

const RESOURCES = [
  {
    uri: "opscards://products/components",
    name: "Products Components Registry",
    description: "Self-contained metadata registry for all 15 OpsCards Products tab components.",
    mimeType: "application/json",
  },
  {
    uri: "opscards://navigation/components",
    name: "Navigation Components Registry",
    description: "Self-contained metadata registry for all six OpsCards Navigation tab components.",
    mimeType: "application/json",
  },
  ...(DATA_DIR
    ? [
        {
          uri: "opscards://products/categories",
          name: "Product Categories",
          description: "Product categories loaded from the configured --data-dir.",
          mimeType: "application/json",
        },
        {
          uri: "opscards://products/executive-summary",
          name: "Product Executive Summary",
          description: "Live executive rollup computed from the configured --data-dir.",
          mimeType: "application/json",
        },
      ]
    : []),
];

function handleToolCall(name, args = {}) {
  switch (name) {
    case "list_navigation_components": {
      const tag = args.tag ? String(args.tag).toLowerCase().trim() : null;
      const items = tag
        ? NAVIGATION_COMPONENTS.filter((component) => component.tags.some((item) => item.toLowerCase().includes(tag)))
        : NAVIGATION_COMPONENTS;
      return { count: items.length, components: items };
    }
    case "get_navigation_component_info": {
      const query = String(args.component || "").toLowerCase().trim();
      const match = NAVIGATION_COMPONENTS.find((component) =>
        component.id === query || component.name.toLowerCase() === query || component.name.toLowerCase().includes(query),
      );
      if (!match) return { error: `Component "${args.component}" not found in Navigation module.` };
      return {
        ...match,
        importSnippet: `import { ${match.name} } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";`,
      };
    }
    case "search_navigation_components": {
      const query = String(args.query || "").toLowerCase().trim();
      if (!query) return { count: 0, components: [] };
      const components = NAVIGATION_COMPONENTS.filter((component) =>
        `${component.id} ${component.name} ${component.tags.join(" ")} ${component.summary}`.toLowerCase().includes(query),
      );
      return { count: components.length, components };
    }
    case "list_products_components": {
      const tag = args.tag ? String(args.tag).toLowerCase() : null;
      const items = tag
        ? PRODUCT_COMPONENTS.filter((c) => c.tags.some((t) => t.toLowerCase().includes(tag)))
        : PRODUCT_COMPONENTS;
      return { count: items.length, components: items };
    }
    case "get_product_component_info": {
      const q = String(args.component || "").toLowerCase().trim();
      const match = PRODUCT_COMPONENTS.find((c) => c.id === q || c.name.toLowerCase() === q || c.name.toLowerCase().includes(q));
      if (!match) return { error: `Component "${args.component}" not found in Products module.` };
      return {
        ...match,
        importSnippet:
          match.id === "product-executive-dashboard"
            ? `// Showcase dashboard built from @simplishelf/opscards Metrics & Charts\nimport ProductExecutiveDashboardExample from "./examples/src/components/Products/components/ProductExecutiveDashboardExample";`
            : `import { ${match.name} } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";`,
      };
    }
    case "search_products_catalog": {
      const products = loadJson("serverProducts.json");
      const variants = loadJson("serverProductVariants.json");
      const categories = loadJson("serverProductCategories.json");
      const catById = new Map(categories.map((c) => [c.categoryId ?? c.id, c.name]));

      const query = args.query ? String(args.query).toLowerCase() : null;
      const catFilter = args.category ? String(args.category).toLowerCase() : null;
      const brandFilter = args.brand ? String(args.brand).toLowerCase() : null;
      const condFilter = args.condition ? String(args.condition).toUpperCase() : null;
      const limit = Math.min(50, Math.max(1, Number(args.limit) || 10));

      const variantsByProd = new Map();
      for (const v of variants) {
        if (v.isDeleted) continue;
        const arr = variantsByProd.get(v.productId);
        if (arr) arr.push(v);
        else variantsByProd.set(v.productId, [v]);
      }

      const matches = [];
      for (const p of products) {
        if (p.isDeleted) continue;
        const catName = catById.get(p.categoryId) || "Other";
        if (catFilter && !catName.toLowerCase().includes(catFilter)) continue;
        if (brandFilter && !String(p.brand || "").toLowerCase().includes(brandFilter)) continue;
        const pVars = variantsByProd.get(p.productId) || [];
        const filteredVars = condFilter ? pVars.filter((v) => String(v.condition || "").toUpperCase() === condFilter) : pVars;
        if (condFilter && filteredVars.length === 0) continue;

        if (query) {
          const hay = `${p.title || ""} ${p.brand || ""} ${catName} ${filteredVars.map((v) => v.sku || "").join(" ")}`.toLowerCase();
          if (!hay.includes(query)) continue;
        }

        matches.push({
          productId: p.productId,
          title: p.title,
          brand: p.brand,
          category: catName,
          taxCategory: p.taxCategory,
          isFragile: Boolean(p.isFragile),
          variantCount: filteredVars.length,
          sampleSkus: filteredVars.slice(0, 3).map((v) => v.sku),
        });
        if (matches.length >= limit) break;
      }

      return { returned: matches.length, limit, products: matches };
    }
    case "get_product_details": {
      const products = loadJson("serverProducts.json");
      const variants = loadJson("serverProductVariants.json");
      const categories = loadJson("serverProductCategories.json");
      const stockMappings = loadJson("serverProductVariantPickupLocationMappings.json");

      const catById = new Map(categories.map((c) => [c.categoryId ?? c.id, c.name]));
      let targetProdId = args.productId != null ? Number(args.productId) : null;
      if (targetProdId == null && args.sku) {
        const skuUpper = String(args.sku).toUpperCase();
        const foundVar = variants.find((v) => String(v.sku || "").toUpperCase() === skuUpper);
        if (foundVar) targetProdId = foundVar.productId;
      }
      const product = products.find((p) => p.productId === targetProdId);
      if (!product) return { error: "Product not found for the given productId or sku." };

      const unitsByVar = new Map();
      for (const s of stockMappings) {
        if (!s.isActive) continue;
        unitsByVar.set(s.productVariantId, (unitsByVar.get(s.productVariantId) || 0) + (Number(s.availableStock) || 0));
      }

      const pVars = variants
        .filter((v) => v.productId === product.productId && !v.isDeleted)
        .map((v) => ({
          productVariantId: v.productVariantId,
          sku: v.sku,
          sizeLabel: v.sizeLabel,
          colorLabel: v.colorLabel,
          condition: v.condition,
          price: v.price,
          discount: v.discount,
          isDiscountPercent: v.isDiscountPercent,
          countryOfManufacture: v.countryOfManufacture,
          onHandUnits: unitsByVar.get(v.productVariantId) || 0,
        }));

      return {
        productId: product.productId,
        title: product.title,
        brand: product.brand,
        category: catById.get(product.categoryId) || "Other",
        taxCategory: product.taxCategory,
        isFragile: Boolean(product.isFragile),
        minOrderQuantity: product.minOrderQuantity,
        maxOrderQuantity: product.maxOrderQuantity,
        totalOnHandUnits: pVars.reduce((sum, v) => sum + v.onHandUnits, 0),
        variants: pVars,
      };
    }
    case "get_product_executive_metrics":
      return computeExecutiveMetrics(args);
    case "get_module_overview": {
      const targetScope = String(args.scope || SCOPE || "all").toLowerCase();
      if (targetScope === "all") return { scope: "all", modules: FEATURE_MODULES };
      const mod = FEATURE_MODULES.find((m) => m.scope === targetScope || m.id.toLowerCase() === targetScope);
      if (!mod) return { error: `Unknown module scope: "${targetScope}"`, availableScopes: FEATURE_MODULES.filter((m) => m.mcpEnabled).map((m) => m.scope) };
      return {
        scope: mod.scope,
        module: mod,
        ...(mod.scope === "customers" ? { highlightedComponents: CUSTOMER_COMPONENTS } : {}),
        ...(mod.scope === "content-storefront" ? { highlightedComponents: CONTENT_COMPONENTS } : {}),
        ...(mod.scope === "navigation" ? { highlightedComponents: NAVIGATION_COMPONENTS } : {}),
        note: "Pass --data-dir <path> to query live host datasets.",
      };
    }
    case "list_feature_modules":
      return { totalModules: FEATURE_MODULES.length, modules: FEATURE_MODULES };
    case "list_all_mcp_servers":
      return {
        activeScope: SCOPE,
        modes: [
          ...FEATURE_MODULES.filter((module) => module.mcpEnabled).map((module) => ({
            scope: module.scope,
            command: `node mcp/server.mjs --scope ${module.scope}`,
            description: `Connect AI to the ${module.name} tab only.`,
          })),
          { scope: "all", command: "node mcp/server.mjs --scope all", description: "Connect AI to the entire OpsCards project across all modules." },
        ],
      };
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function handleResourceRead(uri) {
  switch (uri) {
    case "opscards://navigation/components":
      return JSON.stringify(NAVIGATION_COMPONENTS, null, 2);
    case "opscards://products/components":
      return JSON.stringify(PRODUCT_COMPONENTS, null, 2);
    case "opscards://products/categories":
      return JSON.stringify(loadJson("serverProductCategories.json"), null, 2);
    case "opscards://products/executive-summary":
      return JSON.stringify(computeExecutiveMetrics(), null, 2);
    default:
      throw new Error(`Unknown resource: ${uri}`);
  }
}

function sendResponse(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`);
}

function sendError(id, code, message) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } })}\n`);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return sendError(null, -32700, "Parse error");
  }

  const { id, method, params } = req;
  if (id === undefined || id === null) {
    // Notification (e.g. notifications/initialized) — no reply required
    return;
  }

  try {
    if (method === "initialize") {
      return sendResponse(id, {
        protocolVersion: "2024-11-05",
        capabilities: {
          tools: { listChanged: false },
          resources: { listChanged: false },
        },
        serverInfo: {
          name: SCOPE === "all" ? "opscards-mcp" : `opscards-${SCOPE}-mcp`,
          version: "0.2.6",
        },
      });
    }
    if (method === "ping") {
      return sendResponse(id, {});
    }
    if (method === "tools/list") {
      return sendResponse(id, { tools: ACTIVE_TOOLS });
    }
    if (method === "tools/call") {
      const data = handleToolCall(params?.name, params?.arguments);
      return sendResponse(id, {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      });
    }
    if (method === "resources/list") {
      return sendResponse(id, { resources: RESOURCES });
    }
    if (method === "resources/read") {
      const text = handleResourceRead(params?.uri);
      return sendResponse(id, {
        contents: [{ uri: params?.uri, mimeType: "application/json", text }],
      });
    }
    return sendError(id, -32601, `Method not found: ${method}`);
  } catch (err) {
    return sendError(id, -32000, err instanceof Error ? err.message : String(err));
  }
});
