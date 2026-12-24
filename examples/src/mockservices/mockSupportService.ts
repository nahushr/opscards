import serverSupportTicketsData from "../data/serverSupportTickets.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

const MOCK_REQUESTERS = [
  { name: "Elena Rostova", email: "elena.rostova@northstar-retail.example", role: "Logistics Director" },
  { name: "Marcus Vance", email: "m.vance@simplishelf.example", role: "Merchandising Lead" },
  { name: "Priya Nair", email: "priya.nair@northstar-retail.example", role: "Finance Manager" },
  { name: "David Chen", email: "david.chen@harborline.example", role: "Carrier Operations" },
  { name: "Sofia Martinez", email: "s.martinez@northstar-retail.example", role: "Customer Experience" },
  { name: "Liam O'Connor", email: "liam.oconnor@warehouse-b.example", role: "Inventory Supervisor" },
  { name: "Grace Kim", email: "grace.kim@northstar-retail.example", role: "Support Ops" },
  { name: "Omar Hassan", email: "omar.hassan@opscards.example", role: "Platform Engineer" },
] as const;

const PRIORITIES = ["Urgent", "High", "Normal", "Low"] as const;
const CATEGORIES = ["Shipping", "Billing", "Inventory", "Orders", "Integration", "Account"] as const;
const PLATFORMS = ["Admin Portal", "Storefront", "Mobile App", "API"] as const;
const TIMEZONES = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles"] as const;

function makeAvatar(name: string, bg: string, fg: string): string {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="32" fill="${bg}"/><text x="32" y="39" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="22" font-weight="700" fill="${fg}">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const AVATAR_COLORS = [
  ["#e6f4f1", "#087d70"],
  ["#eef2ff", "#3730a3"],
  ["#fef3c7", "#b45309"],
  ["#fce7f3", "#9d174d"],
  ["#e0f2fe", "#0369a1"],
  ["#f1f5f9", "#334155"],
] as const;

const hydratedSupportRows = (serverSupportTicketsData as any[]).map((row, idx) => {
  const requester = MOCK_REQUESTERS[idx % MOCK_REQUESTERS.length];
  const [bg, fg] = AVATAR_COLORS[idx % AVATAR_COLORS.length];
  const createdBy = row.createdBy ?? {
    name: requester.name,
    email: requester.email,
    role: requester.role,
    avatarUrl: makeAvatar(requester.name, bg, fg),
  };

  const timezone = row.timezone ?? TIMEZONES[idx % TIMEZONES.length];
  const createdMs = row.createdAt ? new Date(String(row.createdAt)).getTime() : Date.now();
  const slaDueAt =
    row.slaDueAt ??
    new Date((Number.isNaN(createdMs) ? Date.now() : createdMs) + (4 + (idx % 5) * 4) * 3_600_000).toISOString();

  return {
    ...row,
    priority: row.priority ?? PRIORITIES[idx % PRIORITIES.length],
    category: row.category ?? CATEGORIES[idx % CATEGORIES.length],
    platform: row.platform ?? PLATFORMS[idx % PLATFORMS.length],
    timezone,
    slaDueAt,
    description:
      row.description ??
      `Submitted via ${PLATFORMS[idx % PLATFORMS.length]} regarding "${String(row.title ?? "support ticket")}". Needs review and follow-up from the ${CATEGORIES[idx % CATEGORIES.length]} team.`,
    requester: row.requester ?? createdBy,
    createdBy,
  };
});

/** UI SupportGrid column -> database schema column mapping */
export const SUPPORT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  ticketId: { dbColumn: "support_tickets.ticket_id", recordPaths: ["ticketId", "id"], type: "number" },
  number: { dbColumn: "support_tickets.ticket_number", recordPaths: ["number"] },
  title: { dbColumn: "support_tickets.title", recordPaths: ["title"] },
  state: { dbColumn: "support_tickets.state", recordPaths: ["state"] },
  priority: { dbColumn: "support_tickets.priority", recordPaths: ["priority"] },
  category: { dbColumn: "support_tickets.category", recordPaths: ["category"] },
  platform: { dbColumn: "support_tickets.platform", recordPaths: ["platform"] },
  comments: { dbColumn: "support_tickets.comments", recordPaths: ["comments"], type: "number" },
  createdAt: { dbColumn: "support_tickets.created_at", recordPaths: ["createdAt"], type: "date" },
  updatedAt: { dbColumn: "support_tickets.updated_at", recordPaths: ["updatedAt"], type: "date" },
};

export const mockSupportService = createMockEntityGridService({
  entityName: "support",
  gridType: "support",
  initialRows: hydratedSupportRows,
  columnDbMap: SUPPORT_COLUMN_TO_DB_MAP,
});
