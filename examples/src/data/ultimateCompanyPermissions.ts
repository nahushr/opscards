export interface UltimateCompanyPermissionRecord {
  id: number;
  permissionId: number;
  permissionName: string;
  permissionCode: string;
  category: string;
  description: string;
  isDeleted: boolean;
  actions: string[];
}

const RAW_PERMISSIONS: Array<[code: string, category: string, description: string]> = [
  // User Management
  ["ViewUser", "User Management", "View user directory and user profiles."],
  ["InsertUser", "User Management", "Create and invite new user accounts."],
  ["UpdateUser", "User Management", "Modify user details, roles, and statuses."],
  ["DeleteUser", "User Management", "Deactivate or remove user accounts."],
  ["ViewGroups", "User Management", "View user groups and memberships."],
  ["InsertGroups", "User Management", "Create new user groups."],
  ["UpdateGroups", "User Management", "Edit user group details and members."],
  ["DeleteGroups", "User Management", "Delete or archive user groups."],
  ["ViewUserViews", "User Management", "View saved views on the users grid."],
  ["InsertUserViews", "User Management", "Create saved views on the users grid."],
  ["DeleteUserViews", "User Management", "Delete saved views on the users grid."],
  ["ViewUserGroupViews", "User Management", "View saved views on the user groups grid."],
  ["InsertUserGroupViews", "User Management", "Create saved views on the user groups grid."],
  ["DeleteUserGroupViews", "User Management", "Delete saved views on the user groups grid."],
  // Address Management
  ["ViewAddress", "Address Management", "View saved customer and facility addresses."],
  ["InsertAddress", "Address Management", "Add new addresses to address books."],
  ["UpdateAddress", "Address Management", "Edit existing address book entries."],
  ["DeleteAddress", "Address Management", "Remove addresses from address books."],
  // Client Management
  ["ViewClient", "Client Management", "View client accounts and metadata."],
  ["InsertClient", "Client Management", "Create new client records."],
  ["UpdateClient", "Client Management", "Update client account details."],
  ["DeleteClient", "Client Management", "Deactivate or remove client accounts."],
  // Lead Management
  ["ViewLeads", "Lead Management", "View sales leads and pipeline entries."],
  ["InsertLeads", "Lead Management", "Create new sales leads."],
  ["UpdateLeads", "Lead Management", "Edit lead details and stages."],
  ["ToggleLeads", "Lead Management", "Activate or deactivate leads."],
  ["ViewLeadViews", "Lead Management", "View saved views on the leads grid."],
  ["InsertLeadViews", "Lead Management", "Create saved views on the leads grid."],
  ["DeleteLeadViews", "Lead Management", "Delete saved views on the leads grid."],
  // Marketing (Promos)
  ["ViewPromos", "Marketing (Promos)", "View promotional campaigns and codes."],
  ["InsertPromos", "Marketing (Promos)", "Create new promotion campaigns."],
  ["UpdatePromos", "Marketing (Promos)", "Update existing promotion rules."],
  ["DeletePromos", "Marketing (Promos)", "Deactivate or delete promotions."],
  ["ViewPromoViews", "Marketing (Promos)", "View saved views on the promo grid."],
  ["InsertPromoViews", "Marketing (Promos)", "Create saved views on the promo grid."],
  ["DeletePromoViews", "Marketing (Promos)", "Delete saved views on the promo grid."],
  // Product Management
  ["ViewProducts", "Product Management", "View catalog products and variants."],
  ["InsertProducts", "Product Management", "Create new catalog products."],
  ["UpdateProducts", "Product Management", "Edit product pricing, media, and metadata."],
  ["DeleteProducts", "Product Management", "Archive or delete products."],
  ["ToggleProductAvailability", "Product Management", "Toggle product stock availability."],
  ["ToggleProductReturns", "Product Management", "Enable or disable returns for a product."],
  ["ViewProductViews", "Product Management", "View saved views on the product grid."],
  ["InsertProductViews", "Product Management", "Create saved views on the product grid."],
  ["DeleteProductViews", "Product Management", "Delete saved views on the product grid."],
  // Package Management
  ["ViewPackages", "Package Management", "View packaging cartons and specs."],
  ["InsertPackages", "Package Management", "Add new packaging types."],
  ["UpdatePackages", "Package Management", "Edit packaging dimensions and costs."],
  ["TogglePackages", "Package Management", "Activate or deactivate packaging types."],
  ["ViewPackageViews", "Package Management", "View saved views on the package grid."],
  ["InsertPackageViews", "Package Management", "Create saved views on the package grid."],
  ["DeletePackageViews", "Package Management", "Delete saved views on the package grid."],
  // Logistics (Pickup Locations)
  ["ViewPickupLocations", "Logistics (Pickup Locations)", "View fulfillment centers and hubs."],
  ["InsertPickupLocations", "Logistics (Pickup Locations)", "Create new pickup locations."],
  ["UpdatePickupLocations", "Logistics (Pickup Locations)", "Edit pickup location settings."],
  ["DeletePickupLocations", "Logistics (Pickup Locations)", "Remove pickup locations."],
  ["ViewPickupLocationMap", "Logistics (Pickup Locations)", "View pickup locations on the map."],
  ["ViewPickupLocationViews", "Logistics (Pickup Locations)", "View saved views on pickup locations."],
  ["InsertPickupLocationViews", "Logistics (Pickup Locations)", "Create saved views on pickup locations."],
  ["DeletePickupLocationViews", "Logistics (Pickup Locations)", "Delete saved views on pickup locations."],
  // Purchase Management
  ["ViewPurchaseOrders", "Purchase Management", "View enterprise purchase orders."],
  ["InsertPurchaseOrders", "Purchase Management", "Create new purchase orders."],
  ["UpdatePurchaseOrders", "Purchase Management", "Edit purchase order details."],
  ["TogglePurchaseOrders", "Purchase Management", "Approve, reject, or toggle purchase orders."],
  // Customer Order Management
  ["ViewOrders", "Customer Order Management", "View storefront customer orders."],
  ["UPDATE_ORDERS_PLACEHOLDER", "Customer Order Management", "Update storefront order details."],
  ["CancelOrders", "Customer Order Management", "Cancel customer orders."],
  // Shipment Management
  ["ViewShipments", "Shipment Management", "View outbound and return shipments."],
  ["CancelShipment", "Shipment Management", "Cancel pending shipments."],
  ["ProcessShipmentReturns", "Shipment Management", "Process shipment returns."],
  ["StartShipmentClaim", "Shipment Management", "Open insurance claims for shipments."],
  // Payment Management
  ["ViewPayments", "Payment Management", "View payment transactions and receipts."],
  ["ProcessRefunds", "Payment Management", "Issue partial or full refunds."],
  // Reporting
  ["ViewReports", "Reporting", "Access operational and financial reports."],
  // Communication (Messages)
  ["ViewMessages", "Communication (Messages)", "View chat and message threads."],
  ["InsertMessages", "Communication (Messages)", "Send new messages."],
  ["UpdateMessages", "Communication (Messages)", "Edit sent messages."],
  ["DeleteMessages", "Communication (Messages)", "Delete messages."],
  // Event Management
  ["ViewEvents", "Event Management", "View operational calendar events."],
  ["InsertEvents", "Event Management", "Create new calendar events."],
  ["UpdateEvents", "Event Management", "Edit scheduled events."],
  ["ToggleEvents", "Event Management", "Enable or disable events."],
  // Support Management
  ["ViewTickets", "Support Management", "View support tickets."],
  ["RaiseTickets", "Support Management", "Create new support tickets."],
  ["EditTickets", "Support Management", "Update support ticket details."],
  ["DeleteTickets", "Support Management", "Delete support tickets."],
  ["ViewComments", "Support Management", "View internal and public comments."],
  ["PostComments", "Support Management", "Post new comments."],
  ["DownloadAttachments", "Support Management", "Download ticket and order attachments."],
  // Web Template Management
  ["VIEW_WEB_TEMPLATE_PLACEHOLDER", "Web Template Management", "View storefront web templates."],
  ["InsertWebTemplate", "Web Template Management", "Create storefront web templates."],
  ["UpdateWebTemplate", "Web Template Management", "Edit storefront web templates."],
  ["DeactivateWebTemplate", "Web Template Management", "Deactivate web templates."],
  ["DeployWebTemplate", "Web Template Management", "Deploy web templates to production."],
  // Email and Receipt Template Management
  ["ViewEmailAndReceiptTemplates", "Email & Receipt Templates", "View email and receipt templates."],
  ["InsertEmailAndReceiptTemplates", "Email & Receipt Templates", "Create email and receipt templates."],
  ["UpdateEmailAndReceiptTemplates", "Email & Receipt Templates", "Edit email and receipt templates."],
  // Scraper Management
  ["ViewScraperResults", "Scraper Management", "View product scraper results."],
  ["ExecuteScraper", "Scraper Management", "Trigger product scraper runs."],
  // AI Chatbot
  ["ChatPermission", "AI Chatbot", "Access and interact with the AI assistant."],
  // System Admin
  ["ViewLogs", "System Admin", "View system audit and activity logs."],
];

const formatPermissionName = (code: string): string =>
  code.replace(/([a-z])([A-Z])/g, "$1 $2").trim();

/** Complete catalog of permissions synced from `UltimateCompany-2/SimpliShelf-Admin/src/constants/permissions.ts`. */
export const ULTIMATE_COMPANY_PERMISSIONS: UltimateCompanyPermissionRecord[] = RAW_PERMISSIONS.map(
  ([rawCode, category, description], index) => {
    const code =
      rawCode === "UPDATE_ORDERS_PLACEHOLDER"
        ? "UpdateOrders"
        : rawCode === "VIEW_WEB_TEMPLATE_PLACEHOLDER"
          ? "ViewWebTemplate"
          : rawCode;
    return {
      id: index + 1,
      permissionId: index + 1,
      permissionName: formatPermissionName(code),
      permissionCode: code,
      category,
      description,
      isDeleted: false,
      actions: ["view"],
    };
  },
);
