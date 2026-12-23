import type { SentEmailCardData, SentEmailCardProps, SentSmsCardData, SentSmsCardProps } from "@simplishelf/opscards";

const buildRichQuoteEmail = (company: string, quoteNum: string, total: string): string => `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #173e2c;">
  <div style="background: #087d70; color: #fff; padding: 14px 18px; border-radius: 10px 10px 0 0;">
    <strong style="font-size: 16px;">SimpliShelf Enterprise Quote · ${quoteNum}</strong>
    <div style="font-size: 12px; opacity: 0.9; margin-top: 2px;">Prepared exclusively for ${company}</div>
  </div>
  <div style="background: #fff; border: 1px solid #dce9df; border-top: 0; padding: 16px 18px; border-radius: 0 0 10px 10px;">
    <p style="margin: 0 0 12px;">Hi <strong>${company}</strong> team,</p>
    <p style="margin: 0 0 14px;">Below is the consolidated quarterly fulfillment &amp; packaging quote we discussed, including multi-carrier shipping discounts and automated SLA monitoring.</p>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 13px;">
      <thead>
        <tr style="background: #eaf5ef; color: #173e2c; text-align: left;">
          <th style="padding: 8px 10px; border: 1px solid #dce9df;">SKU / Service</th>
          <th style="padding: 8px 10px; border: 1px solid #dce9df; text-align: right;">Qty</th>
          <th style="padding: 8px 10px; border: 1px solid #dce9df; text-align: right;">Unit Price</th>
          <th style="padding: 8px 10px; border: 1px solid #dce9df; text-align: right;">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8;"><strong>Multi-Hub Inventory Sync</strong><br/><span style="color:#647b6c;font-size:11.5px;">Real-time stock across 12 warehouses</span></td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">12</td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">$180.00</td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">$2,160.00</td>
        </tr>
        <tr style="background:#f9fcf9;">
          <td style="padding: 8px 10px; border: 1px solid #e6eee8;"><strong>Custom Eco Packaging Run</strong><br/><span style="color:#647b6c;font-size:11.5px;">100% recycled double-wall mailers</span></td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">5,000</td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">$0.48</td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">$2,400.00</td>
        </tr>
        <tr>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8;"><strong>Shippo Carrier Optimization</strong><br/><span style="color:#647b6c;font-size:11.5px;">UPS, FedEx &amp; USPS commercial rates</span></td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">1</td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">$640.00</td>
          <td style="padding: 8px 10px; border: 1px solid #e6eee8; text-align: right;">$640.00</td>
        </tr>
      </tbody>
      <tfoot>
        <tr style="background:#eaf5ef;">
          <td colspan="3" style="padding: 8px 10px; border: 1px solid #dce9df; text-align: right;"><strong>Estimated Quarterly Total</strong></td>
          <td style="padding: 8px 10px; border: 1px solid #dce9df; text-align: right;"><strong>${total}</strong></td>
        </tr>
      </tfoot>
    </table>
    <div style="margin: 14px 0;">
      <a href="https://simplishelf.com/quotes/${quoteNum}" style="display:inline-block;background:#087d70;color:#fff;padding:9px 16px;border-radius:8px;text-decoration:none;font-weight:700;font-size:13px;">Review &amp; Approve Quote →</a>
    </div>
    <p style="margin: 0; font-size: 12px; color: #647b6c; border-top: 1px solid #e6eee8; padding-top: 10px;">
      This quote is valid for 30 days. Questions? Reply directly to this thread or contact <strong>partnerships@simplishelf.com</strong>.
    </p>
  </div>
</div>
`;

const buildWeeklyDigestEmail = (company: string, week: string): string => `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #173e2c;">
  <h3 style="margin: 0 0 6px; color: #087d70;">Weekly Operations Digest · ${week}</h3>
  <p style="margin: 0 0 12px; font-size: 13px; color: #5f746b;">Performance snapshot for <strong>${company}</strong></p>
  <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:0 -8px 14px;">
    <tr>
      <td style="background:#eaf5ef;border:1px solid #cce3d6;border-radius:8px;padding:10px 12px;text-align:center;">
        <div style="font-size:11px;color:#527160;text-transform:uppercase;font-weight:700;">Orders Shipped</div>
        <div style="font-size:20px;font-weight:800;color:#173e2c;">1,482</div>
        <div style="font-size:11px;color:#087d70;">▲ +12.4% vs last week</div>
      </td>
      <td style="background:#eaf5ef;border:1px solid #cce3d6;border-radius:8px;padding:10px 12px;text-align:center;">
        <div style="font-size:11px;color:#527160;text-transform:uppercase;font-weight:700;">On-Time SLA</div>
        <div style="font-size:20px;font-weight:800;color:#173e2c;">99.2%</div>
        <div style="font-size:11px;color:#087d70;">Target: 98.5%</div>
      </td>
      <td style="background:#f7fbf8;border:1px solid #dce9df;border-radius:8px;padding:10px 12px;text-align:center;">
        <div style="font-size:11px;color:#527160;text-transform:uppercase;font-weight:700;">Avg Ship Cost</div>
        <div style="font-size:20px;font-weight:800;color:#173e2c;">$6.84</div>
        <div style="font-size:11px;color:#087d70;">▼ -$0.91 saved/parcel</div>
      </td>
    </tr>
  </table>
  <ul style="margin:0 0 10px;padding-left:18px;font-size:13px;line-height:1.6;">
    <li><strong>Carrier mix:</strong> UPS Ground (54%), USPS Priority (29%), FedEx Home Delivery (17%).</li>
    <li><strong>Top warehouse:</strong> Austin Central Hub cleared 618 shipments with 0.1% exception rate.</li>
    <li><strong>Action item:</strong> 3 packaging SKUs are below reorder threshold—approve replenishment in OpsCards.</li>
  </ul>
</div>
`;

const richEmailItems: SentEmailCardData[] = Array.from({ length: 18 }, (_, i) => {
  const statuses = ["Delivered", "Opened", "Replied", "Sent", "Queued"];
  const status = statuses[i % statuses.length];
  const day = String(22 - Math.floor(i / 2)).padStart(2, "0");
  const recipients = [
    "partnerships@wholeearthprovision.com",
    "procurement@wholeearthprovision.com",
    "ops.lead@wholeearthprovision.com",
    "billing@wholeearthprovision.com",
    "warehouse.mgr@wholeearthprovision.com",
  ];
  const recipient = recipients[i % recipients.length];
  if (i % 3 === 0) {
    return {
      id: `email-quote-${i + 1}`,
      recipient,
      subject: `Enterprise Quote #QT-2026-${410 + i} — Multi-Hub Fulfillment & Packaging`,
      content: buildRichQuoteEmail("Whole Earth Provision Co.", `QT-2026-${410 + i}`, "$5,200.00"),
      sentAt: `2026-12-${day}T${String(9 + (i % 9)).padStart(2, "0")}:15:00Z`,
      status,
    };
  }
  if (i % 3 === 1) {
    return {
      id: `email-digest-${i + 1}`,
      recipient,
      subject: `Weekly Operations Digest · Week ${51 - Math.floor(i / 3)} Performance Summary`,
      content: buildWeeklyDigestEmail("Whole Earth Provision Co.", `Week ${51 - Math.floor(i / 3)}`),
      sentAt: `2026-12-${day}T${String(11 + (i % 7)).padStart(2, "0")}:30:00Z`,
      status,
    };
  }
  return {
    id: `email-followup-${i + 1}`,
    recipient,
    subject: `Follow-up #${i + 1}: Onboarding Checklist & Carrier Rate Activation`,
    content: `<p>Hi <strong>Whole Earth Provision Co.</strong> team,</p><p>Just checking in on your onboarding milestones:</p><ol style="padding-left:20px;line-height:1.6;"><li>Connect Shippo production credentials</li><li>Verify primary Austin &amp; Dallas pickup addresses</li><li>Assign fulfillment team roles &amp; permissions</li></ol><p style="background:#fef3c7;border:1px solid #fde68a;padding:8px 12px;border-radius:8px;font-size:12.5px;"><strong>Reminder:</strong> Holiday carrier cutoff dates take effect December 20.</p><p>Best,<br/><strong>OpsCards Partnerships Team</strong></p>`,
    sentAt: `2026-12-${day}T${String(13 + (i % 6)).padStart(2, "0")}:45:00Z`,
    status,
  };
});

const richSmsItems: SentSmsCardData[] = Array.from({ length: 24 }, (_, i) => {
  const statuses = ["Delivered", "Read", "Replied", "Sent", "Queued"];
  const templates = [
    "Hi Whole Earth team! Your quote #QT-2026-410 is ready for review: https://simplishelf.com/q/410. Reply YES to approve.",
    "Reminder: Austin Central Hub pickup window closes at 4:30 PM today. 18 packages staged on Dock 2.",
    "Shippo alert: UPS Ground tracking #1Z999AA10123456784 is out for delivery. ETA 2:15 PM.",
    "Thanks for speaking with Sofia today! We emailed the revised packaging tier sheet to procurement@wholeearthprovision.com.",
    "Promo unlocked: Use code OPSQ1 for 15% off bulk eco mailers on orders before Dec 31.",
    "Inventory notice: SKU-MTR-204 dropped below 25 units at Austin Hub. Reply REORDER to draft a PO.",
  ];
  const day = String(22 - Math.floor(i / 3)).padStart(2, "0");
  return {
    id: `sms-${1001 + i}`,
    recipient: `+1512555${String(1000 + i * 17).padStart(4, "0")}`,
    countryCode: i % 5 === 0 ? "CA" : "US",
    content: templates[i % templates.length],
    sentAt: `2026-12-${day}T${String(8 + (i % 10)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:00Z`,
    status: statuses[i % statuses.length],
  };
});

export const sentEmailCardProps: SentEmailCardProps = {
  items: richEmailItems,
  searchable: true,
  pageSize: 6,
  testId: "sent-email-card-example",
};

export const sentSmsCardProps: SentSmsCardProps = {
  items: richSmsItems,
  searchable: true,
  pageSize: 8,
  testId: "sent-sms-card-example",
};
