import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SearchIcon from "@mui/icons-material/Search";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

export interface PlaceSummaryCellValue {
  title?: string | null;
  href?: string | null;
  rating?: number | string | null;
  reviewCount?: number | string | null;
  category?: string | null;
  price?: string | null;
  searchQuery?: string | null;
  description?: string | null;
}

export interface PlaceSummaryCellProps {
  value?: PlaceSummaryCellValue | null;
  emptyText?: string;
  testId?: string;
}

function parseNumber(value: number | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Compact, reusable business/place summary for directory-style data grids. */
export default function PlaceSummaryCell({
  value,
  emptyText,
  testId = "place-summary-cell",
}: Readonly<PlaceSummaryCellProps>) {
  const cellLabels = useSuperDataGridLabels().cells;
  const labels = cellLabels.placeSummary;
  const resolvedEmptyText = emptyText ?? cellLabels.emptyValue;
  const record = value ?? {};
  const title = record.title?.trim() ?? "";
  const href = record.href?.trim() ?? "";
  const category = record.category?.trim() ?? "";
  const price = record.price?.trim() ?? "";
  const searchQuery = record.searchQuery?.trim() ?? "";
  const description = record.description?.trim() ?? "";
  const rating = parseNumber(record.rating);
  const reviewCount = parseNumber(record.reviewCount);
  const hasContent = Boolean(
    title || category || price || searchQuery || description || rating != null || reviewCount != null,
  );

  if (!hasContent) {
    return <span className="tw:text-sm tw:text-slate-400" data-test-id={testId}>{resolvedEmptyText}</span>;
  }

  return (
    <div
      className="tw:flex tw:h-full tw:w-full tw:min-w-0 tw:flex-col tw:justify-center tw:gap-1.5 tw:py-1.5"
      data-test-id={testId}
    >
      <div className="tw:flex tw:min-w-0 tw:items-start tw:gap-2">
        <span
          className="tw:min-w-0 tw:flex-1 tw:break-words tw:text-sm tw:font-semibold tw:leading-5 tw:text-slate-900"
          title={title || labels.untitledPlace}
        >
          {title || labels.untitledPlace}
        </span>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={labels.openInNewTabTemplate.replace("{title}", title || labels.untitledPlace)}
            title={labels.openLink}
            className="tw:mt-0.5 tw:inline-flex tw:shrink-0 tw:items-center tw:justify-center tw:rounded-md tw:p-1 tw:text-cyan-700 tw:transition-colors tw:hover:bg-cyan-50 tw:hover:text-cyan-900 tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-cyan-700"
            onClick={(event) => event.stopPropagation()}
          >
            <OpenInNewIcon fontSize="inherit" className="tw:h-4 tw:w-4" />
          </a>
        )}
      </div>

      {(rating != null || reviewCount != null) && (
        <div className="tw:flex tw:min-w-0 tw:flex-wrap tw:items-center tw:gap-x-2 tw:gap-y-1">
          {rating != null && (
            <span className="tw:inline-flex tw:items-center tw:gap-1 tw:rounded-full tw:bg-amber-50 tw:px-2 tw:py-0.5 tw:text-xs tw:font-semibold tw:text-amber-800">
              <StarRoundedIcon fontSize="inherit" className="tw:text-amber-500" />
              {rating.toFixed(1)}
            </span>
          )}
          {reviewCount != null && (
            <span className="tw:text-xs tw:font-medium tw:text-slate-500">
              {labels.reviewCountTemplate.replace("{count}", new Intl.NumberFormat().format(reviewCount)).replace("{unit}", reviewCount === 1 ? labels.reviewSingular : labels.reviewPlural)}
            </span>
          )}
        </div>
      )}

      {(category || price) && (
        <div className="tw:flex tw:min-w-0 tw:flex-wrap tw:items-center tw:gap-1.5">
          {category && (
            <span
              className="tw:max-w-full tw:truncate tw:rounded-md tw:border tw:border-slate-200 tw:bg-slate-50 tw:px-2 tw:py-0.5 tw:text-xs tw:font-medium tw:text-slate-600"
              title={category}
            >
              {category}
            </span>
          )}
          {price && (
            <span className="tw:shrink-0 tw:rounded-md tw:border tw:border-emerald-200 tw:bg-emerald-50 tw:px-2 tw:py-0.5 tw:text-xs tw:font-semibold tw:text-emerald-800">
              {price}
            </span>
          )}
        </div>
      )}

      {searchQuery && (
        <div className="tw:flex tw:min-w-0 tw:items-center tw:gap-1.5 tw:text-xs tw:text-slate-500" title={labels.searchQueryTitleTemplate.replace("{query}", searchQuery)}>
          <SearchIcon fontSize="inherit" className="tw:shrink-0 tw:text-cyan-700" />
          <span className="tw:truncate">{searchQuery}</span>
        </div>
      )}

      {description && (
        <p className="tw:m-0 tw:truncate tw:text-xs tw:leading-4 tw:text-slate-500" title={description}>
          {description}
        </p>
      )}
    </div>
  );
}
