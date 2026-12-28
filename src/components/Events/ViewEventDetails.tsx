import DOMPurify from "dompurify";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import type { GridValidRowModel } from "@mui/x-data-grid";
import type { CSSProperties, ReactNode } from "react";
import type {
  CalendarEventDraft,
  CalendarEventOption,
} from "../Miscellaneous/CalendarEventFormCard";
import type { EventsCalendarResponseStatus } from "./EventsCalendarCard";
import { ProductDetailsCard } from "../Products/ProductDetailsCard";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import { UserGroupGrid } from "../User/UserGroupGrid";
import { UsersGrid } from "../User/UsersGrid";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import type { OpsAuditMetadata } from "../../models";
import styles from "../../styles/events.module.scss";

export interface ViewEventDetailsData extends CalendarEventDraft, OpsAuditMetadata {
  responseStatus?: EventsCalendarResponseStatus;
}

export interface ViewEventDetailsLabels {
  detailsTitle: string;
  detailsSubtitle: string;
  eventName: string;
  eventType: string;
  priority: string;
  responseStatus: string;
  responsePending: string;
  responseMaybe: string;
  responseAccepted: string;
  responseDeclined: string;
  location: string;
  scheduleTitle: string;
  scheduleSubtitle: string;
  allDay: string;
  starts: string;
  ends: string;
  timeZone: string;
  calendarColor: string;
  descriptionTitle: string;
  descriptionSubtitle: string;
  internalNotesTitle: string;
  internalNotesSubtitle: string;
  inviteesTitle: string;
  inviteesSubtitle: string;
  userGroups: string;
  users: string;
  noInvitees: string;
  empty: string;
  yes: string;
  no: string;
}

export interface ViewEventDetailsIcons {
  details?: OpsIconValue;
  schedule?: OpsIconValue;
  description?: OpsIconValue;
  internalNotes?: OpsIconValue;
  invitees?: OpsIconValue;
  userGroups?: OpsIconValue;
  users?: OpsIconValue;
  audit?: OpsIconValue;
}

export interface ViewEventDetailsProps {
  data: ViewEventDetailsData;
  /** Full directory rows, filtered to the event's selected user IDs before display. */
  userRows?: readonly GridValidRowModel[];
  /** Full group rows, filtered to the event's selected group IDs before display. */
  userGroupRows?: readonly GridValidRowModel[];
  eventTypes?: readonly CalendarEventOption[];
  priorities?: readonly CalendarEventOption[];
  labels?: Partial<ViewEventDetailsLabels>;
  auditLabels?: AuditTrailCardLabels;
  icons?: ViewEventDetailsIcons;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
}

export const DEFAULT_VIEW_EVENT_DETAILS_LABELS: ViewEventDetailsLabels = {
  detailsTitle: "Event details",
  detailsSubtitle: "Event identity, type, priority, and location.",
  eventName: "Event title",
  eventType: "Type",
  priority: "Priority",
  responseStatus: "Response",
  responsePending: "Pending",
  responseMaybe: "Maybe",
  responseAccepted: "Accepted",
  responseDeclined: "Declined",
  location: "Location",
  scheduleTitle: "Schedule & Appearance",
  scheduleSubtitle: "Date, time zone, and calendar color.",
  allDay: "All-day event",
  starts: "Starts",
  ends: "Ends",
  timeZone: "Time zone",
  calendarColor: "Calendar color",
  descriptionTitle: "Description",
  descriptionSubtitle: "Agenda and supporting details for attendees.",
  internalNotesTitle: "Internal notes",
  internalNotesSubtitle: "Private context for the event team.",
  inviteesTitle: "Invite People",
  inviteesSubtitle: "Users and groups invited to this event.",
  userGroups: "User groups",
  users: "Users",
  noInvitees: "No people or groups were invited.",
  empty: "—",
  yes: "Yes",
  no: "No",
};

function formatDateTime(value: string, allDay: boolean, timeZone?: string): string {
  if (!value) return "";
  const hasExplicitTimeZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const formatOptions: Intl.DateTimeFormatOptions = allDay
    ? { year: "numeric", month: "short", day: "numeric" }
    : { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" };
  if (hasExplicitTimeZone && timeZone) formatOptions.timeZone = timeZone;
  const localInput = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(value);
  if (localInput && !hasExplicitTimeZone) {
    const [, year, month, day, hour = "0", minute = "0"] = localInput;
    const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
    return new Intl.DateTimeFormat(undefined, formatOptions).format(date);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, formatOptions).format(date);
}

function formatOption(value: string, options: readonly CalendarEventOption[] | undefined): string {
  return options?.find((option) => option.value === value)?.label ?? value;
}

function formatResponseStatus(status: EventsCalendarResponseStatus | undefined, labels: ViewEventDetailsLabels): string {
  if (status === "accepted") return labels.responseAccepted;
  if (status === "maybe") return labels.responseMaybe;
  if (status === "declined") return labels.responseDeclined;
  return labels.responsePending;
}

function DetailFields({
  values,
  empty,
  testId,
}: {
  values: readonly (readonly [string, string, ReactNode])[];
  empty: string;
  testId: string;
}): JSX.Element {
  return (
    <dl className={styles.eventDetailsFields}>
      {values.map(([key, label, value]) => (
        <div className={styles.eventDetailsField} key={key} data-testid={`${testId}-field-${key}`}>
          <dt>{label}</dt>
          <dd>{value || empty}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Read-only event details using the same master-card sections as CalendarEventFormCard. */
export function ViewEventDetails({
  data,
  userRows = [],
  userGroupRows = [],
  eventTypes,
  priorities,
  labels: suppliedLabels,
  auditLabels = DEFAULT_AUDIT_TRAIL_LABELS,
  icons,
  className,
  style,
  testId = "view-event-details",
  disabledBgCard = false,
}: Readonly<ViewEventDetailsProps>): JSX.Element {
  const labels = { ...DEFAULT_VIEW_EVENT_DETAILS_LABELS, ...suppliedLabels };
  const invitedUserIds = new Set(data.userIds.map(String));
  const invitedGroupIds = new Set(data.userGroupIds.map(String));
  const selectedUsers = userRows.filter((user) => invitedUserIds.has(String(user.userId ?? user.id)));
  const selectedGroups = userGroupRows.filter((group) => invitedGroupIds.has(String(group.userGroupId ?? group.id)));
  const hasInvites = data.userIds.length > 0 || data.userGroupIds.length > 0;
  const descriptionHtml = data.description?.trim()
    ? DOMPurify.sanitize(data.description)
    : "";
  const internalNotesHtml = data.notes?.trim()
    ? DOMPurify.sanitize(data.notes)
    : "";

  return (
    <div
      className={`${styles.eventDetailsView} ${className ?? ""}`.trim()}
      style={style}
      data-testid={testId}
      data-test-id={testId}
    >
      <ProductDetailsCard
        testId={`${testId}-details-card`}
        title={labels.detailsTitle}
        subtitle={labels.detailsSubtitle}
        icon={resolveOpsIcon(icons?.details, <EventAvailableOutlinedIcon />)}
        disabledBgCard={disabledBgCard}
      >
        <DetailFields
          testId={`${testId}-details`}
          empty={labels.empty}
          values={[
            ["eventName", labels.eventName, data.eventName],
            ["eventType", labels.eventType, formatOption(data.eventType, eventTypes)],
            ["priority", labels.priority, formatOption(data.priorityStatus, priorities)],
            ["responseStatus", labels.responseStatus, formatResponseStatus(data.responseStatus, labels)],
            ["location", labels.location, data.location],
          ]}
        />
      </ProductDetailsCard>

      <ProductDetailsCard
        testId={`${testId}-schedule-card`}
        title={labels.scheduleTitle}
        subtitle={labels.scheduleSubtitle}
        icon={resolveOpsIcon(icons?.schedule, <ScheduleOutlinedIcon />)}
        disabledBgCard={disabledBgCard}
      >
        <DetailFields
          testId={`${testId}-schedule`}
          empty={labels.empty}
          values={[
            ["allDay", labels.allDay, data.allDay ? labels.yes : labels.no],
            ["starts", labels.starts, formatDateTime(data.startDateTime, data.allDay, data.timeZone)],
            ["ends", labels.ends, formatDateTime(data.endDateTime, data.allDay, data.timeZone)],
            ["timeZone", labels.timeZone, data.timeZone],
            ["calendarColor", labels.calendarColor, (
              <span className={styles.eventDetailsColor}>
                <span className={styles.eventDetailsColorSwatch} style={{ backgroundColor: data.color || "#087f70" }} aria-hidden="true" />
                {data.colorLabel || data.color || labels.empty}
              </span>
            )],
          ]}
        />
      </ProductDetailsCard>

      <ProductDetailsCard
        testId={`${testId}-description-card`}
        title={labels.descriptionTitle}
        subtitle={labels.descriptionSubtitle}
        icon={resolveOpsIcon(icons?.description, <DescriptionOutlinedIcon />)}
        disabledBgCard={disabledBgCard}
      >
        <div className={styles.eventDetailsHtmlPanel} data-testid={`${testId}-description`}>
          {descriptionHtml
            ? <div className={styles.eventDetailsRichContent} dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
            : <p className={styles.eventDetailsEmpty}>{labels.empty}</p>}
        </div>
      </ProductDetailsCard>

      <ProductDetailsCard
        testId={`${testId}-invitees-card`}
        title={labels.inviteesTitle}
        subtitle={labels.inviteesSubtitle}
        icon={resolveOpsIcon(icons?.invitees, <PeopleAltOutlinedIcon />)}
        disabledBgCard={disabledBgCard}
      >
        {hasInvites ? (
          <div className={styles.eventDetailsInviteSections}>
            {data.userGroupIds.length > 0 && (
              <section className={styles.eventDetailsInviteSection} data-testid={`${testId}-user-groups`}>
                <OpsText kind="subtitle" component="h4" className={styles.eventDetailsSubheading}>
                  {resolveOpsIcon(icons?.userGroups, <GroupsOutlinedIcon />)} {labels.userGroups}
                </OpsText>
                <UserGroupGrid
                  rows={[...selectedGroups]}
                  userCatalog={[...selectedUsers]}
                  columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
                  checkboxSelection={false}
                  showActionsColumn={false}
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
                  gridKey={`${testId}-invited-user-groups`}
                  dataTestId={`${testId}-invited-user-groups`}
                />
              </section>
            )}
            {data.userIds.length > 0 && (
              <section className={styles.eventDetailsInviteSection} data-testid={`${testId}-users`}>
                <OpsText kind="subtitle" component="h4" className={styles.eventDetailsSubheading}>
                  {resolveOpsIcon(icons?.users, <PersonOutlineOutlinedIcon />)} {labels.users}
                </OpsText>
                <UsersGrid
                  rows={[...selectedUsers]}
                  checkboxSelection={false}
                  showActionsColumn={false}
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
                  gridKey={`${testId}-invited-users`}
                  dataTestId={`${testId}-invited-users`}
                />
              </section>
            )}
          </div>
        ) : (
          <p className={styles.eventDetailsEmpty} data-testid={`${testId}-no-invitees`}>{labels.noInvitees}</p>
        )}
      </ProductDetailsCard>

      <ProductDetailsCard
        testId={`${testId}-internal-notes-card`}
        title={labels.internalNotesTitle}
        subtitle={labels.internalNotesSubtitle}
        icon={resolveOpsIcon(icons?.internalNotes, <NotesOutlinedIcon />)}
        disabledBgCard={disabledBgCard}
      >
        <div className={styles.eventDetailsHtmlPanel} data-testid={`${testId}-internal-notes`}>
          {internalNotesHtml
            ? <div className={styles.eventDetailsRichContent} dangerouslySetInnerHTML={{ __html: internalNotesHtml }} />
            : <p className={styles.eventDetailsEmpty}>{labels.empty}</p>}
        </div>
      </ProductDetailsCard>

      <AuditTrailCard
        createdBy={data.createdBy}
        createdAt={data.createdAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
        labels={auditLabels}
        icon={resolveOpsIcon(icons?.audit)}
        testId={`${testId}-audit`}
      />
    </div>
  );
}

export default ViewEventDetails;
