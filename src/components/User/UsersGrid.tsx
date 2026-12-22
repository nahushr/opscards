import { forwardRef, useMemo, useState, type ReactNode } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import type { OpsGridColumnsConfig } from "../../models";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridActionType, SuperDataGridCellProps, SuperDataGridFilterField } from "../Tables/types";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridResourceChipsCell } from "../Grid/GridResourceChipsCell";
import { GridUserAndRoleCell } from "../Grid/GridUserAndRoleCell";
import { GridUserStatusLoginCell } from "../Grid/GridUserStatusLoginCell";
import { OpsModalWithTabs, type OpsModalWithTabsLabels, type OpsModalWithTabsTab } from "../Dialog/OpsModalWithTabs";
import {
  DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
  type StorefrontAddressBookCardLabels,
} from "../Customer/StorefrontAddressBookCard";
import {
  StorefrontSavedPaymentMethodCard,
  type StorefrontSavedPaymentMethodCardData,
  type StorefrontSavedPaymentMethodCardLabels,
} from "../OrderAndShipments/StorefrontSavedPaymentMethodCard";
import { UserGroupGrid, type UserGroupGridProps } from "./UserGroupGrid";
import { OrderGrid, type OrderGridProps } from "../OrderAndShipments/OrderGrid";
import { PermissionCategoryCard, type PermissionCategoryData } from "./PermissionCategoryCard";
import { toast } from "../Toast";
import styles from "../../styles/grid.module.scss";

export const USERS_GRID_COLUMNS = {
  USER_DETAILS: "userDetails",
  STATUS_AND_LAST_LOGIN: "statusAndLastLogin",
  RESOURCES: "resources",
  CREATED_BY: "createdBy",
  ACTIONS: "actions",
} as const;

export type UsersGridColumn = typeof USERS_GRID_COLUMNS[keyof typeof USERS_GRID_COLUMNS];
export type UsersGridColumnsConfig = OpsGridColumnsConfig<UsersGridColumn>;
export type UsersGridServerRequest = GridServerRequestPayload;
export type UsersGridResourceTab = "userGroups" | "orders" | "addresses" | "payments" | "permissions";

/** Canonical User directory filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_USER_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "name", headerName: "Full Name", type: "string", parentField: "userDetails", nestedPath: "name" },
  { field: "email", headerName: "Email", type: "string", parentField: "userDetails", nestedPath: "email" },
  { field: "role", headerName: "Role", type: "string" },
  { field: "userGroups", headerName: "User Groups", type: "string" },
  { field: "accountStatus", headerName: "Account Status", type: "string" },
  { field: "lastLogin", headerName: "Last Login", type: "dateTime" },
  { field: "createdBy", headerName: "Created By", type: "string" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

const DEFAULT_SAVED_PAYMENT_LABELS: StorefrontSavedPaymentMethodCardLabels = {
  savedPaymentCard: "Saved payment card",
  defaultBadge: "Default",
  showCardNumber: "Show",
  hideCardNumber: "Hide",
  cardNumberToggleAriaTemplate: "{action} full card number",
  cardholderLabel: "Cardholder",
  cardholderFallback: "Cardholder",
  expiresLabel: "Expires",
  billingAddressLabel: "Billing address",
  billingAddressFallback: "Address on file",
  emailAriaTemplate: "Email {email}",
  callAriaTemplate: "Call {phone}",
  editAction: "Edit",
  editAriaTemplate: "Edit {brand} ending in {last4}",
  editDialogTitle: "Edit saved payment method",
  editDialogDescription: "Update card details and billing address for this saved payment method.",
  cancelEditAction: "Cancel",
  saveEditAction: "Save changes",
  defaultAction: "Default",
  defaultStateAriaTemplate: "Card ending in {last4} is the default payment method",
  makeDefaultAriaTemplate: "Make card ending in {last4} default",
  removeAction: "Remove",
  removingAction: "Removing…",
  removeAriaTemplate: "Remove card ending in {last4}",
  brandNames: {
    VISA: "Visa",
    MASTERCARD: "Mastercard",
    AMEX: "American Express",
    DISCOVER: "Discover",
    DINERS_CLUB: "Diners Club",
    JCB: "JCB",
    UNIONPAY: "UnionPay",
    MAESTRO: "Maestro",
    OTHER: "Card",
  },
};

const userActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 1.0,
  minWidth: 260,
  sortable: false,
  filterable: false,
};

const defaultUserColumns: GridColDef[] = [
  { field: "userDetails", headerName: "User & Role", flex: 1.7, minWidth: 360 },
  { field: "statusAndLastLogin", headerName: "Status & Last Login", flex: 1.15, minWidth: 250, sortable: false },
  { field: "resources", headerName: "Resources", flex: 1.65, minWidth: 460, sortable: false, filterable: false },
  { field: "createdBy", headerName: "Created By", flex: 1.35, minWidth: 340, sortable: false },
  userActionColumn,
];

const UsersGridBase = createEntityGrid("users", defaultUserColumns, {});

export interface UsersGridActionHandlers {
  onView?: (userId: string | number, row?: GridValidRowModel) => void;
  onEdit?: (userId: string | number, row?: GridValidRowModel) => void;
  onToggleActive?: (userId: string | number, row?: GridValidRowModel) => void;
  onShare?: (userId: string | number, row?: GridValidRowModel) => void;
}

function getRowUserGroupRows(
  row: GridValidRowModel,
  resolveUserGroups?: (row: GridValidRowModel) => readonly GridValidRowModel[],
  userGroupCatalog?: readonly GridValidRowModel[],
): GridValidRowModel[] {
  if (resolveUserGroups) {
    return [...resolveUserGroups(row)];
  }
  const rawGroups = Array.isArray(row.userGroupRecords)
    ? row.userGroupRecords
    : Array.isArray(row.userGroups)
      ? row.userGroups
      : [];

  const catalogByName = new Map<string, GridValidRowModel>();
  if (userGroupCatalog?.length) {
    for (const g of userGroupCatalog) {
      const key = String(g.name ?? g.groupDetails ?? "").toLowerCase();
      if (key) catalogByName.set(key, g);
    }
  }

  return rawGroups.map((entry, idx) => {
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      return {
        ...obj,
        id: obj.id ?? obj.userGroupId ?? idx + 1,
        groupDetails: obj.groupDetails ?? obj.name ?? `Group ${idx + 1}`,
      };
    }
    const name = String(entry);
    const catalogMatch = catalogByName.get(name.toLowerCase());
    if (catalogMatch) return catalogMatch;
    return {
      id: idx + 1,
      userGroupId: idx + 1,
      name,
      groupDetails: name,
      description: `${name} user group`,
      members: 0,
      permissions: [],
      status: "Active",
      createdAt: row.createdAt ?? new Date().toISOString(),
    };
  });
}

function getRowAddresses(row: GridValidRowModel): StorefrontAddressBookCardData[] {
  if (Array.isArray(row.addresses)) {
    return row.addresses as StorefrontAddressBookCardData[];
  }
  return [];
}

function getRowPaymentMethods(row: GridValidRowModel): StorefrontSavedPaymentMethodCardData[] {
  if (Array.isArray(row.savedPaymentMethods)) {
    return row.savedPaymentMethods as StorefrontSavedPaymentMethodCardData[];
  }
  if (Array.isArray(row.paymentMethods)) {
    return row.paymentMethods as StorefrontSavedPaymentMethodCardData[];
  }
  return [];
}

function getRowOrders(
  row: GridValidRowModel,
  resolveOrders?: (row: GridValidRowModel) => readonly GridValidRowModel[],
  orderCatalog?: readonly GridValidRowModel[],
): GridValidRowModel[] {
  if (resolveOrders) return [...resolveOrders(row)];
  if (Array.isArray(row.orders)) return row.orders as GridValidRowModel[];
  if (Array.isArray(row.userOrders)) return row.userOrders as GridValidRowModel[];
  if (!orderCatalog?.length) return [];

  const email = String(row.email ?? row.userDetails?.email ?? "").toLowerCase();
  const name = String(row.name ?? row.userDetails?.name ?? "").toLowerCase();
  const matched = orderCatalog.filter((o) => {
    const orderEmail = String(o.customerEmail ?? o.email ?? "").toLowerCase();
    const orderName = String(o.customerName ?? "").toLowerCase();
    return (email && orderEmail === email) || (name && orderName === name);
  });
  if (matched.length > 0) return matched;

  // Fallback: deterministically slice a handful of catalog orders for preview when email doesn't match.
  const seed = Math.abs(Number(row.userId ?? row.id ?? 1)) || 1;
  const count = 2 + (seed % 4);
  const start = (seed * 3) % Math.max(1, orderCatalog.length);
  return Array.from({ length: Math.min(count, orderCatalog.length) }, (_, idx) => orderCatalog[(start + idx) % orderCatalog.length]);
}

function getRowPermissions(
  row: GridValidRowModel,
  permissionCatalog?: readonly GridValidRowModel[],
): GridValidRowModel[] {
  const rawPermissions = Array.isArray(row.permissions) ? row.permissions : [];
  return rawPermissions.map((entry, idx) => {
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      return {
        ...obj,
        id: obj.id ?? obj.permissionId ?? idx + 1,
        permissionId: obj.permissionId ?? obj.id ?? idx + 1,
      };
    }
    const code = String(entry);
    const match = permissionCatalog?.find(
      (p) => String(p.permissionCode ?? "").toLowerCase() === code.toLowerCase(),
    );
    if (match) return match;
    return {
      id: idx + 1,
      permissionId: idx + 1,
      permissionName: code.replace(/([a-z])([A-Z])/g, "$1 $2"),
      permissionCode: code,
      category: "General",
      description: `${code} permission`,
      actions: ["view"],
    };
  });
}

function buildUserActionsCell(
  handlers: UsersGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function UserActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const userId = row.userId ?? row.id;
    const isDeleted = Boolean(row.isDeleted);
    const userLabel = String(row.name ?? row.userDetails?.name ?? row.email ?? `#${userId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: UsersGridActionHandlers[keyof UsersGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(userId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `user-action-view-${userId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing user ${userLabel}`)),
      },
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlinedIcon fontSize="small" />,
        dataTestId: `user-action-edit-${userId}`,
        onClick: () => dispatchAction("edit", handlers.onEdit, () => toast.info(`Editing user ${userLabel}`)),
      },
      {
        key: isDeleted ? "activate" : "deactivate",
        label: isDeleted ? "Activate" : "Deactivate",
        icon: isDeleted ? <CheckCircleOutlineOutlinedIcon fontSize="small" /> : <CancelOutlinedIcon fontSize="small" />,
        color: isDeleted ? "success" : "error",
        dataTestId: `user-action-${isDeleted ? "activate" : "deactivate"}-${userId}`,
        onClick: () =>
          dispatchAction("delete", handlers.onToggleActive, () =>
            toast.info(`${isDeleted ? "Activated" : "Deactivated"} user ${userLabel}`),
          ),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `user-action-share-${userId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied profile link for ${userLabel}`)),
      },
    ];
    return <GridActionsCell actions={actions} />;
  };
}

const renderTabLabel = (title: string, icon: ReactNode, count?: number): ReactNode => (
  <span className="product-details-gallery__variant-label">
    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
      {icon}
    </span>
    <span className="product-details-gallery__variant-text">
      <span className="product-details-gallery__variant-size">{title}</span>
    </span>
    {count != null && <span className="ops-modal__tab-count">{count}</span>}
  </span>
);

export interface UsersGridProps extends EntityGridProps, UsersGridActionHandlers {
  /** Subset or extend the canonical UsersGrid columns. */
  columnsConfig?: UsersGridColumnsConfig;
  /** Default colors for the resource chips (overridden by per-row `row.resourceColors`). */
  resourceChipColors?: Partial<Record<UsersGridResourceTab, string>>;
  /** Optional catalog of UserGroupGrid records used to hydrate the User Groups tab. */
  userGroupCatalog?: readonly GridValidRowModel[];
  /** Optional catalog of OrderGrid records used to hydrate the Orders tab. */
  orderCatalog?: readonly GridValidRowModel[];
  /** Optional catalog of PermissionsGrid records used to hydrate the Permissions tab. */
  permissionCatalog?: readonly GridValidRowModel[];
  /** Optional resolver returning UserGroupGrid rows for a given user row. */
  resolveUserGroups?: (row: GridValidRowModel) => readonly GridValidRowModel[];
  /** Optional resolver returning OrderGrid rows for a given user row. */
  resolveOrders?: (row: GridValidRowModel) => readonly GridValidRowModel[];
  /** Optional overrides passed to the UserGroupGrid inside the Resources modal. */
  userGroupGridProps?: Partial<UserGroupGridProps>;
  /** Optional overrides passed to the OrderGrid inside the Resources modal. */
  orderGridProps?: Partial<OrderGridProps>;
  /** Optional labels for the Address Book tab inside the Resources modal. */
  addressBookLabels?: Partial<StorefrontAddressBookCardLabels>;
  /** Optional labels for the Saved Payments tab inside the Resources modal. */
  savedPaymentLabels?: StorefrontSavedPaymentMethodCardLabels;
  /** Optional address book callbacks inside the Resources modal. */
  onEditAddress?: (row: GridValidRowModel, address: StorefrontAddressBookCardData) => void;
  onSetDefaultAddress?: (row: GridValidRowModel, address: StorefrontAddressBookCardData) => void;
  onRemoveAddress?: (row: GridValidRowModel, address: StorefrontAddressBookCardData) => void;
  /** Optional saved payment callbacks inside the Resources modal. */
  onSaveEditPaymentMethod?: (row: GridValidRowModel, method: StorefrontSavedPaymentMethodCardData) => void;
  onMakeDefaultPaymentMethod?: (row: GridValidRowModel, method: StorefrontSavedPaymentMethodCardData) => void;
  onRemovePaymentMethod?: (row: GridValidRowModel, method: StorefrontSavedPaymentMethodCardData) => void;
  /** Built-in header CTA for inviting/adding a user. */
  onAddUser?: () => void;
  addUserLabel?: string;
  /** Built-in header CTA for importing users. */
  onImportUsers?: () => void;
  importUsersLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: UsersGridServerRequest) => void;
}

/** Prop-driven Enterprise Users DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const UsersGrid = forwardRef<HTMLDivElement, UsersGridProps>(
  function UsersGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      resourceChipColors,
      userGroupCatalog,
      orderCatalog,
      permissionCatalog,
      resolveUserGroups,
      resolveOrders,
      userGroupGridProps,
      orderGridProps,
      addressBookLabels,
      savedPaymentLabels = DEFAULT_SAVED_PAYMENT_LABELS,
      onEditAddress,
      onSetDefaultAddress,
      onRemoveAddress,
      onSaveEditPaymentMethod,
      onMakeDefaultPaymentMethod,
      onRemovePaymentMethod,
      checkboxSelection = false,
      gridKey,
      minHeight = 880,
      height,
      filterFields = [...DEFAULT_USER_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-users-grid",
      onAddUser,
      addUserLabel = "Add User",
      onImportUsers,
      importUsersLabel = "Import Users",
      onView,
      onEdit,
      onToggleActive,
      onShare,
      onServerRequest,
      style,
      ...props
    },
    ref,
  ) {
    const [resourceModal, setResourceModal] = useState<{
      row: GridValidRowModel;
      tab: UsersGridResourceTab;
    } | null>(null);
    const [addressesByUserId, setAddressesByUserId] = useState<Record<string, StorefrontAddressBookCardData[]>>({});
    const [paymentsByUserId, setPaymentsByUserId] = useState<Record<string, StorefrontSavedPaymentMethodCardData[]>>({});

    const serverGrid = useServerGridController({
      rows,
      rowCount: props.rowCount,
      loading: props.loading,
      defaultPageSize: props.gridPreferenceDefaultPageSize ?? 10,
      paginationModel: props.paginationModel,
      onPaginationModelChange: props.onPaginationModelChange,
      filterModel: props.filterModel,
      onFilterModelChange: props.onFilterModelChange,
      sortModel: props.sortModel,
      onSortModelChange: props.onSortModelChange,
      includeDeleted: props.includeDeleted,
      onIncludeDeletedChange: props.onIncludeDeletedChange,
      selectedViewId: props.selectedViewId,
      onSelectedViewChange: props.onSelectedViewChange,
      paginationMode: props.paginationMode,
      filterMode: props.filterMode,
      sortingMode: props.sortingMode,
      fetchData: props.fetchData,
      endpoints: props.endpoints,
      dataSource: props.dataSource,
      onServerRequest,
    });

    const resolvedColumns = useMemo(() => {
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols = !columns && visibleColumns?.length
        ? visibleColumns
            .map((field) => defaultUserColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultUserColumns);
      return additionalColumns?.length
        ? [
            ...baseCols.filter((c) => c.field !== "actions"),
            ...additionalColumns,
            ...baseCols.filter((c) => c.field === "actions"),
          ]
        : baseCols;
    }, [columns, columnsConfig]);

    const resolvedCellComponents = useMemo(
      () => ({
        ...props.cellComponents,
        userDetails: ({ value, row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridUserAndRoleCell
            value={value ?? row.userDetails ?? row}
            row={row}
            roleColor={typeof row.roleColor === "string" ? row.roleColor : undefined}
            showAvatar
            testId={`${dataTestId}-user-role-${String(row.id ?? row.userId ?? "")}`}
          />
        ),
        statusAndLastLogin: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridUserStatusLoginCell
            status={String(row.accountStatus ?? row.status ?? "")}
            lastLogin={row.lastLogin as string | Date | number | null | undefined}
            isDeleted={Boolean(row.isDeleted)}
            testId={`${dataTestId}-status-login-${String(row.id ?? row.userId ?? "")}`}
          />
        ),
        resources: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const rowKey = String(row.userId ?? row.id ?? "");
          const groupRows = getRowUserGroupRows(row, resolveUserGroups, userGroupCatalog);
          const orderRows = getRowOrders(row, resolveOrders, orderCatalog);
          const addresses = addressesByUserId[rowKey] ?? getRowAddresses(row);
          const paymentMethods = paymentsByUserId[rowKey] ?? getRowPaymentMethods(row);
          const permissions = getRowPermissions(row, permissionCatalog);
          const rowColors = (row.resourceColors && typeof row.resourceColors === "object"
            ? row.resourceColors
            : {}) as Partial<Record<UsersGridResourceTab, string>>;
          return (
            <GridResourceChipsCell
              chipsPerRow={2}
              testId={`${dataTestId}-resources-${rowKey}`}
              resources={[
                {
                  key: "userGroups",
                  label: "User Groups",
                  ariaLabel: `View ${groupRows.length} user groups`,
                  icon: <GroupsOutlinedIcon />,
                  color: rowColors.userGroups ?? resourceChipColors?.userGroups ?? "#0f766e",
                  count: groupRows.length,
                  onClick: () => setResourceModal({ row, tab: "userGroups" }),
                },
                {
                  key: "orders",
                  label: "Orders",
                  ariaLabel: `View ${orderRows.length} orders`,
                  icon: <ShoppingBagOutlinedIcon />,
                  color: rowColors.orders ?? resourceChipColors?.orders ?? "#0284c7",
                  count: orderRows.length,
                  onClick: () => setResourceModal({ row, tab: "orders" }),
                },
                {
                  key: "addresses",
                  label: "Addresses",
                  ariaLabel: `View ${addresses.length} addresses`,
                  icon: <PlaceOutlinedIcon />,
                  color: rowColors.addresses ?? resourceChipColors?.addresses ?? "#2563eb",
                  count: addresses.length,
                  onClick: () => setResourceModal({ row, tab: "addresses" }),
                },
                {
                  key: "payments",
                  label: "Payments",
                  ariaLabel: `View ${paymentMethods.length} saved payment methods`,
                  icon: <PaymentsOutlinedIcon />,
                  color: rowColors.payments ?? resourceChipColors?.payments ?? "#7c3aed",
                  count: paymentMethods.length,
                  onClick: () => setResourceModal({ row, tab: "payments" }),
                },
                {
                  key: "permissions",
                  label: "Permissions",
                  ariaLabel: `View ${permissions.length} permissions`,
                  icon: <VerifiedUserOutlinedIcon />,
                  color: rowColors.permissions ?? resourceChipColors?.permissions ?? "#15803d",
                  count: permissions.length,
                  onClick: () => setResourceModal({ row, tab: "permissions" }),
                },
              ]}
            />
          );
        },
        createdBy: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridAssignedCreatedByCell
            value={{
              createdBy: row.createdByUser ?? row.createdBy ?? {
                name: "Sofia Bennett",
                email: "sofia.bennett@simplishelf.com",
                createdAt: row.createdAt,
              },
            }}
            showAvatar
          />
        ),
        actions: buildUserActionsCell(
          { onView, onEdit, onToggleActive, onShare },
          props.onAction,
        ),
      }),
      [
        addressesByUserId,
        dataTestId,
        onEdit,
        onShare,
        onToggleActive,
        onView,
        orderCatalog,
        paymentsByUserId,
        permissionCatalog,
        props.cellComponents,
        props.onAction,
        resolveOrders,
        resolveUserGroups,
        resourceChipColors,
        userGroupCatalog,
      ],
    );

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddUser,
      addLabel: addUserLabel,
      addTestIdSuffix: "add-user",
      onImport: onImportUsers,
      importLabel: importUsersLabel,
      importTestIdSuffix: "import-users",
    });

    const activeRow = resourceModal?.row ?? null;
    const activeRowKey = activeRow ? String(activeRow.userId ?? activeRow.id ?? "") : "";
    const modalGroupRows = useMemo(
      () => (activeRow ? getRowUserGroupRows(activeRow, resolveUserGroups, userGroupCatalog) : []),
      [activeRow, resolveUserGroups, userGroupCatalog],
    );
    const modalOrderRows = useMemo(
      () => (activeRow ? getRowOrders(activeRow, resolveOrders, orderCatalog) : []),
      [activeRow, resolveOrders, orderCatalog],
    );
    const modalAddresses = useMemo(
      () => (activeRow ? (addressesByUserId[activeRowKey] ?? getRowAddresses(activeRow)) : []),
      [activeRow, activeRowKey, addressesByUserId],
    );
    const modalPayments = useMemo(
      () => (activeRow ? (paymentsByUserId[activeRowKey] ?? getRowPaymentMethods(activeRow)) : []),
      [activeRow, activeRowKey, paymentsByUserId],
    );
    const modalPermissions = useMemo(
      () => (activeRow ? getRowPermissions(activeRow, permissionCatalog) : []),
      [activeRow, permissionCatalog],
    );
    const modalPermissionCategories = useMemo<PermissionCategoryData[]>(() => {
      const assignedCodes = new Set(
        modalPermissions.map((perm) => String(perm.permissionCode ?? perm.code ?? "").toLowerCase()).filter(Boolean),
      );
      const sourceList = permissionCatalog?.length ? permissionCatalog : modalPermissions;
      const grouped = new Map<string, PermissionCategoryData["permissions"][number][]>();
      for (let idx = 0; idx < sourceList.length; idx++) {
        const perm = sourceList[idx];
        const code = String(perm.permissionCode ?? perm.code ?? `PERM_${idx + 1}`);
        const category = String(perm.category ?? "General");
        const entry = {
          id: String(perm.id ?? perm.permissionId ?? idx + 1),
          code,
          name: String(perm.permissionName ?? perm.name ?? code),
          description: perm.description ? String(perm.description) : undefined,
          enabled: permissionCatalog?.length ? assignedCodes.has(code.toLowerCase()) : perm.isDeleted !== true,
        };
        const existing = grouped.get(category);
        if (existing) existing.push(entry);
        else grouped.set(category, [entry]);
      }
      return Array.from(grouped.entries()).map(([category, permissions]) => ({
        id: category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category,
        permissions,
      }));
    }, [modalPermissions, permissionCatalog]);

    const activeUserName = activeRow
      ? String(activeRow.name ?? activeRow.userDetails?.name ?? activeRow.email ?? "User")
      : "User";

    const resolvedAddressLabels: StorefrontAddressBookCardLabels = {
      ...DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
      ...addressBookLabels,
    };

    const modalTabs: OpsModalWithTabsTab[] = [
      {
        id: "userGroups",
        label: renderTabLabel("User Groups", <GroupsOutlinedIcon fontSize="small" aria-hidden="true" />, modalGroupRows.length),
        content: (
          <div className={styles.purchaseOrderResourcePayments}>
            <UserGroupGrid
              rows={modalGroupRows}
              columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
              showActionsColumn={false}
              checkboxSelection={false}
              hideViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              autoSizeColumns={false}
              minHeight="100%"
              height="100%"
              gridKey={`${dataTestId}-modal-user-groups-${String(activeRow?.id ?? activeRow?.userId ?? "")}`}
              dataTestId={`${dataTestId}-modal-user-groups`}
              {...userGroupGridProps}
            />
          </div>
        ),
      },
      {
        id: "orders",
        label: renderTabLabel("Orders", <ShoppingBagOutlinedIcon fontSize="small" aria-hidden="true" />, modalOrderRows.length),
        content: (
          <div className={styles.purchaseOrderResourcePayments}>
            <OrderGrid
              rows={modalOrderRows}
              showActionsColumn={false}
              checkboxSelection={false}
              hideViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              autoSizeColumns={false}
              minHeight="100%"
              height="100%"
              gridKey={`${dataTestId}-modal-orders-${activeRowKey}`}
              dataTestId={`${dataTestId}-modal-orders`}
              {...orderGridProps}
            />
          </div>
        ),
      },
      {
        id: "addresses",
        label: renderTabLabel("Addresses", <PlaceOutlinedIcon fontSize="small" aria-hidden="true" />, modalAddresses.length),
        content: (
          <div style={{ padding: 24, display: "grid", gap: 16 }}>
            {modalAddresses.length > 0 ? (
              <StorefrontAddressBookCard
                addresses={modalAddresses}
                labels={resolvedAddressLabels}
                onEdit={(address) => {
                  if (!activeRow) return;
                  if (onEditAddress) onEditAddress(activeRow, address);
                  else toast.info(`Editing address ${address.streetAddress ?? `#${address.addressId}`}`);
                }}
                onMakeDefault={(address) => {
                  if (!activeRow) return;
                  setAddressesByUserId((prev) => {
                    const current = prev[activeRowKey] ?? getRowAddresses(activeRow);
                    return {
                      ...prev,
                      [activeRowKey]: current.map((item) => ({
                        ...item,
                        isPrimary: item.addressId === address.addressId,
                      })),
                    };
                  });
                  if (onSetDefaultAddress) onSetDefaultAddress(activeRow, address);
                  else toast.success("Default address updated.");
                }}
                onRemove={(address) => {
                  if (!activeRow) return;
                  setAddressesByUserId((prev) => {
                    const current = prev[activeRowKey] ?? getRowAddresses(activeRow);
                    return {
                      ...prev,
                      [activeRowKey]: current.filter((item) => item.addressId !== address.addressId),
                    };
                  });
                  if (onRemoveAddress) onRemoveAddress(activeRow, address);
                  else toast.info("Address removed.");
                }}
              />
            ) : (
              <p style={{ margin: 0, color: "#5f746b" }}>No saved addresses found for this user.</p>
            )}
          </div>
        ),
      },
      {
        id: "payments",
        label: renderTabLabel("Payments", <PaymentsOutlinedIcon fontSize="small" aria-hidden="true" />, modalPayments.length),
        content: (
          <div style={{ padding: 24, display: "grid", gap: 16 }}>
            {modalPayments.length > 0 ? (
              <StorefrontSavedPaymentMethodCard
                methods={modalPayments}
                labels={savedPaymentLabels}
                showActions
                onSaveEdit={(updated) => {
                  if (!activeRow) return;
                  const targetId = updated.savedPaymentMethodId ?? updated.id;
                  setPaymentsByUserId((prev) => {
                    const current = prev[activeRowKey] ?? getRowPaymentMethods(activeRow);
                    return {
                      ...prev,
                      [activeRowKey]: current.map((item) =>
                        (item.savedPaymentMethodId ?? item.id) === targetId ? { ...item, ...updated } : item,
                      ),
                    };
                  });
                  if (onSaveEditPaymentMethod) onSaveEditPaymentMethod(activeRow, updated);
                  else toast.success(`Saved changes to card ending in ${updated.last4}.`);
                }}
                onMakeDefault={(method) => {
                  if (!activeRow) return;
                  const targetId = method.savedPaymentMethodId ?? method.id;
                  setPaymentsByUserId((prev) => {
                    const current = prev[activeRowKey] ?? getRowPaymentMethods(activeRow);
                    return {
                      ...prev,
                      [activeRowKey]: current.map((item) => ({
                        ...item,
                        isDefault: (item.savedPaymentMethodId ?? item.id) === targetId,
                      })),
                    };
                  });
                  if (onMakeDefaultPaymentMethod) onMakeDefaultPaymentMethod(activeRow, method);
                  else toast.success(`Card ending in ${method.last4} set as default.`);
                }}
                onRemove={(method) => {
                  if (!activeRow) return;
                  const targetId = method.savedPaymentMethodId ?? method.id;
                  setPaymentsByUserId((prev) => {
                    const current = prev[activeRowKey] ?? getRowPaymentMethods(activeRow);
                    return {
                      ...prev,
                      [activeRowKey]: current.filter(
                        (item) => (item.savedPaymentMethodId ?? item.id) !== targetId,
                      ),
                    };
                  });
                  if (onRemovePaymentMethod) onRemovePaymentMethod(activeRow, method);
                  else toast.info(`Removed card ending in ${method.last4}.`);
                }}
              />
            ) : (
              <p style={{ margin: 0, color: "#5f746b" }}>No saved payment methods found for this user.</p>
            )}
          </div>
        ),
      },
      {
        id: "permissions",
        label: renderTabLabel("Permissions", <VerifiedUserOutlinedIcon fontSize="small" aria-hidden="true" />, modalPermissions.length),
        content: (
          <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
            {modalPermissionCategories.length > 0 ? (
              <PermissionCategoryCard
                categories={modalPermissionCategories}
                testId={`${dataTestId}-modal-permission-categories`}
              />
            ) : (
              <p style={{ margin: 0, color: "#5f746b" }}>No permissions assigned to this user.</p>
            )}
          </div>
        ),
      },
    ];

    const modalLabels: OpsModalWithTabsLabels = {
      ...imageGalleryLabels,
      modalTabsAriaLabel: "User resources",
      closeModalLabel: "Close",
    };

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <UsersGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          cellComponents={resolvedCellComponents}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-users"}
          minHeight={minHeight}
          height={height}
          filterFields={filterFields}
          labels={labels}
          imageGalleryLabels={imageGalleryLabels}
          defaultViewsOpen={defaultViewsOpen}
          fetchData={undefined}
          endpoints={serverGrid.endpoints}
          dataSource={serverGrid.dataSource}
          rowCount={serverGrid.rowCount}
          loading={serverGrid.loading}
          paginationMode={serverGrid.paginationMode}
          filterMode={serverGrid.filterMode}
          sortingMode={serverGrid.sortingMode}
          paginationModel={serverGrid.paginationModel}
          onPaginationModelChange={serverGrid.onPaginationModelChange}
          filterModel={serverGrid.filterModel}
          onFilterModelChange={serverGrid.onFilterModelChange}
          sortModel={serverGrid.sortModel}
          onSortModelChange={serverGrid.onSortModelChange}
          includeDeleted={serverGrid.includeDeleted}
          onIncludeDeletedChange={serverGrid.onIncludeDeletedChange}
          onSelectedViewChange={serverGrid.onSelectedViewChange}
          cardHeaderActions={props.cardHeaderActions ?? defaultHeaderActions}
          getRowHeight={props.getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={props.getEstimatedRowHeight ?? (() => 150)}
          dataTestId={dataTestId}
        />
        {resourceModal && (
          <OpsModalWithTabs
            open={Boolean(resourceModal)}
            onClose={() => setResourceModal(null)}
            labels={modalLabels}
            title={`User resources · ${activeUserName}`}
            closeButtonLabel="Close"
            tabs={modalTabs}
            activeTabId={resourceModal.tab}
            onTabChange={(tab) => setResourceModal((prev) => (prev ? { ...prev, tab: tab as UsersGridResourceTab } : null))}
            maxWidth={false}
            fullWidth
            surfaceClassName={`${styles.purchaseOrderResourcesModalSurface} pickup-location-inventory-modal-surface`}
            dataTestId={`${dataTestId}-resources-modal`}
            className={`pickup-location-inventory-modal-content ${styles.purchaseOrderResourcesModalContent}`}
          />
        )}
      </div>
    );
  },
);

UsersGrid.displayName = "UsersGrid";
