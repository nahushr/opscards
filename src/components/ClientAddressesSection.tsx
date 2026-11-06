import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  AppBox,
  AppCircularProgress,
  AppDialog,
  AppDialogActions,
  AppDialogContent,
  AppDialogTitle,
  AppDivider,
  AppGrid,
  AppPaper,
  AppStack,
  AppTooltip,
  AppTypography,
} from "./admin-ui";
import { OpsConfirmDialog as ConfirmDialog } from "./dialogs/OpsConfirmDialog";
import { toast } from "./toast";
import {
  AddLocationAlt as AddLocationAltIcon,
  DeleteOutline as DeleteOutlineIcon,
  LocationOnOutlined as LocationOnOutlinedIcon,
} from "@simplishelf/polyform/icons";
import { AppButton, AppIconButton } from "@simplishelf/polyform/mui";
import { AddressDetailsView } from "./AddressDetailsView";
import {
  AddressFormController,
  BlueButton,
  Subheader,
} from "@simplishelf/polyform";

export interface ClientAddressItem {
  addressId: number;
  streetAddress: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city: string;
  state: string;
  postalCode?: string;
  zipCode?: string;
  country: string;
  addressType?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

export interface ClientAddressFormValues {
  address: {
    streetAddress: string;
    streetAddress2?: string;
    streetAddress3?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    addressType: string;
    nameOnAddress?: string;
    emailOnAddress?: string;
    phoneOnAddress?: string;
  };
}

export interface ClientAddressesSectionProps {
  clientId: number;
  canView?: boolean;
  canCreate?: boolean;
  canRemove?: boolean;
  onFetchAddresses?: (clientId: number) => Promise<ClientAddressItem[]>;
  onCreateAddress?: (payload: {
    streetAddress: string;
    streetAddress2?: string;
    streetAddress3?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    addressType: string;
    nameOnAddress?: string;
    emailOnAddress?: string;
    phoneOnAddress?: string;
    isPrimary?: boolean;
  }) => Promise<void>;
  onRemoveAddress?: (addressId: number) => Promise<void>;
}

const createEmptyClientAddressForm = (): ClientAddressFormValues => ({
  address: {
    streetAddress: "",
    streetAddress2: "",
    streetAddress3: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    addressType: "",
    nameOnAddress: "",
    emailOnAddress: "",
    phoneOnAddress: "",
  },
});

const cleanPhoneNumber = (phone: string): string => phone.replace(/[^\d+]/g, "");

const useLatestGuard = () => {
  const idRef = useRef(0);
  const begin = useCallback(() => {
    idRef.current += 1;
    return idRef.current;
  }, []);
  const isLatest = useCallback((id: number) => id === idRef.current, []);
  const invalidate = useCallback(() => {
    idRef.current += 1;
  }, []);
  useEffect(() => invalidate, [invalidate]);
  return { begin, isLatest, invalidate };
};

export const ClientAddressesSection = ({
  clientId,
  canView = true,
  canCreate = true,
  canRemove = true,
  onFetchAddresses,
  onCreateAddress,
  onRemoveAddress,
}: ClientAddressesSectionProps): JSX.Element | null => {
  const [addresses, setAddresses] = useState<ClientAddressItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addressToRemove, setAddressToRemove] =
    useState<ClientAddressItem | null>(null);
  const [removingAddressId, setRemovingAddressId] = useState<number | null>(
    null,
  );
  const fetchGuard = useLatestGuard();
  const mutationGuard = useLatestGuard();

  const formMethods = useForm<ClientAddressFormValues>({
    defaultValues: createEmptyClientAddressForm(),
  });
  const { control, formState, handleSubmit, reset, setValue, trigger } =
    formMethods;

  const fetchAddresses = useCallback(async (): Promise<void> => {
    if (!onFetchAddresses) return;
    const requestId = fetchGuard.begin();
    setLoading(true);
    try {
      const nextAddresses = await onFetchAddresses(clientId);
      if (fetchGuard.isLatest(requestId)) setAddresses(nextAddresses);
    } catch {
      if (fetchGuard.isLatest(requestId))
        toast.error("Failed to load client addresses");
    } finally {
      if (fetchGuard.isLatest(requestId)) setLoading(false);
    }
  }, [fetchGuard, clientId, onFetchAddresses]);

  useEffect(() => {
    if (canView) void fetchAddresses();
    return () => fetchGuard.invalidate();
  }, [canView, fetchAddresses, fetchGuard]);

  const closeDialog = useCallback((): void => {
    if (saving) return;
    setDialogOpen(false);
    reset(createEmptyClientAddressForm());
  }, [reset, saving]);

  const handleCreateAddress = useCallback(
    async (data: ClientAddressFormValues): Promise<void> => {
      if (!onCreateAddress) return;
      const requestId = mutationGuard.begin();
      setSaving(true);
      try {
        await onCreateAddress({
          streetAddress: data.address.streetAddress.trim(),
          streetAddress2: data.address.streetAddress2?.trim() || undefined,
          streetAddress3: data.address.streetAddress3?.trim() || undefined,
          city: data.address.city.trim(),
          state: data.address.state.trim(),
          postalCode: data.address.postalCode.trim(),
          country: data.address.country.trim(),
          addressType: data.address.addressType.trim(),
          nameOnAddress: data.address.nameOnAddress?.trim() || undefined,
          emailOnAddress: data.address.emailOnAddress?.trim() || undefined,
          phoneOnAddress: data.address.phoneOnAddress
            ? cleanPhoneNumber(data.address.phoneOnAddress)
            : undefined,
          isPrimary: false,
        });
        if (!mutationGuard.isLatest(requestId)) return;
        toast.success("Client address added successfully");
        setDialogOpen(false);
        reset(createEmptyClientAddressForm());
        await fetchAddresses();
        if (!mutationGuard.isLatest(requestId)) return;
      } catch {
        if (mutationGuard.isLatest(requestId)) {
          toast.error("Failed to add client address");
        }
      } finally {
        if (mutationGuard.isLatest(requestId)) setSaving(false);
      }
    },
    [fetchAddresses, mutationGuard, onCreateAddress, reset],
  );

  const handleRemoveAddress = useCallback(async (): Promise<void> => {
    if (!addressToRemove?.addressId || !onRemoveAddress) return;

    const addressId = addressToRemove.addressId;
    const requestId = mutationGuard.begin();
    setRemovingAddressId(addressId);
    try {
      await onRemoveAddress(addressId);
      if (!mutationGuard.isLatest(requestId)) return;
      setAddresses((current) =>
        current.filter((address) => address.addressId !== addressId),
      );
      toast.success("Client address removed");
    } catch {
      if (mutationGuard.isLatest(requestId)) {
        toast.error("Failed to remove client address");
      }
    } finally {
      if (mutationGuard.isLatest(requestId)) {
        setRemovingAddressId(null);
        setAddressToRemove(null);
      }
    }
  }, [addressToRemove, mutationGuard, onRemoveAddress]);

  if (!canView) return null;

  return (
    <>
      <AppPaper className="client-addresses-section">
        <AppStack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "stretch", sm: "center" }}
          justifyContent="space-between"
          gap={1.5}
        >
          <AppBox>
            <Subheader label="Client Addresses" />
          </AppBox>
          {canCreate && (
            <BlueButton
              data-test-id="client-addresses-section-add-button"
              variant="outlined"
              size="medium"
              type="button"
              startIcon={<AddLocationAltIcon />}
              label="Add Address"
              onClick={() => setDialogOpen(true)}
              disabled={loading || saving}
            />
          )}
        </AppStack>

        <AppDivider className="client-addresses-section__divider" />

        {loading ? (
          <AppBox className="client-addresses-section__addresses-loading">
            <AppCircularProgress size={28} />
            <AppTypography variant="body2" color="text.secondary">
              Loading addresses...
            </AppTypography>
          </AppBox>
        ) : addresses.length === 0 ? (
          <AppBox className="client-addresses-section__addresses-empty">
            <LocationOnOutlinedIcon color="disabled" />
            <AppTypography variant="body2" color="text.secondary">
              No client addresses have been added yet.
            </AppTypography>
          </AppBox>
        ) : (
          <AppGrid container spacing={2}>
            {addresses.map((address) => (
              <AppGrid item xs={12} md={6} key={address.addressId}>
                <AppBox className="client-addresses-section__address-card-wrapper">
                  <AddressDetailsView
                    streetAddress={address.streetAddress}
                    streetAddress2={address.streetAddress2}
                    streetAddress3={address.streetAddress3}
                    city={address.city}
                    state={address.state}
                    postalCode={address.postalCode ?? address.zipCode ?? ""}
                    country={address.country}
                    addressType={address.addressType ?? ""}
                    nameOnAddress={address.nameOnAddress}
                    emailOnAddress={address.emailOnAddress}
                    phoneOnAddress={address.phoneOnAddress}
                    testIdPrefix={`settings-address-${address.addressId}`}
                    sectionClassName="client-addresses-section__address-card"
                  />
                  {canRemove && (
                    <AppTooltip title="Remove address">
                      <AppIconButton
                        data-test-id={`client-addresses-section-remove-${address.addressId}`}
                        type="button"
                        color="error"
                        aria-label={`Remove client address ${address.addressId}`}
                        onClick={() => setAddressToRemove(address)}
                        disabled={removingAddressId === address.addressId}
                        className="client-addresses-section__address-remove"
                      >
                        <DeleteOutlineIcon />
                      </AppIconButton>
                    </AppTooltip>
                  )}
                </AppBox>
              </AppGrid>
            ))}
          </AppGrid>
        )}
      </AppPaper>

      <AppDialog
        open={dialogOpen}
        onClose={closeDialog}
        maxWidth="md"
        fullWidth
      >
        <AppDialogTitle>Add Client Address</AppDialogTitle>
        <AppDialogContent dividers>
          <AppGrid
            container
            spacing={2}
            className="client-addresses-section__address-form-grid"
          >
            <AddressFormController
              name="address"
              control={control as any}
              errors={formState.errors as any}
              setValue={setValue as any}
              trigger={trigger as any}
              disabled={saving}
            />
          </AppGrid>
        </AppDialogContent>
        <AppDialogActions>
          <AppButton onClick={closeDialog} disabled={saving}>
            Cancel
          </AppButton>
          <BlueButton
            data-test-id="client-addresses-section-save-button"
            variant="contained"
            startIcon={<AddLocationAltIcon />}
            label={saving ? "Adding..." : "Add Address"}
            disabled={saving}
            onClick={() => void handleSubmit(handleCreateAddress)()}
          />
        </AppDialogActions>
      </AppDialog>

      <ConfirmDialog
        open={Boolean(addressToRemove)}
        onClose={() => setAddressToRemove(null)}
        title="Remove client address?"
        message="This address will be soft-deleted and no longer appear in the client address list."
        confirmLabel="Remove Address"
        confirmColor="error"
        onConfirm={handleRemoveAddress}
        loading={removingAddressId !== null}
      />
    </>
  );
};

export default ClientAddressesSection;
