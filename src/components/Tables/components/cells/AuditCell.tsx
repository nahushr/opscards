import { GridAuditCell } from "../../internal";
import {
  formatAuditTimestamp,
  getAuditPeopleDetailsParts,
  getAuditTimestamp,
} from "../../utils/commonCellData";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface AuditCellProps {
  value: unknown;
  row: unknown;
  field: string;
  showAvatar?: boolean;
}

export default function AuditCell({ value, row, field, showAvatar }: Readonly<AuditCellProps>) {
  const emptyText = useSuperDataGridLabels().cells.emptyValue;
  const timestamp = getAuditTimestamp(value, row, field);
  const actor = getAuditPeopleDetailsParts(value, row, field);

  return (
    <GridAuditCell
      showAvatar={showAvatar}
      actor={actor}
      timestamp={timestamp instanceof Date || typeof timestamp === "string" || typeof timestamp === "number" ? timestamp : undefined}
      formattedTimestamp={formatAuditTimestamp(timestamp, emptyText)}
    />
  );
}
