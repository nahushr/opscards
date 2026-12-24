import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildPaymentsDashboard } from "../executiveDashboardsData";
import { makeMcpGuide } from "../mcpGuides";
import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  completePaymentCardApiDoc,
  expressCheckoutApiDoc,
  gridPaymentCustomerSourceCellApiDoc,
  gridPaymentDetailsCellApiDoc,
  paymentCompletedCardApiDoc,
  paymentsGridApiDoc,
  storefrontCheckoutPageApiDoc,
  storefrontPaymentAndBillingApiDoc,
  storefrontSavedPaymentMethodCardApiDoc,
  viewPaymentDetailsApiDoc,
} from "./apiDoc";

import { mockPaymentService } from "../../mockservices";
import {
  PAYMENTS_GRID_API_ENDPOINTS,
  completePaymentCardProps,
  expressCheckoutProps,
  gridPaymentCustomerSourceCellProps,
  gridPaymentDetailsCellProps,
  paymentCompletedCardProps,
  paymentsGridProps,
  storefrontCheckoutPageProps,
  storefrontPaymentAndBillingProps,
  storefrontSavedPaymentMethodCardProps,
  viewPaymentDetailsProps,
} from "./data";

import PaymentsGridExample from "./components/PaymentsGridExample";
import GridPaymentDetailsCellExample from "./components/GridPaymentDetailsCellExample";
import GridPaymentCustomerSourceCellExample from "./components/GridPaymentCustomerSourceCellExample";
import ViewPaymentDetailsExample from "./components/ViewPaymentDetailsExample";
import StorefrontCheckoutPageExample from "./components/StorefrontCheckoutPageExample";
import PaymentCompletedCardExample from "./components/PaymentCompletedCardExample";
import CompletePaymentCardExample from "./components/CompletePaymentCardExample";
import ExpressCheckoutExample from "./components/ExpressCheckoutExample";
import StorefrontPaymentAndBillingExample from "./components/StorefrontPaymentAndBillingExample";
import StorefrontSavedPaymentMethodCardExample from "./components/StorefrontSavedPaymentMethodCardExample";

import paymentsGridCode from "./components/PaymentsGridExample.tsx?raw";
import gridPaymentDetailsCellCode from "./components/GridPaymentDetailsCellExample.tsx?raw";
import gridPaymentCustomerSourceCellCode from "./components/GridPaymentCustomerSourceCellExample.tsx?raw";
import viewPaymentDetailsCode from "./components/ViewPaymentDetailsExample.tsx?raw";
import storefrontCheckoutPageCode from "./components/StorefrontCheckoutPageExample.tsx?raw";
import paymentCompletedCardCode from "./components/PaymentCompletedCardExample.tsx?raw";
import completePaymentCardCode from "./components/CompletePaymentCardExample.tsx?raw";
import expressCheckoutCode from "./components/ExpressCheckoutExample.tsx?raw";
import storefrontPaymentAndBillingCode from "./components/StorefrontPaymentAndBillingExample.tsx?raw";
import storefrontSavedPaymentMethodCardCode from "./components/StorefrontSavedPaymentMethodCardExample.tsx?raw";

export const paymentsComponents: ComponentDoc[] = [
  {
    id: "payments-executive-dashboard",
    name: "PaymentsExecutiveDashboard",
    category: "Payments",
    description: "Executive payments dashboard separating USD and INR, showing attempted, paid and refunded amounts, gateway failure rates, settlement status, and net customer payment value.",
    tags: ["Dashboard", "Executive", "Payments", "Revenue", "Gateways"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven currency-separated KPI, gateway failure, settlement, payment-method, and customer-value snapshot computed from payment records." }],
    dataPreview: buildPaymentsDashboard(),
    code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildPaymentsDashboard } from "../executiveDashboardsData";\n\nexport default function PaymentsExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildPaymentsDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildPaymentsDashboard()} />,
  },
  {
    ...gridPaymentDetailsCellApiDoc,
    category: "Payments",
    dataPreview: { ...gridPaymentDetailsCellProps },
    code: gridPaymentDetailsCellCode,
    render: () => <GridPaymentDetailsCellExample />,
  },
  {
    ...gridPaymentCustomerSourceCellApiDoc,
    category: "Payments",
    dataPreview: { ...gridPaymentCustomerSourceCellProps },
    code: gridPaymentCustomerSourceCellCode,
    render: () => <GridPaymentCustomerSourceCellExample />,
  },
  {
    ...storefrontSavedPaymentMethodCardApiDoc,
    category: "Payments",
    dataPreview: { ...storefrontSavedPaymentMethodCardProps },
    code: storefrontSavedPaymentMethodCardCode,
    render: () => <StorefrontSavedPaymentMethodCardExample />,
  },  {
    ...expressCheckoutApiDoc,
    category: "Payments",
    dataPreview: { ...expressCheckoutProps },
    code: expressCheckoutCode,
    render: () => <ExpressCheckoutExample />,
  },
  {
    ...storefrontPaymentAndBillingApiDoc,
    category: "Payments",
    dataPreview: { ...storefrontPaymentAndBillingProps },
    code: storefrontPaymentAndBillingCode,
    render: () => <StorefrontPaymentAndBillingExample />,
  },
  {
    ...storefrontCheckoutPageApiDoc,
    category: "Payments",
    dataPreview: { ...storefrontCheckoutPageProps },
    code: storefrontCheckoutPageCode,
    render: () => <StorefrontCheckoutPageExample />,
  },
  {
    ...paymentsGridApiDoc,
    category: "Payments",
    dataPreview: {
      ...paymentsGridProps,
      endpoints: PAYMENTS_GRID_API_ENDPOINTS,
      activeViews: mockPaymentService.getInitialViews(),
      samplePaymentRow: mockPaymentService.getAllRowsSnapshot()[0],
    },
    code: paymentsGridCode,
    render: () => <PaymentsGridExample />,
  },
  {
    ...paymentCompletedCardApiDoc,
    category: "Payments",
    dataPreview: { ...paymentCompletedCardProps },
    code: paymentCompletedCardCode,
    render: () => <PaymentCompletedCardExample />,
  },
  {
    ...completePaymentCardApiDoc,
    category: "Payments",
    dataPreview: { ...completePaymentCardProps },
    code: completePaymentCardCode,
    render: () => <CompletePaymentCardExample />,
  },
  {
    ...viewPaymentDetailsApiDoc,
    category: "Payments",
    dataPreview: { ...viewPaymentDetailsProps },
    code: viewPaymentDetailsCode,
    render: () => <ViewPaymentDetailsExample />,
  },

];

export const paymentsCategory: FeatureGroup = {
  id: "Payments",
  name: "Payments",
  icon: "payments",
  badge: `${paymentsComponents.length} Cards`,
  description: "Enterprise payment and refund tracking, digital wallet checkouts, and customer billing profiles.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "payments",
    "opscards-payments",
    "Payments covers transaction grids, checkout flows, digital wallets, refunds, and executive settlement analytics. Connect AI to Payments only (--scope payments) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: paymentsComponents,
};
