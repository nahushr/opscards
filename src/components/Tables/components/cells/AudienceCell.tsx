import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { GridChip } from "../../internal";
import type { SuperDataGridAudienceOptions, SuperDataGridRow } from "../../types";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface AudienceCellProps {
  value: unknown;
  row: SuperDataGridRow;
  options?: SuperDataGridAudienceOptions;
}

/** SuperDataGrid adapter using the dual mode on OpsCards' GridChip. */
export default function AudienceCell({ value, row, options }: Readonly<AudienceCellProps>) {
  const labels = useSuperDataGridLabels().cells.audience;
  const record = typeof value === "object" && value !== null
    ? value as Record<string, unknown>
    : {};
  const users = Number.isFinite(Number(record.users)) ? Number(record.users) : 0;
  const groups = Number.isFinite(Number(record.groups)) ? Number(record.groups) : 0;
  const rowRecord = row as Readonly<Record<string, unknown>>;
  const rowId = rowRecord[options?.rowIdField ?? "id"];
  return (
    <GridChip
      kind="dual"
      segments={[
        { label: labels.users, value: users, color: "#0f766e", icon: <PeopleAltOutlinedIcon /> },
        { label: labels.groups, value: groups, color: "#7c3aed", icon: <GroupsOutlinedIcon /> },
      ]}
      aria-label={labels.ariaTemplate
        .replace("{users}", String(users))
        .replace("{userLabel}", labels.users)
        .replace("{groups}", String(groups))
        .replace("{groupLabel}", labels.groups)}
      testId={rowId == null ? "grid-audience-chip" : `super-data-grid-audience-${String(rowId)}`}
      disabled={!options?.onClick}
      onClick={options?.onClick ? (event) => {
        event.stopPropagation();
        options.onClick?.(rowRecord);
      } : undefined}
    />
  );
}
