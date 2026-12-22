import { PermissionDetailsCell } from "@simplishelf/opscards";
import { mockPermissionService } from "../../../services";

export default function PermissionDetailsCellExample(): JSX.Element {
  const samplePermissions = mockPermissionService.getAllRowsSnapshot().slice(0, 4);
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 680 }}>
      {samplePermissions.map((perm) => (
        <div
          key={String(perm.id)}
          style={{
            padding: "8px 16px",
            borderRadius: 12,
            border: "1px solid #d5e2dd",
            background: "#fff",
          }}
        >
          <PermissionDetailsCell
            name={String(perm.permissionName)}
            code={String(perm.permissionCode)}
            category={String(perm.category)}
            description={String(perm.description)}
            testId={`permission-details-cell-example-${String(perm.id)}`}
          />
        </div>
      ))}
    </div>
  );
}
