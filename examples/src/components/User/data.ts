export const sampleUser = {
  firstName: "Elena",
  lastName: "Rostova",
  role: "Director of Global Procurement",
  email: "elena.rostova@simplishelf.com",
  phone: "+1 416 555 0184",
  dateOfBirth: "1989-07-16",
  addresses: [
    {
      id: "elena-head-office",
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
    },
    {
      id: "elena-billing-address",
      type: "Billing address",
      recipient: "Elena Rostova",
      streetAddress: "80 Coleman Street",
      city: "London",
      postalCode: "EC2R 5BJ",
      country: "United Kingdom",
      email: "elena.rostova@simplishelf.com",
      phone: "+44 20 7946 0958",
    },
    {
      id: "elena-returns-warehouse",
      type: "Returns warehouse",
      recipient: "SimpliShelf Returns Team",
      streetAddress: "18 Marina Gardens Drive",
      city: "Singapore",
      postalCode: "018953",
      country: "Singapore",
      phone: "+65 6123 4567",
    },
  ],
};

export const sampleUserGroup = {
  name: "Warehouse Dispatch Leads",
  description: "Shift managers with authority to release line-haul carrier tenders and approve packaging overrides.",
  memberCount: 8,
  code: "GRP-DISPATCH-LEAD",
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

export const sampleGridShippingAddress = {
  nameOnAddress: "Avery Chen",
  emailOnAddress: "avery.chen@example.com",
  phoneOnAddress: "+1 (415) 555-2671",
  phoneCountryCode: "US",
  streetAddress: "1 Microsoft Way",
  streetAddress2: "Receiving Suite",
  city: "Redmond",
  state: "WA",
  postalCode: "98052",
  country: "United States",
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

