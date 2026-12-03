import type { ReactNode } from "react";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ProductDetailsCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  disabledBgCard?: boolean;
  testId?: string;
}

/** Shared product detail card shell used by both edit forms and read-only views. */
export function ProductDetailsCard({
  title,
  subtitle,
  icon,
  children,
  className,
  disabledBgCard = false,
  testId,
}: Readonly<ProductDetailsCardProps>): JSX.Element {
  return (
    <section
      className={`${styles.card} ${disabledBgCard ? styles.disabledBgCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
      data-testid={testId}
    >
      <header className={styles.header}>
        <OpsText kind="heading" component="h3" data-testid={testId ? `${testId}-title` : undefined}>
          {icon}{title}
        </OpsText>
        {subtitle && <OpsText kind="secondary" component="p" data-testid={testId ? `${testId}-subtitle` : undefined}>{subtitle}</OpsText>}
      </header>
      {children}
    </section>
  );
}

export default ProductDetailsCard;
