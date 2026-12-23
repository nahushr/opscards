import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import type { GridRowId, GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import type { UseFormReturn, UseFormSetError } from "react-hook-form";
import Avatar from "@mui/material/Avatar";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import { FieldType, type PolyFormProps } from "@simplishelf/polyform";
import type { ViewUserData } from "./ViewUserDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { IsolatedPolyFormCard } from "../Content/OpsFormCard";
import { PolyFormActionButton } from "../Content/PolyFormCards";
import { PermissionCategoryCard } from "./PermissionCategoryCard";
import { UserGroupGrid } from "./UserGroupGrid";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";

export type AddEditUserAddress = NonNullable<ViewUserData["address"]>;

export interface AddEditUserPermissionItem {
  id?: string | number;
  code: string;
  name: string;
  category: string;
  description?: string;
}

export interface AddEditUserValues extends Omit<ViewUserData, "groups" | "permissions" | "address" | "securityBadges" | "accountStatus" | "lastLogin"> {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  dateOfBirth: string;
  avatarUrl: string;
  address: AddEditUserAddress;
  addresses: AddEditUserAddress[];
  groupNames: string[];
  userGroupIds: Array<string | number>;
  permissionCodes: string[];
  securityBadges: string[];
  notes: string;
}

export interface AddEditUserProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditUserValues>;
  /** Rows for the selectable User Groups grid inside the User groups card. */
  userGroupRows?: readonly GridValidRowModel[];
  /** Catalog of UsersGrid rows used to hydrate the nested Users modal inside UserGroupGrid. */
  userCatalog?: readonly GridValidRowModel[];
  /** Full catalog of permissions grouped by category for the Permissions master card. */
  permissionCatalog?: readonly AddEditUserPermissionItem[];
  groupOptions?: readonly string[];
  permissionOptions?: readonly { value: string; label: string }[];
  onSubmit?: (values: AddEditUserValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditUserValues>;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_PERMISSION_CATALOG: AddEditUserPermissionItem[] = [
  { code: "ViewProduct", name: "View product catalog", category: "Catalog & Inventory", description: "View products, SKUs, and pricing details." },
  { code: "InsertProduct", name: "Create products", category: "Catalog & Inventory", description: "Add new products and variants to the catalog." },
  { code: "UpdateProduct", name: "Update products", category: "Catalog & Inventory", description: "Edit product metadata, images, and inventory settings." },
  { code: "ViewOrders", name: "View orders", category: "Orders & Fulfillment", description: "View customer and purchase orders." },
  { code: "ApproveOrders", name: "Approve orders", category: "Orders & Fulfillment", description: "Approve pending orders for fulfillment." },
  { code: "ManageShipments", name: "Manage shipments", category: "Orders & Fulfillment", description: "Create shipments, purchase labels, and track deliveries." },
  { code: "ViewUser", name: "View users", category: "User Management", description: "View user directory and user profiles." },
  { code: "InsertUser", name: "Create users", category: "User Management", description: "Create and invite new user accounts." },
  { code: "UpdateUser", name: "Update users", category: "User Management", description: "Modify user details, roles, and group memberships." },
  { code: "ExportCustomers", name: "Export customer data", category: "Customer & CRM", description: "Export customer lists and contact records." },
];

const createEmptyAddress = (): AddEditUserAddress => ({
  nickname: "",
  streetAddress: "",
  city: "",
  state: "",
  postalCode: "",
  country: "US",
});

const masterCardStyle: CSSProperties = {
  minWidth: 0,
  padding: 24,
  border: "1px solid #dce9df",
  borderRadius: 14,
  background: "#fff",
  boxShadow: "0 1px 3px rgb(28 56 38 / 5%)",
  display: "flex",
  flexDirection: "column",
  gap: 18,
};

const cardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 14,
  paddingBottom: 16,
  borderBottom: "1px solid #e4ece6",
  flexWrap: "wrap",
};

const cardIconWrapStyle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  width: 40,
  height: 40,
  borderRadius: 10,
  background: "#e7f5ef",
  color: "#087d70",
  flexShrink: 0,
};

const getGroupRowId = (row: GridValidRowModel): string | number => {
  const raw = row.id ?? row.userGroupId ?? row.groupId ?? row.name;
  return typeof raw === "string" || typeof raw === "number" ? raw : String(raw ?? "");
};

const getGroupRowName = (row: GridValidRowModel): string => {
  const raw = row.name ?? row.groupName ?? row.title ?? row.id;
  return String(raw ?? "");
};

const defaults = (): AddEditUserValues => ({
  userId: "",
  firstName: "",
  lastName: "",
  fullName: "",
  email: "",
  phone: "",
  role: "Staff",
  dateOfBirth: "",
  avatarUrl: "",
  address: createEmptyAddress(),
  addresses: [createEmptyAddress()],
  groupNames: [],
  userGroupIds: [],
  permissionCodes: [],
  securityBadges: [],
  notes: "",
});

const normalize = (values?: Partial<AddEditUserValues>): AddEditUserValues => {
  const base = defaults();
  const normalizedAddresses =
    values?.addresses && values.addresses.length > 0
      ? values.addresses.map((addr) => ({ ...createEmptyAddress(), ...addr }))
      : values?.address
        ? [{ ...createEmptyAddress(), ...values.address }]
        : [createEmptyAddress()];
  return {
    ...base,
    ...values,
    avatarUrl: values?.avatarUrl ?? "",
    address: { ...normalizedAddresses[0] },
    addresses: normalizedAddresses,
    groupNames: [...(values?.groupNames ?? [])],
    userGroupIds: [...(values?.userGroupIds ?? [])],
    permissionCodes: [...(values?.permissionCodes ?? [])],
    securityBadges: [...(values?.securityBadges ?? [])],
  };
};

const validate = (values: AddEditUserValues, setError: UseFormSetError<AddEditUserValues>): boolean => {
  let valid = validateRequiredFields(
    values,
    [
      { name: "firstName", label: "First name" },
      { name: "lastName", label: "Last name" },
      { name: "email", label: "Email" },
      { name: "role", label: "Role" },
    ],
    setError,
  );
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) {
    setError("email", { type: "validate", message: "Enter a valid email address." });
    valid = false;
  }
  return valid;
};

export function AddEditUser({
  mode = "add",
  initialValues,
  userGroupRows = [],
  userCatalog,
  permissionCatalog,
  permissionOptions,
  onSubmit,
  disabled = false,
  submitLabel = mode === "edit" ? "Save user" : "Create user",
  testData,
  testId = "add-edit-user",
  className,
  style,
}: Readonly<AddEditUserProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => (testData ? normalize(testData) : undefined), [testData]);

  const effectivePermissionCatalog = useMemo<AddEditUserPermissionItem[]>(() => {
    if (permissionCatalog && permissionCatalog.length > 0) return [...permissionCatalog];
    if (permissionOptions && permissionOptions.length > 0) {
      return permissionOptions.map((opt) => ({
        code: opt.value,
        name: opt.label,
        category: "General Permissions",
      }));
    }
    return DEFAULT_PERMISSION_CATALOG;
  }, [permissionCatalog, permissionOptions]);

  const groupedPermissions = useMemo(() => {
    const map = new Map<string, AddEditUserPermissionItem[]>();
    for (const perm of effectivePermissionCatalog) {
      const cat = perm.category || "General";
      const list = map.get(cat);
      if (list) list.push(perm);
      else map.set(cat, [perm]);
    }
    return Array.from(map.entries()).map(([category, permissions]) => ({ category, permissions }));
  }, [effectivePermissionCatalog]);

  const allPermissionCodes = useMemo(
    () => effectivePermissionCatalog.map((perm) => perm.code),
    [effectivePermissionCatalog],
  );

  const [avatarUrl, setAvatarUrl] = useState<string>(normalized.avatarUrl);
  const [addressCount, setAddressCount] = useState<number>(Math.max(1, normalized.addresses.length));
  const [selectedGroupIds, setSelectedGroupIds] = useState<Array<string | number>>(normalized.userGroupIds);
  const [selectedPermissionCodes, setSelectedPermissionCodes] = useState<string[]>(normalized.permissionCodes);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<UseFormReturn<AddEditUserValues, any, AddEditUserValues> | null>(null);

  useEffect(() => {
    setAvatarUrl(normalized.avatarUrl);
    setAddressCount(Math.max(1, normalized.addresses.length));
    setSelectedGroupIds(normalized.userGroupIds);
    setSelectedPermissionCodes(normalized.permissionCodes);
  }, [normalized]);

  const groupSelectionModel = useMemo<GridRowSelectionModel>(
    () => ({ type: "include", ids: new Set<GridRowId>(selectedGroupIds) }),
    [selectedGroupIds],
  );

  const selectedPermissionSet = useMemo(() => new Set(selectedPermissionCodes), [selectedPermissionCodes]);

  const handleGroupSelectionChange = useCallback(
    (model: GridRowSelectionModel) => {
      const nextIds = model.type === "include"
        ? Array.from(model.ids)
        : userGroupRows.map(getGroupRowId).filter((id) => !model.ids.has(id));
      setSelectedGroupIds(nextIds);
      formRef.current?.setValue("userGroupIds", nextIds, { shouldDirty: true });
    },
    [userGroupRows],
  );

  const handleTogglePermission = useCallback((code: string) => {
    setSelectedPermissionCodes((prev) => {
      const next = prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code];
      formRef.current?.setValue("permissionCodes", next, { shouldDirty: true });
      return next;
    });
  }, []);

  const handleSelectAllPermissions = useCallback(() => {
    setSelectedPermissionCodes(allPermissionCodes);
    formRef.current?.setValue("permissionCodes", allPermissionCodes, { shouldDirty: true });
  }, [allPermissionCodes]);

  const handleDeselectAllPermissions = useCallback(() => {
    setSelectedPermissionCodes([]);
    formRef.current?.setValue("permissionCodes", [], { shouldDirty: true });
  }, []);

  const handleSelectCategoryPermissions = useCallback((codes: readonly string[]) => {
    setSelectedPermissionCodes((prev) => {
      const merged = Array.from(new Set([...prev, ...codes]));
      formRef.current?.setValue("permissionCodes", merged, { shouldDirty: true });
      return merged;
    });
  }, []);

  const handleDeselectCategoryPermissions = useCallback((codes: readonly string[]) => {
    const removeSet = new Set(codes);
    setSelectedPermissionCodes((prev) => {
      const next = prev.filter((code) => !removeSet.has(code));
      formRef.current?.setValue("permissionCodes", next, { shouldDirty: true });
      return next;
    });
  }, []);

  const handlePhotoFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result) {
        setAvatarUrl(result);
        formRef.current?.setValue("avatarUrl", result, { shouldDirty: true });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }, []);

  const handleRemovePhoto = useCallback(() => {
    setAvatarUrl("");
    formRef.current?.setValue("avatarUrl", "", { shouldDirty: true });
  }, []);

  const handleAddAddress = useCallback(() => {
    const current = formRef.current?.getValues("addresses") ?? [];
    const next = [...current, createEmptyAddress()];
    formRef.current?.setValue("addresses", next, { shouldDirty: true });
    setAddressCount(next.length);
  }, []);

  const handleRemoveAddress = useCallback((indexToRemove: number) => {
    const current = formRef.current?.getValues("addresses") ?? [];
    if (current.length <= 1) return;
    const next = current.filter((_, index) => index !== indexToRemove);
    formRef.current?.setValue("addresses", next, { shouldDirty: true });
    formRef.current?.setValue("address", next[0] ?? createEmptyAddress(), { shouldDirty: true });
    setAddressCount(next.length);
  }, []);

  const handleFillTestData = useCallback(() => {
    const nextAvatar = normalizedTestData?.avatarUrl ?? "";
    const nextAddresses =
      normalizedTestData?.addresses && normalizedTestData.addresses.length > 0
        ? normalizedTestData.addresses
        : [createEmptyAddress()];

    setAvatarUrl(nextAvatar);
    setAddressCount(Math.max(1, nextAddresses.length));

    // Select multiple user groups from DIFFERENT pages (assuming default page size 10)
    let nextGroupIds: Array<string | number> = [];
    if (normalizedTestData?.userGroupIds && normalizedTestData.userGroupIds.length > 0) {
      nextGroupIds = [...normalizedTestData.userGroupIds];
    } else if (userGroupRows.length > 0) {
      const candidateIndices = [1, 4, 12, 17, 23, 35, 48];
      const picked = new Set<string | number>();
      for (const idx of candidateIndices) {
        if (idx < userGroupRows.length) {
          picked.add(getGroupRowId(userGroupRows[idx]));
        }
      }
      if (picked.size === 0) picked.add(getGroupRowId(userGroupRows[0]));
      nextGroupIds = Array.from(picked);
    }
    setSelectedGroupIds(nextGroupIds);
    formRef.current?.setValue("userGroupIds", nextGroupIds, { shouldDirty: true });

    // Select multiple permissions across categories
    let nextPermissions: string[] = [];
    if (normalizedTestData?.permissionCodes && normalizedTestData.permissionCodes.length > 0) {
      const validSet = new Set(allPermissionCodes);
      nextPermissions = normalizedTestData.permissionCodes.filter((code) => validSet.has(code));
    }
    if (nextPermissions.length === 0 && allPermissionCodes.length > 0) {
      const picked = new Set<string>();
      groupedPermissions.forEach((group, groupIdx) => {
        group.permissions.slice(0, groupIdx % 2 === 0 ? 3 : 2).forEach((p) => picked.add(p.code));
      });
      nextPermissions = Array.from(picked);
    }
    setSelectedPermissionCodes(nextPermissions);
    formRef.current?.setValue("permissionCodes", nextPermissions, { shouldDirty: true });
    formRef.current?.setValue("avatarUrl", nextAvatar, { shouldDirty: true });
  }, [allPermissionCodes, groupedPermissions, normalizedTestData, userGroupRows]);

  const handleWrappedSubmit = useCallback(
    async (values: AddEditUserValues) => {
      const groupNameById = new Map<string, string>();
      userGroupRows.forEach((row) => {
        groupNameById.set(String(getGroupRowId(row)), getGroupRowName(row));
      });
      const resolvedGroupNames = selectedGroupIds
        .map((id) => groupNameById.get(String(id)))
        .filter((name): name is string => Boolean(name));

      const addresses = values.addresses && values.addresses.length > 0
        ? values.addresses
        : [values.address ?? createEmptyAddress()];

      await onSubmit?.({
        ...values,
        fullName: `${values.firstName} ${values.lastName}`.trim(),
        avatarUrl,
        address: addresses[0] ?? createEmptyAddress(),
        addresses,
        userGroupIds: selectedGroupIds,
        groupNames: resolvedGroupNames,
        permissionCodes: selectedPermissionCodes,
      });
    },
    [avatarUrl, onSubmit, selectedGroupIds, selectedPermissionCodes, userGroupRows],
  );

  const buildCards = useCallback(
    (form: UseFormReturn<AddEditUserValues, any, AddEditUserValues>, formDisabled: boolean): OpsEntityEditorCard<AddEditUserValues>[] => {
      formRef.current = form;
      const firstName = form.getValues("firstName");
      const lastName = form.getValues("lastName");
      const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "U";
      const totalPermissions = allPermissionCodes.length;
      const gridHeight = userGroupRows.length === 0 ? 320 : 600;

      return [
        {
          id: "user-profile",
          title: "User profile",
          subtitle: "Identity, profile photo, contact information, and role.",
          icon: <PersonOutlineOutlinedIcon />,
          sections: [],
          render: () => (
            <section style={masterCardStyle}>
              <header style={cardHeaderStyle}>
                <span style={cardIconWrapStyle}>
                  <PersonOutlineOutlinedIcon />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#173e2c" }}>
                    User profile
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 13 }}>
                    Identity, profile photo, contact information, and role.
                  </OpsText>
                </div>
              </header>

              {/* Profile picture upload bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  flexWrap: "wrap",
                  padding: "14px 16px",
                  borderRadius: 12,
                  border: "1px dashed #c8d9ce",
                  background: "#f7fbf8",
                }}
              >
                <Avatar
                  src={avatarUrl || undefined}
                  alt={initials}
                  sx={{
                    width: 68,
                    height: 68,
                    bgcolor: "#e7f5ef",
                    color: "#087d70",
                    fontSize: 22,
                    fontWeight: 700,
                    border: "2px solid #dce9df",
                  }}
                >
                  {initials}
                </Avatar>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <OpsText kind="inherit" component="div" sx={{ fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
                    Profile picture
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 12.5 }}>
                    Upload a JPG, PNG, or WebP portrait for avatars across grids and activity logs.
                  </OpsText>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileChange}
                    style={{ display: "none" }}
                    disabled={formDisabled}
                    data-testid={`${testId}-avatar-input`}
                  />
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    startIcon={<PhotoCameraOutlinedIcon fontSize="small" />}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={formDisabled}
                    data-testid={`${testId}-avatar-upload-btn`}
                  >
                    {avatarUrl ? "Change photo" : "Upload photo"}
                  </PolyFormActionButton>
                  {avatarUrl && (
                    <PolyFormActionButton
                      type="button"
                      appearance="secondary"
                      variant="outlined"
                      startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                      onClick={handleRemovePhoto}
                      disabled={formDisabled}
                      data-testid={`${testId}-avatar-remove-btn`}
                    >
                      Remove
                    </PolyFormActionButton>
                  )}
                </div>
              </div>

              <div className="ops-disabled-bg-card" style={{ margin: "-24px" }}>
                <IsolatedPolyFormCard
                  cardId="user-profile-fields"
                  title=""
                  sections={[
                    {
                      fields: [
                        { name: "firstName", label: "First name", required: true },
                        { name: "lastName", label: "Last name", required: true },
                        { name: "email", label: "Email", type: FieldType.Email, required: true },
                        { name: "phone", label: "Phone", type: FieldType.Phone },
                        {
                          name: "role",
                          label: "Role",
                          type: FieldType.Select,
                          required: true,
                          options: [
                            "Administrator",
                            "Manager",
                            "Operations Lead",
                            "Procurement",
                            "Warehouse Staff",
                            "Support Agent",
                            "Staff",
                          ].map((value) => ({ value, label: value })),
                        },
                        { name: "dateOfBirth", label: "Date of birth", type: FieldType.Date },
                      ],
                    },
                  ]}
                  control={form.control}
                  setValue={form.setValue}
                  trigger={form.trigger}
                  disabled={formDisabled}
                  testId={`${testId}-user-profile-fields`}
                />
              </div>
            </section>
          ),
        },
        {
          id: "user-addresses",
          title: "Addresses",
          subtitle: "Manage one or more contact and shipping locations for this user.",
          icon: <PlaceOutlinedIcon />,
          sections: [],
          render: () => (
            <section style={masterCardStyle}>
              <header style={cardHeaderStyle}>
                <span style={cardIconWrapStyle}>
                  <PlaceOutlinedIcon />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#173e2c" }}>
                    Addresses
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 13 }}>
                    Manage one or more contact and shipping locations for this user.
                  </OpsText>
                </div>
                <PolyFormActionButton
                  type="button"
                  appearance="secondary"
                  startIcon={<AddIcon fontSize="small" />}
                  onClick={handleAddAddress}
                  disabled={formDisabled}
                  data-testid={`${testId}-add-address-btn`}
                >
                  Add address
                </PolyFormActionButton>
              </header>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {Array.from({ length: addressCount }).map((_, index) => (
                  <div
                    key={`address-item-${index}`}
                    style={{
                      border: "1px solid #dce9df",
                      borderRadius: 12,
                      padding: 16,
                      background: "#fbfdfb",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: "#173e2c" }}>
                          Address {index + 1}
                        </OpsText>
                        {index === 0 && (
                          <GridChip label="Primary" color="#0f766e" variant="soft" size="small" />
                        )}
                      </div>
                      {addressCount > 1 && (
                        <PolyFormActionButton
                          type="button"
                          appearance="secondary"
                          variant="outlined"
                          size="small"
                          startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                          onClick={() => handleRemoveAddress(index)}
                          disabled={formDisabled}
                          data-testid={`${testId}-remove-address-${index}`}
                        >
                          Remove
                        </PolyFormActionButton>
                      )}
                    </div>

                    <div className="ops-disabled-bg-card" style={{ margin: "-24px" }}>
                      <IsolatedPolyFormCard
                        cardId={`user-address-${index}`}
                        title=""
                        sections={[
                          {
                            fields: [
                              {
                                name: `addresses.${index}` as any,
                                label: `Address ${index + 1}`,
                                type: FieldType.Address,
                                gridSize: { xs: 12, sm: 12 },
                                setValue: form.setValue as unknown as PolyFormProps<AddEditUserValues>["setValue"],
                                trigger: form.trigger as unknown as PolyFormProps<AddEditUserValues>["trigger"],
                                allowedCountries: ["US", "CA", "GB", "IN"],
                              },
                            ],
                          },
                        ]}
                        control={form.control}
                        setValue={form.setValue}
                        trigger={form.trigger}
                        disabled={formDisabled}
                        testId={`${testId}-address-${index}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ),
        },
        {
          id: "user-groups",
          title: "User groups",
          subtitle: "Select the user groups this user should belong to.",
          icon: <GroupsOutlinedIcon />,
          sections: [],
          render: () => (
            <section style={masterCardStyle}>
              <header style={cardHeaderStyle}>
                <span style={cardIconWrapStyle}>
                  <GroupsOutlinedIcon />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#173e2c" }}>
                    User groups
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 13 }}>
                    Select one or more user groups. Selected group IDs are sent in the user payload on save.
                  </OpsText>
                </div>
                <GridChip
                  label={`${selectedGroupIds.length} ${selectedGroupIds.length === 1 ? "group" : "groups"} selected`}
                  color="#0f766e"
                  variant="soft"
                  size="small"
                />
              </header>

              <div style={{ width: "100%", minWidth: 0 }}>
                <UserGroupGrid
                  rows={[...userGroupRows]}
                  userCatalog={userCatalog}
                  columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
                  showActionsColumn={false}
                  checkboxSelection
                  rowSelectionModel={groupSelectionModel}
                  onRowSelectionModelChange={handleGroupSelectionChange}
                  hideViews
                  disableViews
                  defaultViewsOpen={false}
                  hideIncludeDeleted
                  embedded
                  embeddedFrame={false}
                  workspacePadding="none"
                  columnHeaderHeight={72}
                  pageSizeOptions={[5, 10, 20, 50]}
                  gridPreferenceDefaultPageSize={10}
                  minHeight={0}
                  height={gridHeight}
                  gridKey={`${testId}-user-groups`}
                  dataTestId={`${testId}-user-groups`}
                />
              </div>
            </section>
          ),
        },
        {
          id: "user-permissions",
          title: "Permissions",
          subtitle: "Grant or revoke individual permissions, or select all permissions globally or per category.",
          icon: <SecurityOutlinedIcon />,
          sections: [],
          render: () => (
            <section style={masterCardStyle}>
              <header style={cardHeaderStyle}>
                <span style={cardIconWrapStyle}>
                  <SecurityOutlinedIcon />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#173e2c" }}>
                    Permissions
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 13 }}>
                    Grant or revoke individual permissions across categories.
                  </OpsText>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <GridChip
                    label={`${selectedPermissionCodes.length} / ${totalPermissions} selected`}
                    color="#0f766e"
                    variant="soft"
                    size="small"
                  />
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    size="small"
                    onClick={handleSelectAllPermissions}
                    disabled={formDisabled || selectedPermissionCodes.length === totalPermissions}
                    data-testid={`${testId}-permissions-select-all`}
                  >
                    Select all
                  </PolyFormActionButton>
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    variant="outlined"
                    size="small"
                    onClick={handleDeselectAllPermissions}
                    disabled={formDisabled || selectedPermissionCodes.length === 0}
                    data-testid={`${testId}-permissions-deselect-all`}
                  >
                    Deselect all
                  </PolyFormActionButton>
                </div>
              </header>

              <PermissionCategoryCard
                categories={groupedPermissions.map((group) => ({
                  id: group.category,
                  category: group.category,
                  permissions: group.permissions.map((perm) => ({
                    id: perm.id != null ? String(perm.id) : perm.code,
                    code: perm.code,
                    name: perm.name,
                    description: perm.description,
                  })),
                }))}
                editable
                selectedCodes={selectedPermissionSet}
                disabled={formDisabled}
                onTogglePermission={handleTogglePermission}
                onSelectAllCategory={handleSelectCategoryPermissions}
                onDeselectAllCategory={handleDeselectCategoryPermissions}
                testId={`${testId}-permissions-cards`}
              />
            </section>
          ),
        },
        {
          id: "user-notes",
          title: "Internal notes",
          subtitle: "Internal account context for authorized administrators.",
          icon: <NotesOutlinedIcon />,
          sections: [{ fields: [{ name: "notes", label: "Notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }],
        },
      ];
    },
    [
      addressCount,
      allPermissionCodes.length,
      avatarUrl,
      groupSelectionModel,
      groupedPermissions,
      handleAddAddress,
      handleDeselectAllPermissions,
      handleDeselectCategoryPermissions,
      handleGroupSelectionChange,
      handlePhotoFileChange,
      handleRemoveAddress,
      handleRemovePhoto,
      handleSelectAllPermissions,
      handleSelectCategoryPermissions,
      handleTogglePermission,
      selectedGroupIds.length,
      selectedPermissionCodes.length,
      selectedPermissionSet,
      testId,
      userCatalog,
      userGroupRows,
    ],
  );

  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor
        mode={mode}
        initialValues={normalized}
        cards={buildCards}
        validate={validate}
        onSubmit={handleWrappedSubmit}
        disabled={disabled}
        submitLabel={submitLabel}
        testData={normalizedTestData}
        onFillTestData={handleFillTestData}
        successMessage={mode === "edit" ? "User changes saved." : "User created successfully."}
        testId={testId}
      />
    </div>
  );
}

export default AddEditUser;
