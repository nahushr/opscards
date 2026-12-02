import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { GridChip } from "../Grid/GridChip";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/customer.module.scss";

export interface StorefrontTemplateCardData {
  id?: string | number;
  title: string;
  website: string;
  websiteUrl?: string;
  statusLabel?: string;
  statusColor?: string;
  statusTitle?: string;
  statusOnClick?: MouseEventHandler<HTMLButtonElement>;
  icon?: ReactNode;
  actions?: readonly GridActionDefinition[];
}

export interface StorefrontTemplateCardProps {
  data: StorefrontTemplateCardData;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

/** A storefront template card with a linked domain and optional icon actions. */
export function StorefrontTemplateCard({
  data,
  className,
  style,
  testId = "storefront-template-card",
}: Readonly<StorefrontTemplateCardProps>): JSX.Element {
  const websiteHref = data.websiteUrl ?? (/^https?:\/\//i.test(data.website) ? data.website : `https://${data.website}`);
  return (
    <article
      className={`${styles.storefrontTemplateCard} ${className ?? ""}`.trim()}
      style={style}
      data-testid={testId}
      data-test-id={testId}
    >
      <div className={styles.storefrontTemplateHeader}>
        <div className={styles.storefrontTemplateIdentity}>
          <span className={styles.storefrontTemplateIcon} aria-hidden="true">
            {data.icon ?? <StorefrontOutlinedIcon />}
          </span>
          {data.statusLabel && (
            <GridChip
              label={data.statusLabel}
              color={data.statusColor ?? "#15803d"}
              title={data.statusTitle ?? data.statusLabel}
              onClick={data.statusOnClick}
              testId={`${testId}-status`}
              dot
            />
          )}
        </div>
        {data.actions && data.actions.length > 0 && (
          <GridActionsCell
            actions={data.actions}
            layout="inline"
            iconOnly
            className={styles.storefrontTemplateActions}
          />
        )}
      </div>
      <div className={styles.storefrontTemplateBody}>
        <OpsText kind="subheader" component="h3" className={styles.storefrontTemplateTitle} title={data.title}>
          {data.title}
        </OpsText>
      </div>
      <div className={styles.storefrontTemplateFooter}>
        <a
          href={websiteHref}
          target="_blank"
          rel="noreferrer"
          className={styles.storefrontTemplateWebsite}
          title={data.website}
        >
          <LanguageOutlinedIcon aria-hidden="true" />
          <OpsText kind="body" component="span" className={styles.storefrontTemplateWebsiteText}>{data.website}</OpsText>
        </a>
      </div>
    </article>
  );
}

export default StorefrontTemplateCard;
