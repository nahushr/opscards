import type { ReactNode } from "react";
import DOMPurify from "dompurify";
import { OpsText } from "../Primitives/typography";
import type { OpsBaseComponentProps } from "../../models/common";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ProductPolicyCardProps extends Pick<OpsBaseComponentProps, "className" | "style" | "testId"> {
  title: ReactNode;
  html?: string | null;
  emptyValue: ReactNode;
  icon?: OpsIconValue;
}

export type WarrantyInformationCardProps = ProductPolicyCardProps;
export type ReturnPolicyCardProps = ProductPolicyCardProps;

function ProductPolicyCard({ title, html, emptyValue, icon, className, style, testId }: Readonly<ProductPolicyCardProps>): JSX.Element {
  const content = html?.trim();
  return (
    <section
      className={[styles.richValue, className].filter(Boolean).join(" ")}
      style={style}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>
        {resolveOpsIcon(icon) != null && <span aria-hidden="true">{resolveOpsIcon(icon)}</span>}
        <span>{title}</span>
      </OpsText>
      {content ? (
        <div className={styles.richContent} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />
      ) : (
        <span className={styles.empty}>{emptyValue}</span>
      )}
    </section>
  );
}

/** Read-only warranty information card with caller-controlled copy, content, and icon. */
export function WarrantyInformationCard({ testId = "warranty-information-card", ...props }: Readonly<WarrantyInformationCardProps>): JSX.Element {
  return <ProductPolicyCard {...props} testId={testId} />;
}

/** Read-only return policy card with caller-controlled copy, content, and icon. */
export function ReturnPolicyCard({ testId = "return-policy-card", ...props }: Readonly<ReturnPolicyCardProps>): JSX.Element {
  return <ProductPolicyCard {...props} testId={testId} />;
}
