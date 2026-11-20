import React from "react";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  AddressCard,
  UserProfileCard,
  UserGroupCard,
  PermissionCard,
  PermissionCategoryCard,
  OpsStorefrontIdentityGuidance,
  LoginOpsCard,
  GridUserDetailsCell,
  GridAuditCell,
  GridShippingAddressCell,
} from "@simplishelf/opscards";
import { sampleLoginCard, sampleUser, sampleUserGroup, sampleGridUser, sampleGridAudit, sampleGridShippingAddress } from "./data";

const profileFieldLayout = {
  firstName: { row: 1, column: 1 },
  lastName: { row: 1, column: 2 },
  email: { row: 1, column: 3 },
  phone: { row: 1, column: 4 },
  dateOfBirth: { row: 2, column: 1 },
  role: { row: 2, column: 2 },
} as const;

const profileCustomFields = [
  { id: "employee-id", title: "Employee ID", data: "EMP-2048", icon: <BadgeOutlined fontSize="small" />, row: 2, column: 3 },
  { id: "regional-contact", title: "Regional contact", data: "+1 512 555 0190", type: "phone" as const, defaultCountry: "US", icon: <PhoneOutlined fontSize="small" />, row: 2, column: 4 },
];

const samplePermissions = [
  {
    code: "CATALOG_PRODUCT_READ",
    name: "View product catalog",
    description: "Browse product records, variants, and availability across assigned locations.",
    enabled: true,
  },
  {
    code: "CATALOG_PRODUCT_CREATE",
    name: "Create products",
    description: "Add new products and maintain catalog metadata.",
    enabled: true,
  },
  {
    code: "CATALOG_PRICE_UPDATE",
    name: "Update product pricing",
    description: "Change list prices, discounts, and regional price books.",
    enabled: false,
  },
  {
    code: "INVENTORY_STOCK_ADJUST",
    name: "Adjust inventory stock",
    description: "Record cycle counts and make approved stock corrections.",
    enabled: true,
  },
  {
    code: "PURCHASE_ORDER_APPROVE",
    name: "Approve purchase orders",
    description: "Authorize purchase orders within the assigned approval limit.",
    enabled: false,
  },
  {
    code: "CUSTOMER_DATA_EXPORT",
    name: "Export customer data",
    description: "Download customer records and contact details for reporting.",
    enabled: false,
  },
];

const samplePermissionCategories = [
  {
    category: "Catalog & Inventory",
    permissions: [
      { code: "CATALOG_PRODUCT_READ", name: "View product catalog", description: "Browse product records, variants, and location availability." },
      { code: "CATALOG_PRODUCT_CREATE", name: "Create products", description: "Add products and maintain catalog details." },
      { code: "INVENTORY_STOCK_ADJUST", name: "Adjust inventory stock", description: "Record cycle counts and approved stock corrections." },
    ],
  },
  {
    category: "Order & Fulfillment",
    permissions: [
      { code: "ORDER_READ", name: "View orders", description: "Review storefront and purchase orders." },
      { code: "ORDER_ALLOCATE", name: "Allocate inventory", description: "Reserve stock for order fulfillment." },
      { code: "SHIPMENT_RELEASE", name: "Release shipments", description: "Confirm packed shipments for carrier pickup." },
    ],
  },
  {
    category: "Customer & CRM",
    permissions: [
      { code: "CUSTOMER_READ", name: "View customer profiles", description: "Review customer contact and account details." },
      { code: "CUSTOMER_UPDATE", name: "Update customer records", description: "Maintain customer contact preferences and notes." },
      { code: "CUSTOMER_DATA_EXPORT", name: "Export customer data", description: "Download customer records for approved reporting." },
    ],
  },
];

export const userComponents: ComponentDoc[] = [
  {
    id: "login-ops-card",
    name: "LoginOpsCard",
    category: "User",
    description: "Responsive sign-in card with PolyForm email, password, remember-me, and submit controls.",
    tags: ["Login", "Authentication", "Identity"],
    props: [
      { name: "logo / tagline", type: "ReactNode", required: false, description: "Optional brand mark and supporting line shown above the form." },
      { name: "title / subtitle", type: "ReactNode", required: false, description: "Sign-in heading and supporting copy." },
      { name: "email / password", type: "string", required: false, description: "Optional controlled field values. Without them, the card manages its own field state." },
      { name: "defaultEmail / defaultPassword", type: "string", required: false, description: "Initial values when the corresponding field is uncontrolled." },
      { name: "rememberMe / defaultRememberMe", type: "boolean", required: false, description: "Current or initial remember-me selection." },
      { name: "onEmailChange / onPasswordChange", type: "(value: string) => void", required: false, description: "Optional field change callbacks." },
      { name: "onRememberMeChange", type: "(checked: boolean) => void", required: false, description: "Optional remember-me callback." },
      { name: "onSubmit", type: "FormEventHandler<HTMLFormElement>", required: false, description: "Submit handler called after browser required/email validation." },
      { name: "onForgotPassword", type: "() => void", required: false, description: "Displays the forgot-password link and handles its click." },
      { name: "emailError / passwordError", type: "string", required: false, description: "Optional application validation messages." },
      { name: "isSubmitting / formFooter", type: "boolean / ReactNode", required: false, description: "Disables controls while submitting and optionally renders supporting form content." },
    ],
    code: `import { LoginOpsCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function LoginExample() {
  return (
    <LoginOpsCard
      logo={<img src="${sampleLoginCard.logoSrc}" alt="SimpliShelf" />}
      tagline="${sampleLoginCard.tagline}"
      title="${sampleLoginCard.title}"
      subtitle="${sampleLoginCard.subtitle}"
      defaultEmail="${sampleLoginCard.email}"
      defaultRememberMe
      onSubmit={(event) => event.preventDefault()}
      onForgotPassword={() => {}}
    />
  );
}`,
    render: () => (
      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <LoginOpsCard
          logo={<img src={sampleLoginCard.logoSrc} alt="SimpliShelf" />}
          tagline={sampleLoginCard.tagline}
          title={sampleLoginCard.title}
          subtitle={sampleLoginCard.subtitle}
          defaultEmail={sampleLoginCard.email}
          defaultRememberMe
          onSubmit={(event) => event.preventDefault()}
          onForgotPassword={() => {}}
        />
      </div>
    ),
  },
  {
    id: "user-profile-card",
    name: "UserProfileCard",
    category: "User",
    description: "A responsive team profile with optional contact facts, configurable custom fields, and saved addresses.",
    tags: ["User Profile", "Team", "Identity"],
    props: [
      { name: "firstName / lastName", type: "string", required: false, description: "Optional name fields; missing detail tiles are omitted." },
      { name: "email / phone", type: "string", required: false, description: "Optional contact details with email and international phone links." },
      { name: "role", type: "string", required: false, description: "Optional team role; its detail tile is omitted when not provided." },
      { name: "dateOfBirth", type: "Date | string", required: false, description: "Optional date of birth, formatted for display." },
      { name: "addresses", type: "AddressCardData[]", required: false, description: "Optional saved address cards that wrap into rows up to their maximum width." },
      { name: "customFields", type: "UserProfileCardCustomField[]", required: false, description: "Custom detail cards appended after Role; supports text, email, link, and international phone values with icons and grid placement." },
      { name: "fieldLayout", type: "Record<UserProfileCardFieldId, { row?, column?, columnSpan? }>", required: false, description: "Optional row and column placement for built-in detail cards." },
      { name: "columns", type: "number", required: false, description: "Optional desktop column count; fields stack into one column on mobile." },
      { name: "profilePicture", type: "string", required: false, description: "Optional profile image URL." },
      { name: "title / subtitle", type: "string", required: false, description: "Optional profile heading and supporting text." },
    ],
    code: `import React from "react";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import { UserProfileCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function UserProfileCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <UserProfileCard
        firstName="Elena"
        lastName="Rostova"
        role="Director of Global Procurement"
        email="elena.rostova@simplishelf.com"
        phone="+1 416 555 0184"
        dateOfBirth="1989-07-16"
        columns={4}
        fieldLayout={{
          firstName: { row: 1, column: 1 },
          lastName: { row: 1, column: 2 },
          email: { row: 1, column: 3 },
          phone: { row: 1, column: 4 },
          dateOfBirth: { row: 2, column: 1 },
          role: { row: 2, column: 2 },
        }}
        customFields={[
          { id: "employee-id", title: "Employee ID", data: "EMP-2048", icon: <BadgeOutlined fontSize="small" />, row: 2, column: 3 },
          { id: "regional-contact", title: "Regional contact", data: "+1 512 555 0190", type: "phone", defaultCountry: "US", icon: <PhoneOutlined fontSize="small" />, row: 2, column: 4 },
        ]}
        addresses={[{
          type: "Head office",
          primary: true,
          recipient: "Elena Rostova",
          streetAddress: "120 King Street West, Suite 1800",
          city: "Toronto",
          state: "ON",
          postalCode: "M5H 1J9",
          country: "Canada",
        }, {
          type: "Billing address",
          recipient: "Elena Rostova",
          streetAddress: "80 Coleman Street",
          city: "London",
          postalCode: "EC2R 5BJ",
          country: "United Kingdom",
          email: "elena.rostova@simplishelf.com",
          phone: "+44 20 7946 0958",
        }, {
          type: "Returns warehouse",
          recipient: "SimpliShelf Returns Team",
          streetAddress: "18 Marina Gardens Drive",
          city: "Singapore",
          postalCode: "018953",
          country: "Singapore",
          phone: "+65 6123 4567",
        }]}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <UserProfileCard
          firstName={sampleUser.firstName}
          lastName={sampleUser.lastName}
          role={sampleUser.role}
          email={sampleUser.email}
          phone={sampleUser.phone}
          dateOfBirth={sampleUser.dateOfBirth}
          columns={4}
          fieldLayout={profileFieldLayout}
          customFields={profileCustomFields}
          addresses={sampleUser.addresses}
        />
      </div>
    ),
  },
  {
    id: "address-card",
    name: "AddressCard",
    category: "User",
    description: "A standalone address card with recipient, localized address, and clickable phone and email contacts.",
    tags: ["Address", "Contact", "Location"],
    props: [
      { name: "address", type: "AddressCardData", required: true, description: "Address details including recipient, street lines, locality, country, and optional phone or email." },
      { name: "index", type: "number", required: false, default: 0, description: "Fallback number used when the address has no type label." },
      { name: "className / HTML attributes", type: "string / HTMLAttributes<HTMLElement>", required: false, description: "Optional class and native article attributes." },
    ],
    code: `import React from "react";
import { AddressCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function AddressCardExample() {
  return (
    <div style={{ width: "100%", maxWidth: 520 }}>
      <AddressCard
        address={{
          type: "Head office",
          primary: true,
          recipient: "Elena Rostova",
          streetAddress: "120 King Street West, Suite 1800",
          city: "Toronto",
          state: "ON",
          postalCode: "M5H 1J9",
          country: "Canada",
          email: "elena.rostova@simplishelf.com",
          phone: "+1 416 555 0184",
        }}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%", maxWidth: 520 }}>
        <AddressCard address={sampleUser.addresses[0]} />
      </div>
    ),
  },
  {
    id: "user-group-card",
    name: "UserGroupCard",
    category: "User",
    description: "A team group identity card showing its name, group code, and membership count.",
    tags: ["Security", "Roles", "Membership"],
    props: [
      { name: "name", type: "string", required: true, description: "Role group name." },
      { name: "description", type: "string", required: false, description: "Purpose of this team group." },
      { name: "icon", type: "ReactNode", required: false, description: "Optional leading group icon." },
      { name: "code", type: "string", required: false, description: "Optional internal group identifier." },
      { name: "memberCount", type: "number", required: false, description: "Optional number of members in the group." },
      { name: "metadata", type: "ReactNode", required: false, description: "Optional custom metadata shown in the footer." },
    ],
    code: `import React from "react";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import { UserGroupCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function UserGroupCardExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <UserGroupCard
        name="Warehouse Dispatch Leads"
        code="GRP-DISPATCH-LEAD"
        icon={<GroupsOutlined fontSize="small" />}
        description="Shift managers with authority to release line-haul carrier tenders."
        memberCount={8}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 420 }}>
        <UserGroupCard
          name={sampleUserGroup.name}
          code={sampleUserGroup.code}
          icon={<GroupsOutlined fontSize="small" />}
          description={sampleUserGroup.description}
          memberCount={sampleUserGroup.memberCount}
        />
      </div>
    ),
  },
  {
    id: "permission-card",
    name: "PermissionCard",
    category: "User",
    description: "Permission cards showing enabled and disabled access across catalog, inventory, and purchasing actions.",
    tags: ["Permissions", "RBAC", "Access Control"],
    props: [
      { name: "permissions", type: "PermissionCardPermission[]", required: false, description: "Render multiple permission cards. Each item has code, name, optional description, and optional enabled state." },
      { name: "code / name", type: "string", required: false, description: "Required together for single-card mode; use permissions for a list." },
      { name: "description", type: "string", required: false, description: "Optional explanation shown below a single permission name." },
      { name: "enabled", type: "boolean", required: false, description: "Optional single-card state. True shows Active; false shows Disabled." },
    ],
    code: `import React from "react";
import { PermissionCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const permissions = [
  {
    code: "CATALOG_PRODUCT_READ",
    name: "View product catalog",
    description: "Browse products, variants, and availability.",
    enabled: true,
  },
  {
    code: "CATALOG_PRICE_UPDATE",
    name: "Update product pricing",
    description: "Change prices, discounts, and regional price books.",
    enabled: false,
  },
  {
    code: "INVENTORY_STOCK_ADJUST",
    name: "Adjust inventory stock",
    description: "Record cycle counts and approved stock corrections.",
    enabled: true,
  },
  {
    code: "PURCHASE_ORDER_APPROVE",
    name: "Approve purchase orders",
    description: "Authorize orders within the assigned approval limit.",
    enabled: false,
  },
];

export default function PermissionCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <PermissionCard permissions={permissions} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <PermissionCard permissions={samplePermissions} />
      </div>
    ),
  },
  {
    id: "permission-category-card",
    name: "PermissionCategoryCard",
    category: "User",
    description: "A category grid listing the permissions granted to a user across catalog, fulfillment, and customer workflows.",
    tags: ["RBAC", "Permission Matrix", "Access Control"],
    props: [
      { name: "categories", type: "PermissionCategoryData[]", required: false, description: "Render multiple category panels. Each category contains its label and the permissions granted to this user." },
      { name: "category / permissions", type: "string / PermissionCategoryPermission[]", required: false, description: "Single-category mode; pass the category name and its granted permissions." },
      { name: "description", type: "ReactNode", required: false, description: "Optional summary for the single category, or per category in the categories array." },
    ],
    code: `import React from "react";
import { PermissionCategoryCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const categories = [
  {
    category: "Catalog & Inventory",
    permissions: [
      { code: "CATALOG_PRODUCT_READ", name: "View product catalog", description: "Browse product records and availability." },
      { code: "CATALOG_PRODUCT_CREATE", name: "Create products", description: "Add products and maintain catalog details." },
      { code: "INVENTORY_STOCK_ADJUST", name: "Adjust inventory stock", description: "Record cycle counts and stock corrections." },
    ],
  },
  {
    category: "Order & Fulfillment",
    permissions: [
      { code: "ORDER_READ", name: "View orders", description: "Review storefront and purchase orders." },
      { code: "ORDER_ALLOCATE", name: "Allocate inventory", description: "Reserve stock for fulfillment." },
      { code: "SHIPMENT_RELEASE", name: "Release shipments", description: "Confirm packed shipments for pickup." },
    ],
  },
  {
    category: "Customer & CRM",
    permissions: [
      { code: "CUSTOMER_READ", name: "View customer profiles", description: "Review customer account details." },
      { code: "CUSTOMER_UPDATE", name: "Update customer records", description: "Maintain contact preferences and notes." },
      { code: "CUSTOMER_DATA_EXPORT", name: "Export customer data", description: "Download customer records for reporting." },
    ],
  },
];

export default function PermissionCategoryCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <PermissionCategoryCard categories={categories} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <PermissionCategoryCard categories={samplePermissionCategories} />
      </div>
    ),
  },
  {
    id: "ops-storefront-identity-guidance",
    name: "OpsStorefrontIdentityGuidance",
    category: "User",
    description: "Storefront setup guidance showing its public address and domain availability.",
    tags: ["Storefront", "Domain", "Availability"],
    props: [
      { name: "domain", type: "string", required: true, description: "Storefront address to display." },
      { name: "availability", type: "StorefrontDomainAvailability", required: false, default: "idle", description: "Optional domain availability state." },
      { name: "availableDomain", type: "string", required: false, description: "Optional available address used in the success message." },
      { name: "className / testId", type: "string", required: false, description: "Optional root element class and test identifier." },
    ],
    code: `import React from "react";
import { OpsStorefrontIdentityGuidance } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function IdentityGuidanceExample() {
  return (
    <div style={{ width: "100%" }}>
      <OpsStorefrontIdentityGuidance
        domain="northstar-outfitters.simplishelf.store"
        availability="available"
        availableDomain="northstar-outfitters.simplishelf.store"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <OpsStorefrontIdentityGuidance
          domain="northstar-outfitters.simplishelf.store"
          availability="available"
          availableDomain="northstar-outfitters.simplishelf.store"
        />
      </div>
    ),
  },
  {
    id: "grid-user-details-cell",
    name: "GridUserDetailsCell",
    category: "User",
    description: "User contact and address card or column cell, with an avatar, linked contact details, and address chips. Set card={true} to include an OpsCards card surface.",
    tags: ["User", "Contact", "Avatar", "Addresses", "Card", "Grid Cells"],
    props: [
      { name: "user", type: "GridUserDetailsCellData", required: false, description: "User name, email, phone, avatar, and address fields." },
      { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps the cell in an OpsCard surface with borders, padding, and subtle elevation." },
      { name: "addresses", type: "unknown", required: false, description: "Address object or list, overriding addresses on the user data." },
      { name: "showAvatar", type: "boolean", required: false, default: "true", description: "Shows the user's photo or initials." },
      { name: "showPhone", type: "boolean", required: false, default: "true", description: "Shows a linked, country-aware phone number." },
      { name: "showAddress", type: "boolean", required: false, default: "true", description: "Shows available addresses as the shared GridChip address chips." },
      { name: "emptyText", type: "string", required: false, default: "'—'", description: "Text shown when the user data has no displayable fields." },
    ],
    code: `import React from "react";
import { GridUserDetailsCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const user = ${JSON.stringify(sampleGridUser, null, 2)};

export default function GridUserDetailsCellExample() {
  return (
    <div style={{ width: "min(100%, 620px)" }}>
      <GridUserDetailsCell user={user} card />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 620px)" }}>
        <GridUserDetailsCell user={sampleGridUser} card />
      </div>
    ),
  },
  {
    id: "grid-audit-cell",
    name: "GridAuditCell",
    category: "User",
    description: "Audit card or cell displaying actor identity and formatted timestamp for created, updated, or modified activities. Set card={true} to include an OpsCards card surface.",
    tags: ["Audit", "Created By", "Updated By", "Date Time", "Card", "Grid Cells"],
    props: [
      { name: "actor", type: "GridAuditActor | string", required: false, description: "Name, email, and optional avatar associated with the audited change." },
      { name: "timestamp", type: "string | number | Date", required: false, description: "Timestamp formatted using the selected locale and time zone." },
      { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps the cell in an OpsCard surface with borders, padding, and subtle elevation." },
      { name: "formattedTimestamp", type: "string", required: false, description: "Optional preformatted date label for preserving a host grid's display format." },
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "Locale used for the timestamp." },
      { name: "timeZone", type: "string", required: false, default: "'UTC'", description: "IANA time zone used for the timestamp." },
      { name: "emptyText", type: "string", required: false, default: "'—'", description: "Fallback for a missing actor or timestamp." },
    ],
    code: `import React from "react";
import { GridAuditCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const audit = ${JSON.stringify(sampleGridAudit, null, 2)};

export default function GridAuditCellExample() {
  return (
    <div style={{ width: "min(100%, 560px)" }}>
      <GridAuditCell actor={audit.actor} timestamp={audit.timestamp} card />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 560px)" }}>
        <GridAuditCell actor={sampleGridAudit.actor} timestamp={sampleGridAudit.timestamp} card />
      </div>
    ),
  },
  {
    id: "grid-shipping-address-cell",
    name: "GridShippingAddressCell",
    category: "User",
    description: "Structured international shipping address card or cell with recipient name, linked email, country-aware phone, and street address lines. Set card={true} to include an OpsCards card surface.",
    tags: ["Address", "Shipping", "Contact", "Card", "Grid Cells"],
    props: [
      { name: "data / value", type: "GridShippingAddressData | unknown", required: true, description: "Address object, address list, or preformatted address string." },
      { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps the cell in an OpsCard surface with borders, padding, and subtle elevation." },
      { name: "showContactInfo / showEmptyContactFields", type: "boolean", required: false, default: "true / false", description: "Control recipient contact rows and empty-field placeholders." },
      { name: "emptyText", type: "string", required: false, default: "'—'", description: "Fallback for a missing address." },
    ],
    code: `import React from "react";
import { GridShippingAddressCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const address = ${JSON.stringify(sampleGridShippingAddress, null, 2)};

export default function GridShippingAddressCellExample() {
  return (
    <div style={{ width: "min(100%, 460px)" }}>
      <GridShippingAddressCell data={address} card />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 460px)" }}>
        <GridShippingAddressCell data={sampleGridShippingAddress} card />
      </div>
    ),
  },
];

export const userCategory: FeatureGroup = {
  id: "User",
  name: "User & Identity",
  icon: "users",
  badge: `${userComponents.length} Cards`,
  description: "User profiles, security roles, permission matrices, avatar generators, and authentication guidance.",
  components: userComponents,
};
