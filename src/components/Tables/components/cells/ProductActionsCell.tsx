import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { GridActionsCell, type GridActionDefinition } from "../GridActionsCell";
import { ShareActionsCell } from "./ShareActionsCell";
import type { SuperDataGridLabels } from "../../types";

export interface ProductActionsCellProps {
  productId: number;
  isDeleted: boolean;
  canView?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  canToggle?: boolean;
  canShare?: boolean;
  viewHref?: string | ((id: number) => string);
  editHref?: string | ((id: number) => string);
  onView?: (productId: number) => void;
  onEdit?: (productId: number) => void;
  onToggleProduct?: (productId: number) => void;
  onCreateLink?: (
    resource: string,
    resourceId?: number,
  ) => Promise<string | { url: string }>;
  onEmailLink?: (
    resource: string,
    resourceId: number | undefined,
    recipientEmail: string,
  ) => Promise<unknown>;
  shareLink?: string | null;
  labels: SuperDataGridLabels["cells"];
}

export function ProductActionsCell({
  productId,
  isDeleted,
  canView = true,
  canUpdate = true,
  canDelete,
  canToggle = true,
  canShare,
  viewHref,
  editHref,
  onView,
  onEdit,
  onToggleProduct,
  onCreateLink,
  onEmailLink,
  shareLink,
  labels,
}: Readonly<ProductActionsCellProps>): JSX.Element {
  const allowToggle = canDelete ?? canToggle;

  if (isDeleted) {
    if (!allowToggle) {
      return <span>{labels.emptyValue}</span>;
    }

    return (
      <GridActionsCell
        actions={[
          {
            key: "activate",
            label: labels.actions.activate,
            icon: <CheckCircleOutlineIcon fontSize="small" />,
            color: "success",
            href: "#",
            dataTestId: "product-action-activate",
            onClick: () => onToggleProduct?.(productId),
          },
        ]}
      />
    );
  }

  const actions: GridActionDefinition[] = [];

  if (canView) {
    const href = typeof viewHref === "function" ? viewHref(productId) : viewHref;
    actions.push({
      key: "view",
      label: labels.actions.view,
      icon: <VisibilityOutlinedIcon fontSize="small" />,
      href,
      dataTestId: "product-action-view",
      onClick: onView ? () => onView(productId) : undefined,
    });
  }

  if (canUpdate) {
    const href = typeof editHref === "function" ? editHref(productId) : editHref;
    actions.push({
      key: "edit",
      label: labels.actions.edit,
      icon: <EditOutlinedIcon fontSize="small" />,
      href,
      dataTestId: "product-action-edit",
      onClick: onEdit ? () => onEdit(productId) : undefined,
    });
  }

  if (allowToggle) {
    actions.push({
      key: "deactivate",
      label: labels.actions.deactivate,
      icon: <BlockOutlinedIcon fontSize="small" />,
      color: "error",
      href: "#",
      dataTestId: "product-action-toggle",
      onClick: () => onToggleProduct?.(productId),
    });
  }

  const shouldShare = canShare ?? canView;

  if (!shouldShare) {
      return <GridActionsCell actions={actions} emptyText={labels.emptyValue} />;
  }

  return (
    <ShareActionsCell
      actions={actions}
      resource="product"
      resourceLabel={labels.shareActions.productResource}
      resourceId={productId}
      onCreateLink={onCreateLink}
      onEmailLink={onEmailLink}
      shareLink={shareLink}
      dataTestId="product-action-share"
      labels={labels.shareActions}
    />
  );
}

export default ProductActionsCell;
