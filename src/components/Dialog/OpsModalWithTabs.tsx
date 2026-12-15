import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { OpsModal, type OpsModalMaxWidth, type OpsModalCloseReason } from "./OpsModal";
import { AppBox, AppAvatar } from "../Primitives";
import { OpsPressable } from "../Primitives/inputs";
import { AppTab, AppTabs } from "../Primitives/navigation";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";

export interface OpsModalWithTabsImage {
  key?: string;
  label?: string;
  url?: string;
  src?: string;
  alt?: string;
}

export interface OpsModalWithTabsTab {
  id: string | number;
  label?: ReactNode;
  /** Primary label displayed on the tab (e.g. Size "Small", "Medium", or custom title) */
  title?: string;
  sizeLabel?: string;
  /** Secondary label displayed on the tab (e.g. Color "Black", "Forest Green", or custom subtitle) */
  subtitle?: string;
  colorLabel?: string;
  /** Color dot hex or CSS color */
  color?: string;
  colorHex?: string;
  /** Thumbnail image preview for the tab */
  previewUrl?: string;
  image?: string;
  images?: readonly (string | OpsModalWithTabsImage)[] | Readonly<Record<string, string>>;
  fallbackLabel?: string;
  /** Optional custom content for this tab panel. When omitted and images are provided, renders the standard image stage & thumbnails. */
  children?: ReactNode;
  content?: ReactNode;
}

/** Caller-owned copy used by every modal control, fallback, and image label. */
export interface OpsModalWithTabsLabels {
  galleryTitle: string;
  productFallbackLabel: string;
  modalTabsAriaLabel: string;
  previousImageAriaLabel: string;
  nextImageAriaLabel: string;
  chooseImageAriaLabel: string;
  showImageAriaTemplate: string;
  imageAltTemplate: string;
  imageCountTemplate: string;
  additionalImageTemplate: string;
  photoTemplate: string;
  fallbackTabLabel: string;
  fallbackTabInitial: string;
  closeModalLabel: string;
  imageTypeLabels: Readonly<Record<string, string>>;
}

export interface OpsModalWithTabsProps {
  labels: OpsModalWithTabsLabels;
  open: boolean;
  onClose: (event?: any, reason?: OpsModalCloseReason) => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  closeButtonLabel?: string;
  dataTestId?: string;
  maxWidth?: OpsModalMaxWidth;
  fullWidth?: boolean;
  tabs?: readonly OpsModalWithTabsTab[];
  images?: readonly (string | OpsModalWithTabsImage)[] | Readonly<Record<string, string>>;
  activeTabId?: string | number;
  onTabChange?: (tabId: string | number) => void;
  defaultTabId?: string | number;
  activeImageIndex?: number;
  onImageIndexChange?: (index: number) => void;
  productLabel?: string;
  /** Whether to show image names/labels in the modal meta and beneath thumbnails. Defaults to true. */
  showImageLabels?: boolean;
  className?: string;
  /** Optional class applied to the modal surface itself. */
  surfaceClassName?: string;
  actions?: ReactNode;
  children?: ReactNode;
}

interface NormalizedImage {
  key: string;
  label: string;
  url: string;
}

const formatImageLabel = (key: string, labels: OpsModalWithTabsLabels): string => {
  const additionalMatch = key.match(/^additional(?:Image)?(\d+)$/i);
  if (additionalMatch) return labels.additionalImageTemplate.replace("{index}", additionalMatch[1]);
  return labels.imageTypeLabels[key] ?? key;
};

const normalizeImages = (
  images: readonly (string | OpsModalWithTabsImage)[] | Readonly<Record<string, string>> | undefined,
  labels: OpsModalWithTabsLabels,
): NormalizedImage[] => {
  if (!images) return [];
  if (Array.isArray(images)) {
    return images.flatMap((img, index): NormalizedImage[] => {
      if (typeof img === "string") {
        const url = img.trim();
        return url ? [{ key: `img-${index}`, label: labels.photoTemplate.replace("{index}", String(index + 1)), url }] : [];
      }
      const url = img.url?.trim() || img.src?.trim();
      if (!url) return [];
      const key = img.key?.trim() || `img-${index}`;
      const label = img.label?.trim() || img.alt?.trim() || labels.photoTemplate.replace("{index}", String(index + 1));
      return [{ key, label, url }];
    });
  }
  return Object.entries(images).flatMap(([key, value]): NormalizedImage[] => {
    const url = typeof value === "string" ? value.trim() : "";
    if (!url) return [];
    return [{ key, label: formatImageLabel(key, labels), url }];
  });
};

interface ParsedTabLabel {
  size: string;
  color?: string;
  colorHex?: string;
}

const parseTabLabel = (tab: OpsModalWithTabsTab, fallbackTabLabel: string): ParsedTabLabel => {
  let size = tab.sizeLabel?.trim() || tab.title?.trim();
  let color = tab.colorLabel?.trim() || tab.subtitle?.trim();
  let colorHex = tab.colorHex;

  if (!colorHex && tab.color) {
    colorHex = tab.color;
  }

  if (!size || !color) {
    const raw = (typeof tab.label === "string" ? tab.label : "") || tab.title?.trim() || "";
    const delimiter = raw.includes(" · ") ? " · " : raw.includes(" / ") ? " / " : null;
    if (delimiter) {
      const parts = raw.split(delimiter);
      if (!size) {
        size = parts[0]?.trim();
      }
      if (!color) {
        color = parts.slice(1).join(" · ").trim();
      }
    } else if (!size) {
      size = raw;
    }
  }

  if (!color && tab.color && !tab.color.startsWith("#") && !tab.color.startsWith("rgb")) {
    color = tab.color;
  }

  return {
    size: size || fallbackTabLabel,
    color: color || undefined,
    colorHex,
  };
};

/**
 * Accessible tabbed modal with scrollable product/variant tabs,
 * high-resolution media stage, previous/next controls, and interactive thumbnail filmstrip.
 */
export function OpsModalWithTabs({
  labels,
  open,
  onClose,
  title,
  subtitle,
  closeButtonLabel,
  dataTestId = "ops-modal-with-tabs",
  maxWidth = "lg",
  fullWidth = true,
  tabs = [],
  images,
  activeTabId,
  onTabChange,
  defaultTabId,
  activeImageIndex,
  onImageIndexChange,
  productLabel,
  showImageLabels = true,
  className = "",
  surfaceClassName,
  actions,
  children,
}: OpsModalWithTabsProps): JSX.Element {
  const generatedId = useId().replace(/:/g, "");
  const thumbnailStripRef = useRef<HTMLDivElement | null>(null);

  const effectiveTabs = useMemo(() => {
    if (tabs && tabs.length > 0) return tabs;
    if (images) {
      return [
        {
          id: "default",
          label: typeof title === "string" ? title : labels.galleryTitle,
          images,
        },
      ];
    }
    return [];
  }, [tabs, images, title, labels.galleryTitle]);

  const [internalTabId, setInternalTabId] = useState<string | number>(
    () => defaultTabId ?? effectiveTabs[0]?.id ?? "",
  );
  const [internalImageIndex, setInternalImageIndex] = useState(0);

  const currentTabId = activeTabId !== undefined ? activeTabId : internalTabId;
  const activeTab = useMemo(
    () => effectiveTabs.find((t) => String(t.id) === String(currentTabId)) ?? effectiveTabs[0],
    [effectiveTabs, currentTabId],
  );

  const galleryImages = useMemo(() => {
    if (activeTab?.images) return normalizeImages(activeTab.images, labels);
    if (images) return normalizeImages(images, labels);
    return [];
  }, [activeTab, images, labels]);

  const currentImageIdx =
    activeImageIndex !== undefined
      ? activeImageIndex
      : Math.min(internalImageIndex, Math.max(0, galleryImages.length - 1));

  const currentImage = galleryImages[currentImageIdx] ?? galleryImages[0];

  useEffect(() => {
    if (!open) return;
    thumbnailStripRef.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [open, currentImageIdx, currentTabId]);

  const handleTabSelect = (id: string | number): void => {
    if (activeTabId === undefined) {
      setInternalTabId(id);
    }
    setInternalImageIndex(0);
    onTabChange?.(id);
    onImageIndexChange?.(0);
  };

  const handleImageNav = (direction: -1 | 1): void => {
    if (galleryImages.length < 2) return;
    const nextIdx = (currentImageIdx + direction + galleryImages.length) % galleryImages.length;
    if (activeImageIndex === undefined) {
      setInternalImageIndex(nextIdx);
    }
    onImageIndexChange?.(nextIdx);
  };

  const handleThumbnailClick = (index: number): void => {
    if (activeImageIndex === undefined) {
      setInternalImageIndex(index);
    }
    onImageIndexChange?.(index);
  };

  return (
    <OpsModal
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      title={title}
      subtitle={subtitle}
      closeButtonLabel={closeButtonLabel ?? labels.closeModalLabel}
      dataTestId={dataTestId}
      classNames={{ content: `product-details-gallery__modal-content ${className}`.trim() }}
      surfaceClassName={surfaceClassName}
      actions={actions}
    >
      <AppBox className="product-details-gallery__modal">
        {/* Scrollable Tabs Bar */}
        {effectiveTabs.length > 1 && (
          <AppBox className="product-details-gallery__variant-tabs-shell tw:flex tw:w-full tw:items-center">
            <AppTabs
              value={activeTab?.id ?? false}
              onChange={(event, value: string | number) => {
                event.stopPropagation();
                handleTabSelect(value);
              }}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              aria-label={labels.modalTabsAriaLabel}
              className="product-details-gallery__variant-tabs tw:flex tw:w-full tw:min-w-0 tw:items-center"
            >
              {effectiveTabs.map((tab, index) => {
                const tabDomId = `${generatedId}-tab-${index}`;
                const normalizedTabImages = normalizeImages(tab.images as any, labels);
                const previewUrl =
                  tab.previewUrl ||
                  tab.image ||
                  normalizedTabImages[0]?.url ||
                  normalizeImages(images, labels)[0]?.url;
                const { size, color, colorHex } = parseTabLabel(tab, labels.fallbackTabLabel);

                const isCustomElement = typeof tab.label !== "string" && tab.label != null;
                const tabContent = isCustomElement ? (
                  tab.label
                ) : (
                  <span className="product-details-gallery__variant-label">
                    {previewUrl ? (
                      <img src={previewUrl} alt="" className="product-details-gallery__variant-preview" />
                    ) : (
                      <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                        {tab.fallbackLabel || size.charAt(0).toUpperCase() || labels.fallbackTabInitial}
                      </span>
                    )}
                    <span className="product-details-gallery__variant-text">
                      <span className="product-details-gallery__variant-size">{size}</span>
                      {color && (
                        <span className="product-details-gallery__variant-color">
                          {colorHex && (
                            <span
                              aria-hidden="true"
                              className="product-details-gallery__variant-color-dot"
                              style={{ backgroundColor: colorHex }}
                            />
                          )}
                          <span>{color}</span>
                        </span>
                      )}
                    </span>
                  </span>
                );

                return (
                  <AppTab
                    key={tab.id}
                    value={tab.id}
                    id={tabDomId}
                    aria-controls={`${generatedId}-tabpanel`}
                    className="product-details-gallery__variant-tab"
                    data-test-id={`${dataTestId}-tab-${tab.id}`}
                    disableRipple
                    label={tabContent}
                  />
                );
              })}
            </AppTabs>
          </AppBox>
        )}

        {/* Panel Content or Image Stage */}
        {(activeTab || galleryImages.length > 0 || children) && (
          <AppBox
            id={`${generatedId}-tabpanel`}
            role={effectiveTabs.length > 1 ? "tabpanel" : undefined}
            aria-labelledby={effectiveTabs.length > 1 && activeTab ? `${generatedId}-tab-${effectiveTabs.indexOf(activeTab)}` : undefined}
          >
            {/* Custom Tab Content if provided */}
            {activeTab?.content ?? activeTab?.children ?? children}

            {/* Standard Media Stage if images exist */}
            {currentImage && (
              <>
                <AppBox className="product-details-gallery__modal-stage">
                  <AppButton
                    variant="outlined"
                    size="small"
                    aria-label={labels.previousImageAriaLabel}
                    data-test-id={`${dataTestId}-previous`}
                    disabled={galleryImages.length < 2}
                    onClick={() => handleImageNav(-1)}
                    className="product-details-gallery__modal-nav"
                  >
                    ‹
                  </AppButton>
                  <AppBox
                    component="img"
                    src={currentImage.url}
                    alt={labels.imageAltTemplate.replace("{productLabel}", productLabel ?? labels.productFallbackLabel).replace("{imageLabel}", currentImage.label)}
                    className="product-details-gallery__modal-image"
                  />
                  <AppButton
                    variant="outlined"
                    size="small"
                    aria-label={labels.nextImageAriaLabel}
                    data-test-id={`${dataTestId}-next`}
                    disabled={galleryImages.length < 2}
                    onClick={() => handleImageNav(1)}
                    className="product-details-gallery__modal-nav"
                  >
                    ›
                  </AppButton>
                </AppBox>

                <AppBox className="product-details-gallery__modal-meta" aria-live="polite">
                  {showImageLabels && currentImage.label ? (
                    <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                      {currentImage.label}
                    </OpsText>
                  ) : <span />}
                  <OpsText
                    kind="inherit"
                    component="span"
                    sx={!showImageLabels ? { marginLeft: "auto", fontSize: "0.875rem", color: "var(--app-text-secondary)" } : undefined}
                  >
                    {labels.imageCountTemplate.replace("{current}", String(currentImageIdx + 1)).replace("{total}", String(galleryImages.length))}
                  </OpsText>
                </AppBox>

                {galleryImages.length > 1 && (
                  <AppBox
                    ref={thumbnailStripRef}
                    className={`product-details-gallery__modal-thumbnails ${!showImageLabels ? "product-details-gallery__modal-thumbnails--no-labels" : ""}`.trim()}
                    role="group"
                    aria-label={labels.chooseImageAriaLabel}
                  >
                    {galleryImages.map((image, index) => (
                      <OpsPressable
                        key={image.key}
                        type="button"
                        className={`product-details-gallery__modal-thumbnail ${!showImageLabels ? "product-details-gallery__modal-thumbnail--compact" : ""} ${index === currentImageIdx ? "product-details-gallery__modal-thumbnail--selected" : ""}`.trim()}
                        data-test-id={`${dataTestId}-thumbnail-${image.key}`}
                        aria-label={labels.showImageAriaTemplate.replace("{imageLabel}", image.label)}
                        aria-pressed={index === currentImageIdx}
                        onClick={() => handleThumbnailClick(index)}
                      >
                        <AppAvatar
                          variant="square"
                          src={image.url}
                          alt=""
                          className="product-details-gallery__modal-thumbnail-image"
                        >
                          {index + 1}
                        </AppAvatar>
                        {showImageLabels && <OpsText kind="inherit" component="span">{image.label}</OpsText>}
                      </OpsPressable>
                    ))}
                  </AppBox>
                )}
              </>
            )}
          </AppBox>
        )}

        {children}
      </AppBox>
    </OpsModal>
  );
}

export default OpsModalWithTabs;
