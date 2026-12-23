import type { CSSProperties, ReactNode } from "react";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import FingerprintOutlinedIcon from "@mui/icons-material/FingerprintOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { AppRating } from "../Primitives/inputs";
import { GridChip } from "../Grid/GridChip";
import { toast } from "../Toast";
import styles from "../../styles/customer.module.scss";

export interface GoogleMapsDetailsData {
  searchQuery?: string;
  placeId?: string | number;
  cid?: string | number;
  rating?: number;
  reviewCount?: number;
  googleMapsUrl?: string;
}

export interface GoogleMapsDetailsLabels {
  title: string;
  search: string;
  placeId: string;
  cid: string;
  rating: string;
  reviews: string;
  googleMapsListing: string;
  empty: string;
}

export interface GoogleMapsDetailsIcons {
  title: ReactNode;
  search: ReactNode;
  placeId: ReactNode;
  cid: ReactNode;
  googleMapsListing: ReactNode;
}

export interface GoogleMapsDetailsProps {
  data: GoogleMapsDetailsData;
  labels?: Partial<GoogleMapsDetailsLabels>;
  icons?: Partial<GoogleMapsDetailsIcons>;
  /** Keeps the same details content compact when it is rendered inside a grid cell. */
  embedded?: boolean;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  onListingClick?: (data: GoogleMapsDetailsData) => void;
}

export const DEFAULT_GOOGLE_MAPS_DETAILS_LABELS: GoogleMapsDetailsLabels = {
  title: "Google Maps details",
  search: "Search query",
  placeId: "Place ID",
  cid: "CID",
  rating: "Google Maps rating {rating} out of 5",
  reviews: "{count} reviews",
  googleMapsListing: "Open Google Maps",
  empty: "No additional Google Maps details returned.",
};

export const DEFAULT_GOOGLE_MAPS_DETAILS_ICONS: GoogleMapsDetailsIcons = {
  title: <MapOutlinedIcon aria-hidden="true" />,
  search: <SearchOutlinedIcon aria-hidden="true" />,
  placeId: <PlaceOutlinedIcon aria-hidden="true" />,
  cid: <FingerprintOutlinedIcon aria-hidden="true" />,
  googleMapsListing: <LanguageOutlinedIcon aria-hidden="true" />,
};

const normalizeExternalUrl = (value: string): string =>
  /^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`;

const copyValue = (label: string, value: string): void => {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(value);
  }
  toast.info(`Copied ${label}`);
};

/** Displays Google Maps search metadata, identifiers, rating, reviews, and listing URL for one business. */
export function GoogleMapsDetails({
  data,
  labels: suppliedLabels,
  icons: suppliedIcons,
  embedded = false,
  className,
  style,
  testId = "google-maps-details",
  onListingClick,
}: Readonly<GoogleMapsDetailsProps>): JSX.Element {
  const labels = { ...DEFAULT_GOOGLE_MAPS_DETAILS_LABELS, ...suppliedLabels };
  const icons = { ...DEFAULT_GOOGLE_MAPS_DETAILS_ICONS, ...suppliedIcons };
  const searchQuery = data.searchQuery?.trim();
  const googleMapsUrl = data.googleMapsUrl?.trim();
  const rating = typeof data.rating === "number" && Number.isFinite(data.rating) ? data.rating : undefined;
  const reviewCount = typeof data.reviewCount === "number" && Number.isFinite(data.reviewCount) ? data.reviewCount : undefined;
  const placeId = data.placeId != null && String(data.placeId).trim() !== "" ? String(data.placeId) : undefined;
  const cid = data.cid != null && String(data.cid).trim() !== "" ? String(data.cid) : undefined;
  const hasIdentifiers = Boolean(placeId || cid);
  const hasDetails = Boolean(searchQuery || hasIdentifiers || rating != null || reviewCount != null || googleMapsUrl);

  const rootClassName = [
    styles.googleMapsDetails,
    embedded && styles.googleMapsDetailsEmbedded,
    className,
  ].filter(Boolean).join(" ");

  const renderListingLink = () => {
    if (!googleMapsUrl) return null;
    return (
      <a
        className={styles.googleMapsDetailsListing}
        href={normalizeExternalUrl(googleMapsUrl)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => {
          event.stopPropagation();
          onListingClick?.(data);
        }}
      >
        {icons.googleMapsListing}
        <span>{labels.googleMapsListing}</span>
        <OpenInNewOutlinedIcon aria-hidden="true" className={styles.googleMapsDetailsExternalIcon} />
      </a>
    );
  };

  return (
    <article
      className={rootClassName}
      style={style}
      aria-label={labels.title}
      data-testid={testId}
      data-test-id={testId}
    >
      {!embedded && (
        <header className={styles.googleMapsDetailsHeader}>
          <div className={styles.googleMapsDetailsHeaderTitle}>
            <span className={styles.googleMapsDetailsTitleIcon}>{icons.title}</span>
            <strong>{labels.title}</strong>
          </div>
          {renderListingLink()}
        </header>
      )}

      {!hasDetails ? (
        <span className={styles.googleMapsDetailsEmpty}>{labels.empty}</span>
      ) : (
        <div className={styles.googleMapsDetailsBody}>
          {(rating != null || reviewCount != null) && (
            <div className={styles.googleMapsDetailsRatingRow}>
              {rating != null && (
                <span
                  className={styles.googleMapsDetailsRating}
                  role="img"
                  aria-label={labels.rating.replace("{rating}", rating.toFixed(1))}
                  title={labels.rating.replace("{rating}", rating.toFixed(1))}
                >
                  <AppRating value={rating} precision={0.1} max={5} readOnly size="small" />
                  <strong>{rating.toFixed(1)}</strong>
                </span>
              )}
              {reviewCount != null && (
                <GridChip
                  label={labels.reviews.replace("{count}", reviewCount.toLocaleString())}
                  tone="teal"
                  variant="soft"
                  size="small"
                />
              )}
            </div>
          )}

          {searchQuery && (
            <div className={styles.googleMapsDetailsTextRow}>
              <span className={styles.googleMapsDetailsRowIcon}>{icons.search}</span>
              <div className={styles.googleMapsDetailsTextContent}>
                <span className={styles.googleMapsDetailsFieldLabel}>{labels.search}</span>
                <span className={styles.googleMapsDetailsFieldValue}>{searchQuery}</span>
              </div>
            </div>
          )}

          {hasIdentifiers && (
            <div className={styles.googleMapsDetailsMetaList}>
              {placeId && (
                <div className={styles.googleMapsDetailsMetaRow}>
                  <span className={styles.googleMapsDetailsRowIcon}>{icons.placeId}</span>
                  <span className={styles.googleMapsDetailsMetaLabel}>{labels.placeId}</span>
                  <code className={styles.googleMapsDetailsMetaValue} title={placeId}>
                    {placeId}
                  </code>
                  <button
                    type="button"
                    className={styles.googleMapsDetailsCopyBtn}
                    title={`Copy ${labels.placeId}`}
                    aria-label={`Copy ${labels.placeId}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      copyValue(labels.placeId, placeId);
                    }}
                  >
                    <ContentCopyOutlinedIcon aria-hidden="true" />
                  </button>
                </div>
              )}
              {cid && (
                <div className={styles.googleMapsDetailsMetaRow}>
                  <span className={styles.googleMapsDetailsRowIcon}>{icons.cid}</span>
                  <span className={styles.googleMapsDetailsMetaLabel}>{labels.cid}</span>
                  <code className={styles.googleMapsDetailsMetaValue} title={cid}>
                    {cid}
                  </code>
                  <button
                    type="button"
                    className={styles.googleMapsDetailsCopyBtn}
                    title={`Copy ${labels.cid}`}
                    aria-label={`Copy ${labels.cid}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      copyValue(labels.cid, cid);
                    }}
                  >
                    <ContentCopyOutlinedIcon aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}

          {embedded && googleMapsUrl && (
            <div className={styles.googleMapsDetailsFooter}>
              {renderListingLink()}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default GoogleMapsDetails;
