import { OpsText } from "../Primitives/typography";
import type { CSSProperties, ReactElement } from "react";
import type { ClientCardData, OpsCardProps } from "../../types";
import { formatOpsCompactNumber, getInitials } from "../../utils/formatters";
import { CardFrame, Icon } from "../Content/shared";

export type ClientCardProps = Omit<OpsCardProps<ClientCardData>, "data"> & {
  /** A single client record or a list of client records to render. */
  data: ClientCardData | readonly ClientCardData[];
  labels: ClientCardLabels;
  /** Marks a single client card as the current selection. */
  selected?: boolean;
  /** Marks the matching card as selected when data is an array. */
  selectedClientId?: string;
  /** Uses a shorter layout for dense client pickers. */
  compact?: boolean;
  /** Optional test selector for the client name heading. Array items append their ID or index. */
  nameTestId?: string;
};

export interface ClientCardLabels {
  openWorkspace: string;
  cardAriaTemplate: string;
  selectedAriaSuffix: string;
}

type ClientCardItemProps = Omit<ClientCardProps, "data"> & {
  data: ClientCardData;
};

const isClientList = (data: ClientCardData | readonly ClientCardData[]): data is readonly ClientCardData[] => Array.isArray(data);

function ClientCardItem({
  data,
  labels,
  className,
  style: customStyle,
  selected = false,
  compact = false,
  nameTestId,
  onClick,
  onHover,
}: ClientCardItemProps): ReactElement {
  const style = {
    ...customStyle,
    "--ops-client-accent": data.accentColor ?? "#4d805d",
  } as CSSProperties & { "--ops-client-accent": string };
  const cardClassName = [className, selected && "ops-client-card--selected", compact && "ops-client-card--compact"]
    .filter(Boolean)
    .join(" ");

  return (
    <CardFrame
      data={data}
      variant="client"
      className={cardClassName}
      style={style}
      ariaLabel={labels.cardAriaTemplate.replace("{name}", data.name).replace("{selectedSuffix}", selected ? labels.selectedAriaSuffix : "")}
      onClick={onClick}
      onHover={onHover}
    >
      <div className="ops-client-card__glow" aria-hidden="true" />
      <div className="ops-client-card__header">
        <div className="ops-client-card__identity">
          <span className={`ops-client-card__logo ${data.logoUrl ? "ops-client-card__logo--image" : ""}`} aria-hidden="true">
            {data.logoUrl ? <img src={data.logoUrl} alt="" /> : getInitials(data.name)}
          </span>
          <div className="ops-client-card__heading">
            <OpsText kind="heading" component="h3" data-test-id={nameTestId}>{data.name}</OpsText>
            {data.clientCode && <OpsText kind="inherit" component="span" className="ops-client-card__code">{data.clientCode}</OpsText>}
            {data.location && (
              <OpsText kind="inherit" component="span" className="ops-client-card__location">
                <Icon name="map-pin" size={14} />
                {data.location}
              </OpsText>
            )}
          </div>
        </div>
      </div>

      {data.description && <OpsText kind="body" component="p" className="ops-client-card__description">{data.description}</OpsText>}

      {(data.industry || data.plan) && (
        <div className="ops-client-card__details">
          {data.industry && <OpsText kind="inherit" component="span" className="ops-client-card__industry">{data.industry}</OpsText>}
          {data.plan && <OpsText kind="inherit" component="span" className="ops-client-card__plan">{data.plan}</OpsText>}
        </div>
      )}

      {data.metrics && data.metrics.length > 0 && (
        <div className="ops-client-card__metrics">
          {data.metrics.slice(0, 3).map((metric) => (
            <div className="ops-client-card__metric" key={metric.label}>
              <OpsText kind="inherit" component="span">{metric.label}</OpsText>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{typeof metric.value === "number" ? formatOpsCompactNumber(metric.value, data.locale) : metric.value}</OpsText>
            </div>
          ))}
        </div>
      )}

      <div className="ops-client-card__footer">
        <OpsText kind="inherit" component="span">{labels.openWorkspace}</OpsText>
        <span className="ops-client-card__arrow"><Icon name="arrow-up-right" size={16} /></span>
      </div>
    </CardFrame>
  );
}

export function ClientCard({
  data,
  className,
  style,
  selected = false,
  selectedClientId,
  ...itemProps
}: ClientCardProps): ReactElement {
  if (!isClientList(data)) {
    return <ClientCardItem {...itemProps} data={data} className={className} style={style} selected={selected} />;
  }

  return (
    <div className={["ops-client-card-grid", className].filter(Boolean).join(" ")} style={style}>
      {data.map((client, index) => (
        <ClientCardItem
          {...itemProps}
          key={client.id ?? `${client.name}-${index}`}
          data={client}
          selected={selectedClientId ? client.id === selectedClientId : false}
          nameTestId={itemProps.nameTestId ? `${itemProps.nameTestId}-${client.id ?? index}` : undefined}
        />
      ))}
    </div>
  );
}
