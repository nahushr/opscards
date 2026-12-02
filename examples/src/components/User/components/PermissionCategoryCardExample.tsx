import { PermissionCategoryCard } from "@simplishelf/opscards";
import { samplePermissionCategories } from "../data";

export default function PermissionCategoryCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <PermissionCategoryCard categories={samplePermissionCategories} />
    </div>
  );
}
