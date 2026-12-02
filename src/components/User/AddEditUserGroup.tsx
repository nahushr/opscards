import { useMemo, type CSSProperties } from "react";
import type { UseFormSetError, UseFormReturn } from "react-hook-form";
import { FieldType } from "@simplishelf/polyform";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { ViewUserGroupDetailsData } from "./ViewUserDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { userGroupFormTestData } from "./data/userFormTestData";

export interface AddEditUserGroupValues extends Omit<ViewUserGroupDetailsData, "members" | "permissions"> {
  name: string;
  description: string;
  status: string;
  memberNames: string[];
  permissionCodes: string[];
  notes: string;
}

export interface AddEditUserGroupProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditUserGroupValues>;
  memberOptions?: readonly string[];
  permissionOptions?: readonly { value: string; label: string }[];
  onSubmit?: (values: AddEditUserGroupValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditUserGroupValues>;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const defaultMembers = ["Sofia Bennett", "Marcus Vance", "Jordan Rivera", "Elena Rostova", "Maya Patel"];
const defaultPermissions = [
  { value: "CATALOG_PRODUCT_READ", label: "View product catalog" },
  { value: "CATALOG_PRODUCT_CREATE", label: "Create products" },
  { value: "ORDER_READ", label: "View orders" },
  { value: "ORDER_ALLOCATE", label: "Allocate inventory" },
  { value: "PURCHASE_ORDER_APPROVE", label: "Approve purchase orders" },
  { value: "CUSTOMER_DATA_EXPORT", label: "Export customer data" },
];

const defaults = (): AddEditUserGroupValues => ({ name: "", description: "", notes: "", status: "Active", memberCount: 0, memberNames: [], permissionCodes: [] });

const normalize = (values?: Partial<AddEditUserGroupValues>): AddEditUserGroupValues => {
  const base = defaults();
  return { ...base, ...values, memberNames: [...(values?.memberNames ?? [])], permissionCodes: [...(values?.permissionCodes ?? [])] };
};

const validate = (values: AddEditUserGroupValues, setError: UseFormSetError<AddEditUserGroupValues>): boolean =>
  validateRequiredFields(values, [{ name: "name", label: "Group name" }, { name: "status", label: "Status" }], setError);

function cards(_form: UseFormReturn<AddEditUserGroupValues, any, AddEditUserGroupValues>, memberOptions: readonly string[], permissionOptions: readonly { value: string; label: string }[]): OpsEntityEditorCard<AddEditUserGroupValues>[] {
  return [
    { id: "user-group-profile", title: "Group profile", subtitle: "Name the team and describe its operational responsibility.", icon: <GroupsOutlinedIcon />, sections: [{ title: "Group details", fields: [
      { name: "name", label: "Group name", required: true },
      { name: "status", label: "Status", type: FieldType.Select, required: true, options: ["Active", "Inactive", "Archived"].map((value) => ({ value, label: value })) },
      { name: "description", label: "Description", type: FieldType.Textarea, rows: 3, gridSize: { xs: 12, sm: 12 } },
    ] }] },
    { id: "user-group-access", title: "Members & permissions", subtitle: "Choose the users and access rights included in this group.", icon: <SecurityOutlinedIcon />, sections: [{ title: "Membership", fields: [
      { name: "memberNames", label: "Group members", type: FieldType.MultiSelect, options: memberOptions.map((value) => ({ value, label: value })), gridSize: { xs: 12, sm: 12 } },
      { name: "permissionCodes", label: "Permissions", type: FieldType.MultiSelect, options: [...permissionOptions], gridSize: { xs: 12, sm: 12 } },
    ] }] },
    { id: "user-group-notes", title: "Operational notes", subtitle: "Keep group-specific guidance visible to administrators.", icon: <NotesOutlinedIcon />, sections: [{ fields: [{ name: "notes", label: "Notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }] },
  ];
}

export function AddEditUserGroup({ mode = "add", initialValues, memberOptions = defaultMembers, permissionOptions = defaultPermissions, onSubmit, disabled, submitLabel = mode === "edit" ? "Save user group" : "Create user group", testData, testId = "add-edit-user-group", className, style }: Readonly<AddEditUserGroupProps>): JSX.Element {
  const normalized = useMemo(() => {
    const values = normalize(initialValues);
    values.memberCount = values.memberNames.length || values.memberCount || 0;
    return values;
  }, [initialValues]);
  const normalizedTestData = useMemo(() => normalize({
    ...userGroupFormTestData,
    memberCount: Math.min(2, memberOptions.length),
    memberNames: memberOptions.slice(0, 2),
    permissionCodes: permissionOptions.slice(0, 3).map((item) => item.value),
    ...testData,
  }), [memberOptions, permissionOptions, testData]);
  const buildCards = (form: UseFormReturn<AddEditUserGroupValues, any, AddEditUserGroupValues>) => cards(form, memberOptions, permissionOptions);
  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor mode={mode} initialValues={normalized} cards={buildCards} validate={validate} onSubmit={(values) => onSubmit?.({ ...values, memberCount: values.memberNames.length })} disabled={disabled} submitLabel={submitLabel} testData={normalizedTestData} successMessage={mode === "edit" ? "User group changes saved." : "User group created successfully."} testId={testId} />
    </div>
  );
}

export default AddEditUserGroup;
