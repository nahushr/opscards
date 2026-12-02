import { useMemo, type CSSProperties } from "react";
import type { UseFormSetError, UseFormReturn } from "react-hook-form";
import { FieldType, type PolyFormProps } from "@simplishelf/polyform";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { ViewUserData } from "./ViewUserDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { userFormTestData } from "./data/userFormTestData";

export interface AddEditUserValues extends Omit<ViewUserData, "groups" | "permissions" | "address" | "securityBadges"> {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  accountStatus: string;
  dateOfBirth: string;
  address: NonNullable<ViewUserData["address"]>;
  groupNames: string[];
  permissionCodes: string[];
  securityBadges: string[];
  notes: string;
}

export interface AddEditUserProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditUserValues>;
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

const defaultGroups = ["Store managers", "Operations Leads", "Procurement", "Customer Support"];
const defaultPermissions = [
  { value: "CATALOG_PRODUCT_READ", label: "View product catalog" },
  { value: "CATALOG_PRODUCT_CREATE", label: "Create products" },
  { value: "ORDER_READ", label: "View orders" },
  { value: "ORDER_APPROVE", label: "Approve orders" },
  { value: "USER_ADMIN_READ_WRITE", label: "Manage users" },
  { value: "CUSTOMER_DATA_EXPORT", label: "Export customer data" },
];

const defaults = (): AddEditUserValues => ({
  userId: "", firstName: "", lastName: "", fullName: "", email: "", phone: "", role: "Staff", accountStatus: "Invited", dateOfBirth: "", lastLogin: "",
  address: { nickname: "", streetAddress: "", city: "", state: "", postalCode: "", country: "US" },
  groupNames: [], permissionCodes: [], securityBadges: [], notes: "",
});

const normalize = (values?: Partial<AddEditUserValues>): AddEditUserValues => {
  const base = defaults();
  return { ...base, ...values, address: { ...base.address, ...values?.address }, groupNames: [...(values?.groupNames ?? [])], permissionCodes: [...(values?.permissionCodes ?? [])], securityBadges: [...(values?.securityBadges ?? [])] };
};

const validate = (values: AddEditUserValues, setError: UseFormSetError<AddEditUserValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "firstName", label: "First name" }, { name: "lastName", label: "Last name" }, { name: "email", label: "Email" }, { name: "role", label: "Role" }, { name: "accountStatus", label: "Account status" },
  ], setError);
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) { setError("email", { type: "validate", message: "Enter a valid email address." }); valid = false; }
  return valid;
};

function cards(form: UseFormReturn<AddEditUserValues, any, AddEditUserValues>, groupOptions: readonly string[], permissionOptions: readonly { value: string; label: string }[]): OpsEntityEditorCard<AddEditUserValues>[] {
  return [
    { id: "user-profile", title: "User profile", subtitle: "Identity, contact information, role, and account status.", icon: <PersonOutlineOutlinedIcon />, sections: [{ title: "Personal details", fields: [
      { name: "firstName", label: "First name", required: true }, { name: "lastName", label: "Last name", required: true },
      { name: "email", label: "Email", type: FieldType.Email, required: true }, { name: "phone", label: "Phone", type: FieldType.Phone },
      { name: "role", label: "Role", type: FieldType.Select, required: true, options: ["Administrator", "Manager", "Operations Lead", "Procurement", "Warehouse Staff", "Support Agent", "Staff"].map((value) => ({ value, label: value })) },
      { name: "accountStatus", label: "Account status", type: FieldType.Select, required: true, options: ["Invited", "Active", "Pending Verification", "Suspended", "Inactive"].map((value) => ({ value, label: value })) },
      { name: "dateOfBirth", label: "Date of birth", type: FieldType.Date }, { name: "lastLogin", label: "Last login", type: FieldType.DateTime },
    ] }] },
    { id: "user-address", title: "Primary address", subtitle: "The user's primary contact and shipping location.", icon: <PlaceOutlinedIcon />, sections: [{ fields: [{ name: "address", label: "Primary address", type: FieldType.Address, gridSize: { xs: 12, sm: 12 }, setValue: form.setValue as unknown as PolyFormProps<AddEditUserValues>["setValue"], trigger: form.trigger as unknown as PolyFormProps<AddEditUserValues>["trigger"], allowedCountries: ["US", "CA", "GB", "IN"] }] }] },
    { id: "user-access", title: "Groups & permissions", subtitle: "Assign group membership and account permissions.", icon: <GroupsOutlinedIcon />, sections: [{ title: "Access control", fields: [
      { name: "groupNames", label: "User groups", type: FieldType.MultiSelect, options: groupOptions.map((value) => ({ value, label: value })), gridSize: { xs: 12, sm: 12 } },
      { name: "permissionCodes", label: "Permissions", type: FieldType.MultiSelect, options: [...permissionOptions], gridSize: { xs: 12, sm: 12 } },
      { name: "securityBadges", label: "Security badges", type: FieldType.MultiSelect, options: ["MFA Active", "SSO Verified", "Internal Staff", "Password Reset Required"].map((value) => ({ value, label: value })), gridSize: { xs: 12, sm: 12 } },
    ] }] },
    { id: "user-notes", title: "Administrative notes", subtitle: "Internal account context for authorized administrators.", icon: <NotesOutlinedIcon />, sections: [{ fields: [{ name: "notes", label: "Notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }] },
  ];
}

export function AddEditUser({ mode = "add", initialValues, groupOptions = defaultGroups, permissionOptions = defaultPermissions, onSubmit, disabled, submitLabel = mode === "edit" ? "Save user" : "Create user", testData, testId = "add-edit-user", className, style }: Readonly<AddEditUserProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => normalize({
    ...userFormTestData,
    groupNames: groupOptions.slice(0, 2),
    permissionCodes: permissionOptions.slice(0, 3).map((item) => item.value),
    ...testData,
  }), [groupOptions, permissionOptions, testData]);
  const buildCards = (form: UseFormReturn<AddEditUserValues, any, AddEditUserValues>) => cards(form, groupOptions, permissionOptions);
  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor mode={mode} initialValues={normalized} cards={buildCards} validate={validate} onSubmit={onSubmit} disabled={disabled} submitLabel={submitLabel} testData={normalizedTestData} successMessage={mode === "edit" ? "User changes saved." : "User created successfully."} testId={testId} />
    </div>
  );
}

export default AddEditUser;
