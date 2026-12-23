import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { GridRowId, GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import type { UseFormReturn, UseFormSetError } from "react-hook-form";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import { FieldType } from "@simplishelf/polyform";
import type { ViewUserGroupDetailsData } from "./ViewUserDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { UsersGrid } from "./UsersGrid";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";

export interface AddEditUserGroupValues extends Omit<ViewUserGroupDetailsData, "members" | "permissions" | "status"> {
  name: string;
  description: string;
  memberNames: string[];
  userIds: Array<string | number>;
  permissionCodes: string[];
  notes: string;
}

export interface AddEditUserGroupProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditUserGroupValues>;
  /** Rows for the selectable Users grid in the Members card. */
  userRows?: readonly GridValidRowModel[];
  /** Optional catalog of UserGroupGrid rows used to hydrate the nested User Groups modal inside UsersGrid. */
  userGroupCatalog?: readonly GridValidRowModel[];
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

const getUserRowId = (row: GridValidRowModel): string | number => {
  const raw = row.id ?? row.userId ?? row.email;
  return typeof raw === "string" || typeof raw === "number" ? raw : String(raw ?? "");
};

const getUserRowName = (row: GridValidRowModel): string => {
  const raw = row.fullName ?? row.name ?? row.email ?? row.id;
  return String(raw ?? "");
};

const defaults = (): AddEditUserGroupValues => ({
  name: "",
  description: "",
  notes: "",
  memberCount: 0,
  memberNames: [],
  userIds: [],
  permissionCodes: [],
});

const normalize = (values?: Partial<AddEditUserGroupValues>): AddEditUserGroupValues => {
  const base = defaults();
  return {
    ...base,
    ...values,
    memberNames: [...(values?.memberNames ?? [])],
    userIds: [...(values?.userIds ?? [])],
    permissionCodes: [...(values?.permissionCodes ?? [])],
  };
};

const validate = (values: AddEditUserGroupValues, setError: UseFormSetError<AddEditUserGroupValues>): boolean =>
  validateRequiredFields(values, [{ name: "name", label: "Group name" }], setError);

function pickRandomUserIds(rows: readonly GridValidRowModel[], minCount = 200, maxCount = 300): Array<string | number> {
  if (rows.length === 0) return [];
  const allIds = rows.map(getUserRowId);
  if (allIds.length <= minCount) return allIds;
  const target = Math.min(allIds.length, Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount);
  // Fisher-Yates shuffle on copy to select evenly across all pages
  const pool = [...allIds];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, target);
}

export function AddEditUserGroup({
  mode = "add",
  initialValues,
  userRows = [],
  userGroupCatalog,
  onSubmit,
  disabled = false,
  submitLabel = mode === "edit" ? "Save user group" : "Create user group",
  testData,
  testId = "add-edit-user-group",
  className,
  style,
}: Readonly<AddEditUserGroupProps>): JSX.Element {
  const normalized = useMemo(() => {
    const values = normalize(initialValues);
    values.memberCount = values.userIds.length || values.memberNames.length || values.memberCount || 0;
    return values;
  }, [initialValues]);

  const normalizedTestData = useMemo(() => (testData ? normalize(testData) : undefined), [testData]);

  const [selectedUserIds, setSelectedUserIds] = useState<Array<string | number>>(normalized.userIds);
  const formRef = useRef<UseFormReturn<AddEditUserGroupValues, any, AddEditUserGroupValues> | null>(null);

  useEffect(() => {
    setSelectedUserIds(normalized.userIds);
  }, [normalized.userIds]);

  const userSelectionModel = useMemo<GridRowSelectionModel>(
    () => ({ type: "include", ids: new Set<GridRowId>(selectedUserIds) }),
    [selectedUserIds],
  );

  const handleUserSelectionChange = useCallback(
    (model: GridRowSelectionModel) => {
      const nextIds =
        model.type === "include"
          ? Array.from(model.ids)
          : userRows.map(getUserRowId).filter((id) => !model.ids.has(id));
      setSelectedUserIds(nextIds);
      formRef.current?.setValue("userIds", nextIds, { shouldDirty: true });
      formRef.current?.setValue("memberCount", nextIds.length, { shouldDirty: true });
    },
    [userRows],
  );

  const handleFillTestData = useCallback(() => {
    const nextIds = pickRandomUserIds(userRows, 200, 300);
    setSelectedUserIds(nextIds);
    formRef.current?.setValue("userIds", nextIds, { shouldDirty: true });
    formRef.current?.setValue("memberCount", nextIds.length, { shouldDirty: true });
  }, [userRows]);

  const handleWrappedSubmit = useCallback(
    async (values: AddEditUserGroupValues) => {
      const userNameById = new Map<string, string>();
      userRows.forEach((row) => {
        userNameById.set(String(getUserRowId(row)), getUserRowName(row));
      });
      const resolvedMemberNames = selectedUserIds
        .map((id) => userNameById.get(String(id)))
        .filter((name): name is string => Boolean(name));

      await onSubmit?.({
        ...values,
        userIds: selectedUserIds,
        memberNames: resolvedMemberNames,
        memberCount: selectedUserIds.length,
      });
    },
    [onSubmit, selectedUserIds, userRows],
  );

  const buildCards = useCallback(
    (form: UseFormReturn<AddEditUserGroupValues, any, AddEditUserGroupValues>): OpsEntityEditorCard<AddEditUserGroupValues>[] => {
      formRef.current = form;
      const gridHeight = userRows.length === 0 ? 320 : 620;

      return [
        {
          id: "user-group-profile",
          title: "Group profile",
          subtitle: "Name the team and describe its operational responsibility.",
          icon: <GroupsOutlinedIcon />,
          sections: [
            {
              title: "Group details",
              fields: [
                { name: "name", label: "Group name", required: true, gridSize: { xs: 12, sm: 12 } },
                { name: "description", label: "Description", type: FieldType.Textarea, rows: 3, gridSize: { xs: 12, sm: 12 } },
              ],
            },
          ],
        },
        {
          id: "user-group-members",
          title: "Members",
          subtitle: "Select the users who belong to this group.",
          icon: <PeopleAltOutlinedIcon />,
          sections: [],
          render: () => (
            <section style={masterCardStyle}>
              <header style={cardHeaderStyle}>
                <span style={cardIconWrapStyle}>
                  <PeopleAltOutlinedIcon />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#173e2c" }}>
                    Members
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 13 }}>
                    Select one or more users. Selected user IDs are emitted in the group payload on save.
                  </OpsText>
                </div>
                <GridChip
                  label={`${selectedUserIds.length} ${selectedUserIds.length === 1 ? "user" : "users"} selected`}
                  color="#0f766e"
                  variant="soft"
                  size="small"
                />
              </header>

              <div style={{ width: "100%", minWidth: 0 }}>
                <UsersGrid
                  rows={[...userRows]}
                  userGroupCatalog={userGroupCatalog}
                  columnsConfig={{ visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"] }}
                  showActionsColumn={false}
                  checkboxSelection
                  rowSelectionModel={userSelectionModel}
                  onRowSelectionModelChange={handleUserSelectionChange}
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
                  gridKey={`${testId}-members-users`}
                  dataTestId={`${testId}-members-users`}
                />
              </div>
            </section>
          ),
        },
        {
          id: "user-group-notes",
          title: "Internal notes",
          subtitle: "Keep group-specific guidance visible to administrators.",
          icon: <NotesOutlinedIcon />,
          sections: [{ fields: [{ name: "notes", label: "Notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }],
        },
      ];
    },
    [handleUserSelectionChange, selectedUserIds.length, testId, userGroupCatalog, userRows, userSelectionModel],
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
        successMessage={mode === "edit" ? "User group changes saved." : "User group created successfully."}
        testId={testId}
      />
    </div>
  );
}

export default AddEditUserGroup;
