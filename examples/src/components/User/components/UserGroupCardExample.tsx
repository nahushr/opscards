import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import { UserGroupCard } from "@simplishelf/opscards";
import { sampleUserGroup } from "../data";

export default function UserGroupCardExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <UserGroupCard
        {...sampleUserGroup}
        icon={<GroupsOutlined fontSize="small" />}
      />
    </div>
  );
}
