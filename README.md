<p align="center">
  <img src="assets/opscards-logo.svg" alt="OpsCards — useful data, ready to go" width="350" />
</p>

<p align="center">
  <a href="https://github.com/nahushr/opscards/actions/workflows/deploy.yml"><img alt="Build and deploy workflow" src="https://github.com/nahushr/opscards/actions/workflows/deploy.yml/badge.svg?branch=main" /></a>
  <img alt="React 18+" src="https://img.shields.io/badge/React-18%2B-61DAFB?logo=react&logoColor=111827" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-types%20included-3178C6?logo=typescript&logoColor=white" />
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-16a085.svg" /></a>
</p>

# OpsCards

OpsCards is a typed React component library for the operational parts of business applications: product and order workflows, customer and user management, support, storefronts, and analytics.

It solves a common product engineering problem: the same records, forms, grids, detail views, and dashboard patterns get rebuilt across different parts of an app. OpsCards provides reusable surfaces with a consistent visual language and interaction model. Your application supplies its records and business behavior through props, data, and callbacks.

## Explore the hosted example project

**[Open the OpsCards showcase](https://opscard.surge.sh)** to browse live components and workflows. The showcase includes:

- Search across the component catalog and browse components by feature.
- Live previews with desktop, tablet, and mobile viewport options.
- React source, prop/API documentation, example data, and an interaction console.
- Runnable examples backed by sample records and mock services.

The showcase is the best place to see a component in context before adding it to an application.

## What it includes

| Area | Examples |
|---|---|
| Commerce and operations | Product cards and editors, packaging, fulfillment centers, orders, purchase orders, shipments, payments, and promotions |
| Customers and communication | Client and lead views, prospect enrichment, user and identity management, messages, discussions, and support tickets |
| Meetings and storefront | Events and calendars, email and receipt templates, storefront configuration, and website project editing |
| Analytics | KPI cards, executive dashboards, and chart components for common business comparisons |
| Shared UI | Data grids with server-data and saved-view contracts, dialogs, navigation, typography, inputs, notifications, and developer documentation |

Components are designed to compose. A host can use a card on its own, combine detail sections into a view, or connect grids, metrics, and charts into an operational dashboard.

## Install

```sh
npm install @simplishelf/opscards @simplishelf/polyform
```

OpsCards ships TypeScript declarations and uses PolyForm for shared form and interaction controls. It also declares React, MUI, Emotion, and MUI X packages as peer dependencies. Install any peer packages your package manager does not resolve automatically.

Import the stylesheet once in your application entry point:

```tsx
import "@simplishelf/opscards/style.css";
```

## Example: a data-driven KPI

Pass the record to the component and connect its callback to your application:

```tsx
import { MetricCard } from "@simplishelf/opscards";
import type { MetricCardData } from "@simplishelf/opscards";

const monthlyRevenue: MetricCardData = {
  id: "monthly-revenue",
  label: "Monthly revenue",
  value: 28490,
  format: "currency",
  currency: "USD",
  locale: "en-US",
  change: 8.4,
  changeSuffix: "%",
  comparisonLabel: "vs. previous month",
  trend: [18_200, 19_700, 21_100, 20_600, 24_300, 28_490],
  iconName: "revenue",
};

export function RevenueSummary() {
  return (
    <MetricCard
      data={monthlyRevenue}
      onClick={(record) => console.log("Open metric:", record.id)}
    />
  );
}
```

## Example: an operational support item

```tsx
import { SupportTicketCard } from "@simplishelf/opscards";

export function TicketPreview() {
  return (
    <SupportTicketCard
      data={{
        ticketNumber: "SUP-1042",
        summary: "Shipment tracking has not updated",
        status: "in-progress",
        priority: "high",
        createdAt: "2026-12-12T09:30:00Z",
        requester: {
          name: "Morgan Lee",
          email: "morgan@example.com",
        },
        assignee: "Support team",
        category: "Shipping",
      }}
      onClick={(ticket) => console.log("Open ticket:", ticket.ticketNumber)}
    />
  );
}
```

## Connect it to your application

OpsCards provides the UI layer. Your application remains responsible for authentication, permissions, API calls, persistence, and domain decisions. Pass the data a component should display and handle user actions through callbacks.

For grids, supply a fetch function or endpoint contract to connect server-side pagination, filtering, sorting, and saved views to your backend. For forms, provide initial values, labels, validation rules, and submit handlers. For dashboards, prepare the metrics and series from your application data, then pass them to the KPI and chart components.

## Run the example project locally

```sh
npm ci
npm run dev:example
```

The example project runs at [http://localhost:7003](http://localhost:7003). The development command builds the library and starts the Vite showcase.

Build the library and example project with:

```sh
npm run build:example
```

Or run each build separately:

```sh
npm run build
npm run build --prefix examples
```

## License

OpsCards is released under the [MIT License](LICENSE).
