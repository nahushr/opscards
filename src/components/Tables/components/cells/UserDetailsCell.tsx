import { GridUserDetailsCell, type GridUserDetailsCellData } from "../../internal";
import type { SuperDataGridPeopleDetailsOptions } from "../../types";

export type UserDetailsRow = GridUserDetailsCellData;

export interface UserDetailsCellProps {
  value?: unknown;
  row?: unknown;
  rowId?: string | number;
  testId?: string;
  showAvatar?: boolean;
  avatarClassName?: string;
  showPhone?: boolean;
  showEmptyFields?: boolean;
  avatarAlt?: string;
  emptyText?: string;
  options?: SuperDataGridPeopleDetailsOptions;
}

/** SuperDataGrid adapter that delegates the user details layout to OpsCards. */
export function UserDetailsCell({
  value,
  row,
  testId = "user-details-cell",
  showAvatar = true,
  avatarClassName,
  showPhone = true,
  showEmptyFields = false,
  avatarAlt,
  emptyText,
  options = {},
}: Readonly<UserDetailsCellProps>) {
  const record = typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
  const addresses = options.showAddress
    ? record?.[options.addressField ?? "addresses"]
    : undefined;

  return (
    <GridUserDetailsCell
      value={value ?? row}
      row={row}
      addresses={addresses}
      addressField={options.addressField}
      addressLabels={options.addressLabels}
      showAddress={options.showAddress ?? true}
      showAvatar={showAvatar}
      avatarClassName={avatarClassName}
      showNameIcon={options.showNameIcon}
      showPhone={showPhone}
      showEmptyFields={showEmptyFields}
      avatarAlt={avatarAlt}
      emptyText={emptyText}
      testId={testId}
    />
  );
}

export default UserDetailsCell;
