import { useMemo, useState, type CSSProperties, type MouseEventHandler, type ReactNode } from "react";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsModal, OpsModalActions, OpsModalContent, OpsModalContentText } from "../Dialog/OpsModal";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/customer.module.scss";

export interface StorefrontTemplateMetric {
  label: string;
  value: string | number;
}

export interface StorefrontTemplateCardData {
  id?: string | number;
  title: string;
  description?: string;
  category?: string;
  website: string;
  websiteUrl?: string;
  logoUrl?: string;
  logoAlt?: string;
  accentColor?: string;
  statusLabel?: string;
  statusColor?: string;
  statusTitle?: string;
  statusOnClick?: MouseEventHandler<HTMLButtonElement>;
  metrics?: readonly StorefrontTemplateMetric[];
  icon?: ReactNode;
  actions?: readonly GridActionDefinition[];
}

export interface StorefrontTemplateCardProps {
  /** Single storefront template record (backwards compatible). */
  data?: StorefrontTemplateCardData;
  /** Multiple storefront template records rendered in a responsive grid. */
  items?: readonly StorefrontTemplateCardData[];
  /** Show top-right edit icon button on each card and fire callback on click. */
  onEdit?: (item: StorefrontTemplateCardData) => void;
  /** Show top-right delete icon button on each card; opens confirmation dialog before firing. */
  onDelete?: (item: StorefrontTemplateCardData) => void;
  /** Whether to display the search bar above the card grid (user prop controlled). */
  showSearch?: boolean;
  /** Placeholder text for the search bar. */
  searchPlaceholder?: string;
  /** Whether to display pagination below the card grid (user prop controlled). */
  showPagination?: boolean;
  /** Initial rows per page when pagination is enabled. */
  defaultPageSize?: number;
  /** Rows-per-page dropdown options when pagination is enabled. */
  pageSizeOptions?: readonly number[];
  /** Message displayed when search yields zero matching templates. */
  emptyMessage?: string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

const iconBtnBaseStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: 32,
  height: 32,
  borderRadius: 8,
  border: "1px solid #d5e5d9",
  backgroundColor: "#ffffff",
  cursor: "pointer",
  transition: "all 120ms ease",
  padding: 0,
};

function SingleStorefrontTemplateCard({
  data,
  onEdit,
  onRequestDelete,
  className,
  style,
  testId = "storefront-template-card",
}: Readonly<{
  data: StorefrontTemplateCardData;
  onEdit?: (item: StorefrontTemplateCardData) => void;
  onRequestDelete?: (item: StorefrontTemplateCardData) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}>): JSX.Element {
  const websiteHref = data.websiteUrl ?? (/^https?:\/\//i.test(data.website) ? data.website : `https://${data.website}`);
  const accent = data.accentColor ?? "#087d70";
  const hasQuickActions = Boolean(onEdit || onRequestDelete);

  return (
    <article
      className={`${styles.storefrontTemplateCard} ${className ?? ""}`.trim()}
      style={{ "--storefront-accent": accent, ...style } as CSSProperties}
      data-testid={testId}
      data-test-id={testId}
    >
      <div className={styles.storefrontTemplateAccentBar} aria-hidden="true" />

      <div className={styles.storefrontTemplateHeader}>
        <div className={styles.storefrontTemplateIdentity}>
          <span className={styles.storefrontTemplateIcon} aria-hidden="true">
            {data.logoUrl ? (
              <img
                src={data.logoUrl}
                alt={data.logoAlt ?? data.title}
                style={{ width: "100%", height: "100%", aspectRatio: "1 / 1", objectFit: "cover", borderRadius: 9, display: "block" }}
              />
            ) : (
              data.icon ?? <StorefrontOutlinedIcon />
            )}
          </span>
          <div style={{ display: "grid", gap: 3, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              {data.statusLabel && (() => {
                const statusColor = data.statusColor ?? "#087d70";
                const isClickable = Boolean(data.statusOnClick);
                const chipContent = (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        backgroundColor: statusColor,
                        flexShrink: 0,
                      }}
                    />
                    <span>{data.statusLabel}</span>
                  </>
                );
                const pillStyle: CSSProperties = {
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "3px 10px",
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: 700,
                  lineHeight: 1.35,
                  color: statusColor,
                  backgroundColor: `${statusColor}14`,
                  border: `1px solid ${statusColor}40`,
                  cursor: isClickable ? "pointer" : "default",
                  whiteSpace: "nowrap",
                };
                return isClickable ? (
                  <button
                    type="button"
                    title={data.statusTitle ?? data.statusLabel}
                    onClick={data.statusOnClick}
                    data-testid={`${testId}-status`}
                    style={pillStyle}
                  >
                    {chipContent}
                  </button>
                ) : (
                  <span
                    title={data.statusTitle ?? data.statusLabel}
                    data-testid={`${testId}-status`}
                    style={pillStyle}
                  >
                    {chipContent}
                  </span>
                );
              })()}
              {data.category && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#4a6558",
                    backgroundColor: "#f1f6f3",
                    border: "1px solid #d9e6df",
                    borderRadius: 999,
                    padding: "2px 8px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {data.category}
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {data.actions && data.actions.length > 0 && (
            <GridActionsCell
              actions={data.actions}
              layout="inline"
              iconOnly
              className={styles.storefrontTemplateActions}
            />
          )}
          {hasQuickActions && (
            <>
              {onEdit && (
                <button
                  type="button"
                  title={`Edit ${data.title}`}
                  aria-label={`Edit ${data.title}`}
                  data-testid={`${testId}-edit-btn`}
                  onClick={() => onEdit(data)}
                  style={{ ...iconBtnBaseStyle, color: "#087d70" }}
                >
                  <EditOutlinedIcon sx={{ fontSize: 16 }} />
                </button>
              )}
              {onRequestDelete && (
                <button
                  type="button"
                  title={`Delete ${data.title}`}
                  aria-label={`Delete ${data.title}`}
                  data-testid={`${testId}-delete-btn`}
                  onClick={() => onRequestDelete(data)}
                  style={{ ...iconBtnBaseStyle, color: "#b91c1c", borderColor: "#f5c2c2" }}
                >
                  <DeleteOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className={styles.storefrontTemplateBody}>
        <OpsText kind="subheader" component="h3" className={styles.storefrontTemplateTitle} title={data.title}>
          {data.title}
        </OpsText>
        {data.description && (
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 13,
              lineHeight: 1.5,
              color: "#546b60",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {data.description}
          </p>
        )}
      </div>

      {data.metrics && data.metrics.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(3, data.metrics.length)}, minmax(0, 1fr))`,
            gap: 8,
            padding: "10px 12px",
            marginBottom: 14,
            borderRadius: 10,
            backgroundColor: "#f6faf8",
            border: "1px solid #e2ede7",
          }}
        >
          {data.metrics.slice(0, 3).map((metric) => (
            <div key={metric.label} style={{ display: "grid", gap: 1, minWidth: 0 }}>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: "#60796d", textTransform: "uppercase", letterSpacing: "0.03em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {metric.label}
              </span>
              <strong style={{ fontSize: 14, fontWeight: 700, color: "#142e23" }}>
                {metric.value}
              </strong>
            </div>
          ))}
        </div>
      )}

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
          <OpenInNewRoundedIcon aria-hidden="true" sx={{ width: 13, height: 13, opacity: 0.7 }} />
        </a>
      </div>
    </article>
  );
}

/** A storefront template card (or responsive grid of cards) with optional search, pagination, edit/delete actions, and delete confirmation dialog. */
export function StorefrontTemplateCard({
  data,
  items,
  onEdit,
  onDelete,
  showSearch = false,
  searchPlaceholder = "Search storefront templates...",
  showPagination = false,
  defaultPageSize = 3,
  pageSizeOptions = [3, 6, 9, 12],
  emptyMessage = "No storefront templates match your search.",
  className,
  style,
  testId = "storefront-template-card",
}: Readonly<StorefrontTemplateCardProps>): JSX.Element {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [pendingDelete, setPendingDelete] = useState<StorefrontTemplateCardData | null>(null);

  const filteredItems = useMemo(() => {
    if (!items) return [];
    const query = searchQuery.trim().toLowerCase();
    if (!query || !showSearch) return [...items];
    return items.filter((item) =>
      [item.title, item.description, item.category, item.website, item.statusLabel]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [items, searchQuery, showSearch]);

  const totalCount = filteredItems.length;
  const totalPages = showPagination ? Math.max(1, Math.ceil(totalCount / pageSize)) : 1;
  const safePage = Math.min(page, totalPages);
  const visibleItems = showPagination
    ? filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize)
    : filteredItems;

  const startRow = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, totalCount);

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    onDelete?.(pendingDelete);
    setPendingDelete(null);
  };

  const deleteModal = (
    <OpsModal
      open={Boolean(pendingDelete)}
      onClose={() => setPendingDelete(null)}
      role="alertdialog"
      title="Delete storefront template"
      maxWidth="xs"
      closeButtonLabel="Close delete confirmation"
      dataTestId={`${testId}-delete-modal`}
    >
      <OpsModalContent>
        <OpsModalContentText>
          Are you sure you want to delete{" "}
          <strong>{pendingDelete?.title}</strong>
          {pendingDelete?.website ? ` (${pendingDelete.website})` : ""}? This action cannot be undone.
        </OpsModalContentText>
      </OpsModalContent>
      <OpsModalActions>
        <AppButton
          onClick={handleConfirmDelete}
          variant="outlined"
          color="error"
          data-testid={`${testId}-confirm-delete-btn`}
          sx={{
            backgroundColor: "#ffffff !important",
            borderColor: "#fca5a5 !important",
            color: "#b91c1c !important",
            fontWeight: 700,
            textTransform: "none",
            borderRadius: "8px",
            "&:hover": {
              backgroundColor: "#fef2f2 !important",
              borderColor: "#ef4444 !important",
              color: "#991b1b !important",
            },
          }}
        >
          Delete template
        </AppButton>
      </OpsModalActions>
    </OpsModal>
  );

  if (items) {
    return (
      <div className={className} style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", minWidth: 0, ...style }}>
        {showSearch && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 420 }}>
              <SearchRoundedIcon
                sx={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: 18,
                  color: "#60796d",
                  pointerEvents: "none",
                }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                data-testid={`${testId}-search`}
                style={{
                  width: "100%",
                  height: 40,
                  padding: "0 34px 0 38px",
                  borderRadius: 10,
                  border: "1px solid #d5e5d9",
                  backgroundColor: "#ffffff",
                  color: "#173e2c",
                  fontSize: 13.5,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    setPage(1);
                  }}
                  style={{
                    position: "absolute",
                    right: 8,
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: 0,
                    background: "transparent",
                    color: "#60796d",
                    cursor: "pointer",
                    display: "grid",
                    placeItems: "center",
                    padding: 2,
                  }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 16 }} />
                </button>
              )}
            </div>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: "#52695f" }}>
              {totalCount} {totalCount === 1 ? "template" : "templates"}
            </span>
          </div>
        )}

        {visibleItems.length === 0 ? (
          <div
            style={{
              padding: "36px 20px",
              borderRadius: 14,
              border: "1px dashed #c8d9ce",
              background: "#f9fcfa",
              textAlign: "center",
              color: "#5c7268",
              fontSize: 13.5,
            }}
          >
            {emptyMessage}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))",
              gap: 18,
              width: "100%",
              minWidth: 0,
            }}
            data-testid={`${testId}-grid`}
          >
            {visibleItems.map((item, idx) => (
              <SingleStorefrontTemplateCard
                key={item.id ?? `${item.title}-${idx}`}
                data={item}
                onEdit={onEdit}
                onRequestDelete={onDelete ? setPendingDelete : undefined}
                testId={`${testId}-${item.id ?? idx}`}
                style={{ width: "100%" }}
              />
            ))}
          </div>
        )}

        {showPagination && totalCount > 0 && (
          <div
            data-testid={`${testId}-pagination`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              padding: "10px 14px",
              borderRadius: 12,
              border: "1px solid #dce9df",
              backgroundColor: "#ffffff",
            }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 13, color: "#4a6357" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span>Rows per page</span>
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                  style={{
                    height: 32,
                    padding: "0 8px",
                    borderRadius: 8,
                    border: "1px solid #d5e5d9",
                    backgroundColor: "#fcfdfa",
                    color: "#173e2c",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </label>
              <span style={{ color: "#5c7268", fontWeight: 500 }}>
                {startRow}–{endRow} of {totalCount}
              </span>
            </div>

            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                style={{
                  ...iconBtnBaseStyle,
                  width: 32,
                  height: 32,
                  color: safePage <= 1 ? "#9fb5a8" : "#173e2c",
                  cursor: safePage <= 1 ? "not-allowed" : "pointer",
                }}
              >
                <ChevronLeftRoundedIcon sx={{ fontSize: 18 }} />
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const active = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => setPage(pageNum)}
                    style={{
                      minWidth: 32,
                      height: 32,
                      padding: "0 8px",
                      borderRadius: 8,
                      border: active ? "1px solid #087d70" : "1px solid transparent",
                      backgroundColor: active ? "#087d70" : "transparent",
                      color: active ? "#ffffff" : "#365044",
                      fontSize: 13,
                      fontWeight: active ? 700 : 600,
                      cursor: "pointer",
                    }}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                type="button"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                style={{
                  ...iconBtnBaseStyle,
                  width: 32,
                  height: 32,
                  color: safePage >= totalPages ? "#9fb5a8" : "#173e2c",
                  cursor: safePage >= totalPages ? "not-allowed" : "pointer",
                }}
              >
                <ChevronRightRoundedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>
          </div>
        )}

        {deleteModal}
      </div>
    );
  }

  if (!data) return <></>;
  return (
    <>
      <SingleStorefrontTemplateCard
        data={data}
        onEdit={onEdit}
        onRequestDelete={onDelete ? setPendingDelete : undefined}
        className={className}
        style={style}
        testId={testId}
      />
      {deleteModal}
    </>
  );
}

export default StorefrontTemplateCard;
