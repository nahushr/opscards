import { useMemo, useState, type CSSProperties } from "react";
import CheckIcon from "@mui/icons-material/Check";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { Box, InputAdornment, Typography, useMediaQuery } from "@mui/material";
import { TextFieldInput } from "@simplishelf/polyform";
import { AppMenuItem, AppSelect } from "../Primitives/inputs";
import { AppPagination } from "../Primitives/navigation";
import { OpsText } from "../Primitives/typography";
import type { ClientCardData } from "../../types";
import { ClientCard, type ClientCardLabels } from "./ClientCard";
import paginationStyles from "../Tables/styles/pagination.module.css";
import selectStyles from "../Tables/styles/select-menu.module.css";

const selectMenuProps = {
  classes: { root: selectStyles.menuRoot },
  PaperProps: { className: selectStyles.menuPaper },
  MenuListProps: { className: selectStyles.menuList },
  anchorOrigin: { vertical: "top" as const, horizontal: "left" as const },
  transformOrigin: { vertical: "bottom" as const, horizontal: "left" as const },
};

const DEFAULT_PAGE_SIZE_OPTIONS = [9, 12, 24, 48, 100];

export interface ClientLandingPageLabels {
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  clearSearchLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  rowsPerPage?: string;
  rangeTemplate?: string;
  pagesAccessibleName?: string;
  allStatusesLabel?: string;
}

export interface ClientLandingPageProps {
  clients: readonly ClientCardData[];
  labels?: ClientLandingPageLabels;
  cardLabels?: Partial<ClientCardLabels>;
  /** Initial page size (default 12). */
  defaultPageSize?: number;
  pageSizeOptions?: readonly number[];
  /** Optional status filter pills rendered next to the search bar. */
  showStatusFilter?: boolean;
  onClientClick?: (client: ClientCardData) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

const formatRange = (template: string, values: Record<string, number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

/**
 * Prop-driven client directory landing page with instant search, status filter pills,
 * responsive ClientCard grid, and SuperDataGrid-style pagination.
 */
export function ClientLandingPage({
  clients,
  labels,
  cardLabels,
  defaultPageSize = 12,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  showStatusFilter = true,
  onClientClick,
  className,
  style,
  testId = "client-landing-page",
}: Readonly<ClientLandingPageProps>): JSX.Element {
  const compactPagination = useMediaQuery("(max-width: 900px)");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const copy = {
    title: labels?.title ?? "Client Directory",
    subtitle: labels?.subtitle ?? "Browse, search, and open client workspaces.",
    searchPlaceholder: labels?.searchPlaceholder ?? "Search clients by name, code, industry, email, or location…",
    clearSearchLabel: labels?.clearSearchLabel ?? "Clear search",
    emptyTitle: labels?.emptyTitle ?? "No matching clients",
    emptyDescription: labels?.emptyDescription ?? "Try adjusting your search query or status filter.",
    rowsPerPage: labels?.rowsPerPage ?? "Cards per page",
    rangeTemplate: labels?.rangeTemplate ?? "{first}–{last} of {total}",
    pagesAccessibleName: labels?.pagesAccessibleName ?? "Client pages",
    allStatusesLabel: labels?.allStatusesLabel ?? "All",
  };

  const statuses = useMemo(() => {
    const set = new Set<string>();
    for (const c of clients) {
      if (c.status?.trim()) set.add(c.status.trim());
    }
    return Array.from(set).sort();
  }, [clients]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((client) => {
      if (selectedStatus !== "ALL" && (client.status?.trim() ?? "") !== selectedStatus) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        client.name,
        client.clientCode,
        client.description,
        client.email,
        client.website,
        client.industry,
        client.location,
        client.plan,
        client.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [clients, searchQuery, selectedStatus]);

  const totalCount = filteredClients.length;
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const firstIndex = safePage * pageSize;
  const visibleClients = filteredClients.slice(firstIndex, firstIndex + pageSize);
  const firstRow = totalCount === 0 ? 0 : firstIndex + 1;
  const lastRow = Math.min(firstIndex + pageSize, totalCount);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(0);
  };

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    setPage(0);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(0);
  };

  const paginationTestIdPrefix = `${testId}-pagination`;

  return (
    <div
      className={className}
      data-testid={testId}
      data-test-id={testId}
      style={{
        display: "grid",
        gap: 20,
        width: "100%",
        minWidth: 0,
        ...style,
      }}
    >
      {/* Header + Search + Status Filter */}
      <div
        style={{
          display: "grid",
          gap: 14,
          padding: "20px 22px",
          borderRadius: 14,
          backgroundColor: "#ffffff",
          border: "1px solid #dce9df",
          boxShadow: "0 1px 3px rgb(28 56 38 / 5%)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "grid", gap: 2 }}>
            <OpsText kind="heading" component="h3" style={{ margin: 0 }}>
              {copy.title}
            </OpsText>
            <OpsText kind="secondary" component="p" style={{ margin: 0 }}>
              {copy.subtitle}
            </OpsText>
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "#17563d",
              backgroundColor: "#eef8f3",
              border: "1px solid #cfe4d8",
              borderRadius: 999,
              padding: "4px 12px",
            }}
          >
            {totalCount.toLocaleString()} {totalCount === 1 ? "client" : "clients"}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ flex: "1 1 320px", minWidth: 240 }}>
            <TextFieldInput
              fullWidth
              size="small"
              variant="outlined"
              placeholder={copy.searchPlaceholder}
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              inputProps={{
                "aria-label": copy.searchPlaceholder,
                "data-testid": `${testId}-search-input`,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" sx={{ color: "#527062" }} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <button
                      type="button"
                      aria-label={copy.clearSearchLabel}
                      onClick={() => handleSearchChange("")}
                      style={{
                        border: 0,
                        background: "transparent",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        color: "#527062",
                        padding: 2,
                      }}
                    >
                      <CloseRoundedIcon fontSize="small" />
                    </button>
                  </InputAdornment>
                ) : null,
              }}
            />
          </div>

          {showStatusFilter && statuses.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["ALL", ...statuses].map((status) => {
                const active = selectedStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleStatusChange(status)}
                    style={{
                      border: active ? "1px solid #087d70" : "1px solid #d4e2da",
                      backgroundColor: active ? "#087d70" : "#f7faf8",
                      color: active ? "#ffffff" : "#2d4c3e",
                      borderRadius: 999,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {status === "ALL" ? copy.allStatusesLabel : status}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Responsive ClientCard Grid */}
      {visibleClients.length > 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))",
            gap: 16,
            width: "100%",
            minWidth: 0,
          }}
        >
          {visibleClients.map((client) => (
            <ClientCard
              key={client.id}
              data={client}
              labels={cardLabels}
              onClick={onClientClick ? () => onClientClick(client) : undefined}
            />
          ))}
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            placeItems: "center",
            gap: 6,
            padding: "48px 24px",
            borderRadius: 14,
            backgroundColor: "#ffffff",
            border: "1px dashed #cbd8d0",
            textAlign: "center",
          }}
        >
          <OpsText kind="subtitle" component="h4" style={{ margin: 0 }}>
            {copy.emptyTitle}
          </OpsText>
          <OpsText kind="secondary" component="p" style={{ margin: 0 }}>
            {copy.emptyDescription}
          </OpsText>
        </div>
      )}

      {/* SuperDataGrid-style Pagination */}
      <Box
        sx={{
          borderRadius: 14,
          backgroundColor: "#ffffff",
          border: "1px solid #dce9df",
          overflow: "hidden",
        }}
      >
        <Box className={paginationStyles.pagination} data-testid={paginationTestIdPrefix}>
          <Box className={paginationStyles.pageSizeControls}>
            <Typography
              variant="body2"
              className={paginationStyles.paginationLabel}
              data-testid={`${paginationTestIdPrefix}-label`}
            >
              {copy.rowsPerPage}
            </Typography>
            <AppSelect
              size="small"
              value={pageSize}
              onChange={(event) => handlePageSizeChange(Number(event.target.value))}
              inputProps={{
                "aria-label": copy.rowsPerPage,
                "data-testid": `${paginationTestIdPrefix}-select`,
              }}
              className={paginationStyles.pageSizeSelect}
              renderValue={(selected) => String(selected)}
              MenuProps={selectMenuProps}
            >
              {pageSizeOptions.map((size) => (
                <AppMenuItem className={selectStyles.menuItem} key={size} value={size}>
                  {size}
                  {pageSize === size && <CheckIcon className={selectStyles.checkIcon} />}
                </AppMenuItem>
              ))}
            </AppSelect>
            <Typography
              variant="body2"
              className={paginationStyles.rowRange}
              data-testid={`${paginationTestIdPrefix}-range`}
            >
              {formatRange(copy.rangeTemplate, { first: firstRow, last: lastRow, total: totalCount })}
            </Typography>
          </Box>

          <AppPagination
            className={paginationStyles.pages}
            data-testid={`${paginationTestIdPrefix}-pages`}
            count={pageCount}
            page={safePage + 1}
            onChange={(_event, nextPage) => setPage(nextPage - 1)}
            shape="rounded"
            variant="outlined"
            disabled={totalCount === 0}
            siblingCount={compactPagination ? 0 : 1}
            boundaryCount={1}
            aria-label={copy.pagesAccessibleName}
          />
        </Box>
      </Box>
    </div>
  );
}

export default ClientLandingPage;
