import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  expressCheckoutApiDoc,
  gridPaymentCustomerSourceCellApiDoc,
  gridPaymentDetailsCellApiDoc,
  paymentGatewaySetupApiDoc,
  paymentsGridApiDoc,
  storefrontCheckoutPageApiDoc,
  storefrontPaymentAndBillingApiDoc,
  storefrontSavedPaymentMethodCardApiDoc,
  viewPaymentDetailsApiDoc,
} from "./apiDoc";

import { mockPaymentService } from "../../services";
import {
  PAYMENTS_GRID_API_ENDPOINTS,
  sampleCheckoutCartItems,
  sampleCheckoutShippingMethods,
  sampleCustomerSourceData,
  samplePaymentAndBillingInitialState,
  samplePaymentDetailsData,
  samplePaymentGatewayConfiguration,
  sampleSavedCards,
  sampleViewPaymentRecord,
} from "./data";

import PaymentsGridExample from "./components/PaymentsGridExample";
import GridPaymentDetailsCellExample from "./components/GridPaymentDetailsCellExample";
import GridPaymentCustomerSourceCellExample from "./components/GridPaymentCustomerSourceCellExample";
import ViewPaymentDetailsExample from "./components/ViewPaymentDetailsExample";
import StorefrontCheckoutPageExample from "./components/StorefrontCheckoutPageExample";
import PaymentGatewaySetupExample from "./components/PaymentGatewaySetupExample";
import ExpressCheckoutExample from "./components/ExpressCheckoutExample";
import StorefrontPaymentAndBillingExample from "./components/StorefrontPaymentAndBillingExample";
import StorefrontSavedPaymentMethodCardExample from "./components/StorefrontSavedPaymentMethodCardExample";

import paymentsGridCode from "./components/PaymentsGridExample.tsx?raw";
import gridPaymentDetailsCellCode from "./components/GridPaymentDetailsCellExample.tsx?raw";
import gridPaymentCustomerSourceCellCode from "./components/GridPaymentCustomerSourceCellExample.tsx?raw";
import viewPaymentDetailsCode from "./components/ViewPaymentDetailsExample.tsx?raw";
import storefrontCheckoutPageCode from "./components/StorefrontCheckoutPageExample.tsx?raw";
import paymentGatewaySetupCode from "./components/PaymentGatewaySetupExample.tsx?raw";
import expressCheckoutCode from "./components/ExpressCheckoutExample.tsx?raw";
import storefrontPaymentAndBillingCode from "./components/StorefrontPaymentAndBillingExample.tsx?raw";
import storefrontSavedPaymentMethodCardCode from "./components/StorefrontSavedPaymentMethodCardExample.tsx?raw";

export const paymentsComponents: ComponentDoc[] = [
  {
    ...paymentsGridApiDoc,
    category: "Payments",
    dataPreview: {
      endpoints: PAYMENTS_GRID_API_ENDPOINTS,
      activeViews: mockPaymentService.getInitialViews(),
      samplePaymentRow: mockPaymentService.getAllRowsSnapshot()[0],
    },
    code: paymentsGridCode,
    render: () => <PaymentsGridExample />,
  },
  {
    ...gridPaymentDetailsCellApiDoc,
    category: "Payments",
    dataPreview: { data: samplePaymentDetailsData },
    code: gridPaymentDetailsCellCode,
    render: () => <GridPaymentDetailsCellExample />,
  },
  {
    ...gridPaymentCustomerSourceCellApiDoc,
    category: "Payments",
    dataPreview: { data: sampleCustomerSourceData },
    code: gridPaymentCustomerSourceCellCode,
    render: () => <GridPaymentCustomerSourceCellExample />,
  },
  {
    ...viewPaymentDetailsApiDoc,
    category: "Payments",
    dataPreview: { data: sampleViewPaymentRecord },
    code: viewPaymentDetailsCode,
    render: () => <ViewPaymentDetailsExample />,
  },
  {
    ...storefrontCheckoutPageApiDoc,
    category: "Payments",
    dataPreview: { items: sampleCheckoutCartItems, shippingMethods: sampleCheckoutShippingMethods },
    code: storefrontCheckoutPageCode,
    render: () => <StorefrontCheckoutPageExample />,
  },
  {
    ...paymentGatewaySetupApiDoc,
    category: "Payments",
    dataPreview: { configuration: samplePaymentGatewayConfiguration },
    code: paymentGatewaySetupCode,
    render: () => <PaymentGatewaySetupExample />,
  },
  {
    ...expressCheckoutApiDoc,
    category: "Payments",
    dataPreview: { savedPaymentMethods: sampleSavedCards.slice(0, 5) },
    code: expressCheckoutCode,
    render: () => <ExpressCheckoutExample />,
  },
  {
    ...storefrontPaymentAndBillingApiDoc,
    category: "Payments",
    dataPreview: samplePaymentAndBillingInitialState,
    code: storefrontPaymentAndBillingCode,
    render: () => <StorefrontPaymentAndBillingExample />,
  },
  {
    ...storefrontSavedPaymentMethodCardApiDoc,
    category: "Payments",
    dataPreview: { methods: sampleSavedCards },
    code: storefrontSavedPaymentMethodCardCode,
    render: () => <StorefrontSavedPaymentMethodCardExample />,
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
