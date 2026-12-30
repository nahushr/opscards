# OpsCards Agent & Architecture Guide

This document defines the mandatory architectural conventions, directory structure, and component contracts for `opscards` and its showcase application under `examples/`. All contributors and coding agents must follow these rules.

---

## 1. Prop-Driven Architecture

- **Design-first, zero hidden business logic**: OpsCards components are reusable UI surfaces built over `@simplishelf/polyform`, MUI X DataGrid, and OpsCards primitives. Hosts supply all domain copy (`labels`), icon overrides (`icons`), card/section schemas (`cards`), test fixtures (`testData`), and behavior callbacks (`onSubmit`, `onFieldChange`, `onClick`, `onAction`, API loaders).
- **No pre-baked taxonomy or catalog datasets inside `src/`**: Static product categories, Google taxonomy trees, or company category leaves live in `@simplishelf/polyform` or the consuming application — never inside `opscards/src/`.
- **Strict TypeScript contracts**: Every component declares typed `*Data`, `*Labels`, `*Icons` (when applicable), and `*Props` interfaces exported from `src/index.ts`.

---

## 2. `src/` Directory Organization

- **Domain component folders** (`src/components/Products/`, `Packaging/`, `FulfillmentCenters/`, `OrderAndShipments/`, `Payments/`, etc.):
  - Each component lives in its own `.tsx` file (e.g., `ProductCard.tsx`, `AddEditProduct.tsx`).
  - Domain-specific runtime schemas, label contracts, and test-data builders live under `src/components/<Domain>/utils/` (not `data/`).
  - Do **not** create `src/types/`, `src/data/`, or `src/components/<Domain>/data/` folders.
- **Shared utilities** (`src/utils/`):
  - Strictly for cross-cutting helpers shared across domains (e.g., `formatters.ts`, `iconResolver.tsx`, common grid/form utilities).
- **Third-party integrations** (`src/integrations/`):
  - All external provider adapters belong here: `googlePayService.ts`, `payPalService.ts`, `razorPayService.ts`, `shippoService.ts`, `taxService.ts`.
  - Components inside `Payments/`, `OrderAndShipments/`, or `Products/` must import provider helpers from `src/integrations/`.
- **Consolidated SCSS modules** (`src/styles/`):
  - Styling uses SCSS modules strictly (`*.module.scss`).
  - Keep one consolidated stylesheet per domain (`products.module.scss`, `packaging.module.scss`, `fulfillmentCenters.module.scss`, `orderAndShipments.module.scss`, `payments.module.scss`, `grid.module.scss`, etc.) rather than scattered per-file CSS/SCSS files.

---

## 3. Interaction Logging (No `customConsole` Gating)

- **Never add a `customConsole?: boolean` gating prop** to components.
- Components must invoke user-provided interaction callbacks (`onCustomConsoleLog`, `onFieldChange`, `onClick`, `onSubmit`, `onAction`, `onImageClick`, etc.) unconditionally whenever those handlers are passed. Host applications suppress logging by simply omitting or changing their own callback.

---

## 4. Main Grids & Saved Views Endpoints Contract

All main domain grids (`ProductGrid`, `PackageGrid`, `PickupLocationGrid`, `OrderGrid`, `PurchaseOrderGrid`, `PaymentsGrid` via `EntityGridProps` / `SuperDataGrid`) support full server-driven data and saved view management through either grouped `endpoints` or top-level endpoint props:

- `fetchData(request: SuperDataGridDataRequest): Promise<SuperDataGridDataResponse<Row>>`
  - **View precedence rule**: When `request.viewId` is present (a saved view is active), `fetchData` receives `filterModel: null` — ad-hoc filters are ignored so filtering executes strictly via the saved view while still honoring `paginationModel`, `sortModel`, and `includeDeleted`.
- `getViews(): Promise<readonly SuperDataGridView[]>` — fetches saved views for the grid.
- `addEditView(payload: SuperDataGridSaveViewPayload): Promise<SuperDataGridView>` — edits the existing view when `payload.viewId` is supplied; creates a new view otherwise.
- `deleteView(viewId: string): Promise<void>` — removes a saved view by ID.

Inline editor sub-grids (such as pickup-location stock grids inside `AddEditProduct`, `AddEditPackage`, or `AddEditFulfillmentCenter`) keep a single `fetchData` loader with `hideViews` enabled.

---

## 5. Component-Specific Structural Rules

- **`GridProductDetailsCell`**: Strictly accepts a **single** product object via `data: GridProductDetailsData`. Do not accept arrays or `items`.
- **`ProductPickerCard`**: Accepts either single `product` or array (`products` / `items`) to render multiple picker cards, and renders an interactive packaging type dropdown (`packagingOptions`, `onPackagingChange`) alongside variant selectors.
- **`StorefrontFavouriteProductCard`**: Surfaces all `ProductSubDetailsComponent` metadata (brand, category, tax category, min/max order quantities, packaging label, material, dimensions, compliance flags, location inventory, warranty & return policies) in its expandable detail drawer.
- **Read-only `View*` components** (`ViewProductDetails`, `ViewPackageDetails`, `ViewPickupLocationDetails`, `ViewOrderDetails`, `ViewPurchaseOrderDetails`, `ViewPaymentDetails`):
  - Accept prop-driven `icon` / `icons` overrides resolved via `resolveOpsIcon` (`src/utils/iconResolver.tsx`).
  - **No nested `Record activity` cards**: When `OpsViewSchemaRenderer` renders `AuditTrailCard` inside a host card section, it passes `embedded` so `AuditTrailCard` does not wrap itself in a second bordered card container.

---

## 6. `examples/` Modular Showcase & Mock Backend Services

- **Shared PolyForm showcase shell:** Component cards use `PolyFormComponentCard` from `@simplishelf/polyform` for Preview/React Code, Desktop/Tablet/Mobile sizing, and editable source. Do not add a local code renderer or device frame. Keep OpsCards-specific API, data, console, and sandbox tools around the shared card.
- **Shared navigation:** The showcase uses `FeatureSidebarNavigation` from `@simplishelf/polyform/navigation`; do not reintroduce a local section sidebar or navigation copy.

For the primary domain groups (`Products`, `Packaging`, `FulfillmentCenters`, `OrderAndShipments`, `Payments`), every showcase module follows this exact layout:

```
examples/src/components/<Domain>/
├── data/
│   ├── <component>-data.ts   # Standalone fixture/labels per component (duplicated if shared)
│   └── index.ts
├── apiDoc/
│   ├── <component>-api.ts    # Individually authored props + dataSchema doc per component
│   └── index.ts
├── components/
│   └── <ComponentName>Example.tsx  # Runnable React example wired to live console logging
└── index.tsx                 # Accumulates data/, apiDoc/, components/ + ?raw imports
```

- **Exact React Code sync**: `index.tsx` imports every `<ComponentName>Example` both as a React component and as raw source via Vite `?raw` (`code: componentSource`) so the React Code tab always matches the live preview line-for-line.
- **No global `schemas.ts` or monolith `data.ts`**: Every component doc owns its own `dataPreview` (for `{ } Data`) and `apiDoc` (for `Props & Data Schema`).
- **Showcase interaction logging**: Every top-5 component renders with `{ } Data` and `Console Log` enabled, logging clicks, input/dropdown changes, filter/view requests, and form payloads to `logToShowcaseConsole`.
- **Mock API services** (`examples/src/mockservices/`):
  - Split per entity (`mockProductService.ts`, `mockPackageService.ts`, `mockPickupLocationService.ts`, `mockOrderService.ts`, `mockPurchaseOrderService.ts`, `mockPaymentService.ts`) using `mockGridQueryHelper.ts`.
  - Each service maps UI filter column names to realistic backend DB columns via `COLUMN_TO_DB_MAP` (`translateFilterModelToDbQuery`), implements the `viewId`-first rule in `fetchData`, implements `getViews` / `addEditView` / `deleteView`, and queries JSON datasets in `examples/src/data/` (`serverProducts1000.json`, `serverPackages500.json`, `serverPickupLocations500.json`, `serverOrders500.json`, `serverPayments500.json`).
- **Example third-party adapters** (`examples/src/integrations/`):
  - Provider adapters and the local server-backed outreach/Apify clients live beside `mockservices/` and are not re-exported as mock data services.

---

## 7. Verification Checklist Before Completing Changes

Run both the library build/typecheck and the showcase Vite build:

```bash
npm run build && npm run build --prefix examples
```

Both commands must exit with code `0` and zero TypeScript errors.
