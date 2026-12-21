<p align="center">
  <img src="assets/opscards-logo.svg" alt="OpsCards — useful data, ready to go" width="350" />
</p>

<p align="center">
  <a href="https://github.com/nahushr/opscards/actions/workflows/deploy.yml"><img alt="Build, analyze, and publish" src="https://github.com/nahushr/opscards/actions/workflows/deploy.yml/badge.svg?branch=main" /></a>
  <img alt="React 18+" src="https://img.shields.io/badge/React-18%2B-61DAFB?logo=react&logoColor=111827" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-types%20included-3178C6?logo=typescript&logoColor=white" />
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-16a085.svg" /></a>
</p>

<p align="center">
  <a href="https://stackblitz.com/github/nahushr/opscards?file=examples/src/App.tsx&amp;startScript=dev:example"><img alt="Open the OpsCards example in StackBlitz" src="https://developer.stackblitz.com/img/open_in_stackblitz.svg" /></a>
</p>

OpsCards turns common operational records into ready-to-use React cards. Pass in typed data and get back a considered layout with the spacing, hierarchy, status, and responsive behavior already handled. It also includes reusable permission and user-group cards for access-control dialogs.

## Demo

| Online | Local |
|---|---|
| [Open the live component studio in StackBlitz](https://stackblitz.com/github/nahushr/opscards?file=examples/src/App.tsx&startScript=dev:example) | `npm ci` → `npm run dev:example` → [localhost:7003](http://localhost:7003) |

The example has a tab for each operational card, desktop and mobile previews, and optional hover and click snackbars so you can see the interaction callbacks in action. It also includes a three-client portfolio, dashboard metrics, and permission and user-group card layouts.

## Install

```sh
npm install @simplishelf/opscards
```

OpsCards uses [PolyForm](https://github.com/nahushr/polyform) for shared interactive controls such as buttons, selects, and editable price or quantity fields. PolyForm is declared as a peer dependency; npm 7+ installs it alongside OpsCards. If your package manager does not install peers automatically, add `@simplishelf/polyform` to your app as well.

Import the stylesheet once from your app entry point:

```tsx
import "@simplishelf/opscards/style.css";
```

## Use a card

`data` is the only required component prop. Each card has its own TypeScript data type; callbacks and styling hooks are optional.

```tsx
import { ProductCard } from "@simplishelf/opscards";
import type { ProductCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product: ProductCardData = {
  title: "Morrow field jacket",
  brand: "Northline Supply",
  category: "Outerwear",
  images: [
    { src: "/images/field-jacket-front.jpg", alt: "Field jacket, front view" },
    { src: "/images/field-jacket-detail.jpg", alt: "Field jacket, close detail" },
  ],
  price: 148,
  compareAtPrice: 179, // Optional; calculates and displays the discount.
  discountPercent: 17, // Optional override when you already have the discount.
  currency: "USD",
  locale: "en-US",
  sku: "NL-048-OLV",
  specs: { Fabric: "Organic cotton", Weight: "620 g" },
};

export function ProductPreview() {
  return (
    <ProductCard
      data={product}
      onClick={(record) => console.log(record.title)}
      onHover={(record) => console.log("Hovered:", record.id)}
      className="catalog-card"
      style={{ maxWidth: 440 }}
    />
  );
}
```

Clickable cards respond to mouse, Enter, and Space. The example's snackbars are app-owned; use `onClick` and `onHover` to connect your own feedback or behavior.

## Included cards

| Component | Required data | Typical use |
|---|---|---|
| `ProductCard` | `title` | Storefronts, catalogs, product pickers |
| `ClientCard` | `name` | Client pickers, account portfolios, workspace dashboards |
| `InventoryLocationCard` | `name`, `onHand`, `reorderPoint` | Warehouse and pickup location stock |
| `PackageCard` | `name` | Package dimensions, weight, capacity, and pricing |
| `EventDetailsCard` | `title`, `startAt` | Event time, location, organizer, attendees, and priority |
| `MetricCard` | `label`, `value` | KPI and dashboard summaries |
| `SupportTicketCard` | `ticketNumber`, `summary`, `status`, `createdAt` | Clickable support queue items |
| `ProductItemCard` | `item`, `quantity`, `pricePerUnit` | Purchase order product line items |

## Access-control cards

`PermissionCard` represents one permission or a list of individual permission cards. `PermissionCategoryCard` renders one or more category panels, each listing the permissions granted to a user in that category. `UserGroupCard` presents a group name, description, optional icon, and metadata.

```tsx
import {
  PermissionCategoryCard,
  UserGroupCard,
} from "@simplishelf/opscards";

<PermissionCategoryCard
  categories={[
    {
      category: "User management",
      permissions: [
        {
          code: "USER_READ",
          name: "View users",
          description: "See user profiles and account status.",
        },
        {
          code: "USER_INVITE",
          name: "Invite users",
          description: "Add teammates to this workspace.",
        },
      ],
    },
    {
      category: "Billing",
      permissions: [
        { code: "BILLING_READ", name: "View invoices" },
        { code: "BILLING_UPDATE", name: "Manage payment methods" },
      ],
    },
  ]}
/>

<UserGroupCard
  name="Workspace administrators"
  description="Manage users, settings, and workspace access."
  icon={<UsersIcon />}
  metadata="12 members · Updated today"
/>
```

Each data type accepts optional `id`, `locale`, and `timeZone` fields where applicable. Optional data is omitted cleanly when it is not supplied.

`ClientCard` supports optional client branding, a logo or initials tile, status, plan, industry, location, and up to three summary metrics. Set `selected` to mark the active workspace and `compact` for denser account pickers. Use its callback to open a selected client's workspace:

```tsx
import { ClientCard } from "@simplishelf/opscards";
import type { ClientCardData } from "@simplishelf/opscards";

const client: ClientCardData = {
  id: "northstar-retail",
  name: "Northstar Retail",
  clientCode: "CLIENT · NS-2048",
  industry: "Apparel & lifestyle",
  location: "Austin, TX · 14 stores",
  status: "Active",
  plan: "Enterprise",
  accentColor: "#4c7655",
  metrics: [
    { label: "Revenue", value: "$10.2M" },
    { label: "Orders", value: "248K" },
    { label: "Stores", value: 14 },
  ],
};

<ClientCard data={client} onClick={(record) => openWorkspace(record.id)} />
```

## Shared modal

`OpsModal` provides the same accessible dialog shell, header, scrollable content, and footer for forms and workflows across your app. Its width, backdrop, close behavior, and CSS classes can be customized without replacing its base styling.

```tsx
import {
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  TextFieldInput,
} from "@simplishelf/opscards";
import { AppButton } from "@simplishelf/polyform/mui";

<OpsModal
  open={open}
  onClose={() => setOpen(false)}
  title="Add view"
  subtitle="Name this saved view and choose its filters."
  maxWidth="sm"
  fullWidth
>
  <OpsModalContent>
    <TextFieldInput autoFocus label="View name" placeholder="For example, Active users" />
  </OpsModalContent>
  <OpsModalActions>
    <AppButton type="button" variant="text" onClick={() => setOpen(false)}>Cancel</AppButton>
    <AppButton type="button" onClick={() => console.log("Save view")}>Save view</AppButton>
  </OpsModalActions>
</OpsModal>
```

Use `OpsModalHeader`, `OpsModalContent`, `OpsModalActions`, and `OpsModalContentText` to compose a custom header or body. `className`, `surfaceClassName`, and `PaperProps.className` allow app-specific styling while retaining the shared modal foundation. The built-in Escape and backdrop behavior is available through `onClose`.

## Formatting for your region

Cards use the browser's `Intl` APIs to format amounts and dates. Pass the customer's BCP 47 locale, an ISO currency code, and an IANA time zone to match your app:

```tsx
<MetricCard
  data={{
    label: "Monthly revenue",
    value: 28490,
    format: "currency",
    currency: "GBP",
    locale: "en-GB",
    currencyDisplay: "code", // Optional: use GBP instead of the £ symbol.
  }}
/>
```

Money values are major units by default (`12.50` means twelve and a half). For integer minor-unit values, set `amountInMinorUnits: true`; `minorUnits` defaults to `2`. Set `currencyDisplay: "code"` when you want an unambiguous ISO code instead of a symbol. Phone fields accept international numbers such as `+44 20 7946 0958`. For national numbers, also pass `phoneCountryCode` as a two-letter country code. Event and support data use this shape:

Metric cards compact values of 1,000 and above with `K`, `M`, `B`, and `T` suffixes (for example, `$10,044.09` displays as `$10.04K`). This also works when a metric value is supplied as a preformatted currency string. Percentages and nonnumeric text remain unchanged.

```ts
requester: {
  name: "Oliver James",
  phone: "+44 20 7946 0958",
  phoneCountryCode: "GB",
}
```

## Shared props

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | Card-specific data type | Required | The record to display |
| `onClick` | `(data) => void` | — | Optional card selection or navigation callback |
| `onHover` | `(data) => void` | — | Called once when a pointer enters the card |
| `className` | `string` | — | Add app-specific layout styles or selectors |
| `style` | `CSSProperties` | — | Set width, margins, or positioning |

The card owns its information hierarchy and component styling. Use `className` or `style` for app layout and sizing without rebuilding the rendering logic.

`ProductCard` accepts `images` for a keyboard-accessible image carousel. Keep `imageUrl` for a single-image product. Product specifications stay on one line and can be horizontally scrolled on narrow cards. `discountPercent` can be supplied directly; otherwise the card derives a discount from `price` and `compareAtPrice`.

## Example project

The [Vite example](examples/src/App.tsx) is a small component studio, not a separate design system. It switches between all eight operational cards, demonstrates regional formats, and adapts the cards to a mobile-width viewport. Access-control cards have their own showcase below the studio. Run it locally with:

```sh
npm ci
npm run dev:example
```

## Release workflow

`.github/workflows/deploy.yml` builds the library and example on pull requests and pushes to `main`, then runs SonarCloud and Snyk analysis before publishing the current package version to npm from `main`. It skips a version that is already on the registry; update `package.json` before a new release. Configure these GitHub Actions repository secrets before expecting analysis or publishing to complete:

- `SONAR_TOKEN`
- `SNYK_TOKEN`
- `NPM_TOKEN`

## License

MIT. See [LICENSE](LICENSE).

### Shipment insurance

`createInsuranceService` implements Figural's v2 price, parcel registration,
claim, evidence and claim-message requests. The purchase-order showcase uses
the configured Figural account for those operations while purchase orders and
payments remain sample data. A host can provide the Figural parcel ID on each
shipment as `providerParcelId` or persist IDs returned through
`onInsuranceParcelRegistered`. The grid keeps newly registered parcel IDs and
claims in component memory. Figural's claim endpoint retrieves an existing claim
when the host supplies its shipment's `providerParcelId` in a later session.

Figural returns evidence categories and accepts uploads after a claim opens.
The adapter can use host-supplied `preClaimItems` to collect files beforehand.
Pending files stay in memory and are sent after the claim opens. Provider files
are read from Figural's claim items, and removing an uploaded file calls Figural's
delete endpoint. Figural accepts PDF, JPEG, and PNG files. Hosts that need
durable pending files should supply their own `InsuranceService` implementation.

The example development server proxies `/__figural` to Figural because the
provider endpoint does not allow direct browser cross-origin requests. A host
using the adapter in a browser must provide an equivalent proxy.

The current example Figural credentials are temporarily embedded in the
service configuration and therefore appear in browser bundles. Replace them
before publishing the package or deploying the showcase. Confirm the Figural
account's test environment before creating insured parcels or claims.
