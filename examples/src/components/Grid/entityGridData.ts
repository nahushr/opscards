import type { GridExternalIdentifiersCellOptions, SuperDataGridLabels } from "@simplishelf/opscards";
import { sampleProductVariantGridProps } from "../Products/data/productvariantgriddetails-data";
import { sampleShipmentPlans } from "../OrderAndShipments/data/fulfillmentshipmentcard-data";

export const pickupLocationExternalIdentifierOptions: GridExternalIdentifiersCellOptions = {
  triggerLabel: "View external IDs",
  title: "External carrier identifiers",
  subtitle: "Courier and fulfillment partner identifiers mapped to this pickup location",
  emptyText: "No external identifiers are configured for this location.",
  listLabels: {
    titleTemplate: "{label}",
    defaultSubtitle: "Courier and fulfillment partner identifiers mapped to this pickup location",
    emptyText: "No external identifiers are configured for this location.",
    totalTemplate: "{count} identifiers",
    identifiersAriaTemplate: "{count} {label} identifiers",
    triggerAriaTemplate: "Show {count} {label}",
  },
};

const firstNames = ["Sofia", "Jordan", "Avery", "Maya", "Luca", "Noah", "Priya", "Elliot"];
const lastNames = ["Bennett", "Rivera", "Chen", "Patel", "Martin", "Brooks", "Kim", "Shah"];
const companies = ["Northstar Retail", "Juniper Works", "Harbor & Pine", "Alpine Outfitters", "Cedarline Group"];
const regions = ["Austin, TX", "Toronto, ON", "Denver, CO", "Chicago, IL", "Portland, OR"];
const brands = ["Arc'teryx", "Patagonia", "The North Face", "Smartwool", "Northline Supply"];
const productNames = ["All-Weather Technical Pack", "Merino Wool Base Layer", "Summit Hardshell Jacket", "Expedition Down Vest", "Glacier Alpine Pants"];
const dateFor = (index: number) => new Date(Date.UTC(2026, 8 + (index % 3), 1 + (index % 26), 14)).toISOString();
const actions = ["view", "edit", "share"];

export const tableGridLabels: SuperDataGridLabels = {
  columns: {
    "packages.packageDetails": "Package details", "packages.packageMetrics": "Weight, price & capacity", "packages.pickupLocations": "Pickup locations", "packages.createdByUserInfo": "Created by", "packages.actions": "Actions",
    "support.number": "Ticket", "support.title": "Issue", "support.state": "Status", "support.createdAt": "Opened", "support.updatedAt": "Updated", "support.comments": "Comments", "support.actions": "Actions",
    "permissions.permissionId": "ID", "permissions.permissionName": "Permission name", "permissions.permissionCode": "Code", "permissions.category": "Category",
    "user-logs.logId": "Log ID", "user-logs.logDetails": "Activity", "user-logs.ipAddress": "IP address", "user-logs.userAgent": "User agent", "user-logs.sessionId": "Session ID", "user-logs.createdAt": "Created",
    "users.actions": "Actions", "users.userDetails": "User", "users.email": "Email",
    "users.role": "Role", "users.status": "Status", "users.lastLogin": "Last login",
    "users.userId": "User ID", "users.userGroups": "Groups", "users.accountStatus": "Account status", "users.createdAt": "Created",
    "leads.actions": "Actions", "leads.companyDetails": "Company", "leads.contact": "Lead contact",
    "leads.source": "Source", "leads.stage": "Stage", "leads.assignedTo": "Owner", "leads.createdAt": "Added",
    "products.actions": "Actions", "products.productDetails": "Product Details", "products.sku": "SKU",
    "products.category": "Category", "products.price": "Price", "products.status": "Status",
    "products.taxCategory": "Tax Category", "products.tags": "Tags", "products.orderWarrantyReturns": "Product Terms", "products.createdByUserInfo": "Created By",
    "promos.actions": "Actions", "promos.name": "Promotion", "promos.promoCode": "Code",
    "promos.discountValue": "Discount", "promos.status": "Status", "promos.startDate": "Starts", "promos.expiryDate": "Expires",
    "user-groups.actions": "Actions", "user-groups.name": "Group", "user-groups.description": "Description",
    "user-groups.memberCount": "Members", "user-groups.permissions": "Permissions", "user-groups.updatedAt": "Updated",
    "user-groups.id": "ID", "user-groups.groupDetails": "Group details", "user-groups.members": "Members", "user-groups.createdAt": "Created",
    "pickup-locations.actions": "Actions", "pickup-locations.pickupLocationId": "ID", "pickup-locations.locationName": "Location Details",
    "pickup-locations.externalIds": "External IDs", "pickup-locations.inventory": "Inventory", "pickup-locations.createdAt": "Created",
    "pickup-locations.name": "Pickup location", "pickup-locations.address": "Address", "pickup-locations.contact": "Location contact", "pickup-locations.status": "Status",
    "prospect-finder.actions": "Actions", "prospect-finder.companyDetails": "Prospect", "prospect-finder.industry": "Industry",
    "prospect-finder.title": "Business & rating", "prospect-finder.address": "Location & contact", "prospect-finder.contacted": "Contacted", "prospect-finder.socialProfiles": "Social", "prospect-finder.createdAt": "Created",
    "prospect-finder.region": "Region", "prospect-finder.email": "Email", "prospect-finder.score": "Fit score", "prospect-finder.status": "Status",
    "messages.actions": "Actions", "messages.subject": "Message", "messages.recipient": "Recipient",
    "messages.channel": "Channel", "messages.status": "Status", "messages.sentAt": "Sent",
    "payments.paymentId": "Payment ID", "payments.sourceDetails": "Payment source", "payments.customerDetails": "Customer",
    "payments.paymentProfile": "Gateway & method", "payments.instrumentDetails": "Instrument details", "payments.providerReferences": "Provider references", "payments.amountBreakdown": "Amount breakdown",
    "payments.refundSettlement": "Refund & settlement", "payments.paymentTimeline": "Payment timeline", "payments.errorDetails": "Error details",
    "payments.notes": "Notes", "payments.createdAt": "Created by", "payments.updatedAt": "Modified by", "payments.paymentMetadata": "Gateway metadata", "payments.actions": "Actions",
    "purchase-orders.purchaseOrderDetails": "PO Details", "purchase-orders.address": "Shipping Address", "purchase-orders.assignmentAndAudit": "Assigned To & Created By", "purchase-orders.purchaseOrderResources": "Resources", "purchase-orders.actions": "Actions",
    "orders.orderStatus": "Status", "orders.orderDetails": "Order", "orders.order": "Order", "orders.customer": "Customer", "orders.shippingAddress": "Shipping Address", "orders.purchaseOrderResources": "Resources", "orders.resources": "Resources", "orders.actions": "Actions",
  },
  toolbar: {
    accessibleName: "Data grid actions",
    views: "Views",
    viewsTooltip: "Show or hide saved views",
    clearSelection: "Clear selection",
    clearSelectionTemplate: "Clear {count} selected rows",
    filter: "Filter",
    filterTooltip: "Filter data",
    columns: "Columns",
    columnsTooltipTemplate: "Show or hide columns ({count} selected)",
    columnsAriaTemplate: "Columns, {count} selected",
    additionalColumns: "Additional details",
    density: "Density",
    densityTooltip: "Adjust row density",
    densityOptions: { compact: "Compact", standard: "Standard", comfortable: "Comfortable" },
    export: "Export",
    exportTooltip: "Export data",
    exporting: "Exporting",
    exportingTooltip: "Creating export",
    exportFormats: { xlsx: "XLSX (.xlsx)", csv: "CSV (.csv)", json: "JSON (.json)", sql: "SQL (.sql)" },
    resetToDefault: "Reset to default",
    bulkDelete: "Bulk delete",
    selectedRowsTooltipTemplate: "{count} selected {item}",
    enableBulkDeleteHint: "Select rows to enable bulk delete",
    bulkDeleteWorking: "Working",
    includeDeleted: "Include deleted",
  },
  pagination: {
    rowsPerPage: "Rows per page",
    rangeTemplate: "{first}–{last} of {total}",
    pagesAccessibleName: "Grid pages",
  },
  filterPanel: {
    title: "Filter data",
    subtitle: "Build filters from the columns shown in this grid.",
    closeButtonLabel: "Close filter dialog",
    removeAll: "Remove all",
    cancel: "Cancel",
    apply: "Apply filters",
    addFilter: "Add filter",
  },
  filterBuilder: {
    formAccessibleName: "Filter conditions",
    nestedFieldDescription: "Nested data filter field",
    matchConditions: "Match conditions",
    matchWithinGroup: "Match within group",
    combinators: { and: "AND", or: "OR" },
    groupCombinatorAriaTemplate: "Combine conditions in group {groupNumber}",
    addGroup: "Add group",
    addSubgroup: "Add subgroup",
    removeGroupTemplate: "Remove condition group {groupNumber}",
    condition: "Condition",
    removeConditionTemplate: "Remove condition {conditionNumber}",
    column: "Column",
    chooseColumn: "Choose a column",
    operator: "Operator",
    chooseOperator: "Choose an operator",
    value: "Value",
    chooseValue: "Choose a value",
    enterValue: "Enter a value",
    separateValuesPlaceholder: "Separate values with ;",
    noValueRequired: "No value required",
    conditionsAccessibleName: "Filter conditions",
    booleanValues: { true: "True", false: "False" },
    operators: {
      contains: "contains", equals: "equals", startsWith: "starts with", endsWith: "ends with",
      isEmpty: "is empty", isNotEmpty: "is not empty", isAnyOf: "is one of", "=": "equals",
      "!=": "does not equal", ">": "greater than", ">=": "at least", "<": "less than", "<=": "at most",
      is: "is", not: "is not", after: "is after", onOrAfter: "is on or after", before: "is before",
      onOrBefore: "is on or before", timeIs: "is", timeBefore: "is before", timeAfter: "is after",
      isOneOf: "includes any of", isNotOneOf: "includes none of", containsOneOf: "contains any text",
    },
    dateTimeZone: "UTC",
  },
  addViewDialog: {
    addTitle: "Add view",
    editTitle: "Edit view",
    subtitle: "Give this view a name and add optional filters.",
    closeButtonLabel: "Close view dialog",
    cancel: "Cancel",
    save: "Save view",
    saveChanges: "Save changes",
    nameLabel: "View name",
    namePlaceholder: "e.g. Active users",
    notesLabel: "Notes (optional)",
    notesPlaceholder: "Add a short note about this view",
    filterTitle: "View filters",
    addCondition: "Add condition",
    emptyConditions: "No conditions yet. Add a filter to this view.",
  },
  exportDialog: {
    titleTemplate: "Export {format}",
    closeButtonLabel: "Close export dialog",
    cancel: "Cancel",
    description: "Choose which rows to include in this export.",
    currentView: "Current table view",
    currentViewDescription: "Export the rows on the current page.",
    allMatching: "All matching data",
    allMatchingDescription: "Export every page using the current filters.",
    getAllDataHint: "Add a getAllData callback to enable all-pages export.",
  },
  selectionDialog: {
    titleTemplate: "Select {item}",
    itemLabel: "rows",
    closeButtonLabel: "Close row selection dialog",
    cancel: "Cancel",
    currentPage: "Current page",
    selectAll: "Select all",
    selecting: "Selecting…",
    descriptionTemplate: "Choose whether to select only the {currentPageCount} {item} on the current page or all {totalCount} matching {item}.",
    getAllRowsHint: "Provide a getAllRows callback to select all matching rows.",
  },
  savedViews: {
    accessibleName: "Saved views",
    workspaceLabel: "WORKSPACE",
    title: "Saved views",
    addView: "Add view",
    allData: "All data",
    allRows: "All rows",
    emptyMessage: "Add a view to save its own filters and notes.",
    editTemplate: "Edit {viewName}",
    deleteTemplate: "Delete {viewName}",
    closePanel: "Close saved views panel",
  },
  noRows: {
    filteredTitle: "No rows match these filters",
    filteredDescription: "These conditions returned no results. Adjust or clear the filters to bring matching records back.",
    savedViewTitle: "Nothing in this view yet",
    savedViewDescriptionTemplate: "“{viewName}” currently has no matching records. Choose another view or adjust its conditions.",
    emptyTitle: "No rows to display",
    emptyDescription: "There are no records to show right now. When data is available, it will appear here.",
  },
  hostActions: {
    bulkActions: "Bulk actions",
    selectedTemplate: "{count} selected",
    selectionHint: "Select rows to see bulk actions",
  },
  errors: {
    exportCreate: "The export could not be created.",
    exportLoad: "The server data could not be loaded.",
    bulkDelete: "The selected rows could not be deleted.",
    selectAll: "Could not select all matching rows.",
  },
  cells: {
    emptyValue: "—",
    defaultCurrencyCode: "USD",
    metricList: {
      activeStatus: "Active",
      inactiveStatus: "Inactive",
      scheduledStatus: "Scheduled",
      expiredStatus: "Expired",
      booleanTrue: "Yes",
      booleanFalse: "No",
      colorValueAriaTemplate: "Color {color}",
    },
    promotion: {
      discount: "Discount",
      usageLimit: "Usage limit",
      useSingular: "use",
      usePlural: "uses",
      starts: "Starts",
      expires: "Expires",
      noExpiry: "No expiry",
      status: "Status",
      activeStatus: "Active",
      scheduledStatus: "Scheduled",
      expiredStatus: "Expired",
      inactiveStatus: "Inactive",
    },
    activityFallback: "Activity",
    activityLevelAriaTemplate: "Level {level}",
    columnSortHint: "Click the column header to sort",
    companyUnavailable: "Company unavailable",
    companyEmployeeLabel: "employees",
    companyRevenueLabel: "Annual revenue",
    quantityAriaLabel: "Quantity",
    packageWeightUnit: "kg",
    audience: {
      users: "Users",
      groups: "Groups",
      ariaTemplate: "Show {users} targeted {userLabel} and {groups} targeted {groupLabel}",
    },
    inventoryCounts: {
      products: "Products",
      packages: "Packages",
      ariaTemplate: "Show inventory: {products} {productLabel} and {packages} {packageLabel}",
    },
    actions: {
      activate: "Activate", view: "View", edit: "Edit", deactivate: "Deactivate", share: "Share",
      approve: "Approve", reject: "Reject", approved: "Approved", rejected: "Rejected",
    },
    contactHistory: {
      subject: "Subject",
      recipientUnavailable: "Recipient unavailable",
      smsSent: "SMS sent",
      emailSent: "Email sent",
      emailChannel: "Email",
      phoneChannel: "Phone",
      yes: "Yes",
      no: "No",
      emailContactedAriaTemplate: "Email contacted: {answer}. {historyAction}",
      phoneContactedAriaTemplate: "Phone contacted: {answer}. {historyAction}",
      viewContactHistory: "View contact history",
      closeDialog: "Close contact history",
      sentMessageDescription: "Showing the exact messages successfully sent to this prospect.",
      prospectFallback: "Prospect",
      emailHistoryTitle: "Email contact history",
      phoneHistoryTitle: "Phone contact history",
      channelStatusTemplate: "{channel} · {answer}",
      emailContactedYesAria: "Email contacted: yes. View email contact history",
      emailContactedNoAria: "Email contacted: no",
      phoneContactedYesAria: "Phone contacted: yes. View phone contact history",
      phoneContactedNoAria: "Phone contacted: no",
    },
    jsonPreview: {
      fieldFallback: "value",
      openTemplate: "Open JSON preview for {field}",
      title: "JSON preview",
      copy: "Copy JSON",
      close: "Close",
      copied: "Copied to clipboard",
      clipboardUnavailable: "Clipboard access is unavailable",
    },
    peopleAuditPair: { assignedTo: "Assigned To", createdBy: "Created By" },
    placeSummary: {
      openLink: "Open place link", reviewSingular: "review", reviewPlural: "reviews",
      untitledPlace: "Untitled place", openInNewTabTemplate: "Open {title} in a new tab",
      searchQueryTitleTemplate: "Search query: {query}", reviewCountTemplate: "{count} {unit}",
    },
    titleDescription: {
      previewButton: "Preview", previewButtonAriaTemplate: "Preview message: {title}",
      emptyPreviewTitle: "Message preview", previewDialogSubtitle: "Rendered message preview",
      closeButtonLabel: "Close message preview",
      renderedMessageTitleTemplate: "Rendered message: {title}", untitledMessage: "untitled",
    },
    priceBreakdown: {
      openTemplate: "Open price breakdown, total {total}",
      viewBreakdown: "View breakdown",
      grandTotal: "Grand Total",
      title: "Purchase order breakdown",
      closeButtonLabel: "Close price breakdown",
      lines: {
        productsSubtotal: "Products Subtotal",
        discount: "Total Discount",
        subtotal: "Subtotal before GST",
        packaging: "Packaging Fee",
        shipping: "Total Shipping",
        serviceFee: "Service Fee",
        tax: "GST / Tax",
        grandTotal: "Grand Total",
      },
    },
    productHtml: {
      emptyValue: "—",
      unavailableTemplate: "{title} unavailable",
      openTemplate: "Open {title}",
      modalSubtitle: "Formatted product information",
      closeTemplate: "Close {title}",
      description: "Description",
      emptyDescription: "No description is available.",
    },
    purchaseOrderDetails: {
      accessibleNameTemplate: "Purchase order {id}",
      title: "Purchase order details",
      notScheduled: "Not scheduled",
      idPrefix: "PO #",
      emptyId: "PO —",
      vendor: "Vendor",
      expectedDelivery: "Expected delivery",
      priorityTemplate: "{priority} priority",
    },
    purchaseOrderResources: {
      accessibleName: "Purchase order resources",
      countAriaTemplate: "{label}: {count}",
      product: "Products",
      productTitle: "Open products",
      itemSingular: "item",
      itemPlural: "items",
      shipments: "Shipments",
      shipmentTitle: "Open shipments",
      shipmentSingular: "shipment",
      shipmentPlural: "shipments",
      financials: "Financials",
      financialsTitle: "Open financials",
      payments: "Payments",
      paymentTitle: "Open payments",
      paymentSingular: "payment",
      paymentPlural: "payments",
      attachments: "Attachments",
      deletedAttachmentsTitle: "Attachments unavailable for deleted purchase orders",
      attachmentsTitle: "Download purchase order attachments",
      emptyAttachmentsTitle: "No attachments on this purchase order",
      downloadAttachmentsTemplate: "Download attachments: {count}",
      fileSingular: "file",
      filePlural: "files",
    },
    shareActions: {
      productResource: "Product",
      packageResource: "Package",
      purchaseOrderResource: "Purchase order",
      share: "Share",
      copyLink: "Copy link",
      emailLink: "Email link",
      whatsappLink: "WhatsApp link",
      emailTitleTemplate: "Email {resource} link",
      closeEmailTemplate: "Close email {resource} link dialog",
      cancel: "Cancel",
      sendLink: "Send link",
      sending: "Sending…",
      descriptionTemplate: "Enter an email address to send a secure, customer-facing {resource} page.",
      recipientEmail: "Recipient email",
      emailPlaceholder: "customer@example.com",
      sendHelperText: "The link will be sent using your configured email template.",
      invalidEmail: "Enter a valid email address.",
      linkGenerationUnconfigured: "Share link generation is not configured.",
      emailUnconfigured: "Emailing share link is not configured.",
      clipboardUnavailable: "Clipboard access is unavailable in this browser.",
      copiedTemplate: "{resource} link copied to the clipboard.",
      createLinkErrorTemplate: "Unable to create {resource} link.",
      copyLinkErrorTemplate: "Unable to copy the {resource} link.",
      emailLinkErrorTemplate: "Unable to email the {resource} link.",
      emailSentTemplate: "{resource} link emailed to {email}.",
      whatsappMessageTemplate: "{resource} details: {url}",
      emptyValue: "—",
    },
  },
};

export const tableGridPreviewLabels = {
  selectorsDisabled: "Selectors disabled",
  addActionTemplate: "Add {entity}",
  importAction: "Import",
  importProductsAction: "Import Products",
  importPackagesAction: "Import Packages",
  addToastTemplate: "Add {entity} from the host application",
  importToastTemplate: "Import {entity} from the host application",
  rowActionToastTemplate: "{entity} row action selected",
  deletedTag: "Deleted",
};

export const productGridLabels: SuperDataGridLabels = {
  ...tableGridLabels,
  cells: { ...tableGridLabels.cells, actions: { ...tableGridLabels.cells.actions, delete: "Delete" } },
};

export const tableSamples = {
  users: Array.from({ length: 20 }, (_, index) => {
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[index % lastNames.length];
    return {
      id: `usr-${1001 + index}`,
      userId: 1001 + index, userGroups: ["Store managers"], accountStatus: index % 5 === 0 ? "Inactive" : "Active", createdAt: dateFor(index),
      userDetails: { firstName, lastName, email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`, phone: `+1 (512) 555-${String(1000 + index).slice(-4)}`, avatarUrl: "/avatars/sofia-bennett.svg" },
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      role: ["Administrator", "Operations", "Sales", "Warehouse"][index % 4],
      status: index % 7 === 0 ? "Invited" : index % 5 === 0 ? "Inactive" : "Active",
      lastLogin: dateFor(index), actions,
    };
  }),
  leads: Array.from({ length: 20 }, (_, index) => {
    const company = companies[index % companies.length];
    const firstName = firstNames[(index + 2) % firstNames.length];
    const lastName = lastNames[(index + 1) % lastNames.length];
    return {
      id: `lead-${2400 + index}`,
      companyDetails: { company, title: ["Operations Director", "Buyer", "VP, Retail", "Logistics Lead"][index % 4], companySize: 45 + index * 23, annualRevenue: 580000 + index * 92500 },
      contact: { firstName, lastName, email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}.example`, phone: `+1 (312) 555-${String(2100 + index).slice(-4)}` },
      source: ["Trade show", "Referral", "Website", "Outbound"][index % 4],
      stage: ["New", "Qualified", "Discovery", "Proposal"][index % 4],
      assignedTo: { firstName: firstNames[(index + 4) % 8], lastName: lastNames[(index + 4) % 8], email: "rep@example.com" },
      createdAt: dateFor(index), actions,
    };
  }),
  products: Array.from({ length: 20 }, (_, index) => {
    const title = productNames[index % productNames.length];
    const productId = 7200 + index;
    const brand = brands[index % brands.length];
    const category = ["Packs", "Base layers", "Outerwear", "Accessories"][index % 4];
    const variants = (sampleProductVariantGridProps.variants ?? []).slice(0, 3).map((variant, variantIndex) => ({
      ...variant,
      productId,
      productVariantId: productId * 10 + variantIndex,
      sku: `OPS-${String(240 + index).padStart(4, "0")}-${["S", "M", "L"][variantIndex]}`,
      pickupLocations: variant.pickupLocations?.slice(0, 3),
    }));
    return {
      id: `prd-${productId}`, productId, title, brand, category,
      productDetails: { title, images: [{ url: "/products/outerwear-rack.jpg", alt: title }], badges: ["Apparel", category] },
      taxCategory: index % 4 === 0 ? "Reduced rate" : "Standard",
      isDeleted: index >= 18,
      tags: [{ label: "Requires shipping", color: "#087d70" }, ...(index % 3 === 0 ? [{ label: "Fragile", color: "#b7791f" }] : []), ...(index >= 18 ? [{ label: "Deleted", color: "#be123c" }] : [])],
      orderWarrantyReturns: {
        chips: [{ label: `Min · ${1 + index % 3}`, tone: "slate" as const }, { label: `Max · ${24 + index}`, tone: "slate" as const }],
        policies: [
          { label: "Warranty", title: "Warranty information", tone: "green" as const, html: "<p>One year of coverage for manufacturing defects.</p>" },
          { label: "Return policy · 30 days", title: "Return policy", tone: "amber" as const, html: "<p>Returns are accepted within 30 days.</p>" },
        ],
      },
      createdByUserInfo: { firstName: firstNames[index % firstNames.length], lastName: lastNames[index % lastNames.length], email: "catalog@example.com" },
      createdAt: dateFor(index), variants, actions: index >= 18 ? actions : [...actions, "delete"],
    };
  }),
  promos: Array.from({ length: 20 }, (_, index) => ({
    id: `promo-${530 + index}`,
    name: ["Fall essentials", "Black Friday preview", "Welcome offer", "Warehouse refresh"][index % 4],
    promoCode: `OPS${["FALL", "BF", "WELCOME", "ROLLBACK"][index % 4]}${20 + index}`,
    discountValue: [15, 20, 12, 25][index % 4],
    status: index % 6 === 0 ? "Scheduled" : index % 5 === 0 ? "Expired" : "Active",
    startDate: dateFor(index), expiryDate: dateFor(index + 18), actions,
  })),
  userGroups: Array.from({ length: 20 }, (_, index) => ({
    id: `grp-${160 + index}`,
    groupDetails: ["Store managers", "Warehouse team", "Sales operations", "Support leads"][index % 4], members: 8 + index * 3, createdAt: dateFor(index),
    name: ["Store managers", "Warehouse team", "Sales operations", "Support leads"][index % 4] + (index > 3 ? ` ${Math.floor(index / 4) + 1}` : ""),
    description: ["Regional store access", "Inventory and fulfillment tasks", "Customer and pipeline access", "Service queue management"][index % 4],
    memberCount: 8 + index * 3,
    permissions: [["Products", "Inventory"], ["Orders", "Shipments"], ["Leads", "Reports"], ["Messages", "Customers"]][index % 4],
    updatedAt: dateFor(index), actions,
  })),
  pickupLocations: Array.from({ length: 24 }, (_, index) => {
    const locName = ["Austin Distribution Center", "Toronto North Warehouse", "Denver Fulfillment Hub", "Chicago Regional Logistics Depot", "Seattle Port Terminal", "Atlanta Crossroads Hub", "Phoenix Valley Depot", "Boston Maritime Facility", "Portland River Center", "Miami Gateway Hub"][index % 10] + (index >= 10 ? ` · ${String(index + 1).padStart(2, "0")}` : "");
    const isCanada = index % 4 === 1;
    const isIndia = index % 7 === 5;
    const country = isCanada ? "Canada" : isIndia ? "India" : "United States";
    const countryCode = isCanada ? "CA" : isIndia ? "IN" : "US";
    const addr = {
      addressId: 100 + index,
      nickname: ["Primary Logistics Facility", "Air Freight Terminal", "Rail Intermodal Hub", "Regional Port Facility"][index % 4],
      addressNickName: ["Primary Logistics Facility", "Air Freight Terminal", "Rail Intermodal Hub", "Regional Port Facility"][index % 4],
      streetAddress: `${1400 + index * 42} Logistics Parkway`,
      street1: `${1400 + index * 42} Logistics Parkway`,
      city: ["Austin", "Toronto", "Denver", "Chicago", "Seattle", "Atlanta", "Phoenix", "Boston", "Portland", "Miami"][index % 10],
      state: ["TX", "ON", "CO", "IL", "WA", "GA", "AZ", "MA", "OR", "FL"][index % 10],
      postalCode: ["78701", "M4B 1B3", "80202", "60601", "98101", "30301", "85001", "02108", "97201", "33101"][index % 10],
      country,
      countryCode,
    };
    const shipRocketId = `SR-${78700 + index}`;
    const shippoId = `SHP-2026-${String(index + 1).padStart(3, "0")}`;
    const externalIds = [
      ...(!isCanada ? [{
        label: `ShipRocket ID: ${shipRocketId}`,
        description: "Click to copy ShipRocket ID",
        id: shipRocketId,
        color: "warning",
      }] : []),
      {
        label: `Shippo ID: ${shippoId}`,
        description: "Click to copy Shippo ID",
        id: shippoId,
        color: "info",
      },
    ];
    const isDel = index >= 20;
    return {
      id: 81 + index,
      pickupLocationId: 81 + index,
      locationName: locName,
      name: locName,
      address: addr,
      addresses: [addr],
      externalIds,
      shipRocketPickupLocationId: !isCanada ? shipRocketId : undefined,
      shippoAddressId: shippoId,
      productCount: 120 + index * 35,
      packageCount: 7 + (index % 8),
      inventory: { products: 120 + index * 35, packages: 7 + (index % 8) },
      contact: { firstName: firstNames[index % firstNames.length], lastName: lastNames[index % lastNames.length], email: `receiving${index + 1}@simplishelf.com`, phone: "+1 (512) 555-0140" },
      status: index % 7 === 0 ? "Review" : "Open",
      country,
      isDeleted: isDel,
      tags: isDel ? [{ label: "Deleted", color: "#be123c" }] : [],
      createdByUserInfo: {
        firstName: firstNames[index % firstNames.length],
        lastName: lastNames[index % lastNames.length],
        email: `${firstNames[index % firstNames.length].toLowerCase()}.${lastNames[index % lastNames.length].toLowerCase()}@simplishelf.com`,
        avatarUrl: "/avatars/sofia-bennett.svg",
      },
      createdAt: new Date(Date.UTC(2026, 8, 1 + (index % 28), 11, 15)).toISOString(),
      actions: isDel ? ["activate"] : ["view", "edit", "share", "delete"],
    };
  }),
  prospects: Array.from({ length: 20 }, (_, index) => {
    const company = companies[(index + 1) % companies.length];
    const firstName = firstNames[(index + 3) % firstNames.length];
    const lastName = lastNames[(index + 2) % lastNames.length];
    return {
      id: `prospect-${900 + index}`,
      title: company, description: "Retail operations", address: { streetAddress: "180 Logistics Way", city: regions[index % regions.length], country: "US" }, contacted: index % 2 ? "Yes" : "No", socialProfiles: "Website · LinkedIn", createdAt: dateFor(index),
      companyDetails: { company, title: "Retail operations", companySize: 25 + index * 17, annualRevenue: 880000 + index * 51000 },
      industry: ["Retail", "Outdoor goods", "Wholesale", "Consumer products"][index % 4],
      region: regions[index % regions.length],
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}.example`,
      score: 62 + ((index * 7) % 39),
      status: index % 6 === 0 ? "Contacted" : index % 4 === 0 ? "New" : "Qualified", actions,
    };
  }),
  messages: Array.from({ length: 20 }, (_, index) => ({
    id: `msg-${4100 + index}`,
    subject: ["Pickup confirmation", "Your order is on the way", "Back in stock alert", "Welcome to Northstar"][index % 4],
    description: ["A fulfillment update for a recent order.", "Tracking information and delivery estimate.", "A saved product is available again.", "A new customer welcome message."][index % 4],
    recipient: `${firstNames[index % 8].toLowerCase()}.${lastNames[index % 8].toLowerCase()}@example.com`,
    channel: ["Email", "SMS", "Email", "In-app"][index % 4],
    status: index % 7 === 0 ? "Queued" : index % 6 === 0 ? "Failed" : "Delivered",
    sentAt: dateFor(index), actions,
  })),
  purchaseOrders: Array.from({ length: 24 }, (_, index) => {
    const isDel = index === 5 || index === 17;
    const vendor = ["Nike Global", "Patagonia Logistics", "Black Diamond Supplies", "Smartwool Gear", "Arc'teryx Distribution", "Columbia Sportswear"][index % 6];
    const poStatus = ["Approved", "Pending approval", "Partially fulfilled", "Approved", "Draft", "Approved"][index % 6];
    const priority = ["High", "Medium", "Urgent", "Low", "Medium", "High"][index % 6];
    const city = ["Austin", "Chicago", "Denver", "Seattle", "Toronto", "Atlanta"][index % 6];
    const state = ["TX", "IL", "CO", "WA", "ON", "GA"][index % 6];
    const postalCode = ["78701", "60607", "80202", "98101", "M5V 2T6", "30303"][index % 6];
    const country = index % 6 === 4 ? "Canada" : "United States";
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[index % lastNames.length];
    const leadFirst = firstNames[(index + 2) % firstNames.length];
    const leadLast = lastNames[(index + 2) % lastNames.length];
    const productsSubtotal = 4_800 + index * 1_250;
    const totalDiscount = Math.round(productsSubtotal * 0.025 * 100) / 100;
    const packagingFee = 36 + index * 2;
    const totalShipping = 145 + index * 12;
    const serviceFee = 18;
    const subtotal = productsSubtotal - totalDiscount + packagingFee + totalShipping + serviceFee;
    const gstPercentage = 8.25;
    const gstAmount = Math.round(subtotal * gstPercentage) / 100;
    const grandTotal = Math.round((subtotal + gstAmount) * 100) / 100;
    const products = Array.from({ length: 3 + (index % 5) }, (_, productIndex) => {
      const productId = 6100 + index * 10 + productIndex;
      const title = productNames[(index + productIndex) % productNames.length];
      const brand = brands[(index + productIndex) % brands.length];
      const category = ["Apparel", "Packs", "Outerwear"][productIndex % 3];
      const mainImageUrl = ["/products/quilted-jacket.jpg", "/products/outerwear-rack.jpg", "/products/field-jacket.svg"][productIndex % 3];
      const quantity = 18 + ((index + productIndex) % 19);
      const pricePerUnit = 64 + ((index + productIndex) % 8) * 14;
      const productVariantId = 9100 + index * 10 + productIndex;
      return {
        productId,
        product: {
          productId,
          title,
          brand,
          category,
          mainImageUrl,
          productDetails: { title, images: [{ url: mainImageUrl, alt: title }], badges: ["Apparel", category] },
          taxCategory: productIndex % 3 === 0 ? "Reduced rate" : "Standard",
          tags: [{ label: "Requires shipping", color: "#087d70" }],
          orderWarrantyReturns: {
            chips: [{ label: "Min · 1", tone: "slate" }, { label: `Max · ${24 + productIndex}`, tone: "slate" }],
            policies: [
              { label: "Warranty", title: "Warranty information", tone: "green", html: "<p>One year of coverage for manufacturing defects.</p>" },
              { label: "Return policy", title: "Return policy", tone: "amber", html: "<p>Returns are accepted within 30 days.</p>" },
            ],
          },
          createdByUserInfo: { firstName: "Sofia", lastName: "Bennett", email: "catalog@example.com", avatarUrl: "/avatars/sofia-bennett.svg" },
        },
        productVariantId,
        variant: {
          productVariantId,
          sizeLabel: ["Small", "Medium", "Large"][productIndex % 3],
          colorLabel: ["Black", "Forest Green", "Heather Grey"][productIndex % 3],
          sku: `PO-${1001 + index}-${productId}`,
          price: pricePerUnit,
          currency: "USD",
        },
        pricePerUnit,
        quantity,
      };
    });
    const shipmentCount = 2 + (index % 2);
    const shipments = Array.from({ length: shipmentCount }, (_, shipmentIndex) => {
      const shipmentProducts = products.filter((_, productIndex) => productIndex % shipmentCount === shipmentIndex);
      const allocatedQuantity = shipmentProducts.reduce((sum, product) => sum + product.quantity, 0);
      const shipmentPlan = sampleShipmentPlans[shipmentIndex % sampleShipmentPlans.length];
      const packageAllocations = shipmentPlan.packagesUsed.map(() => [] as Array<{
        productId: number;
        productVariantId: number;
        quantity: number;
      }>);
      shipmentProducts.forEach((product) => {
        let remaining = product.quantity;
        packageAllocations.forEach((packageProducts, packageIndex) => {
          if (remaining <= 0) return;
          const packagesLeft = packageAllocations.length - packageIndex;
          const quantity = Math.ceil(remaining / packagesLeft);
          packageProducts.push({
            productId: product.productId,
            productVariantId: product.productVariantId,
            quantity,
          });
          remaining -= quantity;
        });
      });
      const packages = shipmentPlan.packagesUsed.map((packageTemplate, packageIndex) => {
        const packageProducts = packageAllocations[packageIndex];
        const packedUnits = packageProducts.reduce((sum, product) => sum + product.quantity, 0);
        const unitCapacity = Number("totalUnits" in packageTemplate ? packageTemplate.totalUnits : undefined) || packedUnits || 1;
        const quantityUsed = Math.max(1, Math.ceil(packedUnits / unitCapacity));
        const pricePerUnit = packageTemplate.packageInfo.pricePerUnit ?? 0;
        return {
          packageId: 410 + index * 12 + shipmentIndex * 4 + packageIndex,
          packageName: packageTemplate.packageInfo.packageName,
          packageType: packageTemplate.packageInfo.packageType,
          length: packageTemplate.packageInfo.length,
          breadth: packageTemplate.packageInfo.breadth,
          height: packageTemplate.packageInfo.height,
          maxWeight: packageTemplate.packageInfo.maxWeight,
          pricePerUnit,
          quantityUsed,
          totalCost: Math.round(pricePerUnit * quantityUsed * 100) / 100,
          totalWeightKgs: Math.round((shipmentPlan.totalWeightKgs * packedUnits / Math.max(1, allocatedQuantity)) * 10) / 10,
          products: packageProducts,
        };
      });
      const availableCouriers = shipmentPlan.availableCouriers.map((courier, courierIndex) => ({
        ...courier,
        providerRateId: `PO-${1001 + index}-S${shipmentIndex + 1}-RATE-${courierIndex + 1}`,
        rating: 4.6 + ((index + courierIndex) % 4) / 10,
        deliveryPerformance: 94 + ((index + courierIndex) % 6),
        pickupPerformance: 92 + ((index + courierIndex * 2) % 8),
        rtoPerformance: 88 + ((index + courierIndex) % 10),
        trackingPerformance: 96 + ((index + courierIndex) % 4),
        zone: ["Zone A", "Zone B", "Zone C"][courierIndex % 3],
        chargeWeight: Math.round((shipmentPlan.totalWeightKgs * allocatedQuantity / Math.max(1, shipmentPlan.totalQuantity)) * 10) / 10,
        isSurface: courier.courierType.toLowerCase().includes("ground") || courier.courierType.toLowerCase().includes("standard"),
        realtimeTracking: "Live tracking",
        callBeforeDelivery: "Available",
        podAvailable: "Available",
        pickupAvailability: "Daily pickup",
        cutoffTime: "4:00 PM",
        city,
        state,
        courierOption: {
          serviceLevel: courier.courierType,
          destination: `${city}, ${state}`,
          pickupWindow: "8:00 AM–5:00 PM",
          tracking: "Live tracking",
          proofOfDelivery: "Available",
        },
      }));
      const selectedCourier = availableCouriers[(index + shipmentIndex) % availableCouriers.length];
      const selectedCourierRate = selectedCourier.rate;
      const packagingCost = packages.reduce((sum, packageRow) => sum + packageRow.totalCost, 0);
      const totalWeightKgs = Math.round((shipmentPlan.totalWeightKgs * allocatedQuantity / Math.max(1, shipmentPlan.totalQuantity)) * 10) / 10;
      const pickupLocation = {
        ...shipmentPlan.pickupLocation,
        pickupLocationId: 81 + shipmentIndex,
      };
      return {
        shipmentId: 8000 + index * 3 + shipmentIndex,
        pickupLocationId: pickupLocation.pickupLocationId,
        pickupLocation,
        totalWeightKgs,
        totalQuantity: allocatedQuantity,
        expectedDeliveryDate: selectedCourier.edd ?? dateFor(index + shipmentIndex + 5),
        packagingCost,
        shippingCost: selectedCourierRate,
        totalCost: packagingCost + selectedCourierRate,
        selectedCourierCompanyId: selectedCourier.courierCompanyId,
        selectedCourierName: selectedCourier.courierName,
        selectedCourierRate,
        selectedCourierMinWeight: ("minWeight" in selectedCourier ? selectedCourier.minWeight : undefined) ?? 1,
        selectedCourierMetadata: JSON.stringify(selectedCourier.courierOption),
        availableCouriers,
        products: shipmentProducts.map((product) => ({
          productId: product.productId,
          productVariantId: product.productVariantId,
          allocatedQuantity: product.quantity,
          allocatedPrice: product.pricePerUnit,
          product: product.product,
          variant: product.variant,
        })),
        packages,
      };
    });
    const paymentCount = index % 3 === 0 ? 1 : 1 + (index % 2);
    const payments = Array.from({ length: paymentCount }, (_, paymentIndex) => {
      const amountPaid = paymentCount === 1 && index % 3 === 0
        ? grandTotal
        : Math.round(grandTotal * (paymentIndex === 0 ? 0.62 : 0.38) * 100) / 100;
      return {
        paymentId: 9500 + index * 2 + paymentIndex,
        entityType: "PURCHASE_ORDER",
        entityId: 1001 + index,
        paymentGateway: paymentIndex % 2 ? "Stripe" : "Razorpay",
        paymentMethod: paymentIndex % 2 ? "Bank transfer" : "Corporate Visa ···· 4242",
        paymentStatus: index % 3 === 0 ? "CAPTURED" : paymentIndex === 0 ? "CAPTURED" : "PENDING",
        amountPaid,
        currency: "USD",
        stripePaymentIntentId: paymentIndex % 2 ? `pi_po_${1001 + index}_${paymentIndex + 1}` : undefined,
        razorpayPaymentId: paymentIndex % 2 ? undefined : `pay_po_${1001 + index}_${paymentIndex + 1}`,
        paymentDate: dateFor(index + paymentIndex),
        capturedAt: dateFor(index + paymentIndex),
      };
    });
    const purchaseOrderNumber = `PO-${1001 + index}`;
    const manifestRows = products.map((line) => {
      const productName = line.product.title.replace(/"/gu, '""');
      return `${line.variant.sku},"${productName}",${line.quantity},${line.pricePerUnit.toFixed(2)}`;
    });
    const packingRows = products.map((line) => {
      const productName = line.product.title.replace(/"/gu, '""');
      return `${line.variant.sku},"${productName}",${line.quantity}`;
    });
    const productManifest = ["SKU,Product,Quantity,Unit price", ...manifestRows].join("\n");
    const attachmentDocuments = [
      {
        fileName: `${purchaseOrderNumber}-supplier-invoice.txt`,
        mimeType: "text/plain",
        contents: `SUPPLIER INVOICE\nInvoice: INV-${1001 + index}-01\nPurchase order: ${purchaseOrderNumber}\nSupplier: ${vendor}\nProducts: ${products.length}\nProducts subtotal: $${productsSubtotal.toFixed(2)}\nDiscount: $${totalDiscount.toFixed(2)}\nAmount due: $${grandTotal.toFixed(2)}\nPayment terms: Net 30`,
      },
      {
        fileName: `${purchaseOrderNumber}-receiving-manifest.csv`,
        mimeType: "text/csv",
        contents: productManifest,
      },
      {
        fileName: `${purchaseOrderNumber}-order-confirmation.txt`,
        mimeType: "text/plain",
        contents: `PURCHASE ORDER CONFIRMATION\nPurchase order: ${purchaseOrderNumber}\nSupplier: ${vendor}\nStatus: ${poStatus}\nExpected delivery: ${dateFor(index + 3)}\nShip to: ${city}, ${state} ${postalCode}\nConfirmed product lines: ${products.length}`,
      },
      {
        fileName: `${purchaseOrderNumber}-vendor-quote.csv`,
        mimeType: "text/csv",
        contents: `Reference,Vendor,Products subtotal,Discount,Quoted total\n${purchaseOrderNumber},"${vendor}",${productsSubtotal.toFixed(2)},${totalDiscount.toFixed(2)},${grandTotal.toFixed(2)}`,
      },
      {
        fileName: `${purchaseOrderNumber}-packing-list.csv`,
        mimeType: "text/csv",
        contents: `SKU,Product,Units\n${packingRows.join("\n")}`,
      },
      {
        fileName: `${purchaseOrderNumber}-product-specifications.json`,
        mimeType: "application/json",
        contents: JSON.stringify(products.map((line) => ({
          sku: line.variant.sku,
          product: line.product.title,
          variant: `${line.variant.sizeLabel} / ${line.variant.colorLabel}`,
          quantity: line.quantity,
          unitPrice: line.pricePerUnit,
        })), null, 2),
      },
      {
        fileName: `${purchaseOrderNumber}-quality-inspection.txt`,
        mimeType: "text/plain",
        contents: `QUALITY INSPECTION RECORD\nPurchase order: ${purchaseOrderNumber}\nSupplier: ${vendor}\nInspection status: Passed\nSampling plan: AQL 2.5\nProduct lines inspected: ${products.length}\nDisposition: Approved for receiving`,
      },
      {
        fileName: `${purchaseOrderNumber}-certificate-of-conformance.txt`,
        mimeType: "text/plain",
        contents: `CERTIFICATE OF CONFORMANCE\nPurchase order: ${purchaseOrderNumber}\nSupplier: ${vendor}\nThe goods listed on the accompanying manifest conform to the specifications and quantities stated on this purchase order.\nAuthorized by: Supplier Quality`,
      },
      {
        fileName: `${purchaseOrderNumber}-country-of-origin.txt`,
        mimeType: "text/plain",
        contents: `COUNTRY OF ORIGIN DECLARATION\nPurchase order: ${purchaseOrderNumber}\nSupplier: ${vendor}\nDestination: ${country}\nOrigin declaration: Country of origin is recorded on each product's manufacturing label.\nProduct lines: ${products.length}`,
      },
      {
        fileName: `${purchaseOrderNumber}-freight-booking.txt`,
        mimeType: "text/plain",
        contents: `FREIGHT BOOKING\nPurchase order: ${purchaseOrderNumber}\nDestination: ${city}, ${state} ${postalCode}\nExpected delivery: ${dateFor(index + 3)}\nFreight charge: $${totalShipping.toFixed(2)}\nService level: Standard ground`,
      },
      {
        fileName: `${purchaseOrderNumber}-delivery-checklist.txt`,
        mimeType: "text/plain",
        contents: `RECEIVING CHECKLIST\nPurchase order: ${purchaseOrderNumber}\n[ ] Verify carton count\n[ ] Match product SKUs to receiving manifest\n[ ] Record damaged goods\n[ ] Confirm quantities in inventory\nReceiving location: ${city}, ${state}`,
      },
      {
        fileName: `${purchaseOrderNumber}-remittance-advice.txt`,
        mimeType: "text/plain",
        contents: `REMITTANCE ADVICE\nPurchase order: ${purchaseOrderNumber}\nPayee: ${vendor}\nInvoice: INV-${1001 + index}-01\nRemittance amount: $${grandTotal.toFixed(2)}\nCurrency: USD\nReference: ${purchaseOrderNumber}`,
      },
    ];
    const attachments = attachmentDocuments.map((attachment) => ({
      key: attachment.fileName,
      mimeType: attachment.mimeType,
      value: `data:${attachment.mimeType};charset=utf-8,${encodeURIComponent(attachment.contents)}`,
      size: new TextEncoder().encode(attachment.contents).length,
    }));

    return {
      id: `po-${1001 + index}`,
      purchaseOrderId: 1001 + index,
      purchaseOrderNumber: `PO-${1001 + index}`,
      vendorNumber: `VEND-88${index + 10}`,
      vendor,
      purchaseOrderStatus: poStatus,
      status: poStatus,
      priority,
      expectedDeliveryDate: dateFor(index + 3),
      expectedDelivery: "Nov 28, 2026, 12:00 PM",
      grandTotal,
      currency: "USD",
      pendingAmount: Math.max(0, grandTotal - payments.reduce((sum, payment) => sum + (payment.paymentStatus === "CAPTURED" ? payment.amountPaid : 0), 0)),
      purchaseOrderDetails: {
        purchaseOrderNumber: `PO-${1001 + index}`,
        vendor,
        vendorNumber: `VEND-88${index + 10}`,
        status: poStatus,
        priority,
        expectedDelivery: "Nov 28, 2026, 12:00 PM",
        expectedDeliveryDate: dateFor(index + 3),
        currency: "USD",
        grandTotal,
        pendingAmount: Math.max(0, grandTotal - payments.reduce((sum, payment) => sum + (payment.paymentStatus === "CAPTURED" ? payment.amountPaid : 0), 0)),
      },
      address: {
        nickname: "Primary Logistics Facility",
        nameOnAddress: `${firstName} ${lastName}`,
        avatarUrl: `/avatars/${firstName.toLowerCase()}-${lastName.toLowerCase()}.svg`,
        streetAddress: `${1200 + index * 40} Logistics Parkway`,
        city,
        state,
        postalCode,
        country,
        emailOnAddress: "receiving@simplishelf.com",
        phoneOnAddress: "+1 (512) 555-0184",
      },
      assignmentAndAudit: {
        assignedTo: {
          firstName: leadFirst,
          lastName: leadLast,
          email: `${leadFirst.toLowerCase()}.${leadLast.toLowerCase()}@simplishelf.com`,
          avatarUrl: "/avatars/sofia-bennett.svg",
        },
        createdBy: {
          firstName,
          lastName,
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@simplishelf.com`,
          createdAt: dateFor(index),
          avatarUrl: "/avatars/sofia-bennett.svg",
        },
      },
      purchaseOrderResources: {
        productCount: products.length,
        shipmentCount: shipments.length,
        financials: `$${grandTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        grandTotal,
        paymentCount: payments.length,
        attachmentCount: attachments.length,
      },
      products,
      shipments,
      payments,
      attachments,
      isDeleted: isDel,
      approvedByUser: poStatus === "Approved" ? {
        firstName: "Sofia",
        lastName: "Bennett",
        email: "sofia.bennett@simplishelf.com",
      } : null,
      approvedDate: poStatus === "Approved" ? dateFor(index - 1) : null,
      rejectedByUser: poStatus === "Rejected" ? {
        firstName: "Jordan",
        lastName: "Rivera",
        email: "jordan.rivera@simplishelf.com",
      } : null,
      rejectedDate: poStatus === "Rejected" ? dateFor(index - 1) : null,
      orderSummary: {
        productsSubtotal,
        totalDiscount,
        packagingFee,
        totalShipping,
        serviceFee,
        subtotal,
        gstPercentage,
        gstAmount,
        grandTotal,
        pendingAmount: Math.max(0, grandTotal - payments.reduce((sum, payment) => sum + (payment.paymentStatus === "CAPTURED" ? payment.amountPaid : 0), 0)),
        currency: "USD",
        priority,
        expectedDeliveryDate: dateFor(index + 3),
        address: {
          nickname: "Primary Logistics Facility",
          nameOnAddress: `${firstName} ${lastName}`,
          streetAddress: `${1200 + index * 40} Logistics Parkway`,
          city,
          state,
          postalCode,
          country,
          emailOnAddress: "receiving@simplishelf.com",
          phoneOnAddress: "+1 (512) 555-0184",
        },
      },
      lead: {
        leadId: 500 + index,
        firstName: leadFirst,
        lastName: leadLast,
        email: `${leadFirst.toLowerCase()}.${leadLast.toLowerCase()}@simplishelf.com`,
        phone: "+1 (512) 555-0199",
      },
      createdByUser: {
        userId: 200 + index,
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@simplishelf.com`,
      },
      tags: isDel ? [{ label: "Deleted", color: "#be123c" }] : [],
      actions: isDel ? ["activate"] : ["view", "edit", "share", "delete"],
    };
  }),
  orders: Array.from({ length: 24 }, (_, index) => {
    const isDel = index === 7 || index === 19;
    const orderStatus = ["PAID", "PENDING_PAYMENT", "PROCESSING", "PAID", "CANCELLED", "FULFILLED"][index % 6];
    const clientName = ["Apex Retail US", "Cascade Outfitters", "Summit Athletics", "Northern Peak"][index % 4];
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[index % lastNames.length];
    const city = ["San Francisco", "Austin", "New York", "Chicago", "Seattle", "Boston"][index % 6];
    const state = ["CA", "TX", "NY", "IL", "WA", "MA"][index % 6];
    const postalCode = ["94105", "78701", "10001", "60601", "98101", "02108"][index % 6];
    const grandTotal = 340 + index * 85;
    const websiteDomain = clientName.toLowerCase().replace(/[^a-z0-9]/g, "");
    const storefrontWebsite = `https://${websiteDomain}.com`;
    const channels = ["Shopify Web Storefront", "Direct Online Store", "Mobile App (iOS)", "B2B Wholesale Portal"];
    const channel = channels[index % channels.length];
    const paymentMethods = ["Visa •••• 4242", "Mastercard •••• 5555", "PayPal Balance", "Apple Pay"];
    const paymentMethod = paymentMethods[index % paymentMethods.length];
    const paymentStatus =
      orderStatus === "PAID" || orderStatus === "FULFILLED"
        ? "Captured"
        : orderStatus === "PENDING_PAYMENT"
        ? "Pending"
        : orderStatus === "CANCELLED"
        ? "Voided"
        : "Authorized";
    const phone = `+1 (512) 555-01${String(10 + index).slice(-2)}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`;
    const avatarUrl = index % 2 === 0 ? "/avatars/sofia-bennett.svg" : undefined;

    const productsCount = 2 + (index % 3);
    const orderProducts = Array.from({ length: productsCount }, (_, productIndex) => {
      const productId = 7100 + index * 10 + productIndex;
      const title = productNames[(index + productIndex) % productNames.length];
      const brand = brands[(index + productIndex) % brands.length];
      const category = ["Apparel", "Packs", "Outerwear"][productIndex % 3];
      const mainImageUrl = ["/products/quilted-jacket.jpg", "/products/outerwear-rack.jpg", "/products/field-jacket.svg"][productIndex % 3];
      const quantity = 1 + ((index + productIndex) % 3);
      const pricePerUnit = 48 + ((index + productIndex) % 6) * 18;
      const productVariantId = 9500 + index * 10 + productIndex;
      return {
        productId,
        product: {
          productId,
          title,
          brand,
          category,
          mainImageUrl,
          productDetails: { title, images: [{ url: mainImageUrl, alt: title }], badges: ["Storefront", category] },
          taxCategory: productIndex % 2 === 0 ? "Reduced rate" : "Standard",
          tags: [{ label: "Storefront item", color: "#087d70" }],
          createdByUserInfo: { firstName, lastName, email, avatarUrl },
        },
        productVariantId,
        variant: {
          productVariantId,
          sizeLabel: ["Small", "Medium", "Large"][productIndex % 3],
          colorLabel: ["Black", "Midnight Navy", "Heather Grey"][productIndex % 3],
          sku: `ORD-${202600 + index}-${productId}`,
          price: pricePerUnit,
          currency: "USD",
        },
        pricePerUnit,
        quantity,
      };
    });

    const shipmentCount = 1 + (index % 2);
    const orderShipments = Array.from({ length: shipmentCount }, (_, shipmentIndex) => {
      const shipmentProducts = orderProducts.filter((_, productIndex) => productIndex % shipmentCount === shipmentIndex);
      const allocatedQuantity = shipmentProducts.reduce((sum, product) => sum + product.quantity, 0);
      const shipmentPlan = sampleShipmentPlans[shipmentIndex % sampleShipmentPlans.length];
      const packages = [
        {
          packageId: 620 + index * 6 + shipmentIndex * 2,
          packageName: "Standard shipping carton",
          packageType: "Carton box",
          length: 35,
          breadth: 25,
          height: 20,
          maxWeight: 10,
          pricePerUnit: 4.5,
          quantityUsed: 1,
          totalCost: 4.5,
          totalWeightKgs: 2.4 + (shipmentIndex * 0.8),
          products: shipmentProducts.map((p) => ({ productId: p.productId, productVariantId: p.productVariantId, quantity: p.quantity })),
        },
      ];
      const availableCouriers = shipmentPlan.availableCouriers.map((courier, courierIndex) => ({
        ...courier,
        providerRateId: `ORD-${202600 + index}-S${shipmentIndex + 1}-RATE-${courierIndex + 1}`,
        rating: 4.8,
        deliveryPerformance: 98,
        pickupPerformance: 96,
        rtoPerformance: 92,
        trackingPerformance: 97,
        zone: ["Zone 1", "Zone 2", "Zone 3"][courierIndex % 3],
        chargeWeight: 2.5,
        isSurface: false,
        realtimeTracking: "Live tracking",
        city,
        state,
        courierOption: {
          serviceLevel: courier.courierType,
          destination: `${city}, ${state}`,
          tracking: "Live tracking",
          proofOfDelivery: "Required",
        },
      }));
      const selectedCourier = availableCouriers[shipmentIndex % availableCouriers.length];
      return {
        shipmentId: 9200 + index * 2 + shipmentIndex,
        pickupLocationId: 81 + shipmentIndex,
        pickupLocation: {
          ...shipmentPlan.pickupLocation,
          pickupLocationId: 81 + shipmentIndex,
        },
        totalWeightKgs: 2.4,
        totalQuantity: allocatedQuantity,
        expectedDeliveryDate: dateFor(index + shipmentIndex + 3),
        packagingCost: 4.5,
        shippingCost: selectedCourier?.rate ?? 15,
        totalCost: 4.5 + (selectedCourier?.rate ?? 15),
        selectedCourierCompanyId: selectedCourier?.courierCompanyId ?? 1,
        selectedCourierName: selectedCourier?.courierName ?? "FedEx Home Delivery",
        selectedCourierRate: selectedCourier?.rate ?? 15,
        selectedCourierMetadata: JSON.stringify(selectedCourier?.courierOption ?? {}),
        availableCouriers,
        products: shipmentProducts.map((p) => ({
          productId: p.productId,
          productVariantId: p.productVariantId,
          allocatedQuantity: p.quantity,
          allocatedPrice: p.pricePerUnit,
          product: p.product,
          variant: p.variant,
        })),
        packages,
      };
    });

    const paymentRecords = [
      {
        paymentId: 9800 + index,
        entityType: "STOREFRONT_ORDER",
        entityId: 202600 + index,
        paymentGateway: index % 2 === 0 ? "Stripe" : "Shopify Payments",
        paymentMethod,
        paymentStatus,
        amountPaid: orderStatus === "PAID" || orderStatus === "FULFILLED" ? grandTotal : orderStatus === "CANCELLED" ? 0 : Math.round(grandTotal * 0.5 * 100) / 100,
        amount: grandTotal,
        currency: "USD",
        transactionId: `txn_ord_${202600 + index}`,
        paymentDate: dateFor(index),
        capturedAt: dateFor(index),
      },
    ];

    const attachmentRecords = [
      {
        id: `att-ord-${202600 + index}-1`,
        fileName: `ORD-2026-${202600 + index}-invoice.pdf`,
        name: `ORD-2026-${202600 + index}-invoice.pdf`,
        type: "Invoice",
        mimeType: "application/pdf",
        size: "148 KB",
        url: `/documents/orders/ORD-${202600 + index}-invoice.pdf`,
        createdAt: dateFor(index),
      },
      {
        id: `att-ord-${202600 + index}-2`,
        fileName: `ORD-2026-${202600 + index}-packing-slip.pdf`,
        name: `ORD-2026-${202600 + index}-packing-slip.pdf`,
        type: "Packing Slip",
        mimeType: "application/pdf",
        size: "96 KB",
        url: `/documents/orders/ORD-${202600 + index}-packing-slip.pdf`,
        createdAt: dateFor(index),
      },
    ];

    const orderSummary = {
      productsSubtotal: Math.round(grandTotal * 0.85),
      totalShipping: 15.0,
      packagingFee: 4.5,
      serviceFee: 2.5,
      subtotal: Math.round(grandTotal * 0.9),
      gstAmount: Math.round(grandTotal * 0.08),
      totalDiscount: index % 3 === 0 ? 25.0 : 0,
      grandTotal,
      currency: "USD",
      pendingAmount: orderStatus === "PENDING_PAYMENT" ? Math.round(grandTotal * 0.5) : 0,
    };

    return {
      id: `ord-${202600 + index}`,
      orderId: 202600 + index,
      storefrontOrderId: 202600 + index,
      orderNumber: `ORD-2026-${202600 + index}`,
      orderStatus,
      status: orderStatus,
      clientName,
      storefrontName: clientName,
      storefrontWebsite,
      website: storefrontWebsite,
      channel,
      customerName: `${firstName} ${lastName}`,
      customerFirstName: firstName,
      customerLastName: lastName,
      customerEmail: email,
      customerPhone: phone,
      customerAvatarUrl: avatarUrl,
      customerDetails: {
        name: `${firstName} ${lastName}`,
        email,
        phone,
        avatarUrl,
      },
      orderDate: dateFor(index),
      createdAt: dateFor(index),
      currency: "USD",
      grandTotal,
      financials: grandTotal,
      productsSubtotal: Math.round(grandTotal * 0.85),
      totalShipping: 15.0,
      salesTax: Math.round(grandTotal * 0.08),
      totalDiscount: index % 3 === 0 ? 25.0 : 0,
      paymentMethod,
      paymentStatus,
      lineCount: orderProducts.length,
      shippingAddress: {
        nameOnAddress: `${firstName} ${lastName}`,
        streetAddress: `${400 + index * 25} Market Street`,
        streetAddress2: index % 2 === 0 ? "Suite 400" : undefined,
        city,
        state,
        postalCode,
        country: "United States",
        emailOnAddress: email,
        phoneOnAddress: phone,
      },
      products: orderProducts,
      orderLines: orderProducts,
      shipments: orderShipments,
      payments: paymentRecords,
      attachments: attachmentRecords,
      orderSummary,
      purchaseOrderResources: {
        productCount: orderProducts.length,
        shipmentCount: orderShipments.length,
        hasFinancials: true,
        paymentCount: paymentRecords.length,
        attachmentCount: attachmentRecords.length,
        attachmentsAvailable: !isDel,
        isDeleted: isDel,
      },
      isDeleted: isDel,
      tags: isDel ? [{ label: "Deleted", color: "#be123c" }] : [],
      actions: isDel ? ["activate"] : ["view", "edit", "share", "delete"],
    };
  }),
  payments: Array.from({ length: 24 }, (_, index) => {
    const gateways = ["STRIPE", "RAZORPAY", "PAYPAL", "STRIPE", "RAZORPAY"];
    const gateway = gateways[index % gateways.length];
    const methods = ["CARD", "UPI", "PAYPAL", "CARD", "NETBANKING"];
    const method = methods[index % methods.length];
    const statuses = ["CAPTURED", "AUTHORIZED", "PENDING", "PARTIALLY_REFUNDED", "FAILED", "REFUNDED"];
    const paymentStatus = statuses[index % statuses.length];
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[index % lastNames.length];
    const orderAmount = 150 + index * 42.5;
    const amountRefunded = paymentStatus === "PARTIALLY_REFUNDED"
      ? Math.round(orderAmount * 0.25 * 100) / 100
      : paymentStatus === "REFUNDED" ? orderAmount : 0;
    const isRazorpay = gateway === "RAZORPAY";
    const isStripe = gateway === "STRIPE";
    const isPayPal = gateway === "PAYPAL";
    const isFailed = paymentStatus === "FAILED";
    const paymentMethod = method === "CARD" ? "Card" : method === "UPI" ? "UPI" : method === "PAYPAL" ? "PayPal" : "Net banking";
    const currency = isRazorpay ? "INR" : "USD";
    const paymentId = 7000 + index;
    const entityType = index % 3 === 0 ? "STOREFRONT_ORDER" : "PURCHASE_ORDER";
    const entityId = 1001 + (index % 12);
    const paidAmount = ["CAPTURED", "PARTIALLY_REFUNDED", "REFUNDED"].includes(paymentStatus)
      ? orderAmount
      : 0;
    const paymentDate = dateFor(index);
    const createdAt = dateFor(index);
    const updatedAt = dateFor(index + 1);
    const lastRefundId = amountRefunded > 0 ? `rf_${8000 + index}` : undefined;

    return {
      id: `payment-${paymentId}`,
      paymentId,
      entityType,
      entityId,
      description: entityType === "PURCHASE_ORDER"
        ? `Supplier payment for inbound order ${entityId}`
        : `Storefront checkout for ${firstName} ${lastName}`,
      invoiceId: `INV-${entityId}-${String(index + 1).padStart(3, "0")}`,
      customerName: `${firstName} ${lastName}`,
      customerEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      customerPhone: `+1 (512) 555-${String(1000 + index).slice(-4)}`,
      billingAddress: {
        streetAddress: `${400 + index * 10} Market Street`,
        city: ["San Francisco", "Austin", "New York", "Chicago", "Denver", "Seattle"][index % 6],
        state: ["CA", "TX", "NY", "IL", "CO", "WA"][index % 6],
        postalCode: ["94105", "78701", "10001", "60607", "80202", "98101"][index % 6],
        country: "United States",
      },
      createdByUser: {
        firstName: ["Avery", "Jordan", "Luca", "Sofia", "Maya"][index % 5],
        lastName: ["Chen", "Rivera", "Martin", "Bennett", "Patel"][index % 5],
        email: `${["avery.chen", "jordan.rivera", "luca.martin", "sofia.bennett", "maya.patel"][index % 5]}@simplishelf.com`,
        createdAt,
      },
      paymentGateway: gateway,
      paymentMethod,
      paymentStatus,
      currency,
      orderAmount,
      orderAmountPaise: Math.round(orderAmount * 100),
      amountPaid: paidAmount,
      amountPaidPaise: Math.round(paidAmount * 100),
      razorpayFee: isRazorpay ? Math.round(orderAmount * 0.02 * 100) / 100 : undefined,
      razorpayFeePaise: isRazorpay ? Math.round(orderAmount * 2) : undefined,
      razorpayTax: isRazorpay ? Math.round(orderAmount * 0.0036 * 100) / 100 : undefined,
      razorpayTaxPaise: isRazorpay ? Math.round(orderAmount * 0.36) : undefined,
      cardNetwork: method === "CARD" ? (index % 2 === 0 ? "Visa" : "Mastercard") : undefined,
      cardLast4: method === "CARD" ? String(4242 + index).slice(-4) : undefined,
      cardType: method === "CARD" ? "credit" : undefined,
      cardIssuer: method === "CARD" ? ["Chase", "Capital One", "Wells Fargo"][index % 3] : undefined,
      cardInternational: method === "CARD" ? index % 4 === 0 : undefined,
      emiTenure: method === "CARD" && index % 7 === 0 ? 6 : undefined,
      upiVpa: method === "UPI" ? `${firstName.toLowerCase()}@okbank` : undefined,
      upiTransactionId: method === "UPI" ? `UPI${20260000 + index}` : undefined,
      bankCode: method === "NETBANKING" ? "HDFC" : undefined,
      bankName: method === "NETBANKING" ? "HDFC Bank" : undefined,
      walletName: method === "PAYPAL" ? "PayPal Wallet" : undefined,
      amountRefunded,
      amountRefundedPaise: Math.round(amountRefunded * 100),
      refundCount: amountRefunded > 0 ? (paymentStatus === "PARTIALLY_REFUNDED" ? 1 : 2) : 0,
      lastRefundId,
      lastRefundAt: lastRefundId ? dateFor(index + 2) : undefined,
      refundStatus: amountRefunded === 0 ? undefined : paymentStatus === "PARTIALLY_REFUNDED" ? "PROCESSING" : "COMPLETED",
      settlementId: paymentStatus === "CAPTURED" || amountRefunded > 0 ? `set_${5000 + index}` : undefined,
      settlementStatus: isFailed ? "NOT_SETTLED" : paidAmount > 0 && index % 3 === 0 ? "PENDING" : paidAmount > 0 ? "SETTLED" : "NOT_STARTED",
      settledAt: paidAmount > 0 && index % 3 !== 0 ? dateFor(index + 1) : undefined,
      errorCode: isFailed ? "PAYMENT_DECLINED" : undefined,
      errorDescription: isFailed ? "The issuing bank declined the transaction. Please use another payment method." : undefined,
      errorSource: isFailed ? "ISSUER" : undefined,
      errorReason: isFailed ? "DECLINED_BY_ISSUER" : undefined,
      stripeCheckoutSessionId: isStripe ? `cs_test_${100000 + index}xQp4` : undefined,
      stripePaymentIntentId: isStripe && paidAmount > 0 ? `pi_${300000 + index}Jf9` : undefined,
      paypalOrderId: isPayPal ? `PAYPAL-${20260000 + index}` : undefined,
      paypalCaptureId: isPayPal && paidAmount > 0 ? `CAP-${20260000 + index}` : undefined,
      razorpayOrderId: isRazorpay ? `order_${500000 + index}rZ8` : undefined,
      razorpayReceipt: isRazorpay ? `PO-${entityId}-PAY-${index + 1}` : undefined,
      razorpayPaymentId: isRazorpay && paidAmount > 0 ? `pay_${600000 + index}zK4` : undefined,
      razorpayCustomerId: isRazorpay ? `cust_${9000 + index}` : undefined,
      paymentDate,
      capturedAt: paidAmount > 0 ? dateFor(index) : undefined,
      orderCreatedAt: dateFor(index),
      orderExpiresAt: dateFor(index + 3),
      payerIpAddress: `192.0.2.${20 + index}`,
      payerUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36",
      isTestPayment: index % 6 === 5,
      createdUser: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      modifiedUser: `ops.${lastName.toLowerCase()}@example.com`,
      createdAt,
      updatedAt,
      notes: index % 3 === 0 ? "Reconciled against the customer invoice and settlement report." : "Payment created from the checkout workflow.",
      paymentMetadata: {
        gateway,
        paymentMethod,
        entityType,
        entityId,
        providerReference: isStripe
          ? `pi_${300000 + index}Jf9`
          : isPayPal ? `CAP-${20260000 + index}` : `pay_${600000 + index}zK4`,
        instrument: method === "CARD"
          ? { network: index % 2 === 0 ? "Visa" : "Mastercard", last4: String(4242 + index).slice(-4), issuer: ["Chase", "Capital One", "Wells Fargo"][index % 3] }
          : method === "UPI" ? { transactionId: `UPI${20260000 + index}` }
            : method === "NETBANKING" ? { bank: "HDFC Bank", bankCode: "HDFC" }
              : { wallet: "PayPal Wallet" },
        isTestPayment: index % 6 === 5,
        ...(isFailed ? { error: { code: "PAYMENT_DECLINED", source: "ISSUER", reason: "DECLINED_BY_ISSUER" } } : {}),
      },
      actions: ["view", ...(paidAmount > amountRefunded ? ["refund"] : []), "share"],
    };
  }),
};

