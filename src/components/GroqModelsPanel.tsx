import { useCallback, useEffect, useState } from "react";
import {
  CheckCircleOutline as CheckCircleOutlineIcon,
  Memory as MemoryIcon,
  Refresh as RefreshIcon,
} from "@simplishelf/polyform/icons";
import {
  AppAlert,
  AppBox,
  AppChip,
  AppLinearProgress,
  AppStack,
  AppTooltip,
  AppTypography,
} from "./admin-ui";
import { IconButton } from "@simplishelf/polyform";

export interface GroqModelItem {
  id: string;
  ownedBy?: string;
  active?: boolean;
  contextWindow?: number;
}

export interface GroqModelsPanelProps {
  clientId?: number;
  configured: boolean;
  models?: GroqModelItem[];
  loading?: boolean;
  error?: string;
  onRefresh?: () => void;
  loadModels?: (clientId?: number) => Promise<GroqModelItem[]>;
}

const formatNumber = (value?: number): string =>
  value == null ? "—" : value.toLocaleString();

export const GroqModelsPanel = ({
  clientId,
  configured,
  models: externalModels,
  loading: externalLoading,
  error: externalError,
  onRefresh,
  loadModels,
}: GroqModelsPanelProps): JSX.Element => {
  const [internalModels, setInternalModels] = useState<GroqModelItem[]>([]);
  const [internalLoading, setInternalLoading] = useState(false);
  const [internalError, setInternalError] = useState("");

  const models = externalModels ?? internalModels;
  const loading = externalLoading ?? internalLoading;
  const error = externalError ?? internalError;

  const handleFetch = useCallback(async (): Promise<void> => {
    if (!configured) {
      setInternalModels([]);
      setInternalError("");
      return;
    }

    if (!loadModels) {
      onRefresh?.();
      return;
    }

    setInternalLoading(true);
    setInternalError("");
    try {
      const response = await loadModels(clientId);
      setInternalModels(response);
    } catch (err) {
      setInternalError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to load the Groq model catalog.",
      );
    } finally {
      setInternalLoading(false);
    }
  }, [configured, loadModels, onRefresh, clientId]);

  useEffect(() => {
    if (loadModels) {
      handleFetch();
    }
  }, [handleFetch, loadModels, clientId, configured]);

  const handleRefreshClick = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      handleFetch();
    }
  };

  return (
    <AppBox
      className="settings-panel__usage-panel"
      data-testid="groq-models-panel"
    >
      <AppStack direction="row" alignItems="center" justifyContent="space-between">
        <AppStack direction="row" spacing={1} alignItems="center">
          <MemoryIcon color="primary" fontSize="small" />
          <AppBox>
            <AppTypography variant="body2" fontWeight={700}>
              Active Groq model catalog
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              Models currently served and ready for chat completions
            </AppTypography>
          </AppBox>
        </AppStack>
        <AppTooltip title="Refresh model list">
          <span>
            <IconButton
              data-test-id="groq-models-refresh-button"
              size="small"
              onClick={handleRefreshClick}
              disabled={loading || !configured}
              aria-label="Refresh model list"
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </AppTooltip>
      </AppStack>

      {loading ? (
        <AppLinearProgress className="settings-panel__progress-spaced" />
      ) : !configured ? (
        <AppAlert severity="info" className="settings-panel__compact-alert">
          Save a Groq API key above to view active models.
        </AppAlert>
      ) : error ? (
        <AppAlert severity="warning" className="settings-panel__compact-alert">
          {error}
        </AppAlert>
      ) : models.length === 0 ? (
        <AppAlert severity="info" className="settings-panel__compact-alert">
          No active models returned by Groq.
        </AppAlert>
      ) : (
        <AppStack spacing={0.75} className="settings-panel__model-list">
          {models.map((model) => (
            <AppBox key={model.id} className="settings-panel__model-row">
              <AppStack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                <CheckCircleOutlineIcon color="success" className="settings-panel__small-icon" />
                <AppBox sx={{ minWidth: 0 }}>
                  <AppTypography variant="body2" fontWeight={600} className="settings-panel__wrap-value">
                    {model.id}
                  </AppTypography>
                  <AppTypography variant="caption" color="text.secondary">
                    Context: {formatNumber(model.contextWindow)} tokens
                    {model.ownedBy ? ` • ${model.ownedBy}` : ""}
                  </AppTypography>
                </AppBox>
              </AppStack>
              <AppChip
                size="small"
                color={model.active === false ? "default" : "success"}
                variant={model.active === false ? "outlined" : "filled"}
                label={model.active === false ? "inactive" : "active"}
              />
            </AppBox>
          ))}
        </AppStack>
      )}
    </AppBox>
  );
};

export default GroqModelsPanel;

