import { OpsText } from "../Primitives/typography";
import type { EventDetailsCardData, OpsCardProps } from "../../types";
import { formatOpsDateTime, formatOpsPhone } from "../../utils/formatters";
import { Avatar, CardFrame, Eyebrow, Icon, Pill } from "../Content/shared";

export type EventDetailsCardProps = OpsCardProps<EventDetailsCardData>;

export function EventDetailsCard({ data, ...props }: EventDetailsCardProps) {
  const interpolate = (template: string, values: Record<string, string | number>) =>
    template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
  const day = formatOpsDateTime(data.startAt, data.locale, data.timeZone, { day: "2-digit" });
  const month = formatOpsDateTime(data.startAt, data.locale, data.timeZone, { month: "short" });
  const start = formatOpsDateTime(data.startAt, data.locale, data.timeZone, { hour: "numeric", minute: "2-digit" });
  const end = data.endAt
    ? formatOpsDateTime(data.endAt, data.locale, data.timeZone, { hour: "numeric", minute: "2-digit" })
    : undefined;
  const attendeeCount = data.attendeeCount ?? data.attendees?.length ?? 0;
  const priorityTone = data.priority?.toLowerCase() === "urgent" || data.priority?.toLowerCase() === "high" ? "amber" : "neutral";

  return (
    <CardFrame data={data} variant="event" ariaLabel={data.title} {...props}>
      <div className="ops-event-card__calendar">
        <OpsText kind="inherit" component="span">{month}</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{day}</OpsText>
      </div>
      <div className="ops-event-card__content">
        <div className="ops-event-card__topline">
          <Eyebrow>{data.status ?? data.labels.calendarStatusFallback}</Eyebrow>
          {data.priority && <Pill tone={priorityTone}>{interpolate(data.labels.priorityTemplate, { priority: data.priority })}</Pill>}
        </div>
        <OpsText kind="heading" component="h3">{data.title}</OpsText>
        {data.description && <OpsText kind="body" component="p" className="ops-card__description">{data.description}</OpsText>}
        <div className="ops-event-card__meta">
          <OpsText kind="inherit" component="span"><Icon name="clock" size={15} />{start}{end ? ` – ${end}` : ""}</OpsText>
          {data.location && <OpsText kind="inherit" component="span"><Icon name="map-pin" size={15} />{data.location}</OpsText>}
        </div>
        <div className="ops-event-card__bottom">
          <div className="ops-event-card__organizer">
            {data.organizer && <Avatar name={data.organizer.name} src={data.organizer.avatarUrl} size="small" />}
            {data.organizer && <span><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{data.organizer.name}</OpsText><OpsText kind="caption" component="small">{data.organizer.role ?? data.labels.organizerRoleFallback}{data.organizer.phone ? ` · ${formatOpsPhone(data.organizer.phone, data.organizer.phoneCountryCode)}` : ""}</OpsText></span>}
          </div>
          <div className="ops-event-card__attendees" aria-label={interpolate(data.labels.attendeesAriaTemplate, { count: attendeeCount })}>
            {(data.attendees ?? []).slice(0, 3).map((person, index) => <Avatar key={`${person.name}-${index}`} name={person.name} src={person.avatarUrl} size="small" />)}
            {attendeeCount > (data.attendees?.length ?? 0) && <OpsText kind="inherit" component="span" className="ops-avatar ops-avatar--small ops-avatar--more">+{attendeeCount - (data.attendees?.length ?? 0)}</OpsText>}
            <OpsText kind="caption" component="small">{interpolate(data.labels.attendeeCountTemplate, { count: attendeeCount })}</OpsText>
          </div>
        </div>
        <span className="ops-card__arrow"><Icon name="arrow-up-right" size={17} /></span>
      </div>
    </CardFrame>
  );
}
