import type { MessagesListCardLabels, MessagesListItem, MessagesListPriorityConfig } from "@simplishelf/opscards";

/**
 * Generates a crisp, self-contained SVG avatar data URI so icons always render
 * reliably with zero external network dependencies.
 */
function makeSvgAvatar(bg: string, fg: string, content: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="32" fill="${bg}"/><g fill="none" stroke="${fg}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${content}</g></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const personIcon = (bg: string, fg: string, hairColor?: string) =>
  makeSvgAvatar(
    bg,
    fg,
    `${hairColor ? `<path d="M21 25c0-7 5-12 11-12s11 5 11 12" fill="${hairColor}" stroke="none" opacity="0.28"/>` : ""}<circle cx="32" cy="24" r="8.5" fill="${fg}" fill-opacity="0.16"/><path d="M16 50c2-9 8.5-14 16-14s14 5 16 14" fill="${fg}" fill-opacity="0.16"/>`,
  );

const companyIcon = (bg: string, fg: string) =>
  makeSvgAvatar(
    bg,
    fg,
    `<rect x="18" y="16" width="28" height="32" rx="4" fill="${fg}" fill-opacity="0.14"/><path d="M26 24h4M34 24h4M26 32h4M34 32h4M28 48v-8h8v8"/>`,
  );

const systemIcon = (bg: string, fg: string) =>
  makeSvgAvatar(
    bg,
    fg,
    `<rect x="19" y="20" width="26" height="24" rx="5" fill="${fg}" fill-opacity="0.14"/><path d="M26 32h4l2-4 3 8 2-4h3"/><path d="M32 14v6M25 48h14"/>`,
  );

export const sampleMessages: MessagesListItem[] = [
  {
    id: "message-424",
    priority: "High",
    senderName: "Elena Rostova",
    senderEmail: "elena.rostova@northstar-retail.example",
    senderRole: "Regional Logistics Director",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#e6f4f1", "#087d70", "#087d70"),
    title: "Re: Winter delivery schedule — Toronto hubs",
    preview: "The updated delivery windows work for our Toronto stores. Please send the revised manifest and pallet count when it is ready so dock managers can lock in receiving slots.",
    content: "The updated delivery windows work for all six Toronto stores starting December 1.",
    htmlContent: `
      <p>Hi team,</p>
      <p>The updated delivery windows work for all <strong>six Toronto stores</strong> starting <strong>December 1, 2026</strong>. Below is the confirmed receiving schedule per hub:</p>
      <table>
        <thead>
          <tr><th>Hub / Location</th><th>Window</th><th>Dock Bays</th><th>Status</th></tr>
        </thead>
        <tbody>
          <tr><td>Toronto Downtown (#102)</td><td>06:00 – 09:00 ET</td><td>Bay 2, 3</td><td>Confirmed</td></tr>
          <tr><td>North York Flagship (#108)</td><td>08:30 – 11:30 ET</td><td>Bay 1</td><td>Confirmed</td></tr>
          <tr><td>Mississauga Cross-Dock</td><td>13:00 – 16:00 ET</td><td>Bay 4, 5</td><td>Buffer Pending</td></tr>
        </tbody>
      </table>
      <blockquote>Please send over the revised manifest and final pallet count before <strong>3:00 PM ET tomorrow</strong> so dock managers can lock in cold-chain staging bays.</blockquote>
      <p>Best regards,<br/><strong>Elena Rostova</strong><br/>Regional Logistics Director · Northstar Retail Group</p>
    `,
    dateLabel: "Nov 20, 2026",
    timeLabel: "10:42 AM",
    unread: true,
    badge: "Logistics",
    attachments: [
      { id: "att-1", name: "Toronto-Winter-Delivery-Windows.pdf", sizeLabel: "418 KB", type: "application/pdf", url: "#toronto-delivery-windows" },
      { id: "att-2", name: "Dock-Slot-Schedule-Q4.xlsx", sizeLabel: "192 KB", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", url: "#dock-slot-schedule" },
    ],
  },
  {
    id: "message-423",
    priority: "Urgent",
    senderName: "Northstar Retail",
    senderEmail: "purchasing@northstar-retail.example",
    senderRole: "Automated Procurement Desk",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: companyIcon("#eef2ff", "#3730a3"),
    title: "New purchase order #PO-98412 attached",
    preview: "We have added the replenishment quantities for all 14 east coast locations. The requested arrival date is December 4 with split drops at Newark and Baltimore.",
    content: "Purchase order #PO-98412 has been issued for replenishment across 14 east coast locations.",
    htmlContent: `
      <h3>Purchase Order Issued: <code>#PO-98412</code></h3>
      <p>Replenishment quantities for <strong>14 east coast retail locations</strong> have been approved and released to your fulfillment queue.</p>
      <table>
        <thead>
          <tr><th>Metric</th><th>Value</th></tr>
        </thead>
        <tbody>
          <tr><td>Total SKUs</td><td><strong>38</strong></td></tr>
          <tr><td>Total Units</td><td><strong>4,620 units</strong></td></tr>
          <tr><td>Requested Arrival</td><td><strong>December 4, 2026</strong></td></tr>
          <tr><td>Split Drops</td><td>Newark Hub (60%) · Baltimore DC (40%)</td></tr>
        </tbody>
      </table>
      <blockquote>Please confirm acceptance and upload ASNs via the partner portal once shipments are tendered.</blockquote>
      <p>Automated message from <strong>Northstar Procurement Desk</strong>.</p>
    `,
    dateLabel: "Nov 19, 2026",
    timeLabel: "4:18 PM",
    unread: true,
    badge: "Purchase order",
    attachments: [
      { id: "att-3", name: "PO-98412-EastCoast.pdf", sizeLabel: "612 KB", type: "application/pdf", url: "#po-98412" },
      { id: "att-4", name: "PO-98412-LineItems.csv", sizeLabel: "84 KB", type: "text/csv", url: "#po-98412-csv" },
    ],
  },
  {
    id: "message-422",
    priority: "Normal",
    senderName: "Marcus Vance",
    senderEmail: "m.vance@simplishelf.example",
    senderRole: "Senior Merchandising Lead",
    senderCompany: "SimpliShelf Merchandising",
    senderAvatarUrl: personIcon("#fef3c7", "#b45309", "#b45309"),
    title: "Product specification question — Olive colorway",
    preview: "Could you confirm whether the updated 320gsm fabric specification applies to the olive colorway as well? Our merchandising team is finalizing the winter lookbook today.",
    content: "Does the updated 320gsm organic fleece specification apply to the Olive colorway as well?",
    htmlContent: `
      <p>Hey team,</p>
      <p>Quick check before we push the <strong>Winter 2026 Lookbook</strong> to print:</p>
      <ul>
        <li><strong>Charcoal</strong> — Confirmed <code>320gsm</code> organic fleece</li>
        <li><strong>Navy</strong> — Confirmed <code>320gsm</code> organic fleece</li>
        <li><strong>Olive</strong> — <em>Needs confirmation before press deadline (5:00 PM ET)</em></li>
      </ul>
      <p>I attached the latest swatch proof PNG for comparison. Let me know if we should keep Olive listed as <code>290gsm</code> or update the spec sheet.</p>
      <p>Thanks,<br/><strong>Marcus Vance</strong></p>
    `,
    dateLabel: "Nov 18, 2026",
    timeLabel: "2:05 PM",
    unread: true,
    badge: "Catalog",
    attachments: [
      { id: "att-5", name: "Olive-Colorway-Swatch-Proof.png", sizeLabel: "1.4 MB", type: "image/png", url: "#olive-swatch" },
    ],
  },
  {
    id: "message-421",
    priority: "Low",
    senderName: "System",
    senderEmail: "noreply@opscards.example",
    senderRole: "Fulfillment Monitor",
    senderCompany: "OpsCards Platform",
    senderAvatarUrl: systemIcon("#f1f5f9", "#334155"),
    title: "Pickup location onboarding complete",
    preview: "South Bend Depot is now live and ready to fulfill orders. Contact information, carrier pickup windows, and real-time inventory feeds have all been verified.",
    content: "South Bend Depot (FC-SB-04) has completed onboarding checks and is now active for order routing.",
    htmlContent: `
      <h3>Node Activated: <code>FC-SB-04</code></h3>
      <p><strong>South Bend Depot</strong> passed all automated readiness checks and is now live for order routing.</p>
      <ul>
        <li><strong>Address verification:</strong> Passed (USPS CASS certified)</li>
        <li><strong>Carrier pickup schedule:</strong> Mon–Sat, <code>09:00–17:30 EST</code></li>
        <li><strong>Inventory webhook sync:</strong> Active (polling every <code>5 min</code>)</li>
      </ul>
      <blockquote>No further action is required. You can adjust routing priorities under <strong>Fulfillment Centers → South Bend Depot</strong>.</blockquote>
    `,
    dateLabel: "Nov 17, 2026",
    timeLabel: "9:30 AM",
    unread: true,
    badge: "System",
  },
  {
    id: "message-420",
    priority: "Normal",
    senderName: "Priya Nair",
    senderEmail: "priya.nair@northstar-retail.example",
    senderRole: "Accounts Receivable Manager",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#fce7f3", "#9d174d", "#9d174d"),
    title: "Invoice #INV-20488 reconciliation cleared",
    preview: "Finance cleared the partial credit from the Austin return shipment ($1,420.50). The updated remittance PDF is attached to the customer order record.",
    content: "Finance cleared the partial credit of $1,420.50 for the Austin return shipment.",
    htmlContent: `
      <p>Hi,</p>
      <p>Finance has completed reconciliation for <strong>Invoice <code>#INV-20488</code></strong> following the Austin return shipment.</p>
      <table>
        <thead>
          <tr><th>Line Item</th><th>Reference</th><th>Amount</th></tr>
        </thead>
        <tbody>
          <tr><td>Original Invoice Total</td><td><code>INV-20488</code></td><td>$14,820.50</td></tr>
          <tr><td>Partial Return Credit</td><td><code>RMA-3319</code></td><td>-$1,420.50</td></tr>
          <tr><td>Wire Settlement</td><td>Received Nov 16</td><td>-$13,400.00</td></tr>
          <tr><td><strong>Remaining Balance</strong></td><td><strong>Cleared</strong></td><td><strong>$0.00</strong></td></tr>
        </tbody>
      </table>
      <p>The updated remittance advice PDF is attached below for your accounting records.</p>
      <p>Best,<br/><strong>Priya Nair</strong></p>
    `,
    dateLabel: "Nov 16, 2026",
    timeLabel: "5:12 PM",
    badge: "Billing",
    attachments: [
      { id: "att-6", name: "INV-20488-Remittance-Credit.pdf", sizeLabel: "276 KB", type: "application/pdf", url: "#inv-20488" },
    ],
  },
  {
    id: "message-419",
    priority: "High",
    senderName: "David Chen",
    senderEmail: "david.chen@harborline.example",
    senderRole: "Carrier Operations Lead",
    senderCompany: "Harborline Logistics",
    senderAvatarUrl: personIcon("#e0f2fe", "#0369a1", "#0369a1"),
    title: "Carrier SLA variance report — Week 46",
    preview: "Two Midwest lanes dipped below 96% on-time delivery last week due to weather holds near Chicago. Backup linehaul capacity has been enabled for next week.",
    content: "Attached is the Week 46 SLA scorecard.",
    htmlContent: `
      <h3>Week 46 SLA Scorecard</h3>
      <p>Overall network on-time delivery finished at <strong>97.4%</strong>, though two Midwest lanes experienced weather holds near Chicago:</p>
      <table>
        <thead>
          <tr><th>Lane</th><th>On-Time %</th><th>Target</th><th>Cause</th></tr>
        </thead>
        <tbody>
          <tr><td>Chicago → Minneapolis</td><td><strong>93.8%</strong></td><td>96.0%</td><td>Winter storm delay</td></tr>
          <tr><td>Chicago → Detroit</td><td><strong>94.6%</strong></td><td>96.0%</td><td>Yard congestion</td></tr>
          <tr><td>Dallas → Atlanta</td><td>98.9%</td><td>96.0%</td><td>Normal operations</td></tr>
        </tbody>
      </table>
      <blockquote>Backup linehaul capacity has been enabled automatically through <strong>December 15</strong> to absorb holiday volume.</blockquote>
    `,
    dateLabel: "Nov 15, 2026",
    timeLabel: "11:48 AM",
    badge: "Operations",
    attachments: [
      { id: "att-7", name: "SLA-Scorecard-Week46.csv", sizeLabel: "118 KB", type: "text/csv", url: "#sla-w46" },
    ],
  },
  {
    id: "message-418",
    priority: "Normal",
    senderName: "Hannah Brooks",
    senderEmail: "h.brooks@brandstudio.example",
    senderRole: "Packaging Designer",
    senderCompany: "Northstar Creative",
    senderAvatarUrl: personIcon("#ede9fe", "#5b21b6", "#5b21b6"),
    title: "Q1 promotional packaging approval",
    preview: "The matte kraft sleeve proof looks great. Please proceed with the 10,000 unit production run and send final dielines to the packaging vendor by Friday.",
    content: "The matte kraft sleeve proof passed color and barcode scan checks.",
    htmlContent: `
      <p>Hi everyone,</p>
      <p>The <strong>matte kraft sleeve proof (v3)</strong> passed both Pantone color checks and GS1-128 barcode scan tests.</p>
      <ul>
        <li><strong>Approved quantity:</strong> 10,000 units</li>
        <li><strong>Stock material:</strong> 350gsm FSC-certified recycled kraft</li>
        <li><strong>Vendor handoff deadline:</strong> Friday, Nov 20</li>
      </ul>
      <p>Please share the final dielines directly with the vendor so we stay on track for the January 4 campaign launch.</p>
      <p>Cheers,<br/><strong>Hannah Brooks</strong></p>
    `,
    dateLabel: "Nov 14, 2026",
    timeLabel: "3:27 PM",
    badge: "Packaging",
    attachments: [
      { id: "att-8", name: "Kraft-Sleeve-Proof-v3.png", sizeLabel: "2.1 MB", type: "image/png", url: "#kraft-proof" },
    ],
  },
  {
    id: "message-417",
    priority: "Low",
    senderName: "Alex Rivera",
    senderEmail: "alex.rivera@opscards.example",
    senderRole: "Platform Engineer",
    senderCompany: "OpsCards Engineering",
    senderAvatarUrl: personIcon("#ecfdf5", "#047857", "#047857"),
    title: "API webhook retry alert resolved",
    preview: "All 48 queued order-status webhooks have finished replaying to your staging endpoint with HTTP 200 responses. Latency is back under 180ms.",
    content: "All 48 queued order-status webhooks have been replayed successfully.",
    htmlContent: `
      <h3>Incident Resolved: Webhook Replay Complete</h3>
      <p>All <strong>48 queued <code>order.status.updated</code> webhooks</strong> from the staging maintenance window have finished replaying.</p>
      <ul>
        <li><strong>HTTP 2xx success rate:</strong> <code>100.0%</code></li>
        <li><strong>P95 response latency:</strong> <code>176ms</code></li>
        <li><strong>Dead-letter queue:</strong> <code>0 messages</code></li>
      </ul>
      <p>Monitoring alerts have been cleared automatically.</p>
    `,
    dateLabel: "Nov 13, 2026",
    timeLabel: "8:15 AM",
    badge: "System",
  },
  {
    id: "message-416",
    priority: "Normal",
    senderName: "Bluebird Supply Co.",
    senderEmail: "rates@bluebirdsupply.example",
    senderRole: "Freight Desk",
    senderCompany: "Bluebird Supply Co.",
    senderAvatarUrl: companyIcon("#f0fdf4", "#15803d"),
    title: "Updated freight tariff effective Dec 1",
    preview: "Attached is the updated LTL rate card for Q1 2027. Fuel surcharge adjustments apply only to lanes exceeding 850 miles from our Dallas terminal.",
    content: "Please find the updated LTL freight rate card effective December 1, 2026.",
    htmlContent: `
      <p>Dear Partner,</p>
      <p>Please review the updated <strong>LTL Freight Tariff (Q1 2027)</strong>, taking effect <strong>December 1, 2026</strong>.</p>
      <ul>
        <li>Short-haul lanes (&le; 850 mi from Dallas): <strong>Unchanged</strong></li>
        <li>Long-haul lanes (&gt; 850 mi from Dallas): <strong>+2.4% fuel surcharge index</strong></li>
        <li>Liftgate &amp; residential fees: <strong>No change</strong></li>
      </ul>
      <p>The complete PDF rate card is attached below.</p>
    `,
    dateLabel: "Nov 12, 2026",
    timeLabel: "1:50 PM",
    badge: "Logistics",
    attachments: [
      { id: "att-9", name: "Bluebird-LTL-Tariff-2027.pdf", sizeLabel: "845 KB", type: "application/pdf", url: "#bluebird-tariff" },
    ],
  },
  {
    id: "message-415",
    priority: "Urgent",
    senderName: "Sofia Martinez",
    senderEmail: "s.martinez@northstar-retail.example",
    senderRole: "Customer Experience Lead",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#fff1f2", "#be123c", "#be123c"),
    title: "VIP customer escalation — Order #ORD-77319",
    preview: "Customer requested expedited Saturday delivery after a carrier misroute in Denver. I have approved a complimentary overnight reshipment from Phoenix.",
    content: "Order #ORD-77319 was misrouted in Denver. Approved complimentary overnight reshipment.",
    htmlContent: `
      <p>Hi ops team,</p>
      <p>Order <code>#ORD-77319</code> (VIP tier customer) was misrouted by the carrier in Denver.</p>
      <blockquote>I have approved a <strong>complimentary Saturday overnight reshipment</strong> from our Phoenix warehouse. Please prioritize pick &amp; pack before the 4:00 PM MT cutoff.</blockquote>
      <p>Thanks for the quick turnaround!<br/><strong>Sofia Martinez</strong></p>
    `,
    dateLabel: "Nov 11, 2026",
    timeLabel: "6:04 PM",
    badge: "Support",
  },
  {
    id: "message-414",
    senderName: "Liam O'Connor",
    senderEmail: "liam.oconnor@warehouse-b.example",
    senderRole: "Inventory Supervisor",
    senderCompany: "Midwest Fulfillment",
    senderAvatarUrl: personIcon("#f1f5f9", "#475569", "#475569"),
    title: "Cycle count discrepancy — SKU-44102",
    preview: "Warehouse B reported a variance of -18 units during Tuesday's cycle count. We are cross-checking inbound pallet receiving scans before adjusting stock.",
    content: "SKU-44102 came up 18 units short during Tuesday's cycle count.",
    htmlContent: `
      <p>Flagging a cycle count variance at <strong>Warehouse B</strong>:</p>
      <table>
        <thead><tr><th>SKU</th><th>System Qty</th><th>Counted Qty</th><th>Variance</th></tr></thead>
        <tbody><tr><td><code>SKU-44102</code></td><td>420</td><td>402</td><td><strong>-18</strong></td></tr></tbody>
      </table>
      <p>Please hold automatic write-offs until we finish auditing Tuesday's inbound pallet receiving scans.</p>
    `,
    dateLabel: "Nov 10, 2026",
    timeLabel: "10:11 AM",
    badge: "Inventory",
  },
  {
    id: "message-413",
    senderName: "Harborline Logistics",
    senderEmail: "customs@harborline.example",
    senderRole: "Customs Brokerage Team",
    senderCompany: "Harborline Logistics",
    senderAvatarUrl: companyIcon("#eff6ff", "#1d4ed8"),
    title: "Container #MSCU-442918 cleared customs",
    preview: "Shipment cleared Long Beach customs with zero holds. Drayage is booked for tomorrow morning at 07:30 PT with delivery to the Ontario DC by noon.",
    content: "Container #MSCU-442918 has cleared Long Beach customs with zero holds.",
    htmlContent: `
      <h3>Customs Clearance Approved</h3>
      <p>Container <code>#MSCU-442918</code> cleared <strong>Port of Long Beach</strong> customs with zero holds or inspection requests.</p>
      <ul>
        <li><strong>Drayage pickup:</strong> Tomorrow, <code>07:30 PT</code></li>
        <li><strong>Destination:</strong> Ontario Distribution Center</li>
        <li><strong>Estimated arrival:</strong> <code>12:00 PT</code></li>
      </ul>
      <p>Signed customs release form is attached below.</p>
    `,
    dateLabel: "Nov 9, 2026",
    timeLabel: "7:45 AM",
    badge: "Logistics",
    attachments: [
      { id: "att-10", name: "Customs-Release-MSCU-442918.pdf", sizeLabel: "320 KB", type: "application/pdf", url: "#customs-release" },
    ],
  },
  {
    id: "message-412",
    senderName: "Noah Patel",
    senderEmail: "noah.patel@northstar-retail.example",
    senderRole: "Growth & Promotions Manager",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#fef9c3", "#a16207", "#a16207"),
    title: "New seasonal promotion codes ready",
    preview: "The Cyber Week promo codes (WINTER20, SHIPFREE) have been configured with stack rules disabled. Please run a quick checkout smoke test before launch.",
    content: "Both Cyber Week promo codes are now staged.",
    htmlContent: `
      <p>Both Cyber Week promotions are staged and ready for QA smoke testing:</p>
      <table>
        <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Stackable</th></tr></thead>
        <tbody>
          <tr><td><code>WINTER20</code></td><td>20% off</td><td>$75.00</td><td>No</td></tr>
          <tr><td><code>SHIPFREE</code></td><td>Free standard shipping</td><td>None</td><td>No</td></tr>
        </tbody>
      </table>
      <p>Please verify both codes in the checkout preview before launch.</p>
    `,
    dateLabel: "Nov 8, 2026",
    timeLabel: "4:33 PM",
    badge: "Promotions",
  },
  {
    id: "message-411",
    senderName: "System",
    senderEmail: "noreply@opscards.example",
    senderRole: "Backup Service",
    senderCompany: "OpsCards Platform",
    senderAvatarUrl: systemIcon("#f1f5f9", "#334155"),
    title: "Automated backup completed successfully",
    preview: "Nightly snapshot of orders, inventory ledgers, and customer profiles completed in 42 seconds with zero integrity warnings.",
    content: "Nightly database backup finished successfully.",
    htmlContent: `
      <h3>Nightly Snapshot Completed</h3>
      <p>Database snapshot completed cleanly in <strong>42 seconds</strong> with zero integrity warnings.</p>
      <ul>
        <li><strong>Snapshot ID:</strong> <code>snap-20261107-0300</code></li>
        <li><strong>Compressed size:</strong> <code>18.4 GB</code></li>
        <li><strong>Checksums verified:</strong> Passed</li>
      </ul>
    `,
    dateLabel: "Nov 7, 2026",
    timeLabel: "3:00 AM",
    badge: "System",
  },
  {
    id: "message-410",
    senderName: "Grace Kim",
    senderEmail: "grace.kim@northstar-retail.example",
    senderRole: "Policy & Support Ops",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#f5f3ff", "#6d28d9", "#6d28d9"),
    title: "Return authorization policy update",
    preview: "Holiday purchases made after November 15 automatically qualify for extended 60-day returns. Support macros and storefront FAQs are now updated.",
    content: "Holiday orders now qualify automatically for extended 60-day returns.",
    htmlContent: `
      <p>Heads up team — the <strong>Holiday Return Policy</strong> is now active:</p>
      <blockquote>All orders placed on or after <strong>November 15, 2026</strong> automatically qualify for <strong>extended 60-day returns</strong>.</blockquote>
      <p>Help desk macros, storefront banners, and automated RMA emails have all been updated to reflect the new window.</p>
    `,
    dateLabel: "Nov 6, 2026",
    timeLabel: "2:20 PM",
    badge: "Support",
  },
  {
    id: "message-409",
    senderName: "Omar Hassan",
    senderEmail: "omar.hassan@opscards.example",
    senderRole: "Infrastructure Engineer",
    senderCompany: "OpsCards Engineering",
    senderAvatarUrl: personIcon("#ecfeff", "#0e7490", "#0e7490"),
    title: "Bulk label printing timeout resolved",
    preview: "Increased the batch worker memory limit to prevent Shippo PDF timeouts when printing more than 250 thermal labels in a single queue run.",
    content: "PDF batch worker memory limit increased from 1 GB to 3 GB.",
    htmlContent: `
      <p>Quick engineering update on bulk label exports:</p>
      <ul>
        <li>Memory limit raised from <code>1 GB</code> &rarr; <code>3 GB</code></li>
        <li>Enabled streaming PDF merge for thermal label batches</li>
        <li><strong>Result:</strong> 500+ label jobs now finish in <strong>&lt; 14 seconds</strong></li>
      </ul>
    `,
    dateLabel: "Nov 5, 2026",
    timeLabel: "9:55 AM",
    badge: "Operations",
  },
  {
    id: "message-408",
    senderName: "Crestview Partners",
    senderEmail: "wholesale@crestview.example",
    senderRole: "Wholesale Buying Team",
    senderCompany: "Crestview Partners",
    senderAvatarUrl: companyIcon("#fef2f2", "#b91c1c"),
    title: "Q4 wholesale forecast revision",
    preview: "We revised our December demand forecast up by 14% across top 12 SKUs. Please confirm lead times and safety stock availability by end of week.",
    content: "December wholesale forecast increased by 14% across the top 12 core SKUs.",
    htmlContent: `
      <p>Hello,</p>
      <p>We revised our <strong>December 2026 wholesale forecast</strong> upward by <strong>+14%</strong> across our top 12 core SKUs.</p>
      <blockquote>Please review the attached Excel workbook and confirm manufacturing lead times and safety stock availability by Friday.</blockquote>
      <p>Regards,<br/><strong>Crestview Buying Team</strong></p>
    `,
    dateLabel: "Nov 4, 2026",
    timeLabel: "12:08 PM",
    badge: "Purchase order",
    attachments: [
      { id: "att-11", name: "Crestview-Q4-Forecast-Rev2.xlsx", sizeLabel: "256 KB", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", url: "#crestview-forecast" },
    ],
  },
  {
    id: "message-407",
    senderName: "Maya Thompson",
    senderEmail: "maya.thompson@northstar-retail.example",
    senderRole: "Customer Insights Lead",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#f0fdfa", "#0f766e", "#0f766e"),
    title: "Customer feedback summary — October",
    preview: "Average CSAT rose to 4.86/5 last month (+0.12 MoM). Customers highlighted faster delivery notifications and cleaner eco-friendly packaging.",
    content: "October CSAT climbed to 4.86/5 across 3,412 responses.",
    htmlContent: `
      <h3>October CSAT Summary</h3>
      <p>Average score climbed to <strong>4.86 / 5.00</strong> (<code>+0.12 MoM</code>) across <strong>3,412</strong> verified post-delivery responses.</p>
      <ul>
        <li><strong>Proactive SMS delivery updates:</strong> Most praised feature</li>
        <li><strong>Recycled kraft packaging:</strong> 94% positive sentiment</li>
        <li><strong>Faster return refunds:</strong> Median payout down to 1.8 days</li>
      </ul>
    `,
    dateLabel: "Nov 3, 2026",
    timeLabel: "5:40 PM",
    badge: "Support",
  },
  {
    id: "message-406",
    senderName: "Ethan Brooks",
    senderEmail: "ethan.brooks@northstar-retail.example",
    senderRole: "Tax & Compliance Analyst",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#eef2ff", "#4338ca", "#4338ca"),
    title: "New tax nexus registration — Colorado",
    preview: "Colorado economic nexus threshold was met last quarter. Sales tax calculation has been enabled automatically for all CO shipping destinations.",
    content: "Automated sales tax calculation is now active for Colorado ship-to addresses.",
    htmlContent: `
      <p>Compliance notification:</p>
      <p>Colorado economic nexus threshold was crossed in <strong>Q3 2026</strong>. Automated sales tax calculation and filing exports are now enabled for all <code>CO</code> shipping destinations.</p>
    `,
    dateLabel: "Nov 2, 2026",
    timeLabel: "10:22 AM",
    badge: "Billing",
  },
  {
    id: "message-405",
    senderName: "Chloe Dupont",
    senderEmail: "chloe.dupont@northstar-retail.example",
    senderRole: "Localization Manager",
    senderCompany: "Northstar Retail Group",
    senderAvatarUrl: personIcon("#fdf2f8", "#be185d", "#be185d"),
    title: "Bilingual receipt templates approved",
    preview: "French and English email receipt translations passed legal review and are ready to push to production for all Quebec fulfillment orders.",
    content: "French and English receipt templates passed legal review.",
    htmlContent: `
      <p>Bonjour / Hello!</p>
      <p>Both <strong>French (fr-CA)</strong> and <strong>English (en-CA)</strong> receipt templates have passed legal review and are approved for production rollout on all Quebec fulfillment orders.</p>
    `,
    dateLabel: "Nov 1, 2026",
    timeLabel: "1:14 PM",
    badge: "Catalog",
  },
];

export const samplePriorityConfigs: Record<string, MessagesListPriorityConfig> = {
  Low: {
    label: "Low",
    color: "#475467",
    backgroundColor: "#f2f4f7",
    borderColor: "#d0d5dd",
  },
  Normal: {
    label: "Normal",
    color: "#087d70",
    backgroundColor: "#eef7f3",
    borderColor: "#c6e2d5",
  },
  High: {
    label: "High",
    color: "#b54708",
    backgroundColor: "#fffaeb",
    borderColor: "#fedf89",
  },
  Urgent: {
    label: "Urgent",
    color: "#b42318",
    backgroundColor: "#fef3f2",
    borderColor: "#fecdca",
  },
};

export const sampleMessagesLabels: MessagesListCardLabels = {
  heading: "Recent messages",
  description: "Select a message to read the full details and mark it as read.",
  unreadCountTemplate: "{count} unread",
  totalCountTemplate: "{count} total",
  newMessage: "New",
  deleteMessageTemplate: "Delete message: {title}",
  emptyTitle: "No messages",
  emptyDescription: "You do not have any messages yet.",
  showingCountTemplate: "Showing {visible} of {total} messages",
  loadMore: "Load more messages",
  loadingMore: "Loading messages…",
  loading: "Loading messages…",
  loadingAriaLabel: "Loading messages",
  listAriaLabel: "Recent messages list",
  messageAriaTemplate: "Message from {sender}: {title}, {date}",
  modalClose: "Close",
  modalFrom: "From",
  modalMessage: "Message",
  modalAttachments: "Attachments",
  modalNoAttachments: "No attachments on this message.",
  modalDelete: "Delete message",
  modalDownload: "Download",
};
