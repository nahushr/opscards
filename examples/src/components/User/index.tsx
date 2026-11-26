import React, { useState } from "react";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import type { CountryCode } from "libphonenumber-js";
import { AppButton } from "@simplishelf/polyform/mui";
import { PhoneInput, SelectInput, TextFieldInput } from "@simplishelf/polyform";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  UserProfileCard,
  AddEditUser,
  AddEditUserGroup,
  UserGroupCard,
  PermissionCard,
  PermissionCategoryCard,
  StorefrontAddressBookCard,
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  LoginOpsCard,
  GridUserDetailsCell,
  GridAuditCell,
  GridShippingAddressCell,
  type StorefrontAddressBookCardData,
  type UserGroupCardLabels,
  type PermissionCategoryCardLabels,
} from "@simplishelf/opscards";
import { userFormTestData, userGroupFormTestData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../utils/showcaseLogger";
import {
  sampleLoginCard,
  sampleUser,
  sampleUserGroup,
  sampleUserGroupLabels,
  samplePermissionCategoryLabels,
  sampleGridUser,
  sampleGridAudit,
  sampleGridShippingAddress,
  sampleGridShippingAddressLabels,
  sampleGridUserAddressLabels,
  sampleUserProfileCardLabels,
  sampleUserProfileCardTitle,
  sampleUserProfileCardSubtitle,
  sampleStorefrontAddresses,
  sampleStorefrontAddressBookLabels,
  storefrontCountries,
} from "./data";

const profileFieldLayout = {
  firstName: { row: 1, column: 1 },
  lastName: { row: 1, column: 2 },
  email: { row: 1, column: 3 },
  phone: { row: 1, column: 4 },
  dateOfBirth: { row: 2, column: 1 },
  role: { row: 2, column: 2 },
} as const;

const profileCustomFieldRecords = [
  { id: "employee-id", title: "Employee ID", data: "EMP-2048", row: 2, column: 3 },
  { id: "regional-contact", title: "Regional contact", data: "+1 512 555 0190", type: "phone" as const, defaultCountry: "US", row: 2, column: 4 },
];
const profileCustomFields = [
  { ...profileCustomFieldRecords[0], icon: <BadgeOutlined fontSize="small" /> },
  { ...profileCustomFieldRecords[1], icon: <PhoneOutlined fontSize="small" /> },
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

const samplePermissionLabels = {
  enabled: "Active",
  disabled: "Disabled",
};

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
    category: "Order & Shipments",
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

function StorefrontAddressBookDemo(): JSX.Element {
  const [addresses, setAddresses] = useState<StorefrontAddressBookCardData[]>([...sampleStorefrontAddresses]);
  const [draft, setDraft] = useState<StorefrontAddressBookCardData | null>(null);

  const updateDraft = <K extends keyof StorefrontAddressBookCardData,>(
    field: K,
    value: StorefrontAddressBookCardData[K],
  ): void => {
    setDraft((current) => current ? { ...current, [field]: value } : current);
  };

  const saveAddress = (): void => {
    if (!draft) return;
    setAddresses((current) => current.map((address) => address.addressId === draft.addressId ? draft : address));
    setDraft(null);
  };

  const makeDefault = (selected: StorefrontAddressBookCardData): void => {
    setAddresses((current) => current.map((address) => ({
      ...address,
      isPrimary: address.addressId === selected.addressId,
    })));
  };

  return (
    <>
      {addresses.length ? (
        <div style={{ width: "100%" }}>
          <StorefrontAddressBookCard
            addresses={addresses}
            labels={sampleStorefrontAddressBookLabels}
            typeIcon="⌂"
            onOpenContact={(href) => console.log("Open contact:", href)}
            onEdit={(selected) => setDraft({ ...selected })}
            onMakeDefault={makeDefault}
            onRemove={(selected) => setAddresses((current) => current.filter((address) => address.addressId !== selected.addressId))}
          />
        </div>
      ) : (
        <div className="storefront-address-book-empty">
          <strong>No saved addresses</strong>
          <span>Reload the example to restore the international address book.</span>
        </div>
      )}

      <OpsModal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        closeButtonLabel="Close modal"
        title="Edit saved address"
        subtitle={`Update contact and delivery details for ${draft?.addressType ?? "this address"}.`}
        maxWidth="sm"
        fullWidth
      >
        <OpsModalContent dividers>
          <div className="storefront-address-book-form">
            <div className="storefront-address-book-form__section">Recipient & contact</div>
            <TextFieldInput
              label="Recipient name"
              required
              value={draft?.nameOnAddress ?? ""}
              onChange={(event) => updateDraft("nameOnAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Email address"
              value={draft?.emailOnAddress ?? ""}
              onChange={(event) => updateDraft("emailOnAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <PhoneInput
              label="Phone number"
              value={draft?.phoneOnAddress ?? ""}
              defaultCountry={(draft?.countryCode ?? "US") as CountryCode}
              onChange={(value) => {
                const phone = typeof value === "string" ? value : value?.target?.value ?? "";
                updateDraft("phoneOnAddress", phone);
              }}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <div className="storefront-address-book-form__section">Address</div>
            <TextFieldInput
              label="Address line 1"
              required
              value={draft?.streetAddress ?? ""}
              onChange={(event) => updateDraft("streetAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Address line 2"
              value={draft?.streetAddress2 ?? ""}
              onChange={(event) => updateDraft("streetAddress2", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Address line 3"
              value={draft?.streetAddress3 ?? ""}
              onChange={(event) => updateDraft("streetAddress3", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="City"
              required
              value={draft?.city ?? ""}
              onChange={(event) => updateDraft("city", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="State / region"
              value={draft?.state ?? ""}
              onChange={(event) => updateDraft("state", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Postal code"
              value={draft?.postalCode ?? ""}
              onChange={(event) => updateDraft("postalCode", event.target.value)}
              variant="outlined"
            />
            <SelectInput
              label="Country"
              required
              value={draft?.country ?? "United States"}
              onChange={(event) => {
                const selected = storefrontCountries.find((country) => country.name === event.target.value);
                updateDraft("country", selected?.name ?? String(event.target.value));
                updateDraft("countryCode", selected?.code ?? "US");
              }}
              options={storefrontCountries.map((country) => ({
                value: country.name,
                label: `${country.flag} ${country.name}`,
              }))}
              variant="outlined"
            />
          </div>
        </OpsModalContent>
        <OpsModalActions>
          <AppButton
            variant="contained"
            fullWidth
            startIcon={<SaveOutlined />}
            onClick={saveAddress}
            style={{ backgroundColor: "#087d70", color: "#ffffff", minHeight: 42, borderRadius: 9, fontWeight: 700 }}
          >
            Save address
          </AppButton>
        </OpsModalActions>
      </OpsModal>
    </>
  );
}

export const userComponents: ComponentDoc[] = [
  ...identityGridDocs,
  ...identityDetailsDocs,
  {
    id: "add-edit-user",
    name: "AddEditUser",
    category: "User & Identity",
    description: "Create or edit identity records with OpsCards cards and PolyForm sections for profile, address, groups, permissions, and security notes.",
    tags: ["Users", "Identity", "PolyForm", "Access Control"],
    props: [
      { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditUserValues>', required: false, description: "Select create or edit mode and optionally preload the user record." },
      { name: "groupOptions / permissionOptions", type: "string[] / { value: string; label: string }[]", required: false, description: "Replace the default group and permission options with application data." },
      { name: "testData", type: "Partial<AddEditUserValues>", required: false, description: "Payload used by Fill test data." },
      { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives form interaction and submit payloads for host logging." },
      { name: "onSubmit / disabled", type: "function / boolean", required: false, description: "Submit validated values or disable editing." },
    ],
    code: `import { AddEditUser, userFormTestData } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nexport default function UserEditor() {\n  return <AddEditUser testData={userFormTestData} />;\n}`,
    render: () => <AddEditUser testData={userFormTestData} onCustomConsoleLog={logToShowcaseConsole} />,
  },
  {
    id: "add-edit-user-group",
    name: "AddEditUserGroup",
    category: "User & Identity",
    description: "Create or edit identity groups with editable member and permission selections inside OpsCards-owned profile and access cards.",
    tags: ["User Groups", "Identity", "Permissions", "PolyForm"],
    props: [
      { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditUserGroupValues>', required: false, description: "Select create or edit mode and optionally preload a group." },
      { name: "memberOptions / permissionOptions", type: "string[] / { value: string; label: string }[]", required: false, description: "Provide live member and permission choices." },
      { name: "testData", type: "Partial<AddEditUserGroupValues>", required: false, description: "Payload used by Fill test data." },
      { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives form interaction and submit payloads for host logging." },
      { name: "onSubmit / disabled", type: "function / boolean", required: false, description: "Submit the group payload or disable editing." },
    ],
    code: `import { AddEditUserGroup, userGroupFormTestData } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nexport default function UserGroupEditor() {\n  return <AddEditUserGroup testData={userGroupFormTestData} />;\n}`,
    render: () => <AddEditUserGroup testData={userGroupFormTestData} onCustomConsoleLog={logToShowcaseConsole} />,
  },
  {
    id: "login-ops-card",
    name: "LoginOpsCard",
    category: "User",
    description: "Responsive sign-in card with PolyForm email, password, remember-me, and submit controls.",
    tags: ["Login", "Authentication", "Identity"],
    props: [
      { name: "logo / tagline", type: "ReactNode", required: false, description: "Optional brand mark and supporting line shown above the form." },
      { name: "title", type: "ReactNode", required: true, description: "Caller-provided sign-in heading." },
      { name: "subtitle", type: "ReactNode", required: false, description: "Optional caller-provided supporting copy." },
      { name: "emailLabel / passwordLabel", type: "string", required: true, description: "Caller-provided form field labels." },
      { name: "emailPlaceholder / passwordPlaceholder", type: "string", required: true, description: "Caller-provided empty field hints." },
      { name: "rememberMeLabel / submitLabel / submittingLabel", type: "string", required: true, description: "Caller-provided checkbox and button labels for idle and submitting states." },
      { name: "forgotPasswordLabel", type: "string", required: false, description: "Caller-provided link text; required when onForgotPassword is supplied." },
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
      emailLabel="Email address"
      passwordLabel="Password"
      emailPlaceholder="Enter your email"
      passwordPlaceholder="Enter your password"
      rememberMeLabel="Remember me"
      forgotPasswordLabel="Forgot password?"
      submitLabel="Sign in"
      submittingLabel="Signing in…"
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
          emailLabel="Email address"
          passwordLabel="Password"
          emailPlaceholder="Enter your email"
          passwordPlaceholder="Enter your password"
          rememberMeLabel="Remember me"
          forgotPasswordLabel="Forgot password?"
          submitLabel="Sign in"
          submittingLabel="Signing in…"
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
      { name: "addresses", type: "GridShippingAddressData[]", required: false, description: "Optional saved addresses rendered with GridShippingAddressCell in card mode." },
      { name: "customFields", type: "UserProfileCardCustomField[]", required: false, description: "Custom detail cards appended after Role; supports text, email, link, and international phone values with icons and grid placement." },
      { name: "fieldLayout", type: "Record<UserProfileCardFieldId, { row?, column?, columnSpan? }>", required: false, description: "Optional row and column placement for built-in detail cards." },
      { name: "columns", type: "number", required: false, description: "Optional desktop column count; fields stack into one column on mobile." },
      { name: "profilePicture", type: "string", required: false, description: "Optional profile image URL." },
      { name: "title / subtitle", type: "string", required: false, description: "Optional profile heading and supporting text." },
      { name: "labels", type: "UserProfileCardLabels", required: true, description: "Required typed copy for built-in fact labels, the address section and empty state, invalid dates, address titles, nested contact labels, and profile accessibility text." },
    ],
    code: `import React from "react";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import { UserProfileCard, type UserProfileCardCustomField } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const user = ${JSON.stringify(sampleUser, null, 2)};
const title = ${JSON.stringify(sampleUserProfileCardTitle)};
const subtitle = ${JSON.stringify(sampleUserProfileCardSubtitle)};
const labels = ${JSON.stringify(sampleUserProfileCardLabels, null, 2)};
const fieldLayout = ${JSON.stringify(profileFieldLayout, null, 2)};
const customFields: UserProfileCardCustomField[] = [
  { ...${JSON.stringify(profileCustomFieldRecords[0], null, 2)}, icon: <BadgeOutlined fontSize="small" /> },
  { ...${JSON.stringify(profileCustomFieldRecords[1], null, 2)}, icon: <PhoneOutlined fontSize="small" /> },
];

export default function UserProfileCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <UserProfileCard
        title={title}
        subtitle={subtitle}
        labels={labels}
        firstName={user.firstName}
        lastName={user.lastName}
        role={user.role}
        email={user.email}
        phone={user.phone}
        dateOfBirth={user.dateOfBirth}
        columns={4}
        fieldLayout={fieldLayout}
        customFields={customFields}
        addresses={user.addresses}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <UserProfileCard
          title={sampleUserProfileCardTitle}
          subtitle={sampleUserProfileCardSubtitle}
          labels={sampleUserProfileCardLabels}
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
      { name: "labels", type: "UserGroupCardLabels", required: true, description: "Caller-owned member-count template used when metadata is omitted. Supports {count}." },
    ],
    dataSchema: {
      name: "UserGroupCardLabels",
      description: "Display copy for data-derived user-group metadata.",
      fields: [{ name: "memberCountTemplate", type: "string", required: true, description: "Member summary template supporting {count}; used when memberCount is provided and metadata is omitted." }],
    },
    code: `import React from "react";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import { UserGroupCard, type UserGroupCardLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data = ${JSON.stringify(sampleUserGroup, null, 2)};
const labels: UserGroupCardLabels = ${JSON.stringify(sampleUserGroupLabels, null, 2)};

export default function UserGroupCardExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <UserGroupCard {...data} labels={labels} icon={<GroupsOutlined fontSize="small" />} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 420 }}>
        <UserGroupCard
          {...sampleUserGroup}
          labels={sampleUserGroupLabels}
          icon={<GroupsOutlined fontSize="small" />}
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
      { name: "enabled", type: "boolean", required: false, description: "Optional single-card state. Its visible label is chosen from labels.enabled or labels.disabled." },
      { name: "labels", type: "PermissionCardLabels", required: true, description: "Caller-supplied state labels shown for enabled and disabled permission rows." },
    ],
    dataSchema: {
      name: "PermissionCardProps",
      description: "Caller-owned permission records and state copy for single-card or list rendering.",
      typescriptInterface: `export interface PermissionCardPermission {
  id?: string;
  code: string;
  name: string;
  description?: string;
  enabled?: boolean;
}

export interface PermissionCardLabels {
  enabled: string;
  disabled: string;
}

export type PermissionCardProps = {
  labels: PermissionCardLabels;
} & (
  | { permissions: readonly PermissionCardPermission[] }
  | { code: string; name: string; description?: string; enabled?: boolean }
);`,
      fields: [
        { name: "permissions", type: "PermissionCardPermission[]", required: false, description: "Array of permission records for list mode." },
        { name: "permissions[].id", type: "string", required: false, description: "Stable row identifier; the code is used when omitted." },
        { name: "permissions[].code", type: "string", required: true, description: "Machine-readable permission identifier displayed in the code badge." },
        { name: "permissions[].name", type: "string", required: true, description: "Caller-supplied permission name." },
        { name: "permissions[].description", type: "string", required: false, description: "Optional caller-supplied explanation." },
        { name: "permissions[].enabled", type: "boolean", required: false, description: "Permission state. When present, labels.enabled or labels.disabled is rendered." },
        { name: "code / name", type: "string", required: false, description: "Code and name are both required in single-card mode." },
        { name: "description", type: "string", required: false, description: "Optional single-card explanation." },
        { name: "enabled", type: "boolean", required: false, description: "Optional single-card state." },
        { name: "labels.enabled", type: "string", required: true, description: "Caller-provided label for enabled state." },
        { name: "labels.disabled", type: "string", required: true, description: "Caller-provided label for disabled state." },
      ],
    },
    code: `import React from "react";
import { PermissionCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const permissions = ${JSON.stringify(samplePermissions, null, 2)};
const labels = ${JSON.stringify(samplePermissionLabels, null, 2)};

export default function PermissionCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <PermissionCard permissions={permissions} labels={labels} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <PermissionCard permissions={samplePermissions} labels={samplePermissionLabels} />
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
      { name: "labels", type: "PermissionCategoryCardLabels", required: true, description: "All summary, list accessibility, and empty state text. Summary templates support {count} and {permissionLabel}; list names support {category}." },
    ],
    dataSchema: {
      name: "PermissionCategoryCardLabels",
      description: "Caller-owned count, accessibility, and empty-state copy for permission category panels.",
      fields: [
        { name: "permissionSingularLabel", type: "string", required: true, description: "Permission noun used for a category with exactly one permission." },
        { name: "permissionPluralLabel", type: "string", required: true, description: "Permission noun used for categories with zero or multiple permissions." },
        { name: "permissionSummaryTemplate", type: "string", required: true, description: "Visible summary template supporting {count} and {permissionLabel}." },
        { name: "permissionSummaryAriaLabelTemplate", type: "string", required: true, description: "Accessible name template supporting {count} and {permissionLabel}." },
        { name: "permissionsListAriaLabelTemplate", type: "string", required: true, description: "Accessible list name supporting {category}." },
        { name: "emptyPermissionsLabel", type: "string", required: true, description: "Empty-state copy when a category has no permissions." },
      ],
    },
    code: `import React from "react";
import { PermissionCategoryCard, type PermissionCategoryCardLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const categories = ${JSON.stringify(samplePermissionCategories, null, 2)};
const labels: PermissionCategoryCardLabels = ${JSON.stringify(samplePermissionCategoryLabels, null, 2)};

export default function PermissionCategoryCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <PermissionCategoryCard categories={categories} labels={labels} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <PermissionCategoryCard categories={samplePermissionCategories} labels={samplePermissionCategoryLabels} />
      </div>
    ),
  },
  {
    id: "storefront-address-book-card",
    name: "StorefrontAddressBookCard",
    category: "User",
    description: "Responsive storefront address book grid with international contacts, default selection, removal, and an editable address modal.",
    tags: ["Storefront", "Address Book", "User", "Identity", "Addresses"],
    props: [
      { name: "addresses", type: "StorefrontAddressBookCardData[]", required: true, description: "Saved addresses rendered as a responsive address book grid." },
      { name: "labels", type: "StorefrontAddressBookCardLabels", required: true, description: "Required caller-owned visible and accessible copy for address cards, actions, contact links, and address states." },
      { name: "typeLabel / typeIcon", type: "string", required: false, description: "Optional address label and leading icon." },
      { name: "emailHref / phoneHref", type: "string | (address) => string", required: false, description: "Optional link overrides; mailto and tel links are derived from each address by default." },
      { name: "onOpenContact", type: "(href: string) => void", required: false, description: "Callback used to open the email or phone link." },
      { name: "onEdit / onMakeDefault / onRemove", type: "(address: StorefrontAddressBookCardData) => void", required: false, description: "Aligned actions receive the address record they were clicked on; onMakePrimary remains as a compatibility alias." },
    ],
    code: `import React, { useState } from "react";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import { AppButton } from "@simplishelf/polyform/mui";
import { TextFieldInput } from "@simplishelf/polyform";
import { StorefrontAddressBookCard, OpsModal, OpsModalActions, OpsModalContent, type StorefrontAddressBookCardData, type StorefrontAddressBookCardLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const addresses: StorefrontAddressBookCardData[] = ${JSON.stringify(sampleStorefrontAddresses, null, 2)};
const labels: StorefrontAddressBookCardLabels = ${JSON.stringify(sampleStorefrontAddressBookLabels, null, 2)};

export default function StorefrontAddressBookCardExample() {
  const [savedAddresses, setSavedAddresses] = useState(addresses);
  const [draft, setDraft] = useState<StorefrontAddressBookCardData | null>(null);
  const saveAddress = () => {
    if (draft) setSavedAddresses((current) => current.map((address) => address.addressId === draft.addressId ? draft : address));
    setDraft(null);
  };

  return (
    <>
      <StorefrontAddressBookCard
        addresses={savedAddresses}
        labels={labels}
        typeIcon="⌂"
        onOpenContact={(href) => window.open(href, "_self")}
        onEdit={(address) => setDraft({ ...address })}
        onMakeDefault={(selected) => setSavedAddresses((current) => current.map((address) => ({
          ...address,
          isPrimary: address.addressId === selected.addressId,
        })))}
        onRemove={(selected) => setSavedAddresses((current) => current.filter((address) => address.addressId !== selected.addressId))}
      />
      <OpsModal open={Boolean(draft)} onClose={() => setDraft(null)} title="Edit saved address" maxWidth="sm" fullWidth>
        <OpsModalContent dividers>
          <TextFieldInput
            label="Recipient name"
            required
            value={draft?.nameOnAddress ?? ""}
            onChange={(event) => setDraft((current) => current ? { ...current, nameOnAddress: event.target.value } : current)}
            variant="outlined"
          />
          <TextFieldInput
            label="Address line 1"
            required
            value={draft?.streetAddress ?? ""}
            onChange={(event) => setDraft((current) => current ? { ...current, streetAddress: event.target.value } : current)}
            variant="outlined"
          />
        </OpsModalContent>
        <OpsModalActions>
          <AppButton variant="contained" fullWidth startIcon={<SaveOutlined />} onClick={saveAddress}>
            Save address
          </AppButton>
        </OpsModalActions>
      </OpsModal>
    </>
  );
}`,
    render: () => <StorefrontAddressBookDemo />,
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
      { name: "addressLabels", type: "GridChipAddressLabels", required: false, description: "Caller supplied address trigger, accessibility, and popover copy used by the nested address chips." },
      { name: "avatarAlt", type: "string", required: false, description: "Caller-provided accessible alternative text used only when the user data has no name." },
      { name: "showAvatar", type: "boolean", required: false, default: "true", description: "Shows the user's photo or initials." },
      { name: "showPhone", type: "boolean", required: false, default: "true", description: "Shows a linked, country-aware phone number." },
      { name: "showAddress", type: "boolean", required: false, default: "true", description: "Shows available addresses as the shared GridChip address chips." },
      { name: "emptyText", type: "string", required: false, description: "Caller-provided placeholder for missing user fields. Omitted text stays empty." },
    ],
    code: `import React from "react";
import { GridUserDetailsCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const user = ${JSON.stringify(sampleGridUser, null, 2)};
const addressLabels = ${JSON.stringify(sampleGridUserAddressLabels, null, 2)};

export default function GridUserDetailsCellExample() {
  return (
    <div style={{ width: "min(100%, 620px)" }}>
      <GridUserDetailsCell user={user} addressLabels={addressLabels} card />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 620px)" }}>
        <GridUserDetailsCell user={sampleGridUser} addressLabels={sampleGridUserAddressLabels} card />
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
      { name: "emptyText", type: "string", required: false, description: "Caller-provided fallback for a missing actor or timestamp. Omitted text stays empty." },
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
    description: "Reusable international shipping address component for grid cells and standalone cards, with recipient avatar, linked email, country-aware phone, street lines, and primary-address status.",
    tags: ["Address", "Shipping", "Contact", "Card", "Grid Cells"],
    props: [
      { name: "data / value", type: "GridShippingAddressData | unknown", required: true, description: "Address object, address list, or preformatted address string." },
      { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps the cell in an OpsCard surface with borders, padding, and subtle elevation." },
      { name: "addressLabel", type: "string", required: false, description: "Optional title used in the standalone card header." },
      { name: "labels", type: "GridShippingAddressCellLabels", required: false, description: "Caller supplied heading, primary, contact, and empty-value labels. Omitted copy is not rendered." },
      { name: "avatarUrl", type: "string", required: false, description: "Optional recipient or contact avatar URL. When omitted, the recipient's initials appear in the avatar." },
      { name: "showContactInfo / showEmptyContactFields", type: "boolean", required: false, default: "true / false", description: "Control recipient contact rows and empty-field placeholders." },
      { name: "emptyText", type: "string", required: false, description: "Explicit caller supplied override for a missing address or contact value." },
    ],
    code: `import React from "react";
import { GridShippingAddressCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const address = ${JSON.stringify(sampleGridShippingAddress, null, 2)};
const labels = ${JSON.stringify(sampleGridShippingAddressLabels, null, 2)};

export default function GridShippingAddressCellExample() {
  return (
    <div style={{ width: "min(100%, 460px)" }}>
      <GridShippingAddressCell data={address} labels={labels} card />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 460px)" }}>
        <GridShippingAddressCell data={sampleGridShippingAddress} labels={sampleGridShippingAddressLabels} card />
      </div>
    ),
  },
];

export const userCategory: FeatureGroup = {
  id: "User",
  name: "User & Identity",
  icon: "users",
  badge: `${userComponents.length} Cards`,
  description: "User profiles, security roles, permission matrices, storefront address books, and authentication forms.",
  components: userComponents,
};
import { identityGridDocs } from "../Tables";
import { identityDetailsDocs } from "../DetailViews";
