import { useState } from "react";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import type { CountryCode } from "libphonenumber-js";
import { AppButton } from "@simplishelf/polyform/mui";
import { PhoneInput, SelectInput, TextFieldInput } from "@simplishelf/polyform";
import {
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  StorefrontAddressBookCard,
  toast,
  type StorefrontAddressBookCardData,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleStorefrontAddresses, storefrontCountries } from "../data";

export default function StorefrontAddressBookCardExample() {
  const [addresses, setAddresses] = useState<StorefrontAddressBookCardData[]>([...sampleStorefrontAddresses]);
  const [draft, setDraft] = useState<StorefrontAddressBookCardData | null>(null);

  const updateDraft = <K extends keyof StorefrontAddressBookCardData>(
    field: K,
    value: StorefrontAddressBookCardData[K],
  ): void => {
    setDraft((current) => (current ? { ...current, [field]: value } : current));
  };

  const saveAddress = (): void => {
    if (!draft) return;
    setAddresses((current) =>
      current.map((address) => (address.addressId === draft.addressId ? draft : address)),
    );
    logToShowcaseConsole(`[StorefrontAddressBookCard] saved address #${String(draft.addressId)}`);
    toast.success("Address updated");
    setDraft(null);
  };

  const makeDefault = (selected: StorefrontAddressBookCardData): void => {
    setAddresses((current) =>
      current.map((address) => ({
        ...address,
        isPrimary: address.addressId === selected.addressId,
      })),
    );
    logToShowcaseConsole(`[StorefrontAddressBookCard] default set to #${String(selected.addressId)}`);
    toast.info(`Default address updated to ${selected.addressType ?? "address"}`);
  };

  return (
    <>
      {addresses.length ? (
        <div style={{ width: "100%" }}>
          <StorefrontAddressBookCard
            addresses={addresses}
            typeIcon="⌂"
            onOpenContact={(href) => {
              logToShowcaseConsole(`[StorefrontAddressBookCard] open contact: ${href}`);
              toast.info(`Contact link: ${href}`);
            }}
            onEdit={(selected) => setDraft({ ...selected })}
            onMakeDefault={makeDefault}
            onRemove={(selected) => {
              setAddresses((current) =>
                current.filter((address) => address.addressId !== selected.addressId),
              );
              logToShowcaseConsole(`[StorefrontAddressBookCard] removed #${String(selected.addressId)}`);
              toast.info("Address removed");
            }}
          />
        </div>
      ) : (
        <div className="storefront-address-book-empty">
          <strong>No saved addresses</strong>
          <span>Reload the example to restore the international address book.</span>
        </div>
      )}

      <OpsModal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        closeButtonLabel="Close modal"
        title="Edit saved address"
        subtitle={`Update contact and delivery details for ${draft?.addressType ?? "this address"}.`}
        maxWidth="sm"
        fullWidth
      >
        <OpsModalContent dividers>
          <div className="storefront-address-book-form">
            <div className="storefront-address-book-form__section">Recipient & contact</div>
            <TextFieldInput
              label="Recipient name"
              required
              value={draft?.nameOnAddress ?? ""}
              onChange={(event) => updateDraft("nameOnAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Email address"
              value={draft?.emailOnAddress ?? ""}
              onChange={(event) => updateDraft("emailOnAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <PhoneInput
              label="Phone number"
              value={draft?.phoneOnAddress ?? ""}
              defaultCountry={(draft?.countryCode ?? "US") as CountryCode}
              onChange={(value) => {
                const phone = typeof value === "string" ? value : value?.target?.value ?? "";
                updateDraft("phoneOnAddress", phone);
              }}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <div className="storefront-address-book-form__section">Address</div>
            <TextFieldInput
              label="Address line 1"
              required
              value={draft?.streetAddress ?? ""}
              onChange={(event) => updateDraft("streetAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Address line 2"
              value={draft?.streetAddress2 ?? ""}
              onChange={(event) => updateDraft("streetAddress2", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Address line 3"
              value={draft?.streetAddress3 ?? ""}
              onChange={(event) => updateDraft("streetAddress3", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="City"
              required
              value={draft?.city ?? ""}
              onChange={(event) => updateDraft("city", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="State / region"
              value={draft?.state ?? ""}
              onChange={(event) => updateDraft("state", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Postal code"
              value={draft?.postalCode ?? ""}
              onChange={(event) => updateDraft("postalCode", event.target.value)}
              variant="outlined"
            />
            <SelectInput
              label="Country"
              required
              value={draft?.country ?? "United States"}
              onChange={(event) => {
                const selected = storefrontCountries.find((country) => country.name === event.target.value);
                updateDraft("country", selected?.name ?? String(event.target.value));
                updateDraft("countryCode", selected?.code ?? "US");
              }}
              options={storefrontCountries.map((country) => ({
                value: country.name,
                label: `${country.flag} ${country.name}`,
              }))}
              variant="outlined"
            />
          </div>
        </OpsModalContent>
        <OpsModalActions>
          <AppButton
            variant="contained"
            fullWidth
            startIcon={<SaveOutlined />}
            onClick={saveAddress}
            style={{ backgroundColor: "#087d70", color: "#ffffff", minHeight: 42, borderRadius: 9, fontWeight: 700 }}
          >
            Save address
          </AppButton>
        </OpsModalActions>
      </OpsModal>
    </>
  );
}
