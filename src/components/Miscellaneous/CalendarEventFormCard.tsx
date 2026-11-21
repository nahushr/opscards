import { useId, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import {
  AppButton,
  AppCheckbox,
  AppMenuItem,
  AppSwitch,
  AppTextField,
  OpsPressable,
} from "../Primitives/inputs";
import {
  AppBox,
  AppCard,
  AppCardContent,
  AppDivider,
} from "../Primitives/layout";
import { AppAvatar, AppChip } from "../Primitives/display";
import { OpsText } from "../Primitives/typography";
import { toast } from "../Toast/toastStore";
import AddIcon from "@mui/icons-material/Add";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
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

const getInitials = (name: string): string => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase() ?? "")
  .join("");

/** Event creation/edit form adapted from Ultimate Company's calendar workflow. */
export function CalendarEventFormCard({
  initialEvent,
  invitees = [],
  inviteGroups = [],
  onSubmit,
  labels,
  eventTypes,
  priorities,
  timeZoneOptions,
  colors,
  onCancel,
  onChange,
  loading = false,
  mode = "create",
  title,
  description,
  submitLabel,
  cancelLabel,
  showNotes = true,
}: Readonly<CalendarEventFormCardProps>): JSX.Element {
  const idPrefix = useId();
  const [draft, setDraft] = useState<CalendarEventDraft>(() => createDraft(initialEvent, eventTypes, priorities, timeZoneOptions, colors));
  const [inviteSearch, setInviteSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isBusy = loading || submitting;
  const heading = title ?? (mode === "edit" ? labels.editTitle : labels.createTitle);
  const eventDescription = description ?? labels.description;
  const actionLabel = submitLabel ?? (mode === "edit" ? labels.editAction : labels.createAction);
  const cancelAction = cancelLabel ?? labels.cancelAction;

  const availableTimeZones = useMemo(() => {
    return draft.timeZone && !timeZoneOptions.some((zone) => zone.value === draft.timeZone)
      ? [{ value: draft.timeZone, label: draft.timeZone }, ...timeZoneOptions]
      : timeZoneOptions;
  }, [draft.timeZone, timeZoneOptions]);

  const selectedInvitees = useMemo(
    () => invitees.filter((invitee) => draft.userIds.some((id) => String(id) === String(invitee.id))),
    [draft.userIds, invitees],
  );
  const filteredInvitees = useMemo(() => {
    const query = inviteSearch.trim().toLowerCase();
    if (!query) return [];
    return invitees
      .filter((invitee) => !draft.userIds.some((id) => String(id) === String(invitee.id)))
      .filter((invitee) => `${invitee.name} ${invitee.email ?? ""} ${invitee.detail ?? ""}`.toLowerCase().includes(query))
      .slice(0, 6);
  }, [draft.userIds, inviteSearch, invitees]);

  const updateDraft = (changes: Partial<CalendarEventDraft>): void => {
    const next = { ...draft, ...changes };
    setDraft(next);
    onChange?.(next);
    setError("");
  };

  const toggleInvitee = (id: CalendarEventId): void => {
    const selected = draft.userIds.some((selectedId) => String(selectedId) === String(id));
    updateDraft({
      userIds: selected
        ? draft.userIds.filter((selectedId) => String(selectedId) !== String(id))
        : [...draft.userIds, id],
    });
  };

  const toggleGroup = (id: CalendarEventId): void => {
    const selected = draft.userGroupIds.some((selectedId) => String(selectedId) === String(id));
    updateDraft({
      userGroupIds: selected
        ? draft.userGroupIds.filter((selectedId) => String(selectedId) !== String(id))
        : [...draft.userGroupIds, id],
    });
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
    <AppCard className={styles.card} variant="outlined">
      <AppBox component="form" onSubmit={(event: FormEvent<HTMLFormElement>) => { void handleSubmit(event); }}>
        <AppCardContent className={styles.cardContent}>
          <AppBox className={styles.header}>
            <AppBox className={styles.headerIcon} aria-hidden="true"><EventAvailableOutlinedIcon /></AppBox>
            <AppBox className={styles.headerCopy}>
              <OpsText kind="heading" className={styles.title}>{heading}</OpsText>
              <OpsText kind="secondary" className={styles.description}>{eventDescription}</OpsText>
            </AppBox>
          </AppBox>

          <section className={styles.section} aria-labelledby={`${idPrefix}-details-heading`}>
            <OpsText id={`${idPrefix}-details-heading`} kind="subheader" component="h3" className={styles.sectionTitle}>{labels.eventDetailsHeading}</OpsText>
            <div className={styles.formGrid}>
              <AppTextField
                className={styles.fullWidth}
                label={labels.eventTitle}
                placeholder={labels.eventTitlePlaceholder}
                value={draft.eventName}
                onChange={(event) => updateDraft({ eventName: event.target.value })}
                required
                disabled={isBusy}
                inputProps={{ maxLength: 160 }}
              />
              <AppTextField
                select
                label={labels.type}
                value={draft.eventType}
                onChange={(event) => updateDraft({ eventType: event.target.value })}
                disabled={isBusy}
              >
                {eventTypes.map((type) => <AppMenuItem key={type.value} value={type.value}>{type.label}</AppMenuItem>)}
              </AppTextField>
              <AppTextField
                select
                label={labels.priority}
                value={draft.priorityStatus}
                onChange={(event) => updateDraft({ priorityStatus: event.target.value })}
                disabled={isBusy}
              >
                {priorities.map((priority) => <AppMenuItem key={priority.value} value={priority.value}>{priority.label}</AppMenuItem>)}
              </AppTextField>

              <div className={styles.allDayControl}>
                <AppSwitch
                  checked={draft.allDay}
                  onChange={(event) => handleAllDayChange(event.target.checked)}
                  color="success"
                  inputProps={{ "aria-label": labels.allDay }}
                  disabled={isBusy}
                />
                <OpsText kind="body">{labels.allDay}</OpsText>
              </div>

              <AppTextField
                label={labels.starts}
                type={draft.allDay ? "date" : "datetime-local"}
                value={draft.startDateTime}
                onChange={(event) => updateDraft({ startDateTime: event.target.value })}
                disabled={isBusy}
                InputLabelProps={{ shrink: true }}
                required
              />
              <AppTextField
                label={labels.ends}
                type={draft.allDay ? "date" : "datetime-local"}
                value={draft.endDateTime}
                onChange={(event) => updateDraft({ endDateTime: event.target.value })}
                disabled={isBusy}
                InputLabelProps={{ shrink: true }}
                required
              />

              <AppTextField
                select
                label={labels.timeZone}
                value={draft.timeZone}
                onChange={(event) => updateDraft({ timeZone: event.target.value })}
                disabled={isBusy}
              >
                {availableTimeZones.map((zone) => <AppMenuItem key={zone.value} value={zone.value}>{zone.label}</AppMenuItem>)}
              </AppTextField>
              <AppTextField
                label={labels.location}
                placeholder={labels.locationPlaceholder}
                value={draft.location}
                onChange={(event) => updateDraft({ location: event.target.value })}
                disabled={isBusy}
              />
              <AppTextField
                className={styles.fullWidth}
                label={labels.eventDescription}
                placeholder={labels.eventDescriptionPlaceholder}
                value={draft.description}
                onChange={(event) => updateDraft({ description: event.target.value })}
                multiline
                minRows={3}
                disabled={isBusy}
              />
              {showNotes && (
                <AppTextField
                  className={styles.fullWidth}
                  label={labels.privateNotes}
                  placeholder={labels.privateNotesPlaceholder}
                  value={draft.notes}
                  onChange={(event) => updateDraft({ notes: event.target.value })}
                  multiline
                  minRows={2}
                  disabled={isBusy}
                />
              )}
            </div>
          </section>

          <AppDivider className={styles.divider} />

          <section className={styles.section} aria-labelledby={`${idPrefix}-color-heading`}>
            <div className={styles.sectionHeadingRow}>
              <OpsText id={`${idPrefix}-color-heading`} kind="subheader" component="h3" className={styles.sectionTitle}>{labels.calendarColor}</OpsText>
              <OpsText kind="secondary">{draft.colorLabel}</OpsText>
            </div>
            <div className={styles.colorOptions} role="group" aria-label={labels.calendarColor}>
              {colors.map((color) => (
                <OpsPressable
                  key={color.value}
                  type="button"
                  aria-label={color.label}
                  aria-pressed={draft.color === color.value}
                  title={color.label}
                  className={`${styles.colorSwatch} ${draft.color === color.value ? styles.colorSelected : ""}`}
                  style={{ "--event-color": color.value } as CSSProperties}
                  onClick={() => updateDraft({ color: color.value, colorLabel: color.label })}
                  disabled={isBusy}
                />
              ))}
            </div>
          </section>

          <AppDivider className={styles.divider} />

          <section className={styles.section} aria-labelledby={`${idPrefix}-invite-heading`}>
            <div className={styles.sectionHeadingRow}>
              <div className={styles.inviteHeading}>
                <PersonAddAlt1OutlinedIcon className={styles.sectionIcon} />
                  <OpsText id={`${idPrefix}-invite-heading`} kind="subheader" component="h3" className={styles.sectionTitle}>{labels.invitePeople}</OpsText>
              </div>
              <AppChip size="small" label={labels.selectedCountTemplate.replace(/\{count\}/g, String(draft.userIds.length))} className={styles.selectionCount} />
            </div>

            <AppTextField
              fullWidth
              size="small"
              label={labels.peopleSearch}
              placeholder={labels.peopleSearchPlaceholder}
              value={inviteSearch}
              onChange={(event) => setInviteSearch(event.target.value)}
              disabled={isBusy || invitees.length === 0}
            />
            {selectedInvitees.length > 0 && (
              <div className={styles.inviteeChips} aria-label={labels.selectedInvitees}>
                {selectedInvitees.map((invitee) => (
                  <AppChip
                    key={invitee.id}
                    size="small"
                    avatar={<AppAvatar src={invitee.avatarUrl} alt="">{!invitee.avatarUrl ? getInitials(invitee.name) : null}</AppAvatar>}
                    label={invitee.name}
                    onDelete={isBusy ? undefined : () => toggleInvitee(invitee.id)}
                    className={styles.inviteeChip}
                  />
                ))}
              </div>
            )}
            {inviteSearch.trim() && (
              <div className={styles.peopleResults} role="listbox" aria-label={labels.matchingPeople}>
                {filteredInvitees.length > 0 ? filteredInvitees.map((invitee) => (
                  <OpsPressable
                    key={invitee.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className={styles.personOption}
                    onClick={() => { toggleInvitee(invitee.id); setInviteSearch(""); }}
                    disabled={isBusy}
                  >
                    <AppAvatar src={invitee.avatarUrl} className={styles.personAvatar}>{!invitee.avatarUrl ? getInitials(invitee.name) : null}</AppAvatar>
                    <span className={styles.personCopy}>
                      <strong>{invitee.name}</strong>
                      <small>{invitee.email ?? invitee.detail ?? labels.availableToInvite}</small>
                    </span>
                    <AddIcon className={styles.personAddIcon} />
                  </OpsPressable>
                )) : (
                  <OpsText kind="secondary" className={styles.noResults}>{labels.noMatchingPeople}</OpsText>
                )}
              </div>
            )}
            {invitees.length === 0 && <OpsText kind="secondary">{labels.inviteesUnavailable}</OpsText>}

            {inviteGroups.length > 0 && (
              <div className={styles.groupSection}>
                <div className={styles.inviteHeading}>
                  <GroupOutlinedIcon className={styles.sectionIcon} />
                  <OpsText id={`${idPrefix}-groups-heading`} kind="subheader" component="h4" className={styles.groupTitle}>{labels.inviteGroups}</OpsText>
                </div>
                <div className={styles.groupOptions}>
                  {inviteGroups.map((group) => {
                    const selected = draft.userGroupIds.some((id) => String(id) === String(group.id));
                    return (
                      <label key={group.id} className={`${styles.groupOption} ${selected ? styles.groupSelected : ""}`}>
                        <AppCheckbox checked={selected} onChange={() => toggleGroup(group.id)} color="success" disabled={isBusy} />
                        <span className={styles.groupCopy}>
                          <strong>{group.name}</strong>
                          <small>{group.detail ?? (group.memberCount === undefined ? labels.userGroup : labels.groupMemberCountTemplate.replace(/\{count\}/g, String(group.memberCount)))}</small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {error && <div className={styles.errorMessage} role="alert">{error}</div>}
        </AppCardContent>

        <AppDivider className={styles.divider} />
        <div className={styles.footer}>
          {onCancel ? (
            <AppButton variant="outlined" color="inherit" onClick={onCancel} disabled={isBusy} className={styles.cancelButton}>
              {cancelAction}
            </AppButton>
          ) : <span />}
          <AppButton
            type="submit"
            variant="contained"
            startIcon={<EventAvailableOutlinedIcon />}
            disabled={isBusy}
            className={styles.submitButton}
          >
            {isBusy ? labels.saving : actionLabel}
          </AppButton>
        </div>
      </AppBox>
    </AppCard>
  );
}

export default CalendarEventFormCard;
