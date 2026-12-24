import { createElement } from "react";
import type { SupportQueueOverviewCardProps } from "@simplishelf/opscards";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import SentimentSatisfiedAltOutlinedIcon from "@mui/icons-material/SentimentSatisfiedAltOutlined";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const supportQueueOverviewProps: SupportQueueOverviewCardProps = {
  data: {
    title: "Support queue health",
    subtitle: "Ticket volume, response targets, and customer experience at a glance.",
    updatedAt: "2026-12-17T10:15:00-06:00",
    serviceHealth: "All channels operational",
    metrics: [
      { id: "open", label: "Open tickets", value: 42, detail: "18 assigned · 24 unassigned", tone: "blue", icon: createElement(ConfirmationNumberOutlinedIcon, { fontSize: "small" }) },
      { id: "response", label: "First response SLA", value: "94.8%", detail: "Target 90% · last 7 days", tone: "green", progress: 94.8, icon: createElement(ScheduleOutlinedIcon, { fontSize: "small" }) },
      { id: "risk", label: "SLA at risk", value: 6, detail: "Due within the next hour", tone: "amber", icon: createElement(WarningAmberOutlinedIcon, { fontSize: "small" }) },
      { id: "csat", label: "Customer satisfaction", value: "4.8 / 5", detail: "126 recent responses", tone: "green", progress: 96, icon: createElement(SentimentSatisfiedAltOutlinedIcon, { fontSize: "small" }) },
    ],
  },
  testId: "support-queue-overview-example",
  onMetricClick: (metric) => logToShowcaseConsole(`[SupportQueueOverviewCard] metric click: ${metric.id}`),
};
