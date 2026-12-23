import type { CSSProperties, ReactNode } from "react";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import QuestionAnswerOutlinedIcon from "@mui/icons-material/QuestionAnswerOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import TravelExploreOutlinedIcon from "@mui/icons-material/TravelExploreOutlined";
import { AppRating } from "../Primitives/inputs";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";

export interface ProspectReviewsDiscoveryData {
  totalScore?: unknown;
  reviewsCount?: unknown;
  reviewsDistribution?: unknown;
  reviewsTags?: unknown;
  placesTags?: unknown;
  peopleAlsoSearch?: unknown;
  reviews?: unknown;
  questionsAndAnswers?: unknown;
  updatesFromCustomers?: unknown;
  ownerUpdates?: unknown;
  imagesCount?: unknown;
  imageCategories?: unknown;
  imageUrls?: unknown;
  webResults?: unknown;
  socialProfiles?: unknown;
  scrapedAt?: unknown;
}

export interface ProspectReviewsDiscoveryLabels {
  title: string;
  rating: string;
  reviews: string;
  reviewDistribution: string;
  reviewTopics: string;
  placesTags: string;
  peopleAlsoSearch: string;
  sampleReviews: string;
  questionsAndAnswers: string;
  customerUpdates: string;
  ownerUpdates: string;
  images: string;
  imageCategories: string;
  imageUrls: string;
  socialProfiles: string;
  webResults: string;
  scrapedAt: string;
  unavailable: string;
}

export interface ProspectReviewsDiscoveryCardProps {
  data: ProspectReviewsDiscoveryData;
  labels?: Partial<ProspectReviewsDiscoveryLabels>;
  layout?: "grid" | "modal" | "showcase";
  testId?: string;
}

const DEFAULT_LABELS: ProspectReviewsDiscoveryLabels = {
  title: "Reviews & discovery",
  rating: "Rating",
  reviews: "reviews",
  reviewDistribution: "Rating distribution",
  reviewTopics: "Review topics",
  placesTags: "Place tags",
  peopleAlsoSearch: "People also search",
  sampleReviews: "Recent reviews",
  questionsAndAnswers: "Questions & answers",
  customerUpdates: "Customer updates",
  ownerUpdates: "Owner updates",
  images: "Images",
  imageCategories: "Image categories",
  imageUrls: "Business images",
  socialProfiles: "Social profiles",
  webResults: "Web results",
  scrapedAt: "Scraped at",
  unavailable: "—",
};

const readText = (value: unknown): string =>
  value == null ? "" : typeof value === "string" ? value.trim() : String(value).trim();

const formatTimestamp = (value: unknown): string => {
  const raw = readText(value);
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const normalizeUrl = (value: string): string =>
  /^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`;

const asArray = (value: unknown): unknown[] => {
  if (value == null || value === "") return [];
  return Array.isArray(value) ? value : [value];
};

function SectionHeader({
  icon,
  title,
  count,
}: Readonly<{ icon: ReactNode; title: string; count?: number }>): JSX.Element {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#173e2c", fontSize: 13.5, fontWeight: 700 }}>
        <span style={{ display: "inline-flex", color: "#087d70", fontSize: 17 }}>{icon}</span>
        <span>{title}</span>
      </div>
      {count != null && <GridChip size="small" label={count.toLocaleString()} tone="teal" variant="soft" />}
    </div>
  );
}

const subCardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  padding: "12px 14px",
  borderRadius: 10,
  background: "#f7fbf8",
  border: "1px solid #e2ece5",
  minWidth: 0,
};

/** Redesigned reviews & discovery card with visual rating breakdown, tags, Q&A, reviews, web results, and social profiles. */
export function ProspectReviewsDiscoveryCard({
  data,
  labels: suppliedLabels,
  layout = "grid",
  testId = "prospect-reviews-discovery-card",
}: ProspectReviewsDiscoveryCardProps): JSX.Element {
  const labels = { ...DEFAULT_LABELS, ...suppliedLabels };
  const isCompact = layout === "grid";

  const score = Number(data.totalScore);
  const hasScore = Number.isFinite(score);
  const ratingText = hasScore ? score.toFixed(1) : "—";
  const parsedReviewCount = Number(data.reviewsCount);
  const totalReviews = Number.isFinite(parsedReviewCount) ? Math.max(0, parsedReviewCount) : 0;

  const distribution =
    data.reviewsDistribution && typeof data.reviewsDistribution === "object"
      ? (data.reviewsDistribution as Record<string, unknown>)
      : undefined;

  // Descending: 5★ -> 1★
  const starRows = [
    { star: 5, count: Number(distribution?.fiveStar ?? 0) },
    { star: 4, count: Number(distribution?.fourStar ?? 0) },
    { star: 3, count: Number(distribution?.threeStar ?? 0) },
    { star: 2, count: Number(distribution?.twoStar ?? 0) },
    { star: 1, count: Number(distribution?.oneStar ?? 0) },
  ];
  const sumDistribution = starRows.reduce((acc, row) => acc + (Number.isFinite(row.count) ? row.count : 0), 0);
  const barDenominator = Math.max(1, sumDistribution || totalReviews);

  const reviewTags = asArray(data.reviewsTags);
  const placeTags = asArray(data.placesTags);
  const imageCategories = asArray(data.imageCategories);
  const peopleAlsoSearch = asArray(data.peopleAlsoSearch);
  const reviews = asArray(data.reviews);
  const qaItems = asArray(data.questionsAndAnswers);
  const customerUpdates = asArray(data.updatesFromCustomers);
  const ownerUpdates = asArray(data.ownerUpdates);
  const webResults = asArray(data.webResults);
  const socialProfiles = asArray(data.socialProfiles);
  const imagesCount = readText(data.imagesCount);
  const scrapedAt = formatTimestamp(data.scrapedAt);

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: isCompact ? 14 : 20,
        padding: isCompact ? 14 : 22,
        background: "#fff",
        border: "1px solid #dce9df",
        borderRadius: 14,
        boxShadow: layout === "modal" ? "none" : "0 2px 10px rgb(28 56 38 / 5%)",
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
      data-testid={testId}
      aria-label={labels.title}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          paddingBottom: 14,
          borderBottom: "1px solid #e6eee8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "#e7f5ef",
              color: "#087d70",
              flexShrink: 0,
            }}
          >
            <TravelExploreOutlinedIcon />
          </span>
          <div>
            <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#173e2c", lineHeight: 1.25 }}>
              {labels.title}
            </OpsText>
            <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 12.5, color: "#5f746b" }}>
              Ratings, customer sentiment, Q&amp;A, search visibility, and social footprint
            </OpsText>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {imagesCount && (
            <GridChip
              size="small"
              leadingIcon={<CollectionsOutlinedIcon sx={{ fontSize: 14 }} />}
              label={`${imagesCount} ${labels.images.toLowerCase()}`}
              tone="teal"
              variant="soft"
            />
          )}
          {scrapedAt && (
            <GridChip
              size="small"
              leadingIcon={<ScheduleOutlinedIcon sx={{ fontSize: 14 }} />}
              label={scrapedAt}
              tone="neutral"
              variant="outlined"
            />
          )}
        </div>
      </header>

      {/* Rating Hero + Distribution */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isCompact ? "1fr" : "minmax(180px, 220px) 1fr",
          gap: 18,
          padding: "16px 18px",
          borderRadius: 12,
          background: "#f7fbf8",
          border: "1px solid #e2ece5",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: isCompact ? "flex-start" : "center", gap: 6 }}>
          <span style={{ fontSize: 40, fontWeight: 800, color: "#173e2c", lineHeight: 1, letterSpacing: "-0.03em" }}>
            {ratingText}
          </span>
          {hasScore && (
            <AppRating
              value={score}
              precision={0.1}
              max={5}
              readOnly
              size="small"
              sx={{ "& .MuiRating-iconFilled": { color: "#e5a323" } }}
            />
          )}
          <span style={{ fontSize: 12.5, fontWeight: 600, color: "#5f746b" }}>
            {totalReviews.toLocaleString()} {labels.reviews}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 7, minWidth: 0 }} aria-label={labels.reviewDistribution}>
          {starRows.map(({ star, count }) => {
            const pct = Math.round((count / barDenominator) * 100);
            return (
              <div
                key={star}
                style={{
                  display: "grid",
                  gridTemplateColumns: "34px 1fr 44px 36px",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 12,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontWeight: 700, color: "#173e2c" }}>
                  {star}
                  <StarRoundedIcon sx={{ fontSize: 14, color: "#e5a323" }} />
                </span>
                <span style={{ height: 8, borderRadius: 999, background: "#e2ece5", overflow: "hidden", display: "block" }}>
                  <span
                    style={{
                      display: "block",
                      height: "100%",
                      width: `${Math.max(0, Math.min(100, pct))}%`,
                      borderRadius: 999,
                      background: star >= 4 ? "#087d70" : star === 3 ? "#eab308" : "#ef4444",
                      transition: "width 200ms ease",
                    }}
                  />
                </span>
                <strong style={{ color: "#173e2c", textAlign: "right", fontWeight: 700 }}>{count.toLocaleString()}</strong>
                <span style={{ color: "#647b6c", textAlign: "right", fontSize: 11 }}>{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Topics, Tags & Image Categories */}
      {(reviewTags.length > 0 || placeTags.length > 0 || imageCategories.length > 0) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
          {reviewTags.length > 0 && (
            <div style={subCardStyle}>
              <SectionHeader icon={<LocalOfferOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.reviewTopics} count={reviewTags.length} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                {reviewTags.map((item, idx) => {
                  const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : undefined;
                  const title = obj ? readText(obj.title ?? obj.label ?? obj.name ?? item) : readText(item);
                  const count = obj?.count != null ? ` (${readText(obj.count)})` : "";
                  return title ? <GridChip key={idx} size="small" label={`${title}${count}`} tone="teal" variant="soft" /> : null;
                })}
              </div>
            </div>
          )}

          {imageCategories.length > 0 && (
            <div style={subCardStyle}>
              <SectionHeader icon={<CollectionsOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.imageCategories} count={imageCategories.length} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                {imageCategories.map((item, idx) => {
                  const text = readText(item);
                  return text ? <GridChip key={idx} size="small" label={text} tone="neutral" variant="outlined" /> : null;
                })}
              </div>
            </div>
          )}

          {placeTags.length > 0 && (
            <div style={subCardStyle}>
              <SectionHeader icon={<LocalOfferOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.placesTags} count={placeTags.length} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                {placeTags.map((item, idx) => {
                  const text = readText(item);
                  return text ? <GridChip key={idx} size="small" label={text} tone="blue" variant="soft" /> : null;
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* People also search */}
      {peopleAlsoSearch.length > 0 && (
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <SectionHeader icon={<SearchOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.peopleAlsoSearch} count={peopleAlsoSearch.length} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
            {peopleAlsoSearch.map((item, idx) => {
              const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : undefined;
              const title = obj ? readText(obj.title ?? obj.name) : readText(item);
              const cat = obj ? readText(obj.category) : "";
              const rScore = obj?.totalScore != null ? Number(obj.totalScore) : undefined;
              return (
                <div key={idx} style={{ ...subCardStyle, padding: "10px 12px", background: "#fff" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>{title || "—"}</span>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    {cat && <span style={{ fontSize: 11.5, color: "#647b6c" }}>{cat}</span>}
                    {rScore != null && Number.isFinite(rScore) && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 11.5, fontWeight: 700, color: "#173e2c" }}>
                        <StarRoundedIcon sx={{ fontSize: 14, color: "#e5a323" }} />
                        {rScore.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Reviews */}
      {reviews.length > 0 && (
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <SectionHeader icon={<RateReviewOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.sampleReviews} count={reviews.length} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
            {reviews.map((item, idx) => {
              const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : undefined;
              const reviewer = obj ? readText(obj.reviewerName ?? obj.name ?? obj.author) || `Reviewer ${idx + 1}` : `Reviewer ${idx + 1}`;
              const stars = obj?.stars != null ? Number(obj.stars) : undefined;
              const text = obj ? readText(obj.text ?? obj.review) : readText(item);
              const date = obj ? readText(obj.publishedAt ?? obj.publishedAtDate ?? obj.date) : "";
              return (
                <div key={idx} style={{ ...subCardStyle, background: "#fff" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>{reviewer}</span>
                    {stars != null && Number.isFinite(stars) && (
                      <AppRating value={stars} max={5} readOnly size="small" sx={{ "& .MuiRating-iconFilled": { color: "#e5a323" }, fontSize: 15 }} />
                    )}
                  </div>
                  {text && <p style={{ margin: 0, fontSize: 12.5, color: "#385b46", lineHeight: 1.45 }}>{text}</p>}
                  {date && <span style={{ fontSize: 11, color: "#647b6c" }}>{date}</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Questions & answers */}
      {qaItems.length > 0 && (
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <SectionHeader icon={<QuestionAnswerOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.questionsAndAnswers} count={qaItems.length} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 10 }}>
            {qaItems.map((item, idx) => {
              const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : undefined;
              const question = obj ? readText(obj.question) : readText(item);
              const answers = obj && Array.isArray(obj.answers) ? (obj.answers as Record<string, unknown>[]) : [];
              const firstAnswer = answers[0] ? readText(answers[0].answer) : "";
              const askDate = obj ? readText(obj.askDate) : "";
              return (
                <div key={idx} style={{ ...subCardStyle, background: "#fff" }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#173e2c", lineHeight: 1.35 }}>
                    Q: {question || "—"}
                  </div>
                  {firstAnswer && (
                    <div style={{ fontSize: 12.5, color: "#385b46", lineHeight: 1.45, paddingLeft: 10, borderLeft: "2px solid #087d70" }}>
                      {firstAnswer}
                    </div>
                  )}
                  {askDate && <span style={{ fontSize: 11, color: "#647b6c" }}>{askDate}</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Customer & Owner Updates */}
      {(customerUpdates.length > 0 || ownerUpdates.length > 0) && (
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <SectionHeader icon={<ForumOutlinedIcon sx={{ fontSize: 16 }} />} title={customerUpdates.length > 0 ? labels.customerUpdates : labels.ownerUpdates} count={customerUpdates.length + ownerUpdates.length} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
            {[...customerUpdates, ...ownerUpdates].map((item, idx) => {
              const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : undefined;
              const text = obj ? readText(obj.text ?? obj.postText) : readText(item);
              const postDate = obj ? readText(obj.postDate ?? obj.date) : "";
              const postedByObj = obj?.postedBy && typeof obj.postedBy === "object" ? (obj.postedBy as Record<string, unknown>) : undefined;
              const author = postedByObj ? readText(postedByObj.name) : "";
              return (
                <div key={idx} style={{ ...subCardStyle, background: "#fff" }}>
                  {text && <p style={{ margin: 0, fontSize: 12.5, color: "#385b46", lineHeight: 1.45 }}>{text}</p>}
                  {(author || postDate) && (
                    <span style={{ fontSize: 11, color: "#647b6c" }}>
                      {[author, postDate].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Web Results & Social Profiles */}
      {(webResults.length > 0 || socialProfiles.length > 0) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
          {webResults.length > 0 && (
            <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <SectionHeader icon={<LanguageOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.webResults} count={webResults.length} />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {webResults.map((item, idx) => {
                  const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : undefined;
                  const title = obj ? readText(obj.title) : readText(item);
                  const url = obj ? readText(obj.url) : "";
                  const snippet = obj ? readText(obj.description) : "";
                  return (
                    <div key={idx} style={{ ...subCardStyle, background: "#fff" }}>
                      {url ? (
                        <a
                          href={normalizeUrl(url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 13, fontWeight: 700, color: "#087d70", textDecoration: "none" }}
                        >
                          <span>{title || url}</span>
                          <OpenInNewOutlinedIcon sx={{ fontSize: 13 }} />
                        </a>
                      ) : (
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>{title || "—"}</span>
                      )}
                      {snippet && <p style={{ margin: 0, fontSize: 12, color: "#5f746b", lineHeight: 1.4 }}>{snippet}</p>}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {socialProfiles.length > 0 && (
            <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <SectionHeader icon={<ShareOutlinedIcon sx={{ fontSize: 16 }} />} title={labels.socialProfiles} count={socialProfiles.length} />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {socialProfiles.map((item, idx) => {
                  const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : undefined;
                  const profileName = obj ? readText(obj.profileName ?? obj.username ?? obj.platform) : readText(item);
                  const url = obj ? readText(obj.profileURL ?? obj.url) : "";
                  const followers = obj?.followersCount ?? obj?.subscribersCount;
                  return (
                    <div key={idx} style={{ ...subCardStyle, background: "#fff", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ minWidth: 0 }}>
                        {url ? (
                          <a
                            href={normalizeUrl(url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 700, color: "#087d70", textDecoration: "none" }}
                          >
                            <span>{profileName || url}</span>
                            <OpenInNewOutlinedIcon sx={{ fontSize: 13 }} />
                          </a>
                        ) : (
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>{profileName || "—"}</span>
                        )}
                      </div>
                      {followers != null && (
                        <GridChip size="small" label={`${Number(followers).toLocaleString()} followers`} tone="teal" variant="soft" />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </section>
  );
}

export default ProspectReviewsDiscoveryCard;
