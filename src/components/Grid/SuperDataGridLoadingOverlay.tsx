
import styles from "../../styles/grid.module.scss";

export interface SuperDataGridLoadingOverlayProps {
  className?: string;
  label?: string;
  description?: string;
}

export function SuperDataGridLoadingOverlay({
  className,
  label = "Fetching details",
  description = "Loading this page of records",
}: Readonly<SuperDataGridLoadingOverlayProps>) {
  return (
    <div
      className={`${className ?? ""} ${styles.loadingOverlay}`.trim()}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className={styles.loaderCard}>
        <div className={styles.loaderMark} aria-hidden="true">
          <span className={styles.outerRing} />
          <span className={styles.innerRing} />
          <span className={styles.loaderCore} />
          <span className={styles.orbitDot} />
        </div>
        <div className={styles.message}>{label}</div>
        <div className={styles.description}>{description}</div>
        <div className={styles.progressTrack} aria-hidden="true">
          <span className={styles.progressBar} />
        </div>
      </div>
    </div>
  );
}

export default SuperDataGridLoadingOverlay;
