import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { GridActionsCell, type GridActionDefinition } from "../GridActionsCell";
import { ShareActionsCell } from "./ShareActionsCell";
import type { SuperDataGridLabels } from "../../types";

export interface PackageActionsCellProps {
  packageId: number;
  isDeleted: boolean;
  canView?: boolean;
  canUpdate?: boolean;
  canToggle?: boolean;
  canShare?: boolean;
  viewHref?: string | ((id: number) => string);
  editHref?: string | ((id: number) => string);
  onView?: (packageId: number) => void;
  onEdit?: (packageId: number) => void;
  onTogglePackage?: (packageId: number) => void;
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

export function PackageActionsCell({
  packageId,
  isDeleted,
  canView = true,
  canUpdate = true,
  canToggle = true,
  canShare,
  viewHref,
  editHref,
  onView,
  onEdit,
  onTogglePackage,
  onCreateLink,
  onEmailLink,
  shareLink,
  labels,
}: Readonly<PackageActionsCellProps>): JSX.Element {
  if (isDeleted) {
    if (!canToggle) {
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
            dataTestId: "package-action-activate",
            onClick: () => onTogglePackage?.(packageId),
          },
        ]}
      />
    );
  }

  const actions: GridActionDefinition[] = [];

  if (canView) {
    const href = typeof viewHref === "function" ? viewHref(packageId) : viewHref;
    actions.push({
      key: "view",
      label: labels.actions.view,
      icon: <VisibilityOutlinedIcon fontSize="small" />,
      href,
      dataTestId: "package-action-view",
      onClick: onView ? () => onView(packageId) : undefined,
    });
  }

  if (canUpdate) {
    const href = typeof editHref === "function" ? editHref(packageId) : editHref;
    actions.push({
      key: "edit",
      label: labels.actions.edit,
      icon: <EditOutlinedIcon fontSize="small" />,
      href,
      dataTestId: "package-action-edit",
      onClick: onEdit ? () => onEdit(packageId) : undefined,
    });
  }

  if (canToggle) {
    actions.push({
      key: "deactivate",
      label: labels.actions.deactivate,
      icon: <BlockOutlinedIcon fontSize="small" />,
      color: "error",
      href: "#",
      dataTestId: "package-action-toggle",
      onClick: () => onTogglePackage?.(packageId),
    });
  }

  const shouldShare = canShare ?? canView;

  if (!shouldShare) {
      return <GridActionsCell actions={actions} emptyText={labels.emptyValue} />;
  }

  return (
    <ShareActionsCell
      actions={actions}
      resource="package"
      resourceLabel={labels.shareActions.packageResource}
      resourceId={packageId}
      onCreateLink={onCreateLink}
      onEmailLink={onEmailLink}
      shareLink={shareLink}
      dataTestId="package-action-share"
      labels={labels.shareActions}
    />
  );
}

export default PackageActionsCell;
