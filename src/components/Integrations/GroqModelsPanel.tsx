import { useCallback, useEffect, useState } from "react";
import {
  AppAlert,
  AppBox,
  AppChip,
  AppIconButton as IconButton,
  AppLinearProgress,
  AppStack,
  AppTooltip,
  CheckCircleOutline as CheckCircleOutlineIcon,
  Memory as MemoryIcon,
  Refresh as RefreshIcon,
} from "../Primitives";
import { OpsText } from "../Primitives/typography";

export interface GroqModelItem {
  id: string;
  ownedBy?: string;
  active?: boolean;
  contextWindow?: number;
}

export interface GroqModelsPanelProps {
  labels: GroqModelsPanelLabels;
  clientId?: number;
  configured: boolean;
  models?: GroqModelItem[];
  loading?: boolean;
  error?: string;
  onRefresh?: () => void;
  loadModels?: (clientId?: number) => Promise<GroqModelItem[]>;
}

export interface GroqModelsPanelLabels {
  catalogTitle: string;
  catalogDescription: string;
  refreshTooltip: string;
  refreshAriaLabel: string;
  unconfiguredMessage: string;
  noModelsMessage: string;
  contextWindowTemplate: string;
  ownerTemplate: string;
  inactiveStatus: string;
  activeStatus: string;
  loadError: string;
  emptyValue: string;
  loadingAriaLabel: string;
}

const fill = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

const formatNumber = (value: number | undefined, emptyValue: string, locale?: string): string =>
  value == null ? emptyValue : value.toLocaleString(locale);

export const GroqModelsPanel = ({
  labels,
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
          : labels.loadError,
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
      sx={{
        borderColor: "#d5e6d8",
        backgroundColor: "#fff",
      }}
    >
      <AppStack direction="row" alignItems="center" justifyContent="space-between">
        <AppStack direction="row" spacing={1} alignItems="center">
          <MemoryIcon sx={{ color: "#18764e" }} fontSize="small" />
          <AppBox>
            <OpsText kind="body" component="div" sx={{ fontWeight: 700 }}>
              {labels.catalogTitle}
            </OpsText>
            <OpsText kind="caption" component="span" color="text.secondary">
              {labels.catalogDescription}
            </OpsText>
          </AppBox>
        </AppStack>
        <AppTooltip title={labels.refreshTooltip}>
          <span>
            <IconButton
              data-test-id="groq-models-refresh-button"
              size="small"
              onClick={handleRefreshClick}
              disabled={loading || !configured}
              aria-label={labels.refreshAriaLabel}
              sx={{
                color: "#18764e",
                backgroundColor: "#edf6ef",
                "&:hover": { backgroundColor: "#e0efe3" },
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </AppTooltip>
      </AppStack>

      {loading ? (
        <AppLinearProgress
          className="settings-panel__progress-spaced"
          aria-label={labels.loadingAriaLabel}
          sx={{
            backgroundColor: "#e5efe7",
            "& .MuiLinearProgress-bar": { backgroundColor: "#198653" },
          }}
        />
      ) : !configured ? (
        <AppAlert
          severity="info"
          className="settings-panel__compact-alert"
          sx={{
            color: "#356a4b",
            backgroundColor: "#eff8f0",
            border: "1px solid #dcefe0",
            "& .MuiAlert-icon": { color: "#18764e" },
          }}
        >
          {labels.unconfiguredMessage}
        </AppAlert>
      ) : error ? (
        <AppAlert severity="warning" className="settings-panel__compact-alert">
          {error}
        </AppAlert>
      ) : models.length === 0 ? (
        <AppAlert
          severity="info"
          className="settings-panel__compact-alert"
          sx={{
            color: "#356a4b",
            backgroundColor: "#eff8f0",
            border: "1px solid #dcefe0",
            "& .MuiAlert-icon": { color: "#18764e" },
          }}
        >
          {labels.noModelsMessage}
        </AppAlert>
      ) : (
        <AppStack spacing={0.75} className="settings-panel__model-list">
          {models.map((model) => (
            <AppBox
              key={model.id}
              className="settings-panel__model-row"
              sx={{ backgroundColor: "#f2f8f3" }}
            >
              <AppStack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                <CheckCircleOutlineIcon color="success" className="settings-panel__small-icon" />
                <AppBox sx={{ minWidth: 0 }}>
                  <OpsText kind="body" component="div" sx={{ fontWeight: 600 }} className="settings-panel__wrap-value">
                    {model.id}
                  </OpsText>
                  <OpsText kind="caption" component="span" color="text.secondary">
                    {[
                      fill(labels.contextWindowTemplate, { contextWindow: formatNumber(model.contextWindow, labels.emptyValue) }),
                      model.ownedBy ? fill(labels.ownerTemplate, { ownedBy: model.ownedBy }) : "",
                    ].filter(Boolean).join("")}
                  </OpsText>
                </AppBox>
              </AppStack>
              <AppChip
                size="small"
                color={model.active === false ? "default" : "success"}
                variant={model.active === false ? "outlined" : "filled"}
                label={model.active === false ? labels.inactiveStatus : labels.activeStatus}
              />
            </AppBox>
          ))}
        </AppStack>
      )}
    </AppBox>
  );
};

export default GroqModelsPanel;

