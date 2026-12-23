import { useMemo, useState } from "react";
import { OpsText, PermissionCategoryCard } from "@simplishelf/opscards";
import { permissionCategoryCardProps } from "../data";

export default function PermissionCategoryCardExample() {
  const categories = "categories" in permissionCategoryCardProps && permissionCategoryCardProps.categories
    ? permissionCategoryCardProps.categories
    : [];

  const initialSelected = useMemo(() => {
    const selected = new Set<string>();
    categories.forEach((cat) => {
      cat.permissions.forEach((perm) => {
        if (perm.enabled !== false) selected.add(perm.code ?? perm.id ?? perm.name);
      });
    });
    return selected;
  }, [categories]);

  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(initialSelected);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, width: "100%" }}>
      <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
          View mode
        </OpsText>
        <PermissionCategoryCard {...permissionCategoryCardProps} />
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
          Edit mode
        </OpsText>
        <PermissionCategoryCard
          categories={categories}
          editable
          selectedCodes={selectedCodes}
          onTogglePermission={(code) =>
            setSelectedCodes((prev) => {
              const next = new Set(prev);
              if (next.has(code)) next.delete(code);
              else next.add(code);
              return next;
            })
          }
          onSelectAllCategory={(codes) =>
            setSelectedCodes((prev) => new Set([...prev, ...codes]))
          }
          onDeselectAllCategory={(codes) =>
            setSelectedCodes((prev) => {
              const next = new Set(prev);
              codes.forEach((code) => next.delete(code));
              return next;
            })
          }
          testId="permission-category-card-edit-example"
        />
      </section>
    </div>
  );
}
