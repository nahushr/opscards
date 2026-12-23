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
  components: paymentsComponents,
};
