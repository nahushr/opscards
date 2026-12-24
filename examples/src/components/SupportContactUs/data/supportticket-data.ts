import type { AddEditSupportTicketProps, SupportTicketDetailsData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const SUPPORT_TICKET_FORM_OPTIONS = {
  platforms: ["Web", "iOS", "Android", "iPad", "Android Tablet"].map((value) => ({ value, label: value })),
  categories: [
    "Order & delivery",
    "Account access",
    "Returns & exchanges",
    "Billing",
    "Payment issue",
    "Product question",
    "Technical issue",
    "Bug report",
    "Feature request",
    "Website feedback",
    "Other",
  ].map((value) => ({ value, label: value })),
  priorities: ["Low", "Normal", "High", "Urgent"].map((value) => ({ value, label: value })),
} as const;

export const supportTicketDetailsProps: SupportTicketDetailsData = {
  id: 4800,
  ticketNumber: "#4800",
  title: "Order tracking update · #ORD-10000",
  description: `
    <h3>Carrier tracking stalled after warehouse departure</h3>
    <p>The customer tracking page for order <code>#ORD-10000</code> has not received a carrier scan since leaving the <strong>Austin Central Hub</strong>. Please escalate with the carrier and confirm an updated delivery window <strong>before Friday, Dec 18</strong>.</p>
    <h4>Affected Shipment Breakdown</h4>
    <table>
      <thead>
        <tr><th>Parcel ID</th><th>Carrier</th><th>Last Scan</th><th>Status</th><th>ETA</th></tr>
      </thead>
      <tbody>
        <tr><td><code>PCL-88410-A</code></td><td>UPS Ground</td><td>Dec 14 · 06:12 AM CT</td><td>In Transit (Stalled)</td><td>Pending</td></tr>
        <tr><td><code>PCL-88410-B</code></td><td>UPS Ground</td><td>Dec 15 · 09:44 AM CT</td><td>Out for Delivery</td><td>Dec 15</td></tr>
      </tbody>
    </table>
    <h4>Reproduction &amp; Verification Steps</h4>
    <ol>
      <li>Open <a href="#order-10000">Order #ORD-10000</a> &rarr; Shipments &rarr; <code>PCL-88410-A</code>.</li>
      <li>Compare webhook timestamp against the carrier tracking API response (attached as <code>carrier-response.pdf</code>).</li>
      <li>Verify whether the Dallas sorting facility experienced a weather hold.</li>
    </ol>
    <blockquote><strong>Customer impact:</strong> Priority enterprise account — requested written delivery confirmation and contingency reshipment options if delayed past Friday afternoon.</blockquote>
    <ul>
      <li><strong>Expected:</strong> Automated carrier scan updates every <code>4–6 hours</code>.</li>
      <li><strong>Actual:</strong> No new tracking events for <code>29+ hours</code>.</li>
    </ul>
  `,
  status: "In progress",
  priority: "High",
  category: "Order & delivery",
  platform: "Web",
  requester: { name: "Alex Morgan", email: "alex.morgan@example.com" },
  assignee: "Priya Shah",
  createdAt: "2026-12-15T09:30:00-06:00",
  updatedAt: "2026-12-15T11:45:00-06:00",
  slaDueAt: "2026-12-15T13:30:00-06:00",
  timezone: "America/Chicago",
  orderReference: "ORD-10000",
  internalNotes: "Escalated with UPS priority trace #TR-99214. Phoenix backup stock (12 units) remains on hold until Thursday morning's out-for-delivery scan clears.",
  createdBy: { name: "Alex Morgan", email: "alex.morgan@example.com" },
  modifiedBy: { name: "Priya Shah", email: "priya.shah@opscards.example" },
  modifiedAt: "2026-12-15T12:04:00-06:00",
  tags: ["shipping", "tracking", "priority account"],
  attachments: [
    { id: "support-attachment-1", fileName: "tracking-page.png", mimeType: "image/png", size: 284_000, url: "#tracking-page.png", uploadedBy: "Alex Morgan", uploadedAt: "2026-12-15T09:32:00-06:00" },
    { id: "support-attachment-2", fileName: "carrier-response.pdf", mimeType: "application/pdf", size: 96_000, url: "#carrier-response.pdf", uploadedBy: "Priya Shah", uploadedAt: "2026-12-15T10:18:00-06:00" },
  ],
  comments: [
    {
      id: "support-comment-4800-1",
      author: "Alex Morgan",
      authorType: "customer",
      isCustomer: true,
      isMine: true,
      text: "The carrier page has shown the same scan since yesterday morning. Our event starts Friday at 10:00 AM, so we really need confirmation on where PCL-88410-A currently is. I attached a screenshot of the tracking page.",
      createdAt: "2026-12-15T09:32:00-06:00",
      attachments: [{ name: "tracking-page.png", mimeType: "image/png", size: 284_000, url: "#tracking-page.png" }],
      reactions: { "👀": 2, "👍": 1 },
      replies: [
        {
          id: "support-comment-4800-1-r1",
          author: "Priya Shah",
          authorType: "support",
          isCustomer: false,
          text: "Thanks Alex — jumping on this right now. I'm pulling the carrier webhook logs for PCL-88410-A and checking with our UPS rep.",
          createdAt: "2026-12-15T09:41:00-06:00",
          reactions: { "👍": 1 },
        },
        {
          id: "support-comment-4800-1-r2",
          author: "Alex Morgan",
          authorType: "customer",
          isCustomer: true,
          isMine: true,
          text: "Appreciate the fast response! Let me know if you need the venue receiving dock contact as well.",
          createdAt: "2026-12-15T09:48:00-06:00",
          reactions: { "❤️": 1 },
        },
      ],
    },
    {
      id: "support-comment-4800-2",
      author: "Priya Shah",
      authorType: "support",
      isCustomer: false,
      text: "I have opened a priority carrier trace (Case #TR-99214) with UPS. Their initial response confirms there was a winter sorting delay at the Dallas hub affecting palletized ground shipments.",
      createdAt: "2026-12-15T10:18:00-06:00",
      attachments: [{ name: "carrier-response.pdf", mimeType: "application/pdf", size: 96_000, url: "#carrier-response.pdf" }],
      reactions: { "👍": 2, "👀": 1 },
      replies: [
        {
          id: "support-comment-4800-2-r1",
          author: "Alex Morgan",
          authorType: "customer",
          isCustomer: true,
          isMine: true,
          text: "Got it — is PCL-88410-B still unaffected and arriving today?",
          createdAt: "2026-12-15T10:25:00-06:00",
        },
        {
          id: "support-comment-4800-2-r2",
          author: "Priya Shah",
          authorType: "support",
          isCustomer: false,
          text: "Yes! PCL-88410-B cleared the local hub this morning and is out for delivery before 4:00 PM CT.",
          createdAt: "2026-12-15T10:31:00-06:00",
          reactions: { "🚀": 1, "👍": 1 },
        },
      ],
    },
    {
      id: "support-comment-4800-3",
      author: "Alex Morgan",
      authorType: "customer",
      isCustomer: true,
      isMine: true,
      text: "Can we pre-authorize a backup overnight shipment from Phoenix if PCL-88410-A doesn't show a departure scan by 3:00 PM CT today? We cannot miss Friday morning setup.",
      createdAt: "2026-12-15T11:05:00-06:00",
      reactions: { "👀": 1 },
    },
    {
      id: "support-comment-4800-4",
      author: "Ethan Brooks",
      authorType: "support",
      isCustomer: false,
      text: "Hi Alex, I'm stepping in from Warehouse Ops. We checked Phoenix stock and have all 12 replacement units staged on hold just in case. I attached the pick-list manifest for your approval.",
      createdAt: "2026-12-15T11:22:00-06:00",
      attachments: [{ name: "phoenix-backup-manifest.csv", mimeType: "text/csv", size: 42_000, url: "#phoenix-backup-manifest.csv" }],
      reactions: { "🚀": 2, "❤️": 1 },
      replies: [
        {
          id: "support-comment-4800-4-r1",
          author: "Alex Morgan",
          authorType: "customer",
          isCustomer: true,
          isMine: true,
          text: "Manifest looks spot on — thank you for staging that proactively!",
          createdAt: "2026-12-15T11:28:00-06:00",
          reactions: { "😄": 1 },
        },
      ],
    },
    {
      id: "support-comment-4800-5",
      author: "Priya Shah",
      authorType: "support",
      isCustomer: false,
      text: "Update: UPS just posted a new departure scan out of Dallas at 11:36 AM CT! Revised delivery estimate is Thursday, Dec 17 between 10:00 AM and 2:00 PM CT — well ahead of your Friday event.",
      createdAt: "2026-12-15T11:45:00-06:00",
      attachments: [{ name: "ups-updated-eta.pdf", mimeType: "application/pdf", size: 118_000, url: "#ups-updated-eta.pdf" }],
      reactions: { "🚀": 3, "❤️": 2, "👍": 2 },
    },
    {
      id: "support-comment-4800-6",
      author: "Alex Morgan",
      authorType: "customer",
      isCustomer: true,
      isMine: true,
      text: "Awesome news! Please keep the Phoenix backup on hold until Thursday morning's out-for-delivery scan clears, and feel free to share the signature proof once delivered.",
      createdAt: "2026-12-15T11:58:00-06:00",
      reactions: { "👍": 2 },
    },
    {
      id: "support-comment-4800-7",
      author: "Priya Shah",
      authorType: "support",
      isCustomer: false,
      text: "Will do! We've set an automated alert for the Thursday morning scan and will post the proof of delivery right here as soon as it lands.",
      createdAt: "2026-12-15T12:04:00-06:00",
      reactions: { "❤️": 1, "👍": 1 },
    },
  ],
  commentCount: 7,
};

const supportContactNames = ["Alex Morgan", "Maya Chen", "Jordan Rivera", "Sofia Bennett", "Marcus Vance"];
const supportAssignees = ["Priya Shah", "Ethan Brooks", "Sofia Bennett", "Noah Martin"];
const supportTopics = [
  { category: "Order & delivery", title: "Delivery estimate request", platform: "Web" },
  { category: "Account access", title: "Two-factor sign-in help", platform: "iOS" },
  { category: "Returns & exchanges", title: "Exchange label status", platform: "Android" },
  { category: "Billing", title: "Invoice clarification", platform: "Web" },
  { category: "Product question", title: "Product compatibility question", platform: "iPad" },
  { category: "Bug report", title: "Checkout page display issue", platform: "Android Tablet" },
];

/** Caller-owned detail adapter used by SupportGrid. Rows outside the fixture still receive a complete demo conversation. */
export function getSupportTicketDetails(row: Record<string, unknown>): SupportTicketDetailsData {
  const id = String(row.id ?? row.ticketId ?? "4800");
  const ticketNumber = String(row.number ?? row.ticketNumber ?? `#${id}`).startsWith("#")
    ? String(row.number ?? row.ticketNumber ?? `#${id}`)
    : `#${String(row.number ?? row.ticketNumber ?? id)}`;
  if (id === "4800" || ticketNumber === "#4800") return supportTicketDetailsProps;
  const numericId = Number(id.replace(/\D/gu, "")) || 4801;
  const person = supportContactNames[numericId % supportContactNames.length];
  const assignee = supportAssignees[numericId % supportAssignees.length];
  const topic = supportTopics[numericId % supportTopics.length];
  const createdAt = typeof row.createdAt === "string" ? row.createdAt : "2026-12-14T10:00:00-06:00";
  const status = String(row.state ?? row.status ?? "Open");
  const summary = String(row.title ?? topic.title);
  const emailName = person.toLowerCase().replace(/\s+/gu, ".");
  return {
    id: numericId,
    ticketNumber,
    title: summary,
    description: `The customer contacted support about ${topic.category.toLowerCase()}. Review the account and provide a clear next step. The issue is currently marked ${status.toLowerCase()}.`,
    status,
    priority: ["Normal", "High", "Low"][numericId % 3],
    category: topic.category,
    platform: topic.platform,
    requester: { name: person, email: `${emailName}@example.com` },
    assignee,
    createdAt,
    updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : createdAt,
    slaDueAt: "2026-12-15T17:00:00-06:00",
    orderReference: `ORD-${10_000 + (numericId % 500)}`,
    tags: [topic.category.toLowerCase().replace(/[^a-z]+/gu, "-"), numericId % 2 ? "standard" : "priority"],
    attachments: numericId % 3 === 0 ? [{ fileName: `customer-screenshot-${numericId}.png`, mimeType: "image/png", size: 182_000, uploadedBy: person }] : [],
    comments: [
      { id: `${numericId}-customer`, author: person, authorType: "customer", isCustomer: true, text: `I am following up about ${topic.title.toLowerCase()}. Could you let me know what happens next?`, createdAt, reactions: {} },
      { id: `${numericId}-support`, author: assignee, authorType: "support", text: "Thanks for the details. I am reviewing this with the appropriate team and will share an update here shortly.", createdAt: "2026-12-15T11:15:00-06:00", reactions: { eyes: 1 } },
    ],
    commentCount: Number(row.comments) || 2,
  };
}

export const addEditSupportTicketProps: AddEditSupportTicketProps = {
  mode: "add",
  initialValues: {
    title: "Carrier scan has not updated",
    description: "<p>The tracking page has not changed since the parcel left the warehouse. Please confirm the <strong>current delivery estimate</strong>.</p>",
    platform: "Web",
    category: "Order & delivery",
    priority: "High",
    internalNotes: "Customer needs an update before Friday's event.",
  },
  testData: {
    title: "Carrier scan has not updated",
    description: "<p>The tracking page has not changed since the parcel left the warehouse. Please confirm the <strong>current delivery estimate</strong>.</p>",
    platform: "Web",
    category: "Order & delivery",
    priority: "High",
  },
  ...SUPPORT_TICKET_FORM_OPTIONS,
  onSubmit: (payload) => logToShowcaseConsole(`[AddEditSupportTicket] submit ${JSON.stringify({ ...payload, attachments: payload.attachments.map((file) => file.name) })}`),
};

