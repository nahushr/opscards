import { GridChip } from "../../internal";
import type { GridChipAccountStatusLabels } from "../../../Grid/GridChip";

export interface UserAccountStatusRow {
  isDeleted?: boolean | null;
  emailConfirmed?: boolean | null;
  locked?: boolean | null;
  lastLoginAt?: string | Date | null;
}

export interface UserAccountStatusCellProps {
  row: UserAccountStatusRow;
  formattedLastLogin?: string;
  labels: GridChipAccountStatusLabels;
  testId?: string;
}

/** SuperDataGrid adapter using the account-status mode on OpsCards' GridChip. */
export default function UserAccountStatusCell({ row, formattedLastLogin, labels, testId }: Readonly<UserAccountStatusCellProps>) {
  return <GridChip kind="account-status" value={row} accountStatusLabels={labels} formattedLastLogin={formattedLastLogin} testId={testId} />;
}

export { UserAccountStatusCell };
