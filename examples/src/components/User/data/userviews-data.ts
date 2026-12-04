import type { ViewUserData, ViewUserGroupDetailsData } from "@simplishelf/opscards";

export const sampleViewUserData: ViewUserData = {
  userId: 1042,
  firstName: "Alex",
  lastName: "Vance",
  fullName: "Alex Vance",
  email: "alex.vance@blackmesa-logistics.example",
  phone: "+1 (512) 555-0194",
  role: "Store Operations Manager",
  accountStatus: "Active",
  status: "Active",
  dateOfBirth: "1990-01-15",
  lastLogin: "2026-11-20T14:32:00Z",
  securityBadges: ["2FA Verified", "Hardware FIDO2", "PCI Compliant", "SSO Linked"],
  address: {
    nickname: "Regional Headquarters",
    streetAddress: "400 Congress Avenue, Suite 1800",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
  groups: [
    {
      id: 101,
      name: "Store Managers",
      description: "Regional store branch operations, inventory oversight, and employee scheduling across Texas facilities.",
      memberCount: 14,
    },
    {
      id: 105,
      name: "Warehouse Logistics Team",
      description: "Inbound stock receiving, cross-dock logistics routing, and regional depot shipment dispatches.",
      memberCount: 28,
    },
    {
      id: 112,
      name: "Procurement Committee",
      description: "Quarterly supplier purchase order approval and vendor SLA contract governance.",
      memberCount: 6,
    },
  ],
  permissions: [
    {
      id: 201,
      code: "PRODUCT_CATALOG_WRITE",
      name: "Manage Product Catalog",
      category: "Product Management",
      description: "Create, update, archive, and manage product specifications, media assets, SKU hierarchies, and pricing rules.",
    },
    {
      id: 204,
      code: "ORDER_FULFILLMENT_EXECUTE",
      name: "Authorize Order Dispatch",
      category: "Logistics",
      description: "Authorize customer order fulfillment routing, generate shipping labels, and assign pickup facilities.",
    },
    {
      id: 208,
      code: "INVENTORY_ALLOCATION_READ",
      name: "Audit Stock Allocations",
      category: "Logistics",
      description: "Review real-time bin storage quantities, reserved inventory counts, and safety threshold alerts.",
    },
    {
      id: 215,
      code: "USER_GROUP_ASSIGN",
      name: "Manage Group Memberships",
      category: "User Management",
      description: "Assign store associate personnel to verified functional working groups and manage departmental access.",
    },
  ],
  notes: "Assigned primary keycard access for Austin Distribution Center Hub 01. Certified for high-value inventory release and courier dispatch authorization. Annual security training completed on October 14, 2026.",
  createdBy: {
    name: "Elena Rostova",
    email: "elena.rostova@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdAt: "2026-01-12T09:00:00Z",
  modifiedBy: {
    name: "Marcus Vance",
    email: "marcus.vance@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  modifiedAt: "2026-11-20T14:32:00Z",
};

export const sampleViewUserGroupData: ViewUserGroupDetailsData = {
  id: 101,
  groupId: 101,
  name: "Store Operations & Regional Managers",
  description: "Executive branch managers and regional supervisors with direct oversight of store point-of-sale, inventory receiving, staff allocation, and local customer escalations.",
  status: "Active",
  memberCount: 14,
  notes: "Members of this group undergo semi-annual PCI-DSS audits and high-value shipment verification training. All members are required to enforce 2-person authorization for manual inventory adjustments exceeding $1,000.",
  members: [
    {
      id: 1001,
      name: "Alex Vance",
      email: "alex.vance@example.com",
      role: "Regional Store Manager",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    {
      id: 1002,
      name: "Sofia Bennett",
      email: "sofia.bennett@example.com",
      role: "Operations Supervisor",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    {
      id: 1003,
      name: "Jordan Rivera",
      email: "jordan.rivera@example.com",
      role: "Fulfillment Lead",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    {
      id: 1004,
      name: "Maya Chen",
      email: "maya.chen@example.com",
      role: "Inventory Controller",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
  ],
  permissions: [
    {
      id: 301,
      code: "STOREFRONT_CATALOG_EDIT",
      name: "Manage In-Store Merchandising",
      category: "Product Management",
      description: "Control digital shelf displays, promotional pricing overrides, and featured product assortments.",
    },
    {
      id: 302,
      code: "INVENTORY_ADJUST_WRITE",
      name: "Cycle Count & Stock Adjustments",
      category: "Logistics",
      description: "Log physical stock discrepancies, damage write-offs, and store transfer acknowledgments.",
    },
    {
      id: 305,
      code: "CUSTOMER_REFUND_APPROVE",
      name: "Approve In-Store Returns & Exchanges",
      category: "Payment Management",
      description: "Authorize immediate POS returns, store credit issuances, and receipt-verified card refunds up to $500.",
    },
    {
      id: 309,
      code: "STAFF_SHIFT_SCHEDULE",
      name: "Employee Shift & Task Delegation",
      category: "User Management",
      description: "Assign daily store operations checklists, fulfillment pick runs, and cashier terminal rotations.",
    },
  ],
  createdBy: {
    name: "System Administrator",
    email: "sysadmin@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdAt: "2026-02-01T08:00:00Z",
  modifiedBy: {
    name: "Alex Vance",
    email: "alex.vance@example.com",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  modifiedAt: "2026-11-18T16:45:00Z",
};


export const profileFieldLayout = {
  firstName: { row: 1, column: 1 },
  lastName: { row: 1, column: 2 },
  email: { row: 1, column: 3 },
  phone: { row: 1, column: 4 },
  dateOfBirth: { row: 2, column: 1 },
  role: { row: 2, column: 2 },
} as const;

export const profileCustomFieldRecords = [
  { id: "employee-id", title: "Employee ID", data: "EMP-2048", row: 2, column: 3 },
  { id: "regional-contact", title: "Regional contact", data: "+1 512 555 0190", type: "phone" as const, defaultCountry: "US", row: 2, column: 4 },
];

export const samplePermissions = [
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

export const samplePermissionCategories = [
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
