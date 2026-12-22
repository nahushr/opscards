import { GridUserAndRoleCell } from "@simplishelf/opscards";
import { mockUserService } from "../../../services";

export default function GridUserAndRoleCellExample(): JSX.Element {
  const sampleUsers = mockUserService.getAllRowsSnapshot().slice(0, 3);
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 460 }}>
      {sampleUsers.map((user) => (
        <div
          key={String(user.id)}
          style={{
            padding: 16,
            borderRadius: 12,
            border: "1px solid #d7e3de",
            background: "#fff",
          }}
        >
          <GridUserAndRoleCell
            value={user.userDetails ?? user}
            row={user}
            roleColor={typeof user.roleColor === "string" ? user.roleColor : undefined}
            showAvatar
            testId={`grid-user-and-role-cell-example-${String(user.id)}`}
          />
        </div>
      ))}
    </div>
  );
}
