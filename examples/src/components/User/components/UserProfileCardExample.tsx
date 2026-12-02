import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import { UserProfileCard, type UserProfileCardCustomField } from "@simplishelf/opscards";
import {
  profileCustomFieldRecords,
  profileFieldLayout,
  sampleUser,
  sampleUserProfileCardSubtitle,
  sampleUserProfileCardTitle,
} from "../data";

const customFields: UserProfileCardCustomField[] = [
  { ...profileCustomFieldRecords[0], icon: <BadgeOutlined fontSize="small" /> },
  { ...profileCustomFieldRecords[1], icon: <PhoneOutlined fontSize="small" /> },
];

export default function UserProfileCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <UserProfileCard
        title={sampleUserProfileCardTitle}
        subtitle={sampleUserProfileCardSubtitle}
        firstName={sampleUser.firstName}
        lastName={sampleUser.lastName}
        role={sampleUser.role}
        email={sampleUser.email}
        phone={sampleUser.phone}
        dateOfBirth={sampleUser.dateOfBirth}
        columns={4}
        fieldLayout={profileFieldLayout}
        customFields={customFields}
        addresses={sampleUser.addresses}
      />
    </div>
  );
}
