import type {
  EventsCalendarCardData,
  EventsCalendarCardProps,
  EventsCalendarEventData,
  EventsCalendarResponseStatus,
} from "@simplishelf/opscards";

interface ScheduledEventSeed {
  id: string;
  title: string;
  day: number;
  hour: number;
  duration: number;
  category: string;
  location: string;
  description: string;
  color: string;
  minute?: number;
  allDay?: boolean;
  durationDays?: number;
}

const schedule: readonly ScheduledEventSeed[] = [
  { id: "evt-001", title: "December operating plan", day: 1, hour: 9, duration: 60, category: "Planning", location: "Boardroom", description: "Review monthly operating priorities and owners.", color: "#087f70" },
  { id: "evt-002", title: "Northstar account check-in", day: 1, hour: 11, duration: 45, category: "Customer", location: "Video call", description: "Review open fulfillment questions with the Northstar team.", color: "#3978a8" },
  { id: "evt-003", title: "Warehouse capacity review", day: 2, hour: 10, duration: 60, category: "Operations", location: "Operations room", description: "Compare projected volume with available warehouse capacity.", color: "#b47712" },
  { id: "evt-004", title: "Supplier onboarding workshop", day: 3, hour: 13, duration: 90, category: "Workshop", location: "Training room", description: "Walk new suppliers through the purchasing workflow.", color: "#7656a8" },
  { id: "evt-005", title: "Weekly team stand-up", day: 4, hour: 9, duration: 30, category: "Team", location: "Video call", description: "Share blockers and priorities for the week.", color: "#4d8a50" },
  { id: "evt-006", title: "Apex delivery review", day: 4, hour: 14, duration: 45, category: "Customer", location: "Video call", description: "Review delivery performance and the next service window.", color: "#3978a8" },
  { id: "evt-007", title: "Inventory count · Austin", day: 5, hour: 8, duration: 120, category: "Inventory", location: "Austin store", description: "Quarterly inventory count for the Austin location.", color: "#b47712" },
  { id: "evt-008", title: "Product launch readiness", day: 7, hour: 10, duration: 60, category: "Planning", location: "Boardroom", description: "Confirm merchandising, stock, and support readiness.", color: "#087f70" },
  { id: "evt-009", title: "Retail partner office hours", day: 8, hour: 11, duration: 60, category: "Customer", location: "Video call", description: "Open Q&A session for retail partners.", color: "#3978a8" },
  { id: "evt-010", title: "Returns process walkthrough", day: 8, hour: 15, duration: 45, category: "Training", location: "Training room", description: "Practice the updated returns and inspection workflow.", color: "#4d8a50" },
  { id: "evt-011", title: "Distribution center safety briefing", day: 9, hour: 9, duration: 45, category: "Training", location: "Main warehouse", description: "Monthly safety briefing for distribution teams.", color: "#4d8a50" },
  { id: "evt-012", title: "Holiday shipping cutoff review", day: 10, hour: 10, duration: 60, category: "Operations", location: "Operations room", description: "Check carrier cutoffs and customer messaging for holiday orders.", color: "#b47712" },
  { id: "evt-013", title: "Cascade Outdoors quarterly review", day: 10, hour: 13, duration: 60, category: "Customer", location: "Video call", description: "Review account goals, orders, and service levels.", color: "#3978a8" },
  { id: "evt-014", title: "Finance close preparation", day: 11, hour: 9, duration: 90, category: "Finance", location: "Finance room", description: "Prepare reconciliations and close tasks for month end.", color: "#7656a8" },
  { id: "evt-015", title: "Open order exception review", day: 11, hour: 14, duration: 45, category: "Operations", location: "Operations room", description: "Resolve high-priority order exceptions and assign follow-up.", color: "#b47712" },
  { id: "evt-016", title: "Team volunteer day", day: 12, hour: 9, duration: 360, category: "Team", location: "Central Austin", description: "Company volunteer day with local community partners.", color: "#4d8a50", allDay: true },
  { id: "evt-017", title: "Weekly team stand-up", day: 14, hour: 9, duration: 30, category: "Team", location: "Video call", description: "Share blockers and priorities for the week.", color: "#4d8a50" },
  { id: "evt-018", title: "Northstar replenishment planning", day: 14, hour: 11, duration: 60, category: "Customer", location: "Video call", description: "Plan replenishment quantities for the next sales cycle.", color: "#3978a8" },
  { id: "evt-019", title: "Carrier performance review", day: 15, hour: 10, duration: 60, category: "Operations", location: "Operations room", description: "Compare carrier on-time rates and investigate service gaps.", color: "#b47712" },
  { id: "evt-020", title: "Customer success roundtable", day: 15, hour: 13, duration: 90, category: "Customer", location: "Conference room B", description: "Share account learnings and customer success practices.", color: "#3978a8" },
  { id: "evt-021", title: "New hire orientation", day: 16, hour: 9, duration: 120, category: "People", location: "Training room", description: "Introduce new team members to tools, teams, and operating basics.", color: "#7656a8" },
  { id: "evt-022", title: "Packaging quality audit", day: 16, hour: 14, duration: 60, category: "Quality", location: "Warehouse floor", description: "Sample outbound packages and record quality observations.", color: "#b47712" },
  { id: "evt-044", title: "Morning fulfillment sync", day: 16, hour: 8, duration: 45, category: "Operations", location: "Operations room", description: "Quick huddle on overnight order volume and dock assignments.", color: "#087f70" },
  { id: "evt-045", title: "Vendor SLA escalation call", day: 16, hour: 9, minute: 30, duration: 60, category: "Customer", location: "Video call", description: "Review late-shipment credits with priority vendors.", color: "#3978a8" },
  { id: "evt-046", title: "Carrier contract renewal", day: 16, hour: 10, duration: 60, category: "Finance", location: "Boardroom", description: "Compare 2027 freight rate cards across UPS, FedEx, and DHL.", color: "#b47712" },
  { id: "evt-047", title: "Q1 budget check-in", day: 16, hour: 11, minute: 30, duration: 45, category: "Finance", location: "Finance room", description: "Finalize staffing and packaging budget caps for Q1.", color: "#7656a8" },
  { id: "evt-048", title: "Warehouse lunch & learn", day: 16, hour: 12, minute: 30, duration: 60, category: "Team", location: "Breakroom", description: "Demo the updated mobile barcode scanning workflow.", color: "#4d8a50" },
  { id: "evt-049", title: "EU customs review", day: 16, hour: 14, duration: 90, category: "Operations", location: "Video call", description: "Audit HS codes and commercial invoices for European shipments.", color: "#3978a8" },
  { id: "evt-050", title: "Urgent returns triage", day: 16, hour: 14, minute: 30, duration: 45, category: "Customer", location: "Support hub", description: "Clear high-priority holiday return authorizations.", color: "#b64552" },
  { id: "evt-051", title: "Executive ops wrap-up", day: 16, hour: 16, duration: 60, category: "Planning", location: "Boardroom", description: "End-of-day leadership readout on SLAs, inventory, and escalations.", color: "#087f70" },
  { id: "evt-023", title: "Vendor payment run", day: 17, hour: 10, duration: 45, category: "Finance", location: "Finance room", description: "Approve the scheduled vendor payment batch.", color: "#7656a8" },
  { id: "evt-024", title: "Store manager sync", day: 17, hour: 13, duration: 60, category: "Team", location: "Video call", description: "Review store updates, staffing, and upcoming promotions.", color: "#4d8a50" },
  { id: "evt-025", title: "Holiday order readiness", day: 18, hour: 9, duration: 75, category: "Planning", location: "Boardroom", description: "Confirm peak-period staffing, stock cover, and escalation paths.", color: "#087f70" },
  { id: "evt-026", title: "Apex logistics service review", day: 18, hour: 14, duration: 45, category: "Customer", location: "Video call", description: "Review open action items and service metrics with Apex Logistics.", color: "#3978a8" },
  { id: "evt-027", title: "Inventory count · Portland", day: 19, hour: 8, duration: 120, category: "Inventory", location: "Portland store", description: "Quarterly inventory count for the Portland location.", color: "#b47712" },
  { id: "evt-028", title: "Customer support knowledge share", day: 21, hour: 10, duration: 60, category: "Training", location: "Support hub", description: "Share resolutions for common seasonal support cases.", color: "#4d8a50" },
  { id: "evt-029", title: "Weekly team stand-up", day: 22, hour: 9, duration: 30, category: "Team", location: "Video call", description: "Share blockers and priorities for the week.", color: "#4d8a50" },
  { id: "evt-030", title: "Supplier lead-time check", day: 22, hour: 11, duration: 45, category: "Operations", location: "Video call", description: "Confirm inbound lead times for key suppliers.", color: "#b47712" },
  { id: "evt-031", title: "Quarterly business review prep", day: 23, hour: 10, duration: 90, category: "Planning", location: "Boardroom", description: "Prepare materials and metrics for the quarterly review.", color: "#087f70" },
  { id: "evt-032", title: "Storefront content freeze", day: 23, hour: 15, duration: 45, category: "Digital", location: "Video call", description: "Confirm content changes and the seasonal publishing freeze.", color: "#7656a8" },
  { id: "evt-033", title: "Christmas Eve coverage", day: 24, hour: 9, duration: 360, category: "Operations", location: "Operations desk", description: "Holiday operations coverage and escalation support.", color: "#b47712" },
  { id: "evt-034", title: "Company holiday", day: 25, hour: 9, duration: 480, category: "Holiday", location: "All locations", description: "Company holiday calendar block.", color: "#4d8a50", allDay: true },
  { id: "evt-035", title: "Year-end stock transfer review", day: 28, hour: 10, duration: 60, category: "Inventory", location: "Operations room", description: "Confirm transfers and stock balancing before year end.", color: "#b47712" },
  { id: "evt-036", title: "Annual planning kickoff", day: 29, hour: 9, duration: 120, category: "Planning", location: "Boardroom", description: "Set annual priorities and review the coming quarter.", color: "#087f70" },
  { id: "evt-037", title: "Open support queue review", day: 29, hour: 14, duration: 45, category: "Customer", location: "Support hub", description: "Review unresolved tickets and assign final follow-ups.", color: "#3978a8" },
  { id: "evt-038", title: "Year-end close check-in", day: 30, hour: 11, duration: 60, category: "Finance", location: "Finance room", description: "Check close status and outstanding approvals.", color: "#7656a8" },
  { id: "evt-039", title: "New year dispatch readiness", day: 31, hour: 9, duration: 60, category: "Operations", location: "Operations room", description: "Confirm first-week dispatch capacity and staffing.", color: "#b47712" },
  { id: "evt-040", title: "2027 planning focus day", day: 31, hour: 13, duration: 180, category: "Planning", location: "Boardroom", description: "Team working session to translate annual goals into first-quarter plans.", color: "#087f70" },
  { id: "evt-041", title: "Holiday carrier readiness", day: 7, hour: 0, duration: 0, durationDays: 4, category: "Operations", location: "Operations room", description: "Four-day coordination window for holiday carrier capacity, cutoff updates, and escalation coverage.", color: "#b47712", allDay: true },
  { id: "evt-042", title: "Annual planning offsite", day: 15, hour: 0, duration: 0, durationDays: 3, category: "Planning", location: "Northstar HQ · Planning room", description: "Three-day planning session to review the year, set priorities, and agree on first-quarter owners.", color: "#087f70", allDay: true },
  { id: "evt-043", title: "Year-end inventory freeze", day: 21, hour: 0, duration: 0, durationDays: 4, category: "Inventory", location: "All distribution centers", description: "Four-day inventory freeze while teams reconcile transfers and prepare the final stock position.", color: "#7656a8", allDay: true },
];

const sampleResponseStatuses: readonly EventsCalendarResponseStatus[] = ["pending", "maybe", "accepted", "declined"];
const auditActors = ["Alex Morgan", "Priya Shah", "Sofia Bennett", "Marcus Vance"] as const;

function toCalendarEvent(seed: ScheduledEventSeed, index: number): EventsCalendarEventData {
  const start = new Date(2026, 11, seed.day, seed.hour, seed.minute ?? 0);
  const durationMilliseconds = seed.durationDays
    ? seed.durationDays * 24 * 60 * 60 * 1_000 - (seed.allDay ? 1 : 0)
    : seed.duration * 60_000;
  const userCount = 20 + (index % 11); // 20–30 users per event
  const groupCount = 20 + ((index * 3) % 11); // 20–30 user groups per event
  const userStart = (index * 7) % 60;
  const groupStart = (index * 5) % 60;
  const userIds = Array.from({ length: userCount }, (_, offset) => ((userStart + offset) % 100) + 1);
  const userGroupIds = Array.from({ length: groupCount }, (_, offset) => ((groupStart + offset) % 100) + 1);
  const createdBy = auditActors[index % auditActors.length];
  const modifiedBy = auditActors[(index + 1) % auditActors.length];
  const notes = `<p><strong>Internal notes:</strong> Prepare for ${seed.title.toLowerCase()} with the ${seed.category.toLowerCase()} team.</p><ul><li>Confirm the plan and owner before the event</li><li>Follow up on open actions at ${seed.location}</li></ul>`;
  return {
    id: seed.id,
    title: seed.title,
    startAt: start.toISOString(),
    endAt: new Date(start.getTime() + durationMilliseconds).toISOString(),
    allDay: seed.allDay,
    description: seed.description,
    notes,
    location: seed.location,
    category: seed.category,
    color: seed.color,
    colorLabel: seed.category,
    priorityStatus: index % 9 === 0 ? "HIGH" : index % 6 === 0 ? "LOW" : "MEDIUM",
    timeZone: "America/New_York",
    userIds,
    userGroupIds,
    responseStatus: sampleResponseStatuses[index % sampleResponseStatuses.length],
    createdBy,
    createdAt: new Date(start.getTime() - (index + 2) * 86_400_000).toISOString(),
    modifiedBy,
    modifiedAt: new Date(start.getTime() - Math.max(1, index % 5) * 3_600_000).toISOString(),
  };
}

export const eventsCalendarData: EventsCalendarCardData = {
  title: "Operations calendar",
  description: "Customer meetings, team sessions, inventory work, and seasonal milestones.",
  initialDate: new Date(2026, 11, 15, 12).toISOString(),
  initialView: "month",
  events: schedule.map(toCalendarEvent),
};

export const eventsCalendarProps: EventsCalendarCardProps = {
  data: eventsCalendarData,
  showHeader: false,
  addEventLabel: "Add event",
};
