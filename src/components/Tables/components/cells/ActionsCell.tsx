import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { GridActionsCell, type GridActionDefinition } from "../GridActionsCell";
import {
  SUPER_DATA_GRID_ACTIONS,
  type SuperDataGridActionType,
} from "../../types";
import { SuperDataGridContext, useSuperDataGridLabels } from "../../context/SuperDataGridContext";
import { useContext } from "react";

interface ActionDefinition {
  icon: JSX.Element;
  destructive?: boolean;
}

const ACTION_DEFINITIONS: Record<SuperDataGridActionType, ActionDefinition> = {
  [SUPER_DATA_GRID_ACTIONS.VIEW]: {
    icon: <VisibilityOutlinedIcon fontSize="small" />,
  },
  [SUPER_DATA_GRID_ACTIONS.EDIT]: {
    icon: <EditOutlinedIcon fontSize="small" />,
  },
  [SUPER_DATA_GRID_ACTIONS.DEACTIVATE]: {
    icon: <BlockOutlinedIcon fontSize="small" />,
    destructive: true,
  },
  [SUPER_DATA_GRID_ACTIONS.DELETE]: {
    icon: <DeleteOutlineIcon fontSize="small" />,
    destructive: true,
  },
  [SUPER_DATA_GRID_ACTIONS.SHARE]: {
    icon: <ShareOutlinedIcon fontSize="small" />,
  },
};

const VALID_ACTIONS = new Set<string>(Object.keys(ACTION_DEFINITIONS));

function isAction(value: unknown): value is SuperDataGridActionType {
  return typeof value === "string" && VALID_ACTIONS.has(value);
}

interface ActionsCellProps {
  value: unknown;
  onAction?: (action: SuperDataGridActionType) => void;
}

export default function ActionsCell({ value, onAction }: Readonly<ActionsCellProps>) {
  const gridContext = useContext(SuperDataGridContext);
  const labels = useSuperDataGridLabels().cells;
  const actionButtons = gridContext?.actionButtons;
  const isButtonEnabled = (action: SuperDataGridActionType): boolean => {
    if (!actionButtons) return true;
    if (action === SUPER_DATA_GRID_ACTIONS.VIEW) return actionButtons.showView !== false;
    if (action === SUPER_DATA_GRID_ACTIONS.EDIT) return actionButtons.showEdit !== false;
    if (action === SUPER_DATA_GRID_ACTIONS.DELETE) return actionButtons.showDelete !== false;
    if (action === SUPER_DATA_GRID_ACTIONS.DEACTIVATE) return actionButtons.showDeactivate !== false;
    if (action === SUPER_DATA_GRID_ACTIONS.SHARE) return actionButtons.showShare !== false;
    return true;
  };
  const actions = (Array.isArray(value) ? value.filter(isAction) : []).filter(isButtonEnabled);
  const actionDefinitions: GridActionDefinition[] = actions.map((action, index) => {
    const definition = ACTION_DEFINITIONS[action];
    return {
      key: `${action}-${index}`,
      label: labels.actions[action] ?? labels.actions.deactivate,
      icon: definition.icon,
      color: definition.destructive ? "error" : "inherit",
      dataTestId: gridContext?.dataTestId ? `${gridContext.dataTestId}-action-${action}` : `grid-action-${action}`,
      onClick: () => onAction?.(action),
    };
  });
  return <GridActionsCell actions={actionDefinitions} emptyText={labels.emptyValue} />;
}
