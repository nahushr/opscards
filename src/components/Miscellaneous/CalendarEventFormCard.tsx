import { useId, useMemo, useState, type FormEvent } from "react";
import type { GridRowId, GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import { RichTextEditor, TextFieldInput } from "@simplishelf/polyform";
import {
  AppMenuItem,
  AppSwitch,
  OpsPressable,
} from "../Primitives/inputs";
import { AppBox } from "../Primitives/layout";
import { OpsText } from "../Primitives/typography";
import { ProductDetailsCard } from "../Products/ProductDetailsCard";
import { UsersGrid } from "../User/UsersGrid";
import { UserGroupGrid } from "../User/UserGroupGrid";
import { toast } from "../Toast/toastStore";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import styles from "../../styles/calendarEventForm.module.scss";

export type CalendarEventId = string | number;

export interface CalendarEventInvitee {
  id: CalendarEventId;
  name: string;
  email?: string;
  avatarUrl?: string;
  detail?: string;
}

export interface CalendarEventInviteGroup {
  id: CalendarEventId;
  name: string;
  memberCount?: number;
  detail?: string;
}

export interface CalendarEventOption {
  value: string;
  label: string;
}

export interface CalendarEventColorOption extends CalendarEventOption {}

/** Reusable event payload; timestamps are local input values interpreted in timeZone. */
export interface CalendarEventDraft {
  eventName: string;
  eventType: string;
  priorityStatus: string;
  startDateTime: string;
  endDateTime: string;
  timeZone: string;
  location: string;
  description: string;
  notes: string;
  color: string;
  colorLabel: string;
  allDay: boolean;
  userIds: CalendarEventId[];
  userGroupIds: CalendarEventId[];
}

export interface CalendarEventFormCardProps {
  /** Optional initial values for create/edit workflows. */
  initialEvent?: Partial<CalendarEventDraft>;
  /** Directory entries available to invite. */
  invitees?: CalendarEventInvitee[];
  /** Groups available to invite; hide the section by passing an empty array. */
  inviteGroups?: CalendarEventInviteGroup[];
  /** Full UsersGrid rows (matches AddEditPromotion). */
  userRows?: readonly GridValidRowModel[];
  /** Full UserGroupGrid rows (matches AddEditPromotion). */
  userGroupRows?: readonly GridValidRowModel[];
  /** Saves the draft. Hosts can connect this callback to their own API. */
  onSubmit: (event: CalendarEventDraft) => void | Promise<void>;
  /** Every visible, toast, validation, and accessible string used by the form. */
  labels: CalendarEventFormLabels;
  /** Event type options are supplied by the host application. */
  eventTypes: readonly CalendarEventOption[];
  /** Priority options are supplied by the host application. */
  priorities: readonly CalendarEventOption[];
  /** Time zone options are supplied by the host application. */
  timeZoneOptions: readonly CalendarEventOption[];
  /** Calendar color values and their caller-provided labels. */
  colors: readonly CalendarEventColorOption[];
  onCancel?: () => void;
  /** Receives draft edits so the host can keep state synchronized. */
  onChange?: (event: CalendarEventDraft) => void;
  /** Allows the host to show its pending state while saving. */
  loading?: boolean;
  /** Optional HTML form id so a host modal footer button can submit the form. */
  formId?: string;
  /** Hide the internal Cancel / Create event footer when rendered inside a modal with its own footer. */
  hideFooter?: boolean;
  /** Switches between create and edit wording. */
  mode?: "create" | "edit";
  title?: string;
  description?: string;
  submitLabel?: string;
  cancelLabel?: string;
  /** Hide private notes for workflows that do not use them. */
  showNotes?: boolean;
}

export interface CalendarEventFormLabels {
  createTitle: string;
  editTitle: string;
  description: string;
  createAction: string;
  editAction: string;
  cancelAction: string;
  eventDetailsHeading: string;
  eventTitle: string;
  eventTitlePlaceholder: string;
  type: string;
  priority: string;
  allDay: string;
  starts: string;
  ends: string;
  timeZone: string;
  location: string;
  locationPlaceholder: string;
  eventDescription: string;
  eventDescriptionPlaceholder: string;
  privateNotes: string;
  privateNotesPlaceholder: string;
  calendarColor: string;
  invitePeople: string;
  selectedCountTemplate: string;
  peopleSearch: string;
  peopleSearchPlaceholder: string;
  selectedInvitees: string;
  matchingPeople: string;
  noMatchingPeople: string;
  inviteesUnavailable: string;
  availableToInvite: string;
  inviteGroups: string;
  userGroup: string;
  groupMemberCountTemplate: string;
  errorMissingTitle: string;
  errorInvalidTimeRange: string;
  errorSavingEvent: string;
  toastEventCreated: string;
  toastEventUpdated: string;
  toastEventSaveFailed: string;
  saving: string;
}

const createDraft = (
  initialEvent: Partial<CalendarEventDraft> | undefined,
  eventTypes: readonly CalendarEventOption[],
  priorities: readonly CalendarEventOption[],
  timeZoneOptions: readonly CalendarEventOption[],
  colors: readonly CalendarEventColorOption[],
): CalendarEventDraft => {
  const preferredTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const initialColor = initialEvent?.color ?? colors[0]?.value ?? "";
  return {
    eventName: "",
    eventType: eventTypes[0]?.value ?? "",
    priorityStatus: priorities[0]?.value ?? "",
    startDateTime: "",
    endDateTime: "",
    timeZone: timeZoneOptions.find((option) => option.value === preferredTimeZone)?.value ?? timeZoneOptions[0]?.value ?? "",
    location: "",
    description: "",
    notes: "",
    color: initialColor,
    allDay: false,
    ...initialEvent,
    colorLabel: initialEvent?.colorLabel ?? colors.find((color) => color.value === initialColor)?.label ?? "",
    userIds: initialEvent?.userIds ? [...initialEvent.userIds] : [],
    userGroupIds: initialEvent?.userGroupIds ? [...initialEvent.userGroupIds] : [],
  };
};

/** Event creation/edit form adapted from Ultimate Company's calendar workflow. */
export function CalendarEventFormCard({
  initialEvent,
  invitees: _invitees = [],
  inviteGroups: _inviteGroups = [],
  userRows = [],
  userGroupRows = [],
  onSubmit,
  labels,
  eventTypes,
  priorities,
  timeZoneOptions,
  colors,
  onCancel: _onCancel,
  onChange,
  loading = false,
  formId,
  hideFooter: _hideFooter = false,
  mode = "create",
  title,
  description,
  submitLabel: _submitLabel,
  cancelLabel: _cancelLabel,
  showNotes = true,
}: Readonly<CalendarEventFormCardProps>): JSX.Element {
  const idPrefix = useId();
  const [draft, setDraft] = useState<CalendarEventDraft>(() => createDraft(initialEvent, eventTypes, priorities, timeZoneOptions, colors));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isBusy = loading || submitting;
  const heading = title ?? (mode === "edit" ? labels.editTitle : labels.createTitle);
  const eventDescription = description ?? labels.description;

  const availableTimeZones = useMemo(() => {
    return draft.timeZone && !timeZoneOptions.some((zone) => zone.value === draft.timeZone)
      ? [{ value: draft.timeZone, label: draft.timeZone }, ...timeZoneOptions]
      : timeZoneOptions;
  }, [draft.timeZone, timeZoneOptions]);

  const updateDraft = (changes: Partial<CalendarEventDraft>): void => {
    const next = { ...draft, ...changes };
    setDraft(next);
    onChange?.(next);
    setError("");
  };

  const handleAllDayChange = (checked: boolean): void => {
    const asDay = (value: string): string => value.slice(0, 10);
    const withDefaultTime = (value: string, time: string): string => value.length > 10 ? value : `${value}T${time}`;
    updateDraft({
      allDay: checked,
      startDateTime: checked
        ? asDay(draft.startDateTime)
        : withDefaultTime(draft.startDateTime, "09:00"),
      endDateTime: checked
        ? asDay(draft.endDateTime)
        : withDefaultTime(draft.endDateTime, "10:00"),
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!draft.eventName.trim()) {
      setError(labels.errorMissingTitle);
      return;
    }
    if (!draft.startDateTime || !draft.endDateTime || draft.endDateTime < draft.startDateTime) {
      setError(labels.errorInvalidTimeRange);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await onSubmit?.({ ...draft, eventName: draft.eventName.trim() });
      toast.success(mode === "edit" ? labels.toastEventUpdated : labels.toastEventCreated);
    } catch {
      setError(labels.errorSavingEvent);
      toast.error(labels.toastEventSaveFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppBox
      component="form"
      id={formId}
      onSubmit={(event: FormEvent<HTMLFormElement>) => { void handleSubmit(event); }}
      style={{ display: "grid", gap: 18, width: "100%", minWidth: 0 }}
    >
      {/* Master Card 1: Event Details */}
      <ProductDetailsCard
        testId={`${idPrefix}-details-card`}
        title={labels.eventDetailsHeading || heading}
        subtitle={eventDescription}
        icon={<EventAvailableOutlinedIcon />}
      >
        <div className={styles.formGrid}>
          <TextFieldInput
            className={styles.fullWidth}
            variant="outlined"
            label={labels.eventTitle}
            placeholder={labels.eventTitlePlaceholder}
            value={draft.eventName}
            onChange={(event) => updateDraft({ eventName: event.target.value })}
            required
            fullWidth
            disabled={isBusy}
            inputProps={{ maxLength: 160 }}
          />
          <TextFieldInput
            select
            variant="outlined"
            label={labels.type}
            value={draft.eventType}
            onChange={(event) => updateDraft({ eventType: event.target.value })}
            fullWidth
            disabled={isBusy}
          >
            {eventTypes.map((type) => <AppMenuItem key={type.value} value={type.value}>{type.label}</AppMenuItem>)}
          </TextFieldInput>
          <TextFieldInput
            select
            variant="outlined"
            label={labels.priority}
            value={draft.priorityStatus}
            onChange={(event) => updateDraft({ priorityStatus: event.target.value })}
            fullWidth
            disabled={isBusy}
          >
            {priorities.map((priority) => <AppMenuItem key={priority.value} value={priority.value}>{priority.label}</AppMenuItem>)}
          </TextFieldInput>
          <TextFieldInput
            className={styles.fullWidth}
            variant="outlined"
            label={labels.location}
            placeholder={labels.locationPlaceholder}
            value={draft.location}
            onChange={(event) => updateDraft({ location: event.target.value })}
            fullWidth
            disabled={isBusy}
          />
        </div>
      </ProductDetailsCard>

      {/* Master Card 2: Schedule & Calendar Color */}
      <ProductDetailsCard
        testId={`${idPrefix}-schedule-card`}
        title="Schedule & Appearance"
        subtitle="Set the event date, time window, timezone, and calendar color."
        icon={<ScheduleOutlinedIcon />}
      >
        <div className={styles.formGrid}>
          <div className={`${styles.allDayControl} ${styles.fullWidth}`}>
            <AppSwitch
              checked={draft.allDay}
              onChange={(event) => handleAllDayChange(event.target.checked)}
              color="success"
              inputProps={{ "aria-label": labels.allDay }}
              disabled={isBusy}
            />
            <OpsText kind="body">{labels.allDay}</OpsText>
          </div>
          <TextFieldInput
            variant="outlined"
            label={labels.starts}
            type={draft.allDay ? "date" : "datetime-local"}
            value={draft.startDateTime}
            onChange={(event) => updateDraft({ startDateTime: event.target.value })}
            fullWidth
            disabled={isBusy}
            InputLabelProps={{ shrink: true }}
            required
          />
          <TextFieldInput
            variant="outlined"
            label={labels.ends}
            type={draft.allDay ? "date" : "datetime-local"}
            value={draft.endDateTime}
            onChange={(event) => updateDraft({ endDateTime: event.target.value })}
            fullWidth
            disabled={isBusy}
            InputLabelProps={{ shrink: true }}
            required
          />
          <TextFieldInput
            select
            className={styles.fullWidth}
            variant="outlined"
            label={labels.timeZone}
            value={draft.timeZone}
            onChange={(event) => updateDraft({ timeZone: event.target.value })}
            fullWidth
            disabled={isBusy}
          >
            {availableTimeZones.map((zone) => <AppMenuItem key={zone.value} value={zone.value}>{zone.label}</AppMenuItem>)}
          </TextFieldInput>
        </div>

        <div style={{ display: "grid", gap: 10, marginTop: 18, paddingTop: 16, borderTop: "1px solid #e5ece9" }}>
          <div className={styles.sectionHeadingRow}>
            <OpsText kind="subtitle" component="h4" style={{ margin: 0 }}>{labels.calendarColor}</OpsText>
            <OpsText kind="secondary">{draft.colorLabel}</OpsText>
          </div>
          <div className={styles.colorOptions} role="group" aria-label={labels.calendarColor} style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            {colors.map((color) => {
              const selected = draft.color.toLowerCase() === color.value.toLowerCase();
              return (
                <OpsPressable
                  key={color.value}
                  type="button"
                  aria-label={color.label}
                  aria-pressed={selected}
                  title={color.label}
                  className={`${styles.colorSwatch} ${selected ? styles.colorSelected : ""}`}
                  style={{
                    backgroundColor: color.value,
                    border: selected ? "2px solid #0f2c22" : "2px solid transparent",
                    boxShadow: selected ? "0 0 0 2px #d1ece1" : "inset 0 0 0 1px rgb(15 23 42 / 14%)",
                  }}
                  onClick={() => updateDraft({ color: color.value, colorLabel: color.label })}
                  disabled={isBusy}
                />
              );
            })}
            <label
              title="Choose custom color"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "4px 10px 4px 5px",
                borderRadius: 999,
                border: "1px solid #d4e2da",
                backgroundColor: "#f8fbf9",
                cursor: isBusy ? "not-allowed" : "pointer",
                fontSize: 12,
                fontWeight: 600,
                color: "#1e3b2f",
              }}
            >
              <input
                type="color"
                aria-label="Custom calendar color"
                value={/^#[0-9a-f]{6}$/i.test(draft.color) ? draft.color : "#087f70"}
                disabled={isBusy}
                onChange={(event) => {
                  const hex = event.target.value;
                  const preset = colors.find((c) => c.value.toLowerCase() === hex.toLowerCase());
                  updateDraft({ color: hex, colorLabel: preset?.label ?? hex.toUpperCase() });
                }}
                style={{
                  width: 24,
                  height: 24,
                  padding: 0,
                  border: 0,
                  borderRadius: "50%",
                  background: "transparent",
                  cursor: isBusy ? "not-allowed" : "pointer",
                }}
              />
              <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                {draft.color ? draft.color.toUpperCase() : "Custom"}
              </span>
            </label>
          </div>
        </div>
      </ProductDetailsCard>

      {/* Master Card 3: Description */}
      <ProductDetailsCard
        testId={`${idPrefix}-description-card`}
        title={labels.eventDescription}
        subtitle="Add the agenda and other event details attendees should know."
        icon={<DescriptionOutlinedIcon />}
      >
        <div className={styles.richEditorFrame} data-testid={`${idPrefix}-description-editor-frame`}>
          <RichTextEditor
            label={labels.eventDescription}
            placeholder={labels.eventDescriptionPlaceholder}
            value={draft.description}
            onChange={(html) => updateDraft({ description: html })}
            disabled={isBusy}
          />
        </div>
      </ProductDetailsCard>

      {/* Master Card 4: Invite People & Groups (matching AddEditPromotion) */}
      <ProductDetailsCard
        testId={`${idPrefix}-invite-card`}
        title={labels.invitePeople}
        subtitle="Select user groups and individual users to invite to this event."
        icon={<PersonAddAlt1OutlinedIcon />}
      >
        <div style={{ display: "grid", gap: 18, width: "100%", minWidth: 0 }}>
          <div style={{ display: "grid", gap: 10, width: "100%", minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <GroupsOutlinedIcon sx={{ fontSize: 19, color: "#0f766e" }} />
              <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#173e2c" }}>
                User Groups
              </OpsText>
            </div>
            <div style={{ width: "100%", minWidth: 0 }}>
              <UserGroupGrid
                rows={[...userGroupRows]}
                userCatalog={[...userRows]}
                columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
                showActionsColumn={false}
                checkboxSelection
                rowSelectionModel={{
                  type: "include",
                  ids: new Set<GridRowId>(draft.userGroupIds),
                } as GridRowSelectionModel}
                onRowSelectionModelChange={(model) => {
                  const ids = model && typeof model === "object" && "ids" in model
                    ? Array.from((model as { ids: Set<GridRowId> }).ids)
                    : Array.isArray(model)
                      ? model
                      : [];
                  updateDraft({ userGroupIds: ids });
                }}
                disableViews={false}
                defaultViewsOpen={false}
                hideIncludeDeleted
                embedded
                embeddedFrame={false}
                workspacePadding="none"
                columnHeaderHeight={72}
                pageSizeOptions={[5, 10, 20, 50]}
                gridPreferenceDefaultPageSize={5}
                minHeight={680}
                height={720}
                gridKey={`${idPrefix}-invite-user-groups`}
                dataTestId={`${idPrefix}-invite-user-groups`}
              />
            </div>
          </div>

          <div style={{ display: "grid", gap: 10, width: "100%", minWidth: 0, borderTop: "1px solid #e5ece9", paddingTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <PeopleAltOutlinedIcon sx={{ fontSize: 19, color: "#2563eb" }} />
              <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#173e2c" }}>
                Users
              </OpsText>
            </div>
            <div style={{ width: "100%", minWidth: 0 }}>
              <UsersGrid
                rows={[...userRows]}
                showActionsColumn={false}
                checkboxSelection
                rowSelectionModel={{
                  type: "include",
                  ids: new Set<GridRowId>(draft.userIds),
                } as GridRowSelectionModel}
                onRowSelectionModelChange={(model) => {
                  const ids = model && typeof model === "object" && "ids" in model
                    ? Array.from((model as { ids: Set<GridRowId> }).ids)
                    : Array.isArray(model)
                      ? model
                      : [];
                  updateDraft({ userIds: ids });
                }}
                disableViews={false}
                defaultViewsOpen={false}
                hideIncludeDeleted
                embedded
                embeddedFrame={false}
                workspacePadding="none"
                columnHeaderHeight={72}
                pageSizeOptions={[5, 10, 20, 50]}
                gridPreferenceDefaultPageSize={5}
                minHeight={680}
                height={720}
                gridKey={`${idPrefix}-invite-users`}
                dataTestId={`${idPrefix}-invite-users`}
              />
            </div>
          </div>
        </div>
      </ProductDetailsCard>

      {showNotes && (
        <ProductDetailsCard
          testId={`${idPrefix}-internal-notes-card`}
          title={labels.privateNotes}
          subtitle="Keep private context for the event team."
          icon={<NotesOutlinedIcon />}
        >
          <div className={styles.richEditorFrame} data-testid={`${idPrefix}-internal-notes-editor-frame`}>
            <RichTextEditor
              label={labels.privateNotes}
              placeholder={labels.privateNotesPlaceholder}
              value={draft.notes}
              onChange={(html) => updateDraft({ notes: html })}
              disabled={isBusy}
            />
          </div>
        </ProductDetailsCard>
      )}

      {error && <div className={styles.errorMessage} role="alert">{error}</div>}
    </AppBox>
  );
}

export default CalendarEventFormCard;
