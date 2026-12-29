# OpsCards architecture audit

Audit date: 2026-12-29. Scope: `src/` and `examples/src/`. The accompanying [machine-readable inventory](./opscards-architecture-inventory.json) contains file and line locations; regenerate it from the repository root with `node scripts/audit-architecture.mjs`.

## Result

The requested architecture is **not yet consistently implemented**. This report is the baseline inventory plus the changes made in the current remediation pass. The fixes below cover specific high-impact cases; the remaining findings are still an implementation backlog, not a claim that the migration is complete.

The scanner examined 909 TypeScript/JavaScript files: 430 library files and 479 showcase files. It counts syntax and import patterns, not verified violations. For example, a native element inside the primitive that implements an Ops component is an expected implementation boundary; semantic HTML within charts or screen-reader content may also be appropriate. The scan does not inspect HTML inside template strings, CSS font declarations, dependencies, dynamically constructed JSX, or runtime behavior. `Array.from` is only a generation candidate: it can also transform existing data. Manual checks below establish specific problems. The refreshed scan after the control fixes reports 1,767 native text elements, 799 MUI icon imports, 155 native controls, and 61 MUI control uses.

### Remediation completed in this pass

- Migrated `AddEditWebTemplate`'s standard fields to schema-rendered `PolyForm` controls. Its logo uploader, platform-specific payment picker, product grid, and `WebsiteProjectEditor` remain composed from their dedicated PolyForm/OpsCards components. Updated its API document for the declared props and required `notes` field.
- Replaced `ClientLandingPage`'s direct MUI Typography, InputAdornment, icons, and raw buttons with `OpsText`, PolyForm/OpsCards input and pressable primitives, and the shared icon resolver.
- Replaced the title and empty-state Typography and direct icon imports in `SuperDataGridViewsSidebar` with `OpsText` and the shared icon resolver.
- Replaced direct MUI icon and button imports, MUI text fields, and the native session-rename input in `AIBotChat` with shared Ops icon resolution, PolyForm fields, and OpsCards pressable wrappers.
- Replaced the native chat-settings dialog in `ThreadDiscussion` with `OpsModal`; removed its duplicate hand-written focus trap so the shared modal owns focus and Escape handling.
- Added explicit JSON fixtures for user profiles, addresses, saved payment methods, user-group memberships, user-permission memberships, and the permission catalog. Each profile has five saved addresses and five payment methods. `mockUserService` now joins those records by IDs and includes related order rows; `UsersGrid` no longer invents fallback orders. Order rows now carry a nullable `customerUserId` foreign key.
- Removed the External Project tag from the showcase component header.
- Verified all user, group, order, address, payment-method, and permission foreign keys in these fixtures with an integrity check: 500 users, 500 groups, 1,099 memberships, 2,500 addresses, 2,500 payment methods, and 28,063 permission assignments with no missing or duplicate keys.

## Findings

### 1. Controls and 2. typography — high priority

- The refreshed scanner found 61 JSX uses of imported MUI controls in 10 files, and 155 native controls in 47 files (including 33 inputs, selects, or textareas). The list includes legitimate primitive implementations. The confirmed direct MUI text fields and icon buttons in `AIBotChat` have been migrated.
- It found 1,767 native text elements in 236 files and 15 direct MUI `Typography` uses in 6 files, including the `OpsText` implementation itself. The known direct Typography uses in `ClientLandingPage` and `SuperDataGridViewsSidebar` have been migrated.
- Apply the rule at component consumption boundaries: `OpsText` and PolyForm must still be allowed to implement their own underlying DOM and MUI components. Review semantic tags, links, screen-reader labels and chart SVG text before replacement. The inventory is a starting list, not a one-to-one migration count.

### 3. Form schemas — high priority

- `AddEditProduct` and `AddEditWebTemplate` now use `PolyForm` schema renderers for their standard field groups. Several other forms still construct controls directly; for example, `Chat/AddEditMessage.tsx` has no recognized schema renderer.
- Of 19 library files whose names resemble forms or add/edit components, 11 do not contain a recognized schema renderer. This filename-based heuristic includes helpers and wrappers, so it is a review queue rather than a count of noncompliant forms.
- Define schemas, repeatable sections and custom-field adapters first; retain controlled props, validation, accessibility, and callbacks while migrating. A form must not be judged schema-driven merely because its inputs are PolyForm wrappers.

### 4. Modals — high priority

- `OpsModal` and `OpsModalWithTabs` are already reused in many grids and details views. `ThreadDiscussion`'s chat-settings overlay now uses `OpsModal`. Audit remaining custom overlays and indirect wrappers separately; an import-only scan cannot prove all overlays compliant.

### 5. Icons — high priority

- The refreshed scanner found 799 `@mui/icons-material` import declarations across 166 files and 128 inline SVG elements in 40 files. Some SVGs are charts, logos, or custom graphics rather than icons. `ThreadDiscussion`, `AIBotChat`, `AddEditWebTemplate`, `ClientLandingPage`, and `SuperDataGridViewsSidebar` now use the shared icon resolver; many other files still import icons directly.
- Establish a documented Ops icon registry/adapter and caller override contract before replacing icons; preserve accessible names and do not convert chart geometry or brand art as if they were icons.

### 6. Tables — medium/high priority

- `SuperDataGrid` correctly wraps the MUI `DataGrid`; the scanner found one direct JSX use of the MUI grid, inside that wrapper. Imports of grid types and helpers do not establish another rendered grid.
- Three files render native table markup: `src/components/Metrics/MetricRetentionCard.tsx`, `src/components/Metrics/MetricScorecardCard.tsx`, and the showcase's `examples/src/components/PropsTable.tsx`. These conflict with a literal all-tables-through-SuperDataGrid rule. Assess the compact cohort matrix and API-reference semantics, then provide a compact/read-only SuperDataGrid configuration or agree a documented exception.

### 7. Chat — high priority

- There are no direct `@simplishelf/threadcraft` imports in the scanned application/library sources, and the root package does not declare it as a dependency. Names like `ThreadCraftComment` do not establish package reuse.
- `src/components/Chat/ThreadDiscussion.tsx` implements a local thread and `src/components/Customer/ViewSupportTicketDetails.tsx` renders that local implementation. `AIBotChat` is another local chat implementation. The UI control migration does not address this package boundary. A local sibling ThreadCraft package exists, but its `ThreadedDiscussion` imports `CommentThread`, `DiscussionHeader`, and `ChatTypingIndicator` back from OpsCards. A direct dependency would create a reciprocal package boundary. Split the thread primitives into a dependency-neutral package or expose a ThreadCraft core that accepts those primitives before replacing the local implementations; preserve support, reply, reaction, attachment, and pagination contracts.

### 8. API documentation and showcase layout — high priority

- The structural comparison matched 75 individually named API files to same-named library components with directly declared `*Props` interfaces. It flagged 55 files with at least one apparently undocumented direct property. These are **candidates**, not a complete contract audit: inherited props, grouped names, aliases, spreads and prose can cause false positives, and components without a matching file were not compared. Full results are in `apiComparisons` in the inventory.
- The `AddEditWebTemplate` API document now includes `productRows`, `productGridProps`, `onFillTestData`, separate `disabled` and `saving` descriptions, and the required `notes` field.
- The Navigation showcase uses the actual PolyForm `WebsiteProjectEditor`; the MCP catalogue now labels that entry `WebsiteProjectEditor Sidebar` and states that it is the reused editor rather than a separate tree renderer. The older `WebsiteProjectSidebarNavigation` remains exported by OpsCards for compatibility, but it is not what the showcase renders.
- Eleven of 23 showcase feature directories lack at least one of `components/`, `data/`, and `apiDoc/` (Charts, Content, DeveloperDocs, Dialog, Integrations, Metrics, Miscellaneous, Navigation, Primitives, Toast, UIPrimitives). Some hold inline or shared docs and data, so this finding concerns the requested organization, not automatic absence of usable docs.
- The per-example filename matching in `structures` reports candidates for missing dedicated files; shared or differently named files need manual resolution. `Charts` and `Metrics` construct docs in their index files. Convert each showcase entry to a dedicated runnable component, data fixture, API document, and raw-source import; then compare all props and nested schemas against exported types and interaction behavior. This audit does **not** certify that every API document is current.

### 9. Fixtures, relationships, and service contracts — high priority

- JSON datasets already exist in `examples/src/data/`, including product, variant, pickup-location and package mapping tables. This is only partial compliance: many other fixtures are TypeScript arrays or are constructed during application startup.
- `userGroupMembershipMap.ts` now reads explicit JSON rows containing user and group foreign keys instead of calculating membership with a seeded PRNG.
- `mockUserService.ts` now reads static profile, address, payment-method, and permission-membership fixtures and joins them with group and order rows by stable IDs. It no longer synthesizes those records at service startup.
- `mockContactedProspectService.ts` still constructs enriched prospect records and generates extra emails, phones, and contacts. `mockLeadService.ts` similarly synthesizes addresses and people. The refreshed inventory marks 54 `Array.from` or `Math.random` calls in 26 showcase files as candidates; this heuristic includes non-fixture uses and misses other generation patterns.
- Replace generated fixture records and memberships with versioned JSON entity and join tables with stable primary/foreign keys. Have entity services resolve and return complete detail aggregates; keep grid endpoints for subsequent paging and filtering. A service mapping records into API response shapes and performing PK/FK joins is required behavior, and should not be confused with fabricating data. Validate referential integrity and response consistency across all services.

## Recommended migration order

1. Define the shared Ops/PolyForm/Threadcraft boundaries and permitted primitive, chart, semantic markup, and generated-ID exceptions. Add enforcement at consumer boundaries.
2. Finish replacing generated prospect and lead records, then add referential-integrity checks across all entity and join tables.
3. Migrate remaining forms, modal usage, table surfaces, and chat adapters while preserving callbacks and accessibility. Move direct icon imports to the shared resolver and remaining consumer typography to `OpsText`.
4. Give every showcase component its own example, data, and API document; resolve the 55 documentation candidates and align contracts with exported props. Automate contract checks where possible.
5. Continue running library and showcase builds, domain interaction checks, and visual reviews at each migration stage. Both required builds pass for this pass; the syntax inventory alone cannot verify behavior or documentation correctness. The showcase build also emits an approximately 97 MB JavaScript entry bundle (about 7.7 MB gzip); the product variant and pickup-location mapping fixtures alone total about 60.5 MB on disk. Split or lazy-load large fixture datasets in a follow-up performance pass.
