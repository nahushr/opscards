import type { EventsCalendarCardData, EventsCalendarEventData } from "@simplishelf/opscards";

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
];

function toCalendarEvent(seed: ScheduledEventSeed): EventsCalendarEventData {
  const start = new Date(2026, 11, seed.day, seed.hour, seed.minute ?? 0);
  return {
    id: seed.id,
    title: seed.title,
    startAt: start.toISOString(),
    endAt: new Date(start.getTime() + seed.duration * 60_000).toISOString(),
    allDay: seed.allDay,
    description: seed.description,
    location: seed.location,
    category: seed.category,
    color: seed.color,
  };
}

export const eventsCalendarData: EventsCalendarCardData = {
  title: "Operations calendar",
  description: "Customer meetings, team sessions, inventory work, and seasonal milestones.",
  initialDate: new Date(2026, 11, 15, 12).toISOString(),
  initialView: "month",
  events: schedule.map(toCalendarEvent),
};

export const eventsCalendarProps = { data: eventsCalendarData };
