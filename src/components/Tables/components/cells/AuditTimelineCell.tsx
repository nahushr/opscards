import Tooltip from "@mui/material/Tooltip";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import UpdateOutlinedIcon from "@mui/icons-material/UpdateOutlined";

export interface AuditTimelineEntry {
  label: string;
  value?: string | null;
  tooltip?: string;
}

export interface AuditTimelineCellValue {
  entries?: readonly AuditTimelineEntry[];
}

export interface AuditTimelineCellProps {
  value?: AuditTimelineCellValue | null;
  emptyText: string;
  testId?: string;
}

/** A compact, tooltip-backed created/updated timeline for audit columns. */
export default function AuditTimelineCell({
  value,
  emptyText,
  testId = "audit-timeline-cell",
}: Readonly<AuditTimelineCellProps>) {
  const entries = value?.entries?.filter((entry) => entry.value?.trim()) ?? [];

  if (!entries.length) {
    return <span className="tw:text-sm tw:text-slate-400" data-test-id={testId}>{emptyText}</span>;
  }

  return (
    <div className="tw:flex tw:h-full tw:w-full tw:min-w-0 tw:flex-col tw:justify-center tw:gap-1.5 tw:py-1.5" data-test-id={testId}>
      {entries.map((entry, index) => {
        const Icon = index === 0 ? EventOutlinedIcon : UpdateOutlinedIcon;
        return (
          <Tooltip key={`${entry.label}-${entry.value}`} title={entry.tooltip ?? `${entry.label}: ${entry.value}`} placement="top-start" arrow>
            <div className="tw:flex tw:min-w-0 tw:items-center tw:gap-1.5">
              <Icon className="tw:h-4 tw:w-4 tw:shrink-0 tw:text-cyan-700" fontSize="small" aria-hidden="true" />
              <span className="tw:shrink-0 tw:text-[11px] tw:font-semibold tw:uppercase tw:tracking-wide tw:text-slate-500">{entry.label}</span>
              <span className="tw:min-w-0 tw:truncate tw:text-xs tw:font-medium tw:text-slate-700">{entry.value}</span>
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
}
