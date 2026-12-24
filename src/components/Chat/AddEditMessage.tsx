import { useCallback, useEffect, useMemo, useState } from "react";
import type { UseFormReturn, UseFormSetError } from "react-hook-form";
import type { GridRowId, GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import { FieldType, TIMEZONE_OPTIONS, type DateTimeValue } from "@simplishelf/polyform";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import { UsersGrid } from "../User/UsersGrid";
import { UserGroupGrid } from "../User/UserGroupGrid";
import type { OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { OpsEntityEditor, validateRequiredFields } from "../Content/OpsEntityEditor";
import styles from "../../styles/chat.module.scss";

export interface AddEditMessageValues {
  messageId: string | number;
  title: string;
  body: string;
  channel: string[];
  priority: string;
  status: string;
  scheduledAt: DateTimeValue;
  timezone: string;
  notes: string;
  /** Selected user IDs for the message audience. */
  recipientUserIds: Array<string | number>;
  /** Selected user group IDs for the message audience. */
  recipientUserGroupIds: Array<string | number>;
}

export type MessageDateTimeInput = DateTimeValue | string | Date | null;
export type AddEditMessageInitialValues = Omit<Partial<AddEditMessageValues>, "scheduledAt" | "channel"> & {
  scheduledAt?: MessageDateTimeInput;
  channel?: string | string[];
};

export interface AddEditMessageProps {
  mode?: "add" | "edit";
  initialValues?: AddEditMessageInitialValues;
  /** Optional rows for the selectable Users grid in Recipients. */
  userRows?: readonly GridValidRowModel[];
  /** Optional rows for the selectable User Groups grid in Recipients. */
  userGroupRows?: readonly GridValidRowModel[];
  onSubmit?: (values: AddEditMessageValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: AddEditMessageInitialValues;
  testId?: string;
}

const getDefaultTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const emptyDateTime = (timezone = getDefaultTimeZone()): DateTimeValue => ({ dateTime: null, timezone });

export const normalizeMessageDateTime = (
  value: MessageDateTimeInput | undefined,
  fallbackTimezone = getDefaultTimeZone(),
): DateTimeValue => {
  if (value && typeof value === "object" && !(value instanceof Date) && "dateTime" in value) {
    return {
      dateTime: value.dateTime instanceof Date && !Number.isNaN(value.dateTime.getTime()) ? value.dateTime : null,
      timezone: value.timezone || fallbackTimezone,
    };
  }
  if (value instanceof Date) return { dateTime: Number.isNaN(value.getTime()) ? null : value, timezone: fallbackTimezone };
  if (typeof value === "string" && value.trim()) {
    const dateTime = new Date(value);
    if (!Number.isNaN(dateTime.getTime())) return { dateTime, timezone: fallbackTimezone };
  }
  return emptyDateTime(fallbackTimezone);
};

export const normalizeMessageChannels = (value?: string | string[] | null): string[] => {
  if (Array.isArray(value)) {
    return Array.from(new Set(value.map((item) => String(item).trim()).filter(Boolean)));
  }
  if (typeof value === "string" && value.trim()) {
    return Array.from(new Set(value.split(",").map((item) => item.trim()).filter(Boolean)));
  }
  return [];
};

const defaults = (): AddEditMessageValues => ({
  messageId: "",
  title: "",
  body: "",
  channel: ["In-app"],
  priority: "Normal",
  status: "Draft",
  scheduledAt: emptyDateTime(),
  timezone: getDefaultTimeZone(),
  notes: "",
  recipientUserIds: [],
  recipientUserGroupIds: [],
});

const normalize = (values?: AddEditMessageInitialValues): AddEditMessageValues => {
  const scheduledAt = normalizeMessageDateTime(values?.scheduledAt, values?.timezone);
  const timezone = values?.timezone || scheduledAt.timezone;
  const normalizedChannels = normalizeMessageChannels(values?.channel);
  return {
    ...defaults(),
    ...values,
    channel: normalizedChannels.length > 0 ? normalizedChannels : defaults().channel,
    scheduledAt: { ...scheduledAt, timezone },
    timezone,
    recipientUserIds: [...(values?.recipientUserIds ?? [])],
    recipientUserGroupIds: [...(values?.recipientUserGroupIds ?? [])],
  };
};

const validate = (values: AddEditMessageValues, setError: UseFormSetError<AddEditMessageValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "title", label: "Subject" },
    { name: "body", label: "Message" },
  ], setError);
  if (!Array.isArray(values.channel) || values.channel.length === 0) {
    setError("channel", { type: "manual", message: "Channel is required." });
    valid = false;
  }
  return valid;
};

const getGridRowId = (row: GridValidRowModel, preferredField: "userId" | "userGroupId"): GridRowId | undefined => {
  const id = row[preferredField] ?? row.id;
  return typeof id === "string" || typeof id === "number" ? id : undefined;
};

function RecipientsCard({
  userRows,
  userGroupRows,
  userSelectionModel,
  groupSelectionModel,
  onUserSelectionChange,
  onGroupSelectionChange,
  testId,
  disabled,
}: Readonly<{
  userRows: readonly GridValidRowModel[];
  userGroupRows: readonly GridValidRowModel[];
  userSelectionModel: GridRowSelectionModel;
  groupSelectionModel: GridRowSelectionModel;
  onUserSelectionChange: (model: GridRowSelectionModel) => void;
  onGroupSelectionChange: (model: GridRowSelectionModel) => void;
  testId: string;
  disabled?: boolean;
}>): JSX.Element {
  return (
    <section style={{ border: "1px solid #d6e5dc", borderRadius: 14, background: "#fff", padding: 20, display: "grid", gap: 20 }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #e5ece9", paddingBottom: 16 }}>
        <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "#e7f5ef", color: "#0f766e", flexShrink: 0 }}>
          <GroupsOutlinedIcon />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, color: "#173e2c", fontSize: "1.05rem" }}>Recipients</h3>
          <p style={{ margin: "3px 0 0", color: "#5f746b", fontSize: 13 }}>Choose the user groups and individual users this message is intended for.</p>
        </div>
        <span style={{ borderRadius: 999, padding: "5px 10px", background: "#edf7f2", color: "#14745b", fontSize: 13, fontWeight: 600 }}>
          {groupSelectionModel.ids.size} groups · {userSelectionModel.ids.size} users
        </span>
      </header>

      <section style={{ display: "grid", gap: 10, minWidth: 0 }}>
        <h4 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#173e2c", fontSize: "0.95rem" }}>
          <GroupsOutlinedIcon sx={{ fontSize: 19, color: "#0f766e" }} /> User Groups
        </h4>
        <div style={{ width: "100%", minWidth: 0, overflowX: "auto" }}>
          <div style={{ minWidth: 1500 }}>
            <UserGroupGrid
              rows={[...userGroupRows]}
              userCatalog={userRows}
              columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
              checkboxSelection={!disabled}
              showActionsColumn={false}
              rowSelectionModel={groupSelectionModel}
              onRowSelectionModelChange={onGroupSelectionChange}
              defaultViewsOpen
              disableViews={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={64}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={1050}
              height={1050}
              gridKey={`${testId}-recipient-groups`}
              dataTestId={`${testId}-recipient-groups`}
            />
          </div>
        </div>
      </section>

      <section style={{ display: "grid", gap: 10, minWidth: 0, borderTop: "1px solid #e5ece9", paddingTop: 18 }}>
        <h4 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#173e2c", fontSize: "0.95rem" }}>
          <PeopleAltOutlinedIcon sx={{ fontSize: 19, color: "#2563eb" }} /> Users
        </h4>
        <div style={{ width: "100%", minWidth: 0, overflowX: "auto" }}>
          <div style={{ minWidth: 1900 }}>
            <UsersGrid
              rows={[...userRows]}
              userGroupCatalog={userGroupRows}
              columnsConfig={{ visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"] }}
              checkboxSelection={!disabled}
              showActionsColumn={false}
              rowSelectionModel={userSelectionModel}
              onRowSelectionModelChange={onUserSelectionChange}
              defaultViewsOpen
              disableViews={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={64}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={1050}
              height={1050}
              gridKey={`${testId}-recipient-users`}
              dataTestId={`${testId}-recipient-users`}
            />
          </div>
        </div>
      </section>
    </section>
  );
}

export function AddEditMessage({
  mode = "add",
  initialValues,
  userRows = [],
  userGroupRows = [],
  onSubmit,
  disabled,
  submitLabel = mode === "edit" ? "Save message" : "Create message",
  testData,
  testId = "add-edit-message",
}: Readonly<AddEditMessageProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => (testData ? normalize(testData) : undefined), [testData]);
  const [selectedUserIds, setSelectedUserIds] = useState<Array<string | number>>(() => [...normalized.recipientUserIds]);
  const [selectedGroupIds, setSelectedGroupIds] = useState<Array<string | number>>(() => [...normalized.recipientUserGroupIds]);

  useEffect(() => {
    setSelectedUserIds([...normalized.recipientUserIds]);
    setSelectedGroupIds([...normalized.recipientUserGroupIds]);
  }, [normalized]);

  const userSelectionModel = useMemo<GridRowSelectionModel>(
    () => ({ type: "include", ids: new Set(selectedUserIds) }),
    [selectedUserIds],
  );
  const groupSelectionModel = useMemo<GridRowSelectionModel>(
    () => ({ type: "include", ids: new Set(selectedGroupIds) }),
    [selectedGroupIds],
  );

  const handleUserSelectionChange = useCallback((model: GridRowSelectionModel) => {
    if (model.type === "include") {
      setSelectedUserIds(Array.from(model.ids));
      return;
    }
    setSelectedUserIds(userRows.map((row) => getGridRowId(row, "userId")).filter((id): id is GridRowId => id !== undefined).filter((id) => !model.ids.has(id)));
  }, [userRows]);

  const handleGroupSelectionChange = useCallback((model: GridRowSelectionModel) => {
    if (model.type === "include") {
      setSelectedGroupIds(Array.from(model.ids));
      return;
    }
    setSelectedGroupIds(userGroupRows.map((row) => getGridRowId(row, "userGroupId")).filter((id): id is GridRowId => id !== undefined).filter((id) => !model.ids.has(id)));
  }, [userGroupRows]);

  const handleSubmit = useCallback(async (values: AddEditMessageValues) => {
    await onSubmit?.({
      ...values,
      scheduledAt: { ...values.scheduledAt, timezone: values.timezone },
      recipientUserIds: [...selectedUserIds],
      recipientUserGroupIds: [...selectedGroupIds],
    });
  }, [onSubmit, selectedGroupIds, selectedUserIds]);

  const cards = useCallback((_form: UseFormReturn<AddEditMessageValues, any, AddEditMessageValues>): OpsEntityEditorCard<AddEditMessageValues>[] => [
    {
      id: "message-details",
      title: "Message details",
      subtitle: "Choose the channel, priority, status, and optional send time and timezone.",
      icon: <ForumOutlinedIcon />,
      sections: [
        { title: "Message settings", fields: [
          { name: "channel", label: "Channel", type: FieldType.MultiSelect, required: true, options: ["In-app", "Email", "SMS"].map((value) => ({ value, label: value })), gridSize: { xs: 12, sm: 6 } },
          { name: "priority", label: "Priority", type: FieldType.Select, options: ["Low", "Normal", "High", "Urgent"].map((value) => ({ value, label: value })), gridSize: { xs: 12, sm: 6 } },
          { name: "status", label: "Status", type: FieldType.Select, options: ["Draft", "Scheduled", "Sent", "Failed"].map((value) => ({ value, label: value })), gridSize: { xs: 12, sm: 6 } },
          { name: "scheduledAt", label: "Send at", dateTimeLabel: "Send at", hideTimezone: true, type: FieldType.DateTime, gridSize: { xs: 12, sm: 6 } },
          { name: "timezone", label: "Timezone", type: FieldType.Select, options: TIMEZONE_OPTIONS.map(({ value, label }) => ({ value, label })), gridSize: { xs: 12, sm: 6 } },
        ] },
      ],
    },
    {
      id: "message-content",
      title: "Message content",
      subtitle: "Write a subject and message body.",
      icon: <ForumOutlinedIcon />,
      sections: [{ title: "Content", fields: [
        { name: "title", label: "Subject", required: true, gridSize: { xs: 12, sm: 12 } },
        { name: "body", label: "Message body", type: FieldType.RichText, required: true, gridSize: { xs: 12, sm: 12 } },
      ] }],
    },
    {
      id: "message-recipients",
      title: "Recipients",
      subtitle: "Choose user groups and individual users for this message.",
      icon: <PersonOutlineOutlinedIcon />,
      sections: [],
      render: () => (
        <RecipientsCard
          userRows={userRows}
          userGroupRows={userGroupRows}
          userSelectionModel={userSelectionModel}
          groupSelectionModel={groupSelectionModel}
          onUserSelectionChange={handleUserSelectionChange}
          onGroupSelectionChange={handleGroupSelectionChange}
          testId={testId}
          disabled={disabled}
        />
      ),
    },
    {
      id: "message-notes",
      title: "Internal notes",
      subtitle: "Add private guidance for the team managing this message.",
      icon: <NotesOutlinedIcon />,
      sections: [{ fields: [{ name: "notes", label: "Internal notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }],
    },
  ], [disabled, groupSelectionModel, handleGroupSelectionChange, handleUserSelectionChange, testId, userGroupRows, userRows, userSelectionModel]);

  return (
    <div className={styles.addEditMessageRoot}>
      <OpsEntityEditor
        mode={mode}
        initialValues={normalized}
        cards={cards}
        validate={validate}
        onSubmit={handleSubmit}
        disabled={disabled}
        submitLabel={submitLabel}
        testData={normalizedTestData}
        onFillTestData={() => {
          setSelectedUserIds([...(normalizedTestData?.recipientUserIds ?? [])]);
          setSelectedGroupIds([...(normalizedTestData?.recipientUserGroupIds ?? [])]);
        }}
        successMessage={mode === "edit" ? "Message changes saved." : "Message created successfully."}
        testId={testId}
      />
    </div>
  );
}

export default AddEditMessage;
