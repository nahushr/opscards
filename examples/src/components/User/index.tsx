import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  UserProfileCard,
  UserGroupCard,
  UserAvatar,
  PermissionCard,
  PermissionCategoryCard,
  OpsStorefrontIdentityGuidance,
} from "@simplishelf/opscards";
import { sampleUser, sampleUserGroup } from "./data";

export const userComponents: ComponentDoc[] = [
  {
    id: "user-profile-card",
    name: "UserProfileCard",
    category: "User",
    description: "Team member identity card displaying verified avatar, corporate role badge, email, direct phone, and access privilege level.",
    tags: ["User Profile", "Team", "Identity"],
    props: [
      { name: "name", type: "string", required: true, description: "Full name of the user." },
      { name: "email", type: "string", required: true, description: "Email address." },
      { name: "role", type: "string", required: true, description: "Role or title (e.g. 'Director of Procurement')." },
      { name: "phone", type: "string", required: false, description: "Direct telephone contact." },
      { name: "status", type: "'active' | 'pending' | 'suspended'", required: false, default: "'active'", description: "Account status." },
    ],
    code: `import React from "react";
import { UserProfileCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function UserProfileCardExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <UserProfileCard
        name="Elena Rostova"
        role="Director of Global Procurement"
        email="elena.rostova@simplishelf.com"
        phone="+1 416 555 0184"
        status="active"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 420 }}>
        <UserProfileCard
          name={sampleUser.name}
          role={sampleUser.role}
          email={sampleUser.email}
          phone={sampleUser.phone}
          status={sampleUser.status}
        />
      </div>
    ),
  },
  {
    id: "user-group-card",
    name: "UserGroupCard",
    category: "User",
    description: "Security role group card summarizing active member counts, assigned permissions, and privilege scope.",
    tags: ["Security", "Roles", "Permissions"],
    props: [
      { name: "name", type: "string", required: true, description: "Role group name." },
      { name: "description", type: "string", required: false, description: "Purpose and authority scope." },
      { name: "memberCount", type: "number", required: true, description: "Active users in group." },
      { name: "permissionsCount", type: "number", required: true, description: "Number of assigned permissions." },
      { name: "code", type: "string", required: false, description: "Internal role identifier." },
    ],
    code: `import React from "react";
import { UserGroupCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function UserGroupCardExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <UserGroupCard
        name="Warehouse Dispatch Leads"
        description="Shift managers with authority to release line-haul carrier tenders."
        memberCount={8}
        permissionsCount={14}
        code="GRP-DISPATCH-LEAD"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 420 }}>
        <UserGroupCard
          name={sampleUserGroup.name}
          description={sampleUserGroup.description}
          memberCount={sampleUserGroup.memberCount}
          permissionsCount={sampleUserGroup.permissionsCount}
          code={sampleUserGroup.code}
        />
      </div>
    ),
  },
  {
    id: "user-avatar",
    name: "UserAvatar",
    category: "User",
    description: "Dynamic circular/rounded user avatar displaying user photos or computed two-letter initials with auto color-palette hashing.",
    tags: ["Avatar", "Initials", "User Photo"],
    props: [
      { name: "name", type: "string", required: false, description: "Full name used to derive initials." },
      { name: "src", type: "string", required: false, description: "Image photo URL." },
      { name: "size", type: "number", required: false, default: "40", description: "Diameter in pixels." },
      { name: "status", type: "'online' | 'offline' | 'busy' | 'away'", required: false, description: "Presence dot badge." },
    ],
    code: `import React from "react";
import { UserAvatar } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function UserAvatarExample() {
  return (
    <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
      <UserAvatar name="Elena Rostova" size={48} status="online" />
      <UserAvatar name="Marcus Vance" size={48} status="away" />
      <UserAvatar name="Sarah Jenkins" size={48} status="busy" />
      <UserAvatar size={48} />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
        <UserAvatar name="Elena Rostova" size={48} status="online" />
        <UserAvatar name="Marcus Vance" size={48} status="away" />
        <UserAvatar name="Sarah Jenkins" size={48} status="busy" />
        <UserAvatar size={48} />
      </div>
    ),
  },
  {
    id: "permission-card",
    name: "PermissionCard",
    category: "User",
    description: "Fine-grained permission toggle card specifying resource action scopes (Create, Read, Update, Delete, Export).",
    tags: ["Permissions", "RBAC", "Access Control"],
    props: [
      { name: "name", type: "string", required: true, description: "Human readable permission title." },
      { name: "code", type: "string", required: true, description: "Technical permission code." },
      { name: "description", type: "string", required: false, description: "Explains what access is unlocked." },
      { name: "enabled", type: "boolean", required: false, default: "false", description: "Toggle state." },
      { name: "onToggle", type: "(enabled: boolean) => void", required: false, description: "State toggle handler." },
    ],
    code: `import React, { useState } from "react";
import { PermissionCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function PermissionCardExample() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div style={{ maxWidth: 440 }}>
      <PermissionCard
        name="Carrier Booking & Freight Tendering"
        code="SHIPPING_CARRIER_TENDER"
        description="Grants permission to commit freight tenders and authorize billing charges."
        enabled={enabled}
        onToggle={(val) => setEnabled(val)}
      />
    </div>
  );
}`,
    render: function RenderPermissionCard() {
      const [enabled, setEnabled] = useState(true);
      return (
        <div style={{ maxWidth: 440 }}>
          <PermissionCard
            name="Carrier Booking & Freight Tendering"
            code="SHIPPING_CARRIER_TENDER"
            description="Grants permission to commit freight tenders and authorize billing charges."
            enabled={enabled}
            onToggle={(val) => setEnabled(val)}
          />
        </div>
      );
    },
  },
  {
    id: "permission-category-card",
    name: "PermissionCategoryCard",
    category: "User",
    description: "Grouped permission accordion grouping multiple related permission rules with bulk 'Select All' toggle.",
    tags: ["RBAC", "Permission Matrix", "Accordion"],
    props: [
      { name: "category", type: "string", required: true, description: "Category title." },
      { name: "description", type: "string", required: false, description: "Category scope summary." },
      { name: "permissions", type: "any[]", required: true, description: "List of permission objects." },
    ],
    code: `import React from "react";
import { PermissionCategoryCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const perms = [
  { code: "PURCHASE_ORDER_CREATE", name: "Create Purchase Orders", enabled: true },
  { code: "PURCHASE_ORDER_APPROVE", name: "Approve Over-Limit Orders", enabled: false },
  { code: "PURCHASE_ORDER_EXPORT", name: "Export Invoices & CSV", enabled: true },
];

export default function PermissionCategoryCardExample() {
  return (
    <div style={{ maxWidth: 480 }}>
      <PermissionCategoryCard
        category="Purchase Orders & Procurement"
        description="Controls access to PO generation, line item revisions, and financial authorization."
        permissions={perms}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 480 }}>
        <PermissionCategoryCard
          category="Purchase Orders & Procurement"
          description="Controls access to PO generation, line item revisions, and financial authorization."
          permissions={[
            { code: "PURCHASE_ORDER_CREATE", name: "Create Purchase Orders", enabled: true },
            { code: "PURCHASE_ORDER_APPROVE", name: "Approve Over-Limit Orders", enabled: false },
            { code: "PURCHASE_ORDER_EXPORT", name: "Export Invoices & CSV", enabled: true },
          ]}
        />
      </div>
    ),
  },
  {
    id: "ops-storefront-identity-guidance",
    name: "OpsStorefrontIdentityGuidance",
    category: "User",
    description: "Guidance banner card walking users through authentication, Google OAuth setup, and session security.",
    tags: ["OAuth", "Identity", "Guidance"],
    props: [
      { name: "title", type: "string", required: false, description: "Banner headline." },
      { name: "description", type: "string", required: false, description: "Detailed configuration instructions." },
      { name: "onConfigure", type: "() => void", required: false, description: "Configuration trigger callback." },
    ],
    code: `import React from "react";
import { OpsStorefrontIdentityGuidance } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function IdentityGuidanceExample() {
  return (
    <div style={{ maxWidth: 500 }}>
      <OpsStorefrontIdentityGuidance
        title="Storefront Customer Authentication"
        description="Enable customer accounts, passwordless login, and Google OAuth single sign-on."
        onConfigure={() => alert("Open Auth Settings")}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 500 }}>
        <OpsStorefrontIdentityGuidance
          title="Storefront Customer Authentication"
          description="Enable customer accounts, passwordless login, and Google OAuth single sign-on."
          onConfigure={() => alert("Open Auth Settings")}
        />
      </div>
    ),
  },
];

export const userCategory: FeatureGroup = {
  id: "User",
  name: "User & Identity",
  icon: "users",
  badge: "6 Cards",
  description: "User profiles, security roles, permission matrices, avatar generators, and authentication guidance.",
  components: userComponents,
};
