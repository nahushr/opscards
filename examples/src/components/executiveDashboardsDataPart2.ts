import serverPromotionsData from "../data/serverPromotions550.json";
import serverLeadsData from "../data/serverLeads.json";
import serverCustomersData from "../data/serverCustomers200.json";
import serverUsersData from "../data/serverUsers500.json";
import serverUserGroupsData from "../data/serverUserGroups500.json";
import serverUserLogsData from "../data/serverUserLogs.json";
import serverSupportTicketsData from "../data/serverSupportTickets.json";
import { sampleMessages } from "./Chat/data/messagesListData";
import {
  EXEC_PALETTE,
  makeExecChartLabels,
  type ExecutiveDashboardConfig,
} from "./ExecutiveDashboardPrimitives";

type Rec = Record<string, any>;

function countBy<T>(rows: T[], keyFn: (row: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row)?.trim() || "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function sumBy<T>(rows: T[], keyFn: (row: T) => string, valueFn: (row: T) => number): Array<[string, number]> {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row)?.trim() || "Unknown";
    totals.set(key, (totals.get(key) ?? 0) + (Number(valueFn(row)) || 0));
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1]);
}

function dateMonth(value: unknown): string | null {
  const date = new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  const shortMonth = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));
  return `${shortMonth} '${String(year).slice(-2)}`;
}

function groupMonthly<T>(rows: T[], dateFn: (row: T) => unknown): Array<[string, T[]]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = dateMonth(dateFn(row));
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function money(value: number): number {
  return Math.round(value * 100) / 100;
}

/* 6. PROMOTIONS */
export function buildPromotionsDashboard(): ExecutiveDashboardConfig {
  const promotions = (serverPromotionsData as Rec[]).filter((promotion) => !promotion.isDeleted);
  const active = promotions.filter((promotion) => String(promotion.status).toLowerCase() === "active");
  const scheduled = promotions.filter((promotion) => String(promotion.status).toLowerCase() === "scheduled");
  const paused = promotions.filter((promotion) => String(promotion.status).toLowerCase() === "paused");
  const expired = promotions.filter((promotion) => String(promotion.status).toLowerCase() === "expired");
  const statusCounts = countBy(promotions, (promotion) => String(promotion.status || "Unknown"));
  const typeCounts = countBy(promotions, (promotion) => String(promotion.discountType || "Unknown"));
  const usageCount = promotions.reduce((total, promotion) => total + (Number(promotion.usageCount) || 0), 0);
  const usageLimit = promotions.reduce((total, promotion) => total + (Number(promotion.usageLimit) || 0), 0);
  const utilization = usageLimit ? (usageCount / usageLimit) * 100 : 0;
  const nearLimit = active.filter((promotion) => Number(promotion.usageLimit) > 0 && Number(promotion.usageCount) / Number(promotion.usageLimit) >= 0.8);
  const percentPromotions = promotions.filter((promotion) => Boolean(promotion.isDiscountPercent));
  const averagePercentDiscount = percentPromotions.length
    ? percentPromotions.reduce((total, promotion) => total + (Number(promotion.discountValue) || 0), 0) / percentPromotions.length
    : 0;
  const activeClosestToLimit = [...active]
    .filter((promotion) => Number(promotion.usageLimit) > 0)
    .sort((a, b) => Number(b.usageCount) / Number(b.usageLimit) - Number(a.usageCount) / Number(a.usageLimit))
    .slice(0, 8);
  const mostRedeemed = [...promotions].sort((a, b) => Number(b.usageCount) - Number(a.usageCount)).slice(0, 8);
  const highestPercentDiscounts = [...percentPromotions].sort((a, b) => Number(b.discountValue) - Number(a.discountValue)).slice(0, 6);
  const categoryCounts = countBy(
    promotions.flatMap((promotion) => Array.isArray(promotion.applicableCategories) ? promotion.applicableCategories : []),
    (category) => String(category),
  );
  const byType = typeCounts.map(([label]) => {
    const records = promotions.filter((promotion) => String(promotion.discountType) === label);
    return {
      label,
      uses: records.reduce((total, promotion) => total + (Number(promotion.usageCount) || 0), 0),
      limit: records.reduce((total, promotion) => total + (Number(promotion.usageLimit) || 0), 0),
    };
  });
  const months = groupMonthly(promotions, (promotion) => promotion.createdAt);

  return {
    id: "promotions-exec-dashboard",
    headlineTitle: "Promotion Portfolio & Redemption Capacity",
    headlineSubtitle: "Separate campaign lifecycle, recorded redemptions, and remaining usage limits; no discount dollars are inferred.",
    kpis: [
      { id: "pr-active", label: "Active Promotions", value: active.length, format: "number", detail: `${scheduled.length} scheduled · ${paused.length} paused`, iconName: "orders" },
      { id: "pr-expired", label: "Expired Promotions", value: expired.length, format: "number", detail: "Status = Expired", iconName: "customers" },
      { id: "pr-usage", label: "Recorded Redemptions", value: usageCount, format: "number", detail: `${usageLimit.toLocaleString()} combined usage limit`, iconName: "orders" },
      { id: "pr-utilization", label: "Overall Usage-Limit Utilization", value: money(utilization), format: "percent", detail: "All campaign statuses: usageCount ÷ usageLimit", iconName: "revenue" },
      { id: "pr-near-limit", label: "Active Campaigns at 80%+ Limit", value: nearLimit.length, format: "number", detail: "Review before further promotion", iconName: "customers" },
      { id: "pr-discount", label: "Average Percent Discount", value: money(averagePercentDiscount), format: "percent", detail: `${percentPromotions.length} percentage campaigns`, iconName: "revenue" },
    ],
    leadersTitle: "Campaigns to Review",
    leadersSubtitle: "Prioritize active campaigns nearing their configured usage limit and review high-volume redemption programs.",
    leaderboards: [
      {
        id: "pr-near-limit-list",
        title: "Active Promotions Closest to Limit",
        subtitle: "UsageCount divided by usageLimit; sorted highest first.",
        format: "percent",
        items: activeClosestToLimit.map((promotion, index) => ({
          id: `pr-limit-${index}`,
          label: `${promotion.code || promotion.promotionId} · ${promotion.title || "Promotion"}`,
          value: Number((Number(promotion.usageCount) / Number(promotion.usageLimit) * 100).toFixed(1)),
          detail: `${promotion.usageCount} / ${promotion.usageLimit} redemptions`,
          color: Number(promotion.usageCount) / Number(promotion.usageLimit) >= 0.8 ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "pr-most-redeemed",
        title: "Most Redeemed Campaigns",
        subtitle: "Recorded use count across all campaign statuses.",
        format: "number",
        items: mostRedeemed.map((promotion, index) => ({
          id: `pr-redemptions-${index}`,
          label: `${promotion.code || promotion.promotionId} · ${promotion.title || "Promotion"}`,
          value: Number(promotion.usageCount) || 0,
          detail: `${promotion.status} · ${promotion.usageLimit} limit`,
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "pr-largest-discounts",
        title: "Highest Percentage Discounts",
        subtitle: "Percent value from the campaign definition; this is not a realized margin impact.",
        format: "percent",
        items: highestPercentDiscounts.map((promotion, index) => ({
          id: `pr-discount-${index}`,
          label: `${promotion.code || promotion.promotionId} · ${promotion.title || "Promotion"}`,
          value: Number(promotion.discountValue) || 0,
          detail: `${promotion.usageCount} redemptions · minimum order ${promotion.minOrderAmount ?? "not set"}`,
          color: "#d97706",
        })),
      },
    ],
    chartsTitle: "Campaign Lifecycle, Type & Category Coverage",
    chartsSubtitle: "Promotion creation counts use createdAt; no redemption history by date is available in these records.",
    comboCharts: [
      {
        id: "pr-usage-by-type",
        title: "Redemptions vs Usage Limit by Discount Type",
        subtitle: "Bars show current redemptions; line shows the configured aggregate limit.",
        categories: byType.map((entry) => entry.label),
        bars: [{ id: "uses", label: "Recorded redemptions", values: byType.map((entry) => entry.uses), valueFormat: "number", color: "#17563d" }],
        lines: [{ id: "limit", label: "Usage limit", values: byType.map((entry) => entry.limit), valueFormat: "number", color: "#d97706" }],
        height: 330,
        labels: makeExecChartLabels("Promotion redemption and limit by type"),
      },
    ],
    horizontalBarCharts: [
      {
        id: "pr-categories",
        title: "Promotion Category Coverage",
        subtitle: "Campaign-to-category assignments; a campaign may cover multiple categories.",
        categories: categoryCounts.slice(0, 8).map(([label]) => label),
        series: [{ id: "campaigns", label: "Assignments", data: categoryCounts.slice(0, 8).map(([, value]) => value), color: "#267355" }],
        valueFormat: "number",
        height: 320,
        labels: makeExecChartLabels("Promotion category coverage"),
      },
    ],
    donutCharts: [
      {
        id: "pr-status",
        title: "Campaigns by Lifecycle Status",
        segments: statusCounts.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(promotions.length),
        centerLabel: "Campaigns",
        height: 300,
        labels: makeExecChartLabels("Promotion lifecycle status"),
      },
    ],
  };
}

/* 7. CUSTOMER / LEADS */
export function buildCustomerLeadsDashboard(): ExecutiveDashboardConfig {
  const customers = (serverCustomersData as Rec[]).filter((customer) => !customer.isDeleted);
  const leads = (serverLeadsData as Rec[]).filter((lead) => !lead.isDeleted);
  const totalLtv = customers.reduce((total, customer) => total + (Number(customer.lifetimeValue) || 0), 0);
  const repeatCustomers = customers.filter((customer) => Number(customer.totalOrders) > 1);
  const stages = countBy(leads, (lead) => String(lead.stage || "Unknown"));
  const sources = countBy(leads, (lead) => String(lead.source || "Unknown"));
  const leadOwners = countBy(leads, (lead) => `${lead.assignedTo?.firstName ?? "Unassigned"} ${lead.assignedTo?.lastName ?? ""}`.trim());
  const ltvBySegment = sumBy(customers, (customer) => String(customer.segment || "Unknown"), (customer) => Number(customer.lifetimeValue) || 0);
  const customerSegments = countBy(customers, (customer) => String(customer.segment || "Unknown"));
  const topCustomers = [...customers].sort((a, b) => Number(b.lifetimeValue) - Number(a.lifetimeValue)).slice(0, 8);
  const lowCustomers = [...customers].sort((a, b) => Number(a.lifetimeValue) - Number(b.lifetimeValue)).slice(0, 6);
  const accountByName = new Map<string, Rec>();
  for (const lead of leads) {
    const company = String(lead.company || lead.companyDetails?.company || "Unknown account");
    const current = accountByName.get(company);
    if (!current || Number(lead.annualRevenue ?? lead.companyDetails?.annualRevenue) > Number(current.annualRevenue ?? current.companyDetails?.annualRevenue)) {
      accountByName.set(company, lead);
    }
  }
  const largestAccounts = [...accountByName.entries()]
    .sort(([, a], [, b]) => Number(b.annualRevenue ?? b.companyDetails?.annualRevenue) - Number(a.annualRevenue ?? a.companyDetails?.annualRevenue))
    .slice(0, 8);
  const progressedStages = new Set(["qualified", "discovery", "proposal", "negotiation"]);
  const progressedLeads = leads.filter((lead) => progressedStages.has(String(lead.stage).toLowerCase()));
  const leadMonths = groupMonthly(leads, (lead) => lead.createdAt);
  const leadMonthLabels = leadMonths.map(([month]) => monthLabel(month));
  const monthlyLeadCount = leadMonths.map(([, rows]) => rows.length);
  const monthlyProgressedCount = leadMonths.map(([, rows]) => rows.filter((lead) => progressedStages.has(String(lead.stage).toLowerCase())).length);
  const averageLtv = customers.length ? totalLtv / customers.length : 0;

  return {
    id: "customer-leads-exec-dashboard",
    headlineTitle: "Customer Value & Lead Pipeline",
    headlineSubtitle: "Separate realized customer value from prospective company revenue; the fixture contains no opportunity amounts or won/lost outcomes.",
    kpis: [
      { id: "cu-customers", label: "Customer Records", value: customers.length, format: "number", detail: `${countBy(customers, (customer) => String(customer.status || "Unknown")).map(([status, count]) => `${count} ${status}`).join(" · ")}`, iconName: "customers" },
      { id: "cu-ltv", label: "Recorded Customer LTV", value: Math.round(totalLtv), format: "currency", currency: "USD", detail: "Sum of lifetimeValue fields", iconName: "revenue" },
      { id: "cu-average-ltv", label: "Average LTV per Customer", value: Math.round(averageLtv), format: "currency", currency: "USD", detail: "Recorded customer lifetime value", iconName: "orders" },
      { id: "cu-repeat", label: "Customers with 2+ Orders", value: repeatCustomers.length, format: "number", detail: `${customers.length ? ((repeatCustomers.length / customers.length) * 100).toFixed(1) : 0}% of customer records`, iconName: "customers" },
      { id: "ld-count", label: "Lead Records", value: leads.length, format: "number", detail: `${stages.length} pipeline stages`, iconName: "inventory" },
      { id: "ld-progressed", label: "Leads at Qualified or Later", value: progressedLeads.length, format: "number", detail: `${leads.length ? ((progressedLeads.length / leads.length) * 100).toFixed(1) : 0}% of lead records · not a win rate`, iconName: "orders" },
    ],
    leadersTitle: "Account Value & Lead Coverage",
    leadersSubtitle: "Use historical customer value and company-level annual revenue as separate prioritization signals.",
    chartsTitle: "Pipeline Movement, Acquisition & Customer Segments",
    chartsSubtitle: "Lead cohorts are grouped by createdAt; current stage is shown for each cohort, not as a conversion outcome.",
    comboCharts: [
      {
        id: "ld-monthly-lead-cohorts",
        title: "Monthly Lead Creation & Qualified-or-Later Records",
        subtitle: "Bars show all leads created; line shows those records currently at Qualified, Discovery, Proposal, or Negotiation.",
        categories: leadMonthLabels,
        bars: [{ id: "all-leads", label: "Created leads", values: monthlyLeadCount, valueFormat: "number", color: "#17563d" }],
        lines: [{ id: "advanced", label: "Qualified or later", values: monthlyProgressedCount, valueFormat: "number", color: "#2b6cb0" }],
        lineAxis: { min: 0, max: Math.max(...monthlyLeadCount, 1) * 1.15, label: "Lead records" },
        height: 340,
        labels: makeExecChartLabels("Monthly lead cohorts"),
      },
    ],
    horizontalBarCharts: [
      {
        id: "ld-stages",
        title: "Lead Records by Current Stage",
        categories: stages.map(([label]) => label),
        series: [{ id: "leads", label: "Leads", data: stages.map(([, value]) => value), color: "#17563d" }],
        valueFormat: "number",
        height: 320,
        labels: makeExecChartLabels("Leads by current stage"),
      },
      {
        id: "cu-ltv-segment",
        title: "Recorded Customer LTV by Segment",
        categories: ltvBySegment.map(([label]) => label),
        series: [{ id: "ltv", label: "Lifetime value", data: ltvBySegment.map(([, value]) => Math.round(value)), color: "#2b6cb0" }],
        valueFormat: "currency",
        currency: "USD",
        height: 300,
        labels: makeExecChartLabels("Customer lifetime value by segment"),
      },
    ],
    donutCharts: [
      {
        id: "ld-source-mix",
        title: "Lead Records by Acquisition Source",
        segments: sources.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(leads.length),
        centerLabel: "Leads",
        height: 300,
        labels: makeExecChartLabels("Lead source distribution"),
      },
    ],
    pieCharts: [
      {
        id: "cu-segment-mix",
        title: "Customers by Segment",
        segments: customerSegments.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Customer segment mix"),
      },
    ],
    leaderboards: [
      {
        id: "cu-top-ltv",
        title: "Top Customers by Recorded LTV",
        subtitle: "Historical lifetimeValue with order count and segment context.",
        format: "currency",
        currency: "USD",
        items: topCustomers.map((customer, index) => ({
          id: `cu-ltv-${index}`,
          label: String(customer.name || customer.company || `Customer ${customer.customerId}`),
          value: Math.round(Number(customer.lifetimeValue) || 0),
          detail: `${customer.totalOrders ?? 0} orders · ${customer.segment || "Unknown segment"}`,
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "cu-low-ltv",
        title: "Lowest Recorded Customer LTV",
        subtitle: "Review for expansion or retention outreach using account context.",
        format: "currency",
        currency: "USD",
        items: lowCustomers.map((customer, index) => ({
          id: `cu-low-${index}`,
          label: String(customer.name || customer.company || `Customer ${customer.customerId}`),
          value: Math.round(Number(customer.lifetimeValue) || 0),
          detail: `${customer.totalOrders ?? 0} orders · ${customer.segment || "Unknown segment"}`,
          color: "#d97706",
        })),
      },
      {
        id: "ld-largest-accounts",
        title: "Largest Target Accounts by Company Revenue",
        subtitle: "Annual company revenue from lead company details; it is not a sales opportunity value.",
        format: "currency",
        currency: "USD",
        items: largestAccounts.map(([company, lead], index) => ({
          id: `ld-account-${index}`,
          label: company,
          value: Math.round(Number(lead.annualRevenue ?? lead.companyDetails?.annualRevenue) || 0),
          detail: `${lead.companySize ?? lead.companyDetails?.companySize ?? "Size unavailable"} employees · ${lead.stage} · ${lead.source}`,
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "ld-owner-load",
        title: "Lead Assignment Load",
        subtitle: "Number of lead records assigned to each owner.",
        format: "number",
        items: leadOwners.map(([label, value], index) => ({ id: `ld-owner-${index}`, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
    ],
  };
}

/* 8. USER & IDENTITY */
export function buildUsersDashboard(): ExecutiveDashboardConfig {
  const users = (serverUsersData as Rec[]).filter((user) => !user.isDeleted);
  const groups = (serverUserGroupsData as Rec[]).filter((group) => !group.isDeleted);
  const logs = (serverUserLogsData as Rec[]).filter((log) => !log.isDeleted);
  const activeUsers = users.filter((user) => String(user.status).toLowerCase() === "active").length;
  const inactiveUsers = users.length - activeUsers;
  const activeGroups = groups.filter((group) => String(group.status).toLowerCase() === "active").length;
  const inactiveGroups = groups.length - activeGroups;
  const groupsWithMembers = groups.filter((group) => Array.isArray(group.memberUserIds) && group.memberUserIds.length > 0).length;
  const roles = countBy(users, (user) => String(user.role || "Unknown"));
  const departments = countBy(users, (user) => String(user.department || "Unknown"));
  const userStatuses = countBy(users, (user) => String(user.status || "Unknown"));
  const groupRoles = countBy(groups, (group) => String(group.role || "Unknown"));
  const logLevels = countBy(logs, (log) => String(log.logLevel || "Unknown"));
  const logActions = countBy(logs, (log) => String(log.action || "Unknown"));
  const securityAndErrorLogs = logs.filter((log) => /security|error/i.test(String(log.logLevel || ""))).length;
  const userMonths = groupMonthly(users, (user) => user.createdAt);
  const groupMonths = groupMonthly(groups, (group) => group.createdAt);
  const monthKeys = [...new Set([...userMonths.map(([month]) => month), ...groupMonths.map(([month]) => month)])].sort();
  const userCountByMonth = monthKeys.map((month) => users.filter((user) => dateMonth(user.createdAt) === month).length);
  const groupCountByMonth = monthKeys.map((month) => groups.filter((group) => dateMonth(group.createdAt) === month).length);

  return {
    id: "users-exec-dashboard",
    headlineTitle: "Identity Posture, Coverage & Audit Activity",
    headlineSubtitle: "Review account status and role distribution alongside audit events and group-record completeness.",
    kpis: [
      { id: "usr-total", label: "User Records", value: users.length, format: "number", iconName: "customers" },
      { id: "usr-active", label: "Active User Records", value: activeUsers, format: "number", detail: `${users.length ? ((activeUsers / users.length) * 100).toFixed(1) : 0}% active`, iconName: "orders" },
      { id: "usr-inactive", label: "Inactive User Records", value: inactiveUsers, format: "number", detail: "Status = Inactive", iconName: "customers" },
      { id: "usr-groups-active", label: "Active User Groups", value: activeGroups, format: "number", detail: `${inactiveGroups} inactive groups`, iconName: "inventory" },
      { id: "usr-risk-logs", label: "Security / Error Audit Events", value: securityAndErrorLogs, format: "number", detail: `${logs.length} total audit entries`, iconName: "customers" },
      { id: "usr-group-coverage", label: "Groups with Member Links", value: groupsWithMembers, format: "number", detail: `${groups.length - groupsWithMembers} group records have empty memberUserIds`, iconName: "inventory" },
    ],
    leadersTitle: "Audit Actions & Role Coverage",
    leadersSubtitle: "Use role and department distribution for workforce planning, and audit action frequency to prioritize review.",
    leaderboards: [
      {
        id: "usr-actions",
        title: "Most Frequent Audit Actions",
        subtitle: "Counts from the included audit log fixture.",
        format: "number",
        items: logActions.slice(0, 8).map(([label, value], index) => ({ id: `usr-action-${index}`, label: label.replaceAll("_", " "), value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
      {
        id: "usr-roles",
        title: "Largest User Roles",
        subtitle: "Current user record distribution by assigned role.",
        format: "number",
        items: roles.slice(0, 8).map(([label, value], index) => ({ id: `usr-role-${index}`, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
    ],
    chartsTitle: "Provisioning, Department & Audit Mix",
    chartsSubtitle: "The group fixture has no memberUserIds populated, so it cannot support a user-to-group access coverage calculation.",
    comboCharts: [
      {
        id: "usr-provisioning",
        title: "Monthly User & User-Group Record Creation",
        subtitle: "Counts group records by createdAt; user-group membership is not inferred.",
        categories: monthKeys.map(monthLabel),
        bars: [{ id: "users", label: "User records created", values: userCountByMonth, valueFormat: "number", color: "#17563d" }],
        lines: [{ id: "groups", label: "Group records created", values: groupCountByMonth, valueFormat: "number", color: "#2b6cb0" }],
        lineAxis: { min: 0, max: Math.max(...userCountByMonth, ...groupCountByMonth, 1) * 1.15, label: "Records created" },
        height: 340,
        labels: makeExecChartLabels("Monthly identity record creation"),
      },
    ],
    horizontalBarCharts: [
      {
        id: "usr-departments",
        title: "Users by Department",
        categories: departments.map(([label]) => label),
        series: [{ id: "users", label: "Users", data: departments.map(([, value]) => value), color: "#17563d" }],
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Users by department"),
      },
      {
        id: "usr-audit-levels",
        title: "Audit Events by Log Level",
        categories: logLevels.map(([label]) => label),
        series: [{ id: "events", label: "Events", data: logLevels.map(([, value]) => value), color: "#d97706" }],
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Audit events by log level"),
      },
    ],
    donutCharts: [
      {
        id: "usr-role-mix",
        title: "Users by Role",
        segments: roles.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(users.length),
        centerLabel: "Users",
        height: 300,
        labels: makeExecChartLabels("User role distribution"),
      },
      {
        id: "usr-status-mix",
        title: "User Group Status",
        segments: countBy(groups, (group) => String(group.status || "Unknown")).map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(groups.length),
        centerLabel: "Groups",
        height: 300,
        labels: makeExecChartLabels("User group status"),
      },
      {
        id: "usr-log-level-mix",
        title: "Audit Log Level Mix",
        segments: logLevels.map(([label, value], index) => ({ id: label, label, value, color: /security|error/i.test(label) ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(logs.length),
        centerLabel: "Events",
        height: 300,
        labels: makeExecChartLabels("Audit log level mix"),
      },
    ],
    breakdownTitle: "User Group Role Mix",
    breakdownSubtitle: "Group roles are shown as configured; member associations are absent from this fixture.",
    breakdowns: [
      {
        id: "usr-group-roles",
        title: "User Groups by Role",
        totalLabel: "Groups",
        totalValue: groups.length,
        format: "number",
        segments: groupRoles.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
    ],
  };
}

/* 9. CHAT & DISCUSSIONS */
export function buildChatDashboard(): ExecutiveDashboardConfig {
  const messages = sampleMessages as Rec[];
  const priorities = countBy(messages, (message) => String(message.priority || "Unspecified"));
  const topics = countBy(messages, (message) => String(message.badge || "Untagged"));
  const senders = countBy(messages, (message) => String(message.senderName || message.sender?.name || "Unknown sender"));
  const unread = messages.filter((message) => Boolean(message.unread)).length;
  const highPriority = messages.filter((message) => /high|urgent/i.test(String(message.priority || ""))).length;
  const withAttachments = messages.filter((message) => Array.isArray(message.attachments) && message.attachments.length > 0).length;
  const attachmentFiles = messages.reduce((total, message) => total + (Array.isArray(message.attachments) ? message.attachments.length : 0), 0);
  const months = groupMonthly(messages, (message) => message.dateLabel);
  const monthLabels = months.map(([month]) => monthLabel(month));
  const monthlyMessages = months.map(([, rows]) => rows.length);
  const monthlyHighPriority = months.map(([, rows]) => rows.filter((message) => /high|urgent/i.test(String(message.priority || ""))).length);

  return {
    id: "chat-exec-dashboard",
    headlineTitle: "Messaging Load, Priority & Response Context",
    headlineSubtitle: "Review unread work, urgent message volume, discussion topics, sender activity, and attachment load.",
    kpis: [
      { id: "ch-total", label: "Message Records", value: messages.length, format: "number", iconName: "orders" },
      { id: "ch-unread", label: "Unread Messages", value: unread, format: "number", detail: `${messages.length ? ((unread / messages.length) * 100).toFixed(1) : 0}% unread in the sample`, iconName: "customers" },
      { id: "ch-priority", label: "High / Urgent Messages", value: highPriority, format: "number", detail: "Priority labels High or Urgent", iconName: "revenue" },
      { id: "ch-attachment-messages", label: "Messages with Attachments", value: withAttachments, format: "number", detail: `${attachmentFiles} files across those messages`, iconName: "inventory" },
      { id: "ch-top-topic", label: "Largest Tagged Topic", value: topics[0]?.[1] ?? 0, format: "number", detail: topics[0]?.[0] ?? "No tagged messages", iconName: "orders" },
    ],
    leadersTitle: "Most Active Senders & Discussion Topics",
    leadersSubtitle: "Use current message counts to identify high-traffic senders and heavily represented topics.",
    leaderboards: [
      {
        id: "ch-senders",
        title: "Most Active Senders",
        format: "number",
        items: senders.slice(0, 8).map(([label, value], index) => ({ id: `ch-sender-${index}`, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
      {
        id: "ch-topics",
        title: "Most Frequent Discussion Topics",
        subtitle: "Topic labels from the message badge field.",
        format: "number",
        items: topics.slice(0, 8).map(([label, value], index) => ({ id: `ch-topic-${index}`, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
      },
    ],
    chartsTitle: "Priority, Topic & Message Activity",
    chartsSubtitle: "The message records do not include a channel field, so this view does not report channel adoption.",
    comboCharts: [
      {
        id: "ch-monthly-messages",
        title: "Monthly Message Volume & High-Priority Messages",
        subtitle: "Bars show message records by dateLabel month; line shows High / Urgent records in each cohort.",
        categories: monthLabels,
        bars: [{ id: "messages", label: "Message records", values: monthlyMessages, valueFormat: "number", color: "#17563d" }],
        lines: [{ id: "priority", label: "High / Urgent", values: monthlyHighPriority, valueFormat: "number", color: "#d97706" }],
        lineAxis: { min: 0, max: Math.max(...monthlyMessages, 1) * 1.15, label: "Message records" },
        height: 330,
        labels: makeExecChartLabels("Monthly message volume and priority"),
      },
    ],
    donutCharts: [
      {
        id: "ch-topic-mix",
        title: "Messages by Tagged Topic",
        segments: topics.map(([label, value], index) => ({ id: label, label, value, color: EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(messages.length),
        centerLabel: "Messages",
        height: 300,
        labels: makeExecChartLabels("Message topics"),
      },
    ],
    pieCharts: [
      {
        id: "ch-priority-mix",
        title: "Messages by Priority",
        segments: priorities.map(([label, value], index) => ({ id: label, label, value, color: /high|urgent/i.test(label) ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Message priority mix"),
      },
    ],
  };
}

/* 10. SUPPORT / CONTACT US */
export function buildSupportDashboard(): ExecutiveDashboardConfig {
  const tickets = (serverSupportTicketsData as Rec[]).filter((ticket) => !ticket.isDeleted);
  const statuses = countBy(tickets, (ticket) => String(ticket.state || "Unknown"));
  const resolved = tickets.filter((ticket) => /resolved|closed/i.test(String(ticket.state || "")));
  const unresolved = tickets.filter((ticket) => !/resolved|closed/i.test(String(ticket.state || "")));
  const totalReplies = tickets.reduce((total, ticket) => total + (Number(ticket.comments) || 0), 0);
  const averageReplies = tickets.length ? totalReplies / tickets.length : 0;
  const averageUpdateDelayDays = tickets.length
    ? tickets.reduce((total, ticket) => {
        const createdAt = new Date(String(ticket.createdAt || "")).getTime();
        const updatedAt = new Date(String(ticket.updatedAt || "")).getTime();
        return total + (Number.isNaN(createdAt) || Number.isNaN(updatedAt) ? 0 : Math.max(0, updatedAt - createdAt) / 86_400_000);
      }, 0) / tickets.length
    : 0;
  const unresolvedWithReplies = [...unresolved].sort((a, b) => Number(b.comments) - Number(a.comments)).slice(0, 8);
  const highestReplyCounts = [...tickets].sort((a, b) => Number(b.comments) - Number(a.comments)).slice(0, 8);
  const months = groupMonthly(tickets, (ticket) => ticket.createdAt);
  const monthLabels = months.map(([month]) => monthLabel(month));
  const monthlyTickets = months.map(([, rows]) => rows.length);
  const monthlyResolved = months.map(([, rows]) => rows.filter((ticket) => /resolved|closed/i.test(String(ticket.state || ""))).length);
  const resolutionRate = tickets.length ? (resolved.length / tickets.length) * 100 : 0;

  return {
    id: "support-exec-dashboard",
    headlineTitle: "Support Backlog, Resolution & Conversation Load",
    headlineSubtitle: "Track current queue state, resolved share, reply volume, and the age of the latest recorded ticket update.",
    kpis: [
      { id: "sup-total", label: "Ticket Records", value: tickets.length, format: "number", iconName: "orders" },
      { id: "sup-unresolved", label: "Unresolved Backlog", value: unresolved.length, format: "number", detail: `${statuses.find(([state]) => state === "Waiting")?.[1] ?? 0} waiting · ${statuses.find(([state]) => state === "In Progress")?.[1] ?? 0} in progress`, iconName: "customers" },
      { id: "sup-resolved", label: "Resolved Tickets", value: resolved.length, format: "number", detail: `${resolutionRate.toFixed(1)}% of ticket records`, iconName: "orders" },
      { id: "sup-replies", label: "Recorded Thread Replies", value: totalReplies, format: "number", detail: `${averageReplies.toFixed(1)} replies per ticket on average`, iconName: "revenue" },
      { id: "sup-updated", label: "Avg. Create-to-Last-Update", value: money(averageUpdateDelayDays), format: "number", suffix: " days", detail: "This is not a first-response or resolution SLA", iconName: "inventory" },
    ],
    leadersTitle: "High-Engagement & Unresolved Tickets",
    leadersSubtitle: "Use reply counts to prioritize complex conversations; the fixture does not include priority or SLA fields.",
    leaderboards: [
      {
        id: "sup-unresolved-replies",
        title: "Unresolved Tickets with Most Replies",
        subtitle: "Tickets in Open, In Progress, or Waiting states.",
        format: "number",
        items: unresolvedWithReplies.map((ticket, index) => ({
          id: `sup-unresolved-${index}`,
          label: `${ticket.number || `Ticket ${ticket.ticketId}`} · ${ticket.title}`,
          value: Number(ticket.comments) || 0,
          detail: `${ticket.state} · last updated ${new Date(ticket.updatedAt).toLocaleDateString("en-US", { timeZone: "UTC" })}`,
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
      {
        id: "sup-most-replies",
        title: "Tickets with Highest Reply Count",
        subtitle: "Complex threads may need a review for recurring issue patterns.",
        format: "number",
        items: highestReplyCounts.map((ticket, index) => ({
          id: `sup-replies-${index}`,
          label: `${ticket.number || `Ticket ${ticket.ticketId}`} · ${ticket.title}`,
          value: Number(ticket.comments) || 0,
          detail: String(ticket.state || "Unknown state"),
          color: EXEC_PALETTE[index % EXEC_PALETTE.length],
        })),
      },
    ],
    chartsTitle: "Queue State & Ticket Creation Cohorts",
    chartsSubtitle: "The data has createdAt, updatedAt, state, and numeric comment counts, but no first response time, priority, or SLA outcome.",
    comboCharts: [
      {
        id: "sup-monthly-cohorts",
        title: "Monthly Ticket Creation & Current Resolved State",
        subtitle: "Bars show tickets created in each month; line shows how many of those records are currently resolved.",
        categories: monthLabels,
        bars: [{ id: "created", label: "Tickets created", values: monthlyTickets, valueFormat: "number", color: "#17563d" }],
        lines: [{ id: "resolved", label: "Currently resolved", values: monthlyResolved, valueFormat: "number", color: "#2b6cb0" }],
        lineAxis: { min: 0, max: Math.max(...monthlyTickets, 1) * 1.15, label: "Ticket records" },
        height: 340,
        labels: makeExecChartLabels("Monthly support ticket cohorts"),
      },
    ],
    horizontalBarCharts: [
      {
        id: "sup-status-counts",
        title: "Current Queue by Status",
        categories: statuses.map(([label]) => label),
        series: [{ id: "tickets", label: "Tickets", data: statuses.map(([, value]) => value), color: "#267355" }],
        valueFormat: "number",
        height: 300,
        labels: makeExecChartLabels("Support queue status"),
      },
    ],
    donutCharts: [
      {
        id: "sup-state-mix",
        title: "Ticket Status Mix",
        segments: statuses.map(([label, value], index) => ({ id: label, label, value, color: /waiting|open|progress/i.test(label) ? (label === "Waiting" ? "#d97706" : EXEC_PALETTE[index % EXEC_PALETTE.length]) : EXEC_PALETTE[index % EXEC_PALETTE.length] })),
        valueFormat: "number",
        centerValue: String(unresolved.length),
        centerLabel: "Unresolved",
        height: 300,
        labels: makeExecChartLabels("Support ticket status mix"),
      },
    ],
    gauge: {
      id: "sup-resolution-share",
      title: "Resolved Share of Ticket Records",
      value: Number(resolutionRate.toFixed(1)),
      min: 0,
      max: 100,
      format: "percent",
      status: `${resolved.length} of ${tickets.length} records resolved`,
      detail: "Current state mix only; not an SLA attainment score.",
    },
  };
}
