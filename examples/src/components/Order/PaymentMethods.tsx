import { useState } from "react";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import type { CountryCode } from "libphonenumber-js";
import {
  StorefrontSavedPaymentMethodCard,
  OpsModal,
  OpsModalActions,
  OpsModalContent,
} from "@simplishelf/opscards";
import { AppButton } from "@simplishelf/polyform/mui";
import {
  PhoneInput,
  SelectInput,
  TextFieldInput,
} from "@simplishelf/polyform";
import type {
  StorefrontSavedPaymentMethodBillingAddress,
  StorefrontSavedPaymentMethodCardData,
} from "@simplishelf/opscards";
import type { ComponentDoc } from "../../types";
import { sampleSavedCards } from "./data/paymentMethods";
import "./payment-methods.css";

const billingCountries: Array<{ code: CountryCode; name: string; flag: string }> = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
];

type EditablePaymentCard = StorefrontSavedPaymentMethodCardData & {
  savedPaymentMethodId: number | string;
};

type BillingAddressDraft = StorefrontSavedPaymentMethodBillingAddress;

function SavedPaymentMethodsDemo(): JSX.Element {
  const [methods, setMethods] = useState<EditablePaymentCard[]>(sampleSavedCards);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [cardholderName, setCardholderName] = useState("");
  const [billingAddress, setBillingAddress] = useState<BillingAddressDraft>({});
  const editingMethod = methods.find((method) => method.savedPaymentMethodId === editingId);

  const openEditor = (method: EditablePaymentCard): void => {
    setEditingId(method.savedPaymentMethodId);
    setCardholderName(method.cardholderName ?? "");
    setBillingAddress({
      ...method.billingAddress,
      name: method.billingAddress?.name ?? method.cardholderName ?? "",
    });
  };

  const closeEditor = (): void => setEditingId(null);

  const saveBillingAddress = (): void => {
    if (editingId == null) return;
    setMethods((current) => current.map((method) => (
      method.savedPaymentMethodId === editingId
        ? { ...method, cardholderName, billingAddress }
        : method
    )));
    closeEditor();
  };

  const updateAddress = <K extends keyof BillingAddressDraft>(
    field: K,
    value: BillingAddressDraft[K],
  ): void => {
    setBillingAddress((current) => ({ ...current, [field]: value }));
  };

  return (
    <>
      <StorefrontSavedPaymentMethodCard
        methods={methods}
        onEdit={(method) => {
          const selectedMethod = methods.find((saved) => (
            saved.savedPaymentMethodId === method.savedPaymentMethodId
          ));
          if (selectedMethod) openEditor(selectedMethod);
        }}
        onMakeDefault={(method) => setMethods((current) => current.map((saved) => ({
          ...saved,
          isDefault: saved.savedPaymentMethodId === method.savedPaymentMethodId,
        })))}
        onRemove={(method) => setMethods((current) => current.filter((saved) => (
          saved.savedPaymentMethodId !== method.savedPaymentMethodId
        )))}
      />
      {methods.length === 0 && (
        <div className="saved-payment-method-empty">
          <strong>No saved payment methods</strong>
          <span>Your saved cards will appear here.</span>
        </div>
      )}

      <OpsModal
        open={Boolean(editingMethod)}
        onClose={closeEditor}
        title="Edit saved card"
        subtitle={`Update the billing details for ${editingMethod?.cardBrand?.toUpperCase() ?? "card"} ending in ${editingMethod?.last4 ?? "••••"}.`}
        maxWidth="sm"
        fullWidth
      >
        <OpsModalContent dividers>
          <div className="saved-payment-method-form">
            <TextFieldInput
              label="Cardholder name"
              required
              value={cardholderName}
              onChange={(event) => setCardholderName(event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="Billing name"
              required
              value={billingAddress.name ?? ""}
              onChange={(event) => updateAddress("name", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Billing email"
              required
              value={billingAddress.email ?? ""}
              onChange={(event) => updateAddress("email", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Company (optional)"
              value={billingAddress.company ?? ""}
              onChange={(event) => updateAddress("company", event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="Address line 1"
              required
              value={billingAddress.line1 ?? ""}
              onChange={(event) => updateAddress("line1", event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="Address line 2"
              value={billingAddress.line2 ?? ""}
              onChange={(event) => updateAddress("line2", event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="City"
              required
              value={billingAddress.city ?? ""}
              onChange={(event) => updateAddress("city", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="State / province / region"
              value={billingAddress.region ?? ""}
              onChange={(event) => updateAddress("region", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Postal code"
              required
              value={billingAddress.postalCode ?? ""}
              onChange={(event) => updateAddress("postalCode", event.target.value)}
              variant="outlined"
            />
            <SelectInput
              label="Country"
              required
              value={billingAddress.country ?? "United States"}
              onChange={(event) => {
                const selectedCountry = billingCountries.find((country) => country.name === event.target.value);
                updateAddress("country", selectedCountry?.name ?? String(event.target.value));
                updateAddress("countryCode", selectedCountry?.code ?? "US");
              }}
              options={billingCountries.map((country) => ({
                value: country.name,
                label: `${country.flag} ${country.name}`,
              }))}
              variant="outlined"
            />
            <PhoneInput
              label="Billing phone"
              value={billingAddress.phone ?? ""}
              defaultCountry={(billingAddress.countryCode ?? "US") as CountryCode}
              onChange={(value) => {
                const phone = typeof value === "string" ? value : value?.target?.value ?? "";
                updateAddress("phone", phone);
              }}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
          </div>
        </OpsModalContent>
        <OpsModalActions>
          <AppButton
            variant="contained"
            fullWidth
            startIcon={<SaveOutlined />}
            onClick={saveBillingAddress}
            style={{ backgroundColor: "#087d70", color: "#ffffff", minHeight: 42, borderRadius: 9, fontWeight: 700 }}
          >
            Save billing details
          </AppButton>
        </OpsModalActions>
      </OpsModal>
    </>
  );
}

export const paymentMethodComponents: ComponentDoc[] = [
  {
    id: "storefront-saved-payment-method-card",
    name: "StorefrontSavedPaymentMethodCard",
    category: "Billing",
    description: "Saved payment wallet card with international billing details and working edit, default, and remove actions.",
    tags: ["Wallet", "Saved Cards", "Billing Address", "Storefront"],
    props: [
      { name: "methods", type: "StorefrontSavedPaymentMethodCardData[]", required: false, description: "Array of saved methods; renders a responsive card for each entry." },
      { name: "method", type: "StorefrontSavedPaymentMethodCardData", required: false, description: "Saved card data, including cardholder, brand, expiry, and optional billing address." },
      { name: "card", type: "StorefrontSavedPaymentMethodCardData", required: false, description: "Alias for method; provide one saved payment method object." },
      { name: "onEdit", type: "(method) => void", required: false, description: "Opens the host application's billing and cardholder editor for the selected method." },
      { name: "onMakeDefault", type: "(method) => void", required: false, description: "Marks the selected saved method as the default payment method." },
      { name: "onRemove / onDelete", type: "(method) => void", required: false, description: "Removes the selected method from the wallet." },
      { name: "busy", type: "boolean", required: false, default: "false", description: "Shows the pending state on the make-default action." },
      { name: "actionsDisabled", type: "boolean", required: false, default: "false", description: "Disables all card management actions." },
    ],
    code: `import { useState } from "react";
import {
  StorefrontSavedPaymentMethodCard,
  type StorefrontSavedPaymentMethodCardData,
} from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const initialMethods: StorefrontSavedPaymentMethodCardData[] = ${JSON.stringify(sampleSavedCards, null, 2)};

export function PaymentWallet({ openBillingEditor }) {
  const [methods, setMethods] = useState(initialMethods);

  return (
    <StorefrontSavedPaymentMethodCard
      methods={methods}
      onEdit={openBillingEditor}
      onMakeDefault={(selected) => setMethods((current) => current.map((method) => ({
        ...method,
        isDefault: method.savedPaymentMethodId === selected.savedPaymentMethodId,
      })))}
      onRemove={(selected) => setMethods((current) => current.filter((method) => (
        method.savedPaymentMethodId !== selected.savedPaymentMethodId
      )))}
    />
  );
}`,
    render: () => <SavedPaymentMethodsDemo />,
  },
];
