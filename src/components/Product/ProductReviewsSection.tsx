import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReviewThread,
  type ThreadCraftComment,
  type ThreadCraftData,
  type ThreadCraftSubmitPayload,
} from "../Chat";
import {
  AppAlert,
  AppBox,
  AppButton,
  AppChip,
  AppCircularProgress,
  AppDivider,
  AppPaper,
  ChatBubbleOutline as ChatBubbleOutlineIcon,
  Refresh as RefreshIcon,
  Subheader,
} from "../Primitives";
import { toast } from "../Toast";

export interface ProductReviewItem {
  reviewId: number;
  ratings?: number;
  score?: number;
  isDeleted?: boolean;
  isBusinessReply?: boolean;
  review: string;
  userId?: number;
  productId?: number;
  parentId?: number | null;
  createdUser?: string;
  modifiedUser?: string;
  createdAt?: string;
  updatedAt?: string;
  authorName?: string;
  authorAvatarUrl?: string;
  authorType?: string;
  businessLogoUrl?: string;
}

export interface ProductReviewPageResult {
  data?: ProductReviewItem[];
  totalDataCount?: number;
}

export interface ProductReviewsSectionProps {
  productId?: number;
  publicShareToken?: string;
  isPublic?: boolean;
  className?: string;
  initialReviews?: any[];
  reviews?: any[];
  averageScore?: number;
  reviewCount?: number;
  onFetchReviews?: (
    productId: number,
    start: number,
    end: number,
  ) => Promise<ProductReviewPageResult>;
  onFetchPublicReviews?: (
    publicShareToken: string,
    start: number,
    end: number,
  ) => Promise<ProductReviewPageResult>;
  onAddBusinessReply?: (payload: {
    productId: number;
    parentId?: number | null;
    review: string;
  }) => Promise<ProductReviewItem>;
  onAddPublicReview?: (
    publicShareToken: string,
    payload: {
      ratings: number;
      review: string;
      displayName: string;
      email?: string;
    },
  ) => Promise<ProductReviewItem>;
}

const PRODUCT_REVIEWS_PAGE_SIZE = 50;

const countRootReviews = (reviews: ProductReviewItem[]): number =>
  reviews.filter((review) => review.parentId == null).length;

const appendUniqueReviews = (
  current: ProductReviewItem[],
  next: ProductReviewItem[],
): ProductReviewItem[] => {
  const existingIds = new Set(current.map((review) => review.reviewId));
  return [...current, ...next.filter((review) => !existingIds.has(review.reviewId))];
};

const toThreadComment = (review: ProductReviewItem): ThreadCraftComment => {
  const isBusiness = Boolean(
    review.isBusinessReply || review.authorType?.toLowerCase() === "business",
  );
  return {
    id: review.reviewId,
    author:
      review.authorName ||
      review.createdUser ||
      (isBusiness ? "Business" : "Customer"),
    text: review.review,
    authorAvatarUrl: isBusiness ? review.businessLogoUrl : review.authorAvatarUrl,
    authorType: isBusiness ? "business" : "customer",
    createdAt: review.createdAt,
    parentId: review.parentId ?? null,
    rating: isBusiness ? undefined : review.ratings,
    reactions: {},
    isCustomer: !isBusiness,
  };
};

const useLatestGuard = () => {
  const idRef = useRef(0);
  const begin = useCallback(() => {
    idRef.current += 1;
    return idRef.current;
  }, []);
  const isLatest = useCallback((id: number) => id === idRef.current, []);
  const invalidate = useCallback(() => {
    idRef.current += 1;
  }, []);
  return useMemo(() => ({ begin, isLatest, invalidate }), [begin, isLatest, invalidate]);
};

export const ProductReviewsSection = ({
  productId,
  publicShareToken,
  isPublic = false,
  className,
  initialReviews,
  reviews: reviewsProp,
  averageScore: _averageScore,
  reviewCount: _reviewCount,
  onFetchReviews,
  onFetchPublicReviews,
  onAddBusinessReply,
  onAddPublicReview,
}: ProductReviewsSectionProps): React.JSX.Element => {
  const initialList = useMemo<ProductReviewItem[]>(() => {
    const raw = initialReviews ?? reviewsProp ?? [];
    return raw.map((r: any, idx: number) => ({
      reviewId: r.reviewId ?? idx + 1,
      authorName: r.authorName ?? r.author ?? "Customer Reviewer",
      ratings: r.ratings ?? r.rating ?? 5,
      review: r.review ?? r.comment ?? "",
      createdAt: r.createdAt ?? new Date().toISOString().split("T")[0],
      ...r,
    }));
  }, [initialReviews, reviewsProp]);

  const [reviews, setReviews] = useState<ProductReviewItem[]>(initialList);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [totalRootReviews, setTotalRootReviews] = useState(() => countRootReviews(initialList));
  const [loadedRootReviewCount, setLoadedRootReviewCount] = useState(() => countRootReviews(initialList));
  const [publicDisplayName, setPublicDisplayName] = useState("");
  const [publicEmail, setPublicEmail] = useState("");
  const fetchGuard = useLatestGuard();
  const submitGuard = useLatestGuard();

  const loadReviews = useCallback(async (): Promise<void> => {
    if (!onFetchReviews && !onFetchPublicReviews) {
      return;
    }

    const requestId = fetchGuard.begin();
    setLoading(true);
    setError(false);

    if (!productId || (isPublic && !publicShareToken)) {
      if (fetchGuard.isLatest(requestId)) setLoading(false);
      return;
    }

    try {
      let page: ProductReviewPageResult | undefined;
      if (isPublic && publicShareToken) {
        if (onFetchPublicReviews) {
          page = await onFetchPublicReviews(
            publicShareToken,
            0,
            PRODUCT_REVIEWS_PAGE_SIZE,
          );
        }
      } else if (productId && onFetchReviews) {
        page = await onFetchReviews(productId, 0, PRODUCT_REVIEWS_PAGE_SIZE);
      }

      const nextReviews = page?.data ?? [];
      if (!fetchGuard.isLatest(requestId)) return;
      setReviews(nextReviews);
      setTotalRootReviews(page?.totalDataCount ?? countRootReviews(nextReviews));
      setLoadedRootReviewCount(countRootReviews(nextReviews));
    } catch {
      if (fetchGuard.isLatest(requestId)) setError(true);
    } finally {
      if (fetchGuard.isLatest(requestId)) setLoading(false);
    }
  }, [fetchGuard, isPublic, onFetchPublicReviews, onFetchReviews, productId, publicShareToken]);

  useEffect(() => {
    void loadReviews();
    return () => fetchGuard.invalidate();
  }, [fetchGuard, loadReviews]);

  useEffect(
    () => () => submitGuard.invalidate(),
    [isPublic, productId, publicShareToken, submitGuard],
  );

  const data = useMemo<ThreadCraftData>(
    () => ({
      id: `${productId ?? "product"}:${isPublic ? publicShareToken ?? "public" : "admin"}`,
      kind: "review",
      title: "Product reviews",
      comments: reviews.map(toThreadComment),
      showRating: true,
      hasMore: loadedRootReviewCount < totalRootReviews,
      totalRootComments: totalRootReviews,
      authorTypeStyles: {
        customer: { label: "Customer", icon: "👤" },
        business: { label: "Business", icon: "🏢" },
      },
    }),
    [
      isPublic,
      loadedRootReviewCount,
      productId,
      publicShareToken,
      reviews,
      totalRootReviews,
    ],
  );

  const handleLoadMore = useCallback(
    async ({ offset, limit }: { offset: number; limit: number }) => {
      if (!productId || (isPublic && !publicShareToken)) {
        return { comments: [], hasMore: false };
      }
      const start = Math.max(offset, loadedRootReviewCount);
      let page: ProductReviewPageResult | undefined;
      if (isPublic && publicShareToken && onFetchPublicReviews) {
        page = await onFetchPublicReviews(publicShareToken, start, start + limit);
      } else if (productId && onFetchReviews) {
        page = await onFetchReviews(productId, start, start + limit);
      }
      const nextReviews = page?.data ?? [];
      const nextRootCount = countRootReviews(nextReviews);
      setReviews((current) => appendUniqueReviews(current, nextReviews));
      setLoadedRootReviewCount((current) => current + nextRootCount);
      setTotalRootReviews(page?.totalDataCount ?? totalRootReviews);
      return {
        comments: nextReviews.map(toThreadComment),
        hasMore: (page?.totalDataCount ?? totalRootReviews) > start + nextRootCount,
      };
    },
    [
      isPublic,
      loadedRootReviewCount,
      onFetchPublicReviews,
      onFetchReviews,
      productId,
      publicShareToken,
      totalRootReviews,
    ],
  );

  const handleSubmit = useCallback(
    async (payload: ThreadCraftSubmitPayload): Promise<ThreadCraftComment> => {
      if (!productId) throw new Error("A product is required to post a review.");
      const requestId = submitGuard.begin();
      try {
        let saved: ProductReviewItem;
        if (isPublic) {
          if (!publicShareToken || payload.parentId != null) {
            throw new Error("This review cannot be posted.");
          }
          if (!onAddPublicReview) {
            throw new Error("Review submission is not configured.");
          }
          saved = await onAddPublicReview(publicShareToken, {
            ratings: payload.rating ?? 5,
            review: payload.text,
            displayName: payload.authorName?.trim() || publicDisplayName.trim(),
            email: payload.authorEmail?.trim() || publicEmail.trim() || undefined,
          });
          if (!submitGuard.isLatest(requestId)) {
            throw new Error("The review request is no longer active.");
          }
          setPublicDisplayName(payload.authorName?.trim() || publicDisplayName);
          setPublicEmail(payload.authorEmail?.trim() || publicEmail);
          setReviews((current) => [
            saved,
            ...current.filter((review) => review.reviewId !== saved.reviewId),
          ]);
          setTotalRootReviews((current) => current + 1);
          setLoadedRootReviewCount((current) => current + 1);
          toast.success("Thank you — your review has been posted.");
        } else {
          const parentId =
            payload.parentId == null ? null : Number(payload.parentId);
          if (parentId != null && !Number.isSafeInteger(parentId)) {
            throw new Error("The selected review could not be found.");
          }
          if (!onAddBusinessReply) {
            throw new Error("Business reply submission is not configured.");
          }
          saved = await onAddBusinessReply({
            productId,
            parentId,
            review: payload.text,
          });
          if (!submitGuard.isLatest(requestId)) {
            throw new Error("The review request is no longer active.");
          }
          if (parentId == null) {
            setTotalRootReviews((current) => current + 1);
            setLoadedRootReviewCount((current) => current + 1);
          }
          setReviews((current) => appendUniqueReviews(current, [saved]));
          toast.success(
            parentId == null ? "Business comment added" : "Business reply added",
          );
        }
        return toThreadComment(saved);
      } catch (submitError) {
        if (submitGuard.isLatest(requestId)) {
          toast.error(
            isPublic
              ? "Unable to post your review. Please try again."
              : "Unable to add the business reply.",
          );
        }
        throw submitError;
      }
    },
    [
      isPublic,
      onAddBusinessReply,
      onAddPublicReview,
      productId,
      publicDisplayName,
      publicEmail,
      publicShareToken,
      submitGuard,
    ],
  );

  const displayedReviewCount = totalRootReviews || countRootReviews(reviews);

  return (
    <AppPaper
      className={`product-reviews-section ${className ?? ""}`}
      data-test-id="product-reviews-section"
    >
      <Subheader label="Product Reviews" />
      <AppDivider />

      <AppDivider className="product-reviews-section__review-count-divider">
        <AppChip
          icon={<ChatBubbleOutlineIcon />}
          label={`${displayedReviewCount} ${displayedReviewCount === 1 ? "Review" : "Reviews"}`}
          size="small"
        />
      </AppDivider>

      {loading ? (
        <AppBox className="product-reviews-section__loading">
          <AppCircularProgress size={28} />
        </AppBox>
      ) : error ? (
        <AppAlert
          severity="error"
          action={
            <AppButton
              color="inherit"
              size="small"
              type="button"
              onClick={() => void loadReviews()}
              startIcon={<RefreshIcon />}
            >
              Retry
            </AppButton>
          }
        >
          Unable to load product reviews.
        </AppAlert>
      ) : (
        <ReviewThread
          data={data}
          currentUser={isPublic ? publicDisplayName || "Customer" : "Business"}
          showHeader={false}
          initialRootLimit={PRODUCT_REVIEWS_PAGE_SIZE}
          loadMoreCount={PRODUCT_REVIEWS_PAGE_SIZE}
          allowReplies={!isPublic}
          allowNewComments
          allowAttachments={false}
          allowReactions
          showRating
          allowRatingInput={isPublic}
          replyAuthorTypes={["business"]}
          newCommentAuthorType={isPublic ? "customer" : "business"}
          newCommentPosition="start"
          identityFields={
            isPublic
              ? {
                  authorName: {
                    label: "Your name",
                    placeholder: "Name shown with your review",
                    value: publicDisplayName,
                    required: true,
                  },
                  authorEmail: {
                    label: "Email (optional)",
                    placeholder: "you@example.com",
                    value: publicEmail,
                    keyboardType: "email-address",
                  },
                }
              : undefined
          }
          onLoadMore={handleLoadMore}
          onSubmitComment={handleSubmit}
        />
      )}
    </AppPaper>
  );
};

export default ProductReviewsSection;

