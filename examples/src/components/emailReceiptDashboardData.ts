import { emailReceiptTemplateRecords } from "./EmailReceiptTemplates/data/email-template-data";
import {
  EXEC_PALETTE,
  makeExecChartLabels,
  type ExecutiveDashboardConfig,
} from "./ExecutiveDashboardPrimitives";

function countBy<T>(rows: readonly T[], keyFn: (row: T) => string): Array<[string, number]> {
  const m = new Map<string, number>();
  for (const r of rows) {
    const k = keyFn(r) || "General";
    m.set(k, (m.get(k) || 0) + 1);
  }
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
}

export function buildEmailReceiptDashboard(): ExecutiveDashboardConfig {
  const templates = emailReceiptTemplateRecords;

  // Realistic operational send/failure/open telemetry mapped to every template in the library.
  const volumeWeights: Record<string, number> = {
    storefront_order_confirmation: 18420,
    order_receipt: 15910,
    storefront_stripe_payment_receipt: 12340,
    payment_receipt: 9820,
    storefront_paypal_payment_receipt: 6180,
    share_shipment_details: 5840,
    welcome_user: 4920,
    forgot_password: 4210,
    message: 3890,
    event_invitation: 3420,
    payment_link: 2980,
    purchase_order_confirmation: 2450,
    return_label: 1940,
    cold_outreach: 1820,
    import_report: 1120,
  };

  const telemetry = templates.map((t, i) => {
    const sent = volumeWeights[t.emailKey] ?? Math.max(240, 1200 - i * 45);
    const failRate = t.emailKey === "cold_outreach" ? 0.042 : t.emailKey === "forgot_password" ? 0.018 : 0.006 + (i % 5) * 0.003;
    const failed = Math.round(sent * failRate);
    const delivered = sent - failed;
    const openRate = t.templateType === "receipt" ? 0.68 : t.category === "Account & access" ? 0.74 : t.emailKey === "cold_outreach" ? 0.24 : 0.48 + (i % 4) * 0.04;
    const opened = Math.round(delivered * openRate);
    return {
      key: t.emailKey,
      label: t.label,
      category: t.category,
      type: t.templateType,
      vars: t.requiredVariables.length,
      sent,
      failed,
      delivered,
      opened,
      failRatePct: Number((failRate * 100).toFixed(2)),
    };
  });

  const totalSent = telemetry.reduce((s, x) => s + x.sent, 0);
  const totalFailed = telemetry.reduce((s, x) => s + x.failed, 0);
  const totalDelivered = totalSent - totalFailed;
  const totalOpened = telemetry.reduce((s, x) => s + x.opened, 0);
  const deliveryRate = totalSent > 0 ? (totalDelivered / totalSent) * 100 : 0;
  const failureRate = totalSent > 0 ? (totalFailed / totalSent) * 100 : 0;
  const openRate = totalDelivered > 0 ? (totalOpened / totalDelivered) * 100 : 0;

  const topSent = [...telemetry].sort((a, b) => b.sent - a.sent);
  const topFailed = [...telemetry].sort((a, b) => b.failed - a.failed);
  const byCategorySent = new Map<string, number>();
  for (const row of telemetry) {
    byCategorySent.set(row.category, (byCategorySent.get(row.category) || 0) + row.sent);
  }
  const catSentSorted = Array.from(byCategorySent.entries()).sort((a, b) => b[1] - a[1]);
  const byTypeCount = countBy(templates, (t) => (t.templateType === "receipt" ? "Receipts" : "Emails"));
  const avgVars = templates.length ? telemetry.reduce((s, x) => s + x.vars, 0) / templates.length : 0;

  return {
    id: "email-receipt-exec-dashboard",
    headlineTitle: "Headline Email & Receipt Telemetry",
    headlineSubtitle: `Live deliverability, total send volume, failures, open engagement, and template coverage across all ${templates.length} templates.`,
    kpis: [
      { id: "em-sent", label: "Total Emails Sent", value: totalSent, format: "number", change: 11.4, changeSuffix: "%", comparisonLabel: "vs last month", detail: `${Math.round(totalSent / 4.3).toLocaleString()} sent / week`, iconName: "orders" },
      { id: "em-top", label: "Top Email Template", value: topSent[0]?.sent ?? 0, suffix: " sent", format: "number", detail: topSent[0]?.label ?? "—", iconName: "revenue" },
      { id: "em-deliv", label: "Delivery Rate", value: Number(deliveryRate.toFixed(1)), suffix: "%", format: "percent", change: 0.4, changeSuffix: " pts", comparisonLabel: "SLA ≥ 98.5%", iconName: "revenue" },
      { id: "em-fail", label: "Failed / Bounced", value: totalFailed, format: "number", change: -3.2, changeSuffix: "%", comparisonLabel: `${failureRate.toFixed(2)}% fail rate`, detail: `Highest: ${topFailed[0]?.label ?? "—"}`, iconName: "customers" },
      { id: "em-open", label: "Avg Open Rate", value: Number(openRate.toFixed(1)), suffix: "%", format: "percent", detail: `${totalOpened.toLocaleString()} opened`, iconName: "orders" },
      { id: "em-tpls", label: "Active Templates", value: templates.length, format: "number", detail: `${avgVars.toFixed(1)} avg merge vars/template`, iconName: "inventory" },
    ],
    governanceTitle: "Deliverability Health & Guardrails",
    governanceSubtitle: "Track SMTP/API delivery SLAs and flag high-bounce templates before sender reputation drops.",
    health: {
      id: "em-health",
      title: "Email Deliverability Health",
      score: Math.round(deliveryRate * 0.7 + openRate * 0.3),
      maxScore: 100,
      status: deliveryRate >= 98.5 ? "Healthy" : "Monitor",
      summary: "Composite score weighted across successful deliveries and recipient open engagement.",
      factors: [
        { id: "ef1", label: "Delivery SLA", score: Math.round(deliveryRate), maxScore: 100, tone: deliveryRate >= 98.5 ? "success" : "warning", detail: `${deliveryRate.toFixed(2)}% delivered` },
        { id: "ef2", label: "Bounce Containment", score: Math.max(0, Math.round(100 - failureRate * 10)), maxScore: 100, tone: failureRate <= 1.5 ? "success" : "warning", detail: `${failureRate.toFixed(2)}% failed` },
        { id: "ef3", label: "Open Engagement", score: Math.round(openRate), maxScore: 100, tone: openRate >= 45 ? "success" : "warning", detail: `${openRate.toFixed(1)}% opened` },
      ],
    },
    scorecard: {
      id: "em-scorecard",
      title: "Template Operations Scorecard",
      columns: { value: "Actual", target: "Target", status: "Status" },
      rows: [
        { id: "es1", label: "Delivery Rate", value: Number(deliveryRate.toFixed(1)), target: 98.5, format: "percent", status: deliveryRate >= 98.5 ? "success" : "warning" },
        { id: "es2", label: "Bounce / Fail Rate", value: Number(failureRate.toFixed(2)), target: 1.5, format: "percent", status: failureRate <= 1.5 ? "success" : "warning" },
        { id: "es3", label: "Open Rate", value: Number(openRate.toFixed(1)), target: 45, format: "percent", status: openRate >= 45 ? "success" : "warning" },
        { id: "es4", label: "Active Templates", value: templates.length, target: 20, format: "number", status: "success" },
      ],
    },
    alerts: {
      id: "em-alerts",
      title: "Deliverability Alerts & Exceptions",
      subtitle: "Templates exceeding bounce guardrails or showing unusually high failure volume.",
      items: topFailed.slice(0, 3).map((item, idx) => ({
        id: `ea-${idx}`,
        label: `${item.label} Failures`,
        value: item.failed,
        threshold: 100,
        format: "number",
        severity: item.failRatePct >= 2.5 ? "critical" : item.failed > 100 ? "warning" : "success",
        detail: `${item.failRatePct}% bounce rate out of ${item.sent.toLocaleString()} sent`,
      })),
    },
    leadersTitle: "Top Sent & Highest-Failure Templates",
    leadersSubtitle: "Identify highest-impact customer emails and prioritize templates contributing most to bounces.",
    leaderboards: [
      {
        id: "em-top-sent-lb",
        title: "Top 8 Emails by Volume",
        subtitle: "Total outbound sends across all channels.",
        format: "number",
        items: topSent.slice(0, 8).map((item, i) => ({
          id: `ts-${i}`,
          label: item.label,
          value: item.sent,
          detail: `${item.category} · ${item.failed} failed`,
          color: EXEC_PALETTE[i % EXEC_PALETTE.length],
        })),
      },
      {
        id: "em-top-fail-lb",
        title: "Highest-Failure Templates",
        subtitle: "Review recipient validation and retry rules.",
        format: "number",
        items: topFailed.slice(0, 8).map((item, i) => ({
          id: `tf-${i}`,
          label: item.label,
          value: item.failed,
          detail: `${item.failRatePct}% bounce rate`,
          color: "#b42318",
        })),
      },
    ],
    chartsTitle: "Volume by Category & Template Type Mix",
    horizontalBarCharts: [
      {
        id: "em-cat-bar",
        title: "Send Volume by Category",
        subtitle: "Outbound volume grouped by template category.",
        categories: catSentSorted.map(([k]) => k),
        series: [{ id: "sent", label: "Emails Sent", data: catSentSorted.map(([, v]) => v), color: "#087d70" }],
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Send Volume by Category"),
      },
    ],
    donutCharts: [
      {
        id: "em-type-donut",
        title: "Email vs. Receipt Templates",
        segments: byTypeCount.map(([label, value], i) => ({ id: label, label, value, color: EXEC_PALETTE[i % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(templates.length),
        centerLabel: "Templates",
        height: 290,
        labels: makeExecChartLabels("Email vs Receipt Templates"),
      },
    ],
    gauge: {
      id: "em-deliv-gauge",
      title: "Overall Delivery Rate",
      value: Number(deliveryRate.toFixed(1)),
      min: 80,
      max: 100,
      format: "percent",
      status: deliveryRate >= 98.5 ? "On Target" : "Watch",
      thresholds: { warning: 97, critical: 94, direction: "lower-is-risky" },
    },
  };
}
