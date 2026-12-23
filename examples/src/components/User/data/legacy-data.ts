import type { GridChipAddressLabels, PermissionCategoryCardLabels, StorefrontAddressBookCardLabels, UserGroupCardLabels } from "@simplishelf/opscards";

export const sampleGridUserAddressLabels: GridChipAddressLabels = {
  addressTitleTemplate: "Address {index}",
  triggerAriaTemplate: "Open {label}: {citySummary}",
  shippingCell: {
    addressTitle: "Shipping address",
    primary: "Primary",
    email: "Email",
    phone: "Phone",
    emptyText: "Not provided",
  },
};

export const sampleUserGroup = {
  name: "Warehouse Dispatch Leads",
  description: "Shift managers with authority to release line-haul carrier tenders and approve packaging overrides.",
  memberCount: 8,
  code: "GRP-DISPATCH-LEAD",
};

export const sampleUserGroupLabels: UserGroupCardLabels = {
  memberCountTemplate: "{count} members",
};

export const samplePermissionCategoryLabels: PermissionCategoryCardLabels = {
  permissionSingularLabel: "permission",
  permissionPluralLabel: "permissions",
  permissionSummaryTemplate: "{count} {permissionLabel} granted",
  permissionSummaryAriaLabelTemplate: "{count} {permissionLabel} granted",
  permissionsListAriaLabelTemplate: "{category} permissions",
  emptyPermissionsLabel: "No permissions are granted in this category.",
};

export const sampleLoginCard = {
  logoSrc: "/simplishelf-logo.png",
  tagline: "No-fuss inventory and storefronts for growing businesses",
  title: "Sign in",
  subtitle: "Welcome back to your workspace",
  email: "elena.rostova@example.com",
};

export const sampleGridUser = {
  id: "usr_1042",
  firstName: "Sofia",
  lastName: "Bennett",
  email: "sofia.bennett@example.com",
  phone: "+1 512 555 0194",
  countryCode: "US",
  profilePicture: "/avatars/sofia-bennett.svg",
  addresses: [
    {
      id: "addr-work-austin",
      type: "Work",
      nickname: "Austin office",
      recipient: "Sofia Bennett",
      streetAddress: "410 Congress Avenue",
      streetAddress2: "Floor 12",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "United States",
      color: "#0f766e",
    },
    {
      id: "addr-home-london",
      type: "Home",
      nickname: "London home",
      recipient: "Sofia Bennett",
      streetAddress: "18 Finsbury Square",
      city: "London",
      postalCode: "EC2A 1AH",
      country: "United Kingdom",
      color: "#7c3aed",
      variant: "outlined",
    },
  ],
} as const;

export const sampleGridAudit = {
  actor: {
    name: "Sofia Bennett",
    email: "sofia.bennett@example.com",
  },
  timestamp: "2026-10-20T10:59:00.000Z",
} as const;

export const storefrontCountries = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
];

export const sampleStorefrontAddress = {
  addressId: 1,
  addressType: "Home",
  isPrimary: false,
  streetAddress: "400 Congress Avenue, Suite 1800",
  city: "Austin",
  state: "TX",
  postalCode: "78701",
  country: "United States",
  countryCode: "US",
  nameOnAddress: "Alex Vance",
  emailOnAddress: "alex.vance@example.com",
  phoneOnAddress: "+1 (512) 555-0194",
};

export const sampleStorefrontAddresses = [
  { ...sampleStorefrontAddress, isPrimary: true },
  {
    addressId: 2,
    addressType: "Office",
    streetAddress: "1055 Dunsmuir Street, Floor 12",
    city: "Vancouver",
    state: "BC",
    postalCode: "V7X 1K8",
    country: "Canada",
    countryCode: "CA",
    nameOnAddress: "Alex Vance",
    emailOnAddress: "alex.vance@northstar.example",
    phoneOnAddress: "+1 604 555 0142",
  },
  {
    addressId: 3,
    addressType: "Billing",
    streetAddress: "25 King Street",
    streetAddress2: "St. James's",
    city: "London",
    postalCode: "SW1Y 6QY",
    country: "United Kingdom",
    countryCode: "GB",
    nameOnAddress: "Northstar Retail Finance",
    emailOnAddress: "billing@northstar.example",
    phoneOnAddress: "+44 20 7946 0958",
  },
];

export const sampleStorefrontAddressBookLabels: StorefrontAddressBookCardLabels = {
  savedAddress: "Saved address",
  primary: "Primary",
  recipient: "Deliver to",
  fallbackAddressType: "Shipping address",
  addressAriaTemplate: "{label} address{primarySuffix}",
  primaryAriaSuffix: ", primary",
  countryFlagAriaTemplate: "{countryCode} flag",
  callAriaTemplate: "Call {value}",
  emailAriaTemplate: "Email {value}",
  editAction: "✎ Edit",
  editAriaTemplate: "Edit {label} address",
  defaultAction: "★ Default",
  setDefaultAction: "★ Set default",
  defaultAriaTemplate: "{label} address is the default",
  setDefaultAriaTemplate: "Make {label} address default",
  removingAction: "Removing…",
  removeAction: "⌫ Remove",
  removeAriaTemplate: "Remove {label} address",
};

