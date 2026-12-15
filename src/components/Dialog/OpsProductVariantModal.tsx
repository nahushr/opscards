import { useMemo, useState, useEffect, useRef, type ReactNode } from "react";
import { OpsModal, type OpsModalMaxWidth, type OpsModalCloseReason } from "./OpsModal";
import { AppBox, AppAvatar } from "../Primitives";
import { OpsPressable, TextFieldInput } from "../Primitives/inputs";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";
import type { OpsModalWithTabsLabels } from "./OpsModalWithTabs";

export interface OpsProductVariantImage {
  key?: string;
  label?: string;
  url?: string;
  src?: string;
  alt?: string;
}

export interface OpsProductVariantItem {
  id: string | number;
  productId?: string | number;
  sku?: string;
  upc?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  images?: readonly (string | OpsProductVariantImage)[] | Readonly<Record<string, string>>;
  previewUrl?: string;
}

/** Caller-owned copy and formatting fallbacks for the searchable variant inspector. */
export interface OpsProductVariantModalLabels extends OpsModalWithTabsLabels {
  variantInspectorTitle: string;
  variantInspectorSubtitleTemplate: string;
  emptyVariantsMessage: string;
  unprovidedAttributeLabel: string;
  singleUnitPackageLabel: string;
  packageQuantityTemplate: string;
  colorSelectorLabel: string;
  sizeSelectorLabel: string;
  packagingSelectorLabel: string;
  selectPlaceholder: string;
  noSearchResultsTemplate: string;
  optionCountTemplate: string;
  availableLabel: string;
  noMatchLabel: string;
  packageUnitBadgeTemplate: string;
  packageSearchTemplate: string;
  colorSearchTemplate: string;
  sizeSearchTemplate: string;
  skuSearchPlaceholder: string;
  clearSkuSearchAriaLabel: string;
  noPhotographyTemplate: string;
}

export interface OpsProductVariantModalProps {
  labels: OpsProductVariantModalLabels;
  open: boolean;
  onClose: (event?: any, reason?: OpsModalCloseReason) => void;
  productId?: string | number;
  title?: ReactNode;
  subtitle?: ReactNode;
  variants: readonly OpsProductVariantItem[];
  selectedVariantId?: string | number;
  initialVariantId?: string | number;
  onVariantChange?: (variant: OpsProductVariantItem) => void;
  productLabel?: string;
  closeButtonLabel?: string;
  maxWidth?: OpsModalMaxWidth;
  fullWidth?: boolean;
  dataTestId?: string;
  className?: string;
  actions?: ReactNode;
}

interface NormalizedImage {
  key: string;
  label: string;
  url: string;
}

const formatImageLabel = (key: string): string => {
  return key;
};

const interpolate = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

const getColorLabel = (variant: OpsProductVariantItem, labels: OpsProductVariantModalLabels): string =>
  variant.colorLabel?.trim() || variant.color?.trim() || labels.unprovidedAttributeLabel;
const getSizeLabel = (variant: OpsProductVariantItem, labels: OpsProductVariantModalLabels): string =>
  variant.sizeLabel?.trim() || labels.unprovidedAttributeLabel;
const hasPackageInfo = (variant: OpsProductVariantItem): boolean =>
  Boolean(variant.packageType?.trim() || (variant.packageQuantity != null && variant.packageQuantity > 0) || variant.packageUnit?.trim());
const getPackageLabel = (variant: OpsProductVariantItem, labels: OpsProductVariantModalLabels): string => {
  if (!hasPackageInfo(variant)) return "";
  return variant.packageType?.trim() || (variant.packageQuantity && variant.packageQuantity > 1
    ? interpolate(labels.packageQuantityTemplate, { quantity: variant.packageQuantity })
    : labels.singleUnitPackageLabel);
};

const normalizeVariantImages = (
  images: readonly (string | OpsProductVariantImage)[] | Readonly<Record<string, string>> | undefined,
  labels: OpsProductVariantModalLabels,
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
      const label = img.label?.trim() || img.alt?.trim() || labels.photoTemplate.replace("{index}", String(index + 1));
      const key = img.key?.trim() || `img-${index}`;
      return [{ key, label, url }];
    });
  }
  return Object.entries(images).flatMap(([key, value]): NormalizedImage[] => {
    const url = typeof value === "string" ? value.trim() : "";
    if (!url) return [];
    const additionalMatch = key.match(/^additional(?:Image)?(\d+)$/i);
    const label = additionalMatch
      ? labels.additionalImageTemplate.replace("{index}", additionalMatch[1])
      : labels.imageTypeLabels[key] ?? formatImageLabel(key);
    return [{ key, label, url }];
  });
};

interface SearchableSelectOption {
  value: string;
  label: string;
  secondaryText?: string;
  colorHex?: string;
  badge?: string;
  disabled?: boolean;
}

interface SearchableSelectProps {
  label: string;
  value: string;
  options: SearchableSelectOption[];
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  noSearchResultsTemplate: string;
  disabled?: boolean;
  testId?: string;
}

function SearchableSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
  searchPlaceholder,
  noSearchResultsTemplate,
  disabled = false,
  testId,
}: SearchableSelectProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = value ? options.find((opt) => opt.value === value) : undefined;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase().trim();
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(query) ||
      (opt.secondaryText && opt.secondaryText.toLowerCase().includes(query)) ||
      (opt.badge && opt.badge.toLowerCase().includes(query))
    );
  }, [options, searchQuery]);

  return (
    <div className="ops-product-variant-modal__dropdown-anchor" ref={containerRef}>
      <OpsPressable
        type="button"
        className="ops-product-variant-modal__dropdown-btn"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        style={disabled ? { opacity: 0.55, cursor: "not-allowed" } : undefined}
        onClick={() => {
          if (disabled) return;
          setIsOpen((prev) => !prev);
          setSearchQuery("");
        }}
        data-test-id={testId}
      >
        <span className="ops-product-variant-modal__dropdown-label">{label}:</span>
        <span className="ops-product-variant-modal__dropdown-value">
          {selectedOption?.colorHex && (
            <span
              className="product-details-gallery__variant-color-dot"
              style={{ backgroundColor: selectedOption.colorHex }}
              aria-hidden="true"
            />
          )}
          <span>{selectedOption?.label || placeholder}</span>
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            marginLeft: "0.25rem",
            transform: isOpen ? "rotate(180deg)" : "none",
            transition: "transform 150ms ease",
          }}
        >
          <path d="M6 8l4 4 4-4" />
        </svg>
      </OpsPressable>

      {isOpen && (
        <div className="ops-product-variant-modal__dropdown-menu" role="listbox">
          {options.length > 5 && (
            <div className="ops-product-variant-modal__search-box">
              <TextFieldInput
                inputRef={searchInputRef}
                type="text"
                className="ops-product-variant-modal__search-field"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                inputProps={{
                  className: "ops-product-variant-modal__search-input",
                  "data-test-id": testId ? `${testId}-search` : undefined,
                }}
              />
            </div>
          )}
          <ul className="ops-product-variant-modal__options-list">
            {filteredOptions.length === 0 ? (
              <li style={{ padding: "0.75rem", fontSize: "0.8125rem", color: "#6b7280", textAlign: "center" }}>
                {noSearchResultsTemplate.replace("{query}", searchQuery)}
              </li>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === selectedOption?.value;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    className={`ops-product-variant-modal__option ${isSelected ? "ops-product-variant-modal__option--selected" : ""}`}
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                      setSearchQuery("");
                    }}
                    data-test-id={testId ? `${testId}-option-${opt.value}` : undefined}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
                      {opt.colorHex && (
                        <span
                          className="product-details-gallery__variant-color-dot"
                          style={{ backgroundColor: opt.colorHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span style={{ fontWeight: isSelected ? 600 : 400 }}>{opt.label}</span>
                      {opt.secondaryText && (
                        <span style={{ fontSize: "0.75rem", color: "#6b7280" }}>{opt.secondaryText}</span>
                      )}
                    </div>
                    {opt.badge && (
                      <span
                        style={{
                          fontSize: "0.6875rem",
                          fontWeight: 500,
                          padding: "2px 6px",
                          borderRadius: "4px",
                          background: isSelected ? "#087d70" : "#f3f4f6",
                          color: isSelected ? "#ffffff" : "#4b5563",
                          marginLeft: "0.5rem",
                          flexShrink: 0,
                        }}
                      >
                        {opt.badge}
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * Scalable multi-attribute product variant modal with dedicated searchable dropdowns
 * for colors, sizes, and packaging quantities/types, quick SKU search, high-resolution photo stage,
 * and live warehouse stock breakdown. Accommodates 50-100+ sizes and colors cleanly without horizontal tab clutter.
 */
export function OpsProductVariantModal({
  labels,
  open,
  onClose,
  title,
  subtitle,
  variants,
  selectedVariantId,
  initialVariantId,
  onVariantChange,
  productLabel,
  closeButtonLabel,
  maxWidth = "lg",
  fullWidth = true,
  dataTestId = "ops-product-variant-modal",
  className = "",
  actions,
}: OpsProductVariantModalProps): JSX.Element {
  // Initial variant resolution
  const [internalVariantId, setInternalVariantId] = useState<string | number>(() => {
    if (selectedVariantId !== undefined) return selectedVariantId;
    if (initialVariantId !== undefined) {
      const matched = variants.find((v) => String(v.id) === String(initialVariantId));
      if (matched) return matched.id;
    }
    return variants[0]?.id ?? "";
  });

  const activeId = selectedVariantId !== undefined ? selectedVariantId : internalVariantId;
  const currentVariant = useMemo(() => {
    return variants.find((v) => String(v.id) === String(activeId)) ?? variants[0];
  }, [variants, activeId]);

  // Synchronize when initialVariantId changes externally
  useEffect(() => {
    if (initialVariantId !== undefined) {
      const matched = variants.find((v) => String(v.id) === String(initialVariantId));
      if (matched) {
        setInternalVariantId(matched.id);
      }
    }
  }, [initialVariantId, variants]);

  // Active image index within current variant
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const thumbnailStripRef = useRef<HTMLDivElement | null>(null);

  // Quick SKU / Barcode search text (exact match on Enter)
  const [skuSearchQuery, setSkuSearchQuery] = useState("");
  const [skuNotFoundQuery, setSkuNotFoundQuery] = useState<string | null>(null);

  // Cascade state: Size -> Color -> Packaging
  const [selectedSize, setSelectedSize] = useState<string>(() => (variants[0] ? getSizeLabel(variants[0], labels) : ""));
  const [selectedColor, setSelectedColor] = useState<string>(() => (variants[0] ? getColorLabel(variants[0], labels) : ""));
  const [selectedPackage, setSelectedPackage] = useState<string>(() => (variants[0] ? getPackageLabel(variants[0], labels) : ""));

  useEffect(() => {
    if (!currentVariant) return;
    setSelectedSize(getSizeLabel(currentVariant, labels));
    setSelectedColor(getColorLabel(currentVariant, labels));
    setSelectedPackage(getPackageLabel(currentVariant, labels));
  }, [currentVariant, labels]);

  // 1. Unique sizes across all variants
  const availableSizes = useMemo(() => {
    const sizeMap = new Map<string, { label: string; count: number }>();
    variants.forEach((v) => {
      const label = getSizeLabel(v, labels);
      const existing = sizeMap.get(label);
      if (existing) {
        existing.count += 1;
      } else {
        sizeMap.set(label, { label, count: 1 });
      }
    });
    return Array.from(sizeMap.values());
  }, [variants, labels]);

  // 2. Unique colors available ONLY for the currently selected size
  const availableColors = useMemo(() => {
    if (!selectedSize) return [];
    const colorMap = new Map<string, { label: string; hex?: string; count: number }>();
    variants.forEach((v) => {
      if (getSizeLabel(v, labels) !== selectedSize) return;
      const label = getColorLabel(v, labels);
      const hex = v.colorHex || (v.color?.startsWith("#") ? v.color : undefined);
      const existing = colorMap.get(label);
      if (existing) {
        existing.count += 1;
        if (!existing.hex && hex) existing.hex = hex;
      } else {
        colorMap.set(label, { label, hex, count: 1 });
      }
    });
    return Array.from(colorMap.values());
  }, [variants, labels, selectedSize]);

  // 3. Unique package types available ONLY for the selected size + color combo
  const availablePackages = useMemo(() => {
    if (!selectedSize || !selectedColor) return [];
    const pkgMap = new Map<string, { label: string; quantity?: number; count: number }>();
    variants.forEach((v) => {
      if (getSizeLabel(v, labels) !== selectedSize || getColorLabel(v, labels) !== selectedColor) return;
      if (!hasPackageInfo(v)) return;
      const qty = v.packageQuantity ?? 1;
      const label = getPackageLabel(v, labels);
      const existing = pkgMap.get(label);
      if (existing) {
        existing.count += 1;
      } else {
        pkgMap.set(label, { label, quantity: qty, count: 1 });
      }
    });
    return Array.from(pkgMap.values());
  }, [variants, labels, selectedSize, selectedColor]);

  const anyVariantHasPackage = useMemo(() => variants.some(hasPackageInfo), [variants]);
  const showPackagingDropdown =
    selectedSize && selectedColor ? availablePackages.length > 0 : anyVariantHasPackage;

  // Selection handlers
  const handleSelectVariant = (targetVariant: OpsProductVariantItem) => {
    if (selectedVariantId === undefined) {
      setInternalVariantId(targetVariant.id);
    }
    setActiveImageIndex(0);
    onVariantChange?.(targetVariant);
  };

  const handleSizeChange = (newSize: string) => {
    setSkuNotFoundQuery(null);
    setSelectedSize(newSize);
    const matchingForSize = variants.filter((v) => getSizeLabel(v, labels) === newSize);
    const colorStillAvailable = matchingForSize.some((v) => getColorLabel(v, labels) === selectedColor);
    if (!colorStillAvailable) {
      setSelectedColor("");
      setSelectedPackage("");
      return;
    }
    const exact = matchingForSize.find(
      (v) => getColorLabel(v, labels) === selectedColor && getPackageLabel(v, labels) === selectedPackage,
    ) ?? matchingForSize.find((v) => getColorLabel(v, labels) === selectedColor);
    if (exact) {
      setSelectedPackage(getPackageLabel(exact, labels));
      handleSelectVariant(exact);
    }
  };

  const handleColorChange = (newColor: string) => {
    setSkuNotFoundQuery(null);
    setSelectedColor(newColor);
    const matching = variants.filter(
      (v) => getSizeLabel(v, labels) === selectedSize && getColorLabel(v, labels) === newColor,
    );
    const exact = matching.find((v) => getPackageLabel(v, labels) === selectedPackage) ?? matching[0];
    if (exact) {
      setSelectedPackage(getPackageLabel(exact, labels));
      handleSelectVariant(exact);
    } else {
      setSelectedPackage("");
    }
  };

  const handlePackageChange = (newPkg: string) => {
    setSkuNotFoundQuery(null);
    setSelectedPackage(newPkg);
    const matched = variants.find(
      (v) =>
        getSizeLabel(v, labels) === selectedSize &&
        getColorLabel(v, labels) === selectedColor &&
        getPackageLabel(v, labels) === newPkg,
    );
    if (matched) {
      handleSelectVariant(matched);
    }
  };

  // Exact case-insensitive SKU / UPC search on Enter only
  const executeSkuSearch = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setSkuNotFoundQuery(null);
      return;
    }
    const q = trimmed.toLowerCase();
    const matched = variants.find(
      (v) => v.sku?.trim().toLowerCase() === q || v.upc?.trim().toLowerCase() === q,
    );
    if (matched) {
      setSkuNotFoundQuery(null);
      setSelectedSize(getSizeLabel(matched, labels));
      setSelectedColor(getColorLabel(matched, labels));
      setSelectedPackage(getPackageLabel(matched, labels));
      handleSelectVariant(matched);
    } else {
      setSkuNotFoundQuery(trimmed);
    }
  };

  // Normalized gallery images for current variant
  const galleryImages = useMemo(() => {
    if (currentVariant?.images) return normalizeVariantImages(currentVariant.images, labels);
    return [];
  }, [currentVariant, labels]);

  const currentImageIdx = Math.min(activeImageIndex, Math.max(0, galleryImages.length - 1));
  const currentImage = galleryImages[currentImageIdx] ?? galleryImages[0];
  const visibleProductLabel = productLabel ?? labels.productFallbackLabel;

  useEffect(() => {
    if (!open) return;
    thumbnailStripRef.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [open, activeId, currentImageIdx]);

  const handleImageNav = (direction: -1 | 1): void => {
    if (galleryImages.length < 2) return;
    const nextIdx = (currentImageIdx + direction + galleryImages.length) % galleryImages.length;
    setActiveImageIndex(nextIdx);
  };

  return (
    <OpsModal
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      title={title ?? labels.variantInspectorTitle}
      subtitle={subtitle ?? interpolate(labels.variantInspectorSubtitleTemplate, { count: variants.length })}
      closeButtonLabel={closeButtonLabel ?? labels.closeModalLabel}
      dataTestId={dataTestId}
      classNames={{ content: `ops-product-variant-modal-dialog-content ${className}`.trim() }}
      actions={actions}
    >
      <div className="ops-product-variant-modal" data-test-id={`${dataTestId}-container`}>
        {/* Selector Control Bar */}
        <div className="ops-product-variant-modal__control-bar">
          <div className="ops-product-variant-modal__selector-group">
            {/* 1. Size Selector (First) */}
            {availableSizes.length > 0 && (
              <SearchableSelect
                label={labels.sizeSelectorLabel}
                value={selectedSize}
                options={availableSizes.map((s) => ({
                  value: s.label,
                  label: s.label,
                  badge: interpolate(labels.optionCountTemplate, { count: s.count }),
                }))}
                onChange={handleSizeChange}
                placeholder={labels.selectPlaceholder}
                searchPlaceholder={interpolate(labels.sizeSearchTemplate, { count: availableSizes.length })}
                noSearchResultsTemplate={labels.noSearchResultsTemplate}
                testId={`${dataTestId}-size-select`}
              />
            )}

            {/* 2. Color Selector (Enabled only after Size is selected; filtered to selected Size) */}
            <SearchableSelect
              label={labels.colorSelectorLabel}
              value={selectedColor}
              disabled={!selectedSize}
              options={availableColors.map((c) => ({
                value: c.label,
                label: c.label,
                colorHex: c.hex,
                badge: interpolate(labels.optionCountTemplate, { count: c.count }),
              }))}
              onChange={handleColorChange}
              placeholder={labels.selectPlaceholder}
              searchPlaceholder={interpolate(labels.colorSearchTemplate, { count: availableColors.length })}
              noSearchResultsTemplate={labels.noSearchResultsTemplate}
              testId={`${dataTestId}-color-select`}
            />

            {/* 3. Packaging / Package Type Selector (Enabled only after Size + Color; hidden if combo has no packaging) */}
            {showPackagingDropdown && (
              <SearchableSelect
                label={labels.packagingSelectorLabel}
                value={selectedPackage}
                disabled={!selectedSize || !selectedColor}
                options={availablePackages.map((p) => ({
                  value: p.label,
                  label: p.label,
                  badge: interpolate(labels.packageUnitBadgeTemplate, { count: p.quantity ?? 1 }),
                }))}
                onChange={handlePackageChange}
                placeholder={labels.selectPlaceholder}
                searchPlaceholder={interpolate(labels.packageSearchTemplate, { count: availablePackages.length })}
                noSearchResultsTemplate={labels.noSearchResultsTemplate}
                testId={`${dataTestId}-package-select`}
              />
            )}
          </div>

          {/* Quick SKU / Barcode Search Input (Exact case-insensitive match on Enter) */}
          {variants.length > 0 && <div style={{ display: "inline-flex", alignItems: "center", position: "relative" }}>
            <TextFieldInput
              type="text"
              placeholder={labels.skuSearchPlaceholder}
              value={skuSearchQuery}
              onChange={(e) => {
                setSkuSearchQuery(e.target.value);
                if (!e.target.value.trim()) setSkuNotFoundQuery(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  executeSkuSearch(skuSearchQuery);
                }
              }}
              className="ops-product-variant-modal__sku-search-field"
              fullWidth={false}
              style={{ width: "11.5rem", paddingRight: "1.5rem" }}
              inputProps={{
                className: "ops-product-variant-modal__search-input",
                "data-test-id": `${dataTestId}-sku-search`,
              }}
            />
            {skuSearchQuery && (
              <OpsPressable
                type="button"
                onClick={() => {
                  setSkuSearchQuery("");
                  setSkuNotFoundQuery(null);
                }}
                data-test-id={`${dataTestId}-sku-search-clear`}
                style={{
                  position: "absolute",
                  right: "6px",
                  border: "none",
                  background: "transparent",
                  color: "#9ca3af",
                  cursor: "pointer",
                  fontSize: "14px",
                  lineHeight: 1,
                  padding: "2px",
                }}
                aria-label={labels.clearSkuSearchAriaLabel}
              >
                ×
              </OpsPressable>
            )}
          </div>}
        </div>

        {/* Media Stage & Filmstrip */}
        {variants.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#6b7280" }} data-test-id={`${dataTestId}-empty`}>
            {labels.emptyVariantsMessage}
          </div>
        ) : skuNotFoundQuery !== null ? (
          <div
            data-test-id={`${dataTestId}-not-found`}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              padding: "3.5rem 1.5rem",
              textAlign: "center",
              color: "#6b7280",
            }}
          >
            <svg width={38} height={38} viewBox="0 0 24 24" fill="none" stroke="#6c887a" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            <OpsText kind="subtitle" component="h4" style={{ margin: 0, color: "#172a22" }}>
              {interpolate(labels.noSearchResultsTemplate, { query: skuNotFoundQuery })}
            </OpsText>
            <AppButton
              variant="outlined"
              size="small"
              data-test-id={`${dataTestId}-not-found-clear`}
              onClick={() => {
                setSkuSearchQuery("");
                setSkuNotFoundQuery(null);
              }}
            >
              {labels.clearSkuSearchAriaLabel}
            </AppButton>
          </div>
        ) : currentImage ? (
          <div style={{ padding: "0.75rem 0 1.25rem" }}>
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
                alt={interpolate(labels.imageAltTemplate, { productLabel: visibleProductLabel, imageLabel: currentImage.label })}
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
              <OpsText
                kind="inherit"
                component="span"
                sx={{ marginLeft: "auto", fontSize: "0.875rem", color: "var(--app-text-secondary)" }}
              >
                {interpolate(labels.imageCountTemplate, { current: currentImageIdx + 1, total: galleryImages.length })}
              </OpsText>
            </AppBox>

            {galleryImages.length > 0 && (
              <AppBox
                ref={thumbnailStripRef}
                className="product-details-gallery__modal-thumbnails"
                role="group"
                aria-label={labels.chooseImageAriaLabel}
              >
                {galleryImages.map((image, index) => (
                  <OpsPressable
                    key={image.key}
                    type="button"
                    className={`product-details-gallery__modal-thumbnail product-details-gallery__modal-thumbnail--captioned ${index === currentImageIdx ? "product-details-gallery__modal-thumbnail--selected" : ""}`}
                    data-test-id={`${dataTestId}-thumbnail-${image.key}`}
                    aria-label={labels.showImageAriaTemplate.replace("{imageLabel}", image.label)}
                    aria-pressed={index === currentImageIdx}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <AppAvatar
                      variant="square"
                      src={image.url}
                      alt=""
                      className="product-details-gallery__modal-thumbnail-image"
                    >
                      {index + 1}
                    </AppAvatar>
                    <OpsText kind="inherit" component="span" className="product-details-gallery__modal-thumbnail-label">
                      {image.label}
                    </OpsText>
                  </OpsPressable>
                ))}
              </AppBox>
            )}
          </div>
        ) : (
          <div style={{ padding: "3rem", textAlign: "center", color: "#6b7280" }}>
            {interpolate(labels.noPhotographyTemplate, { variantLabel: currentVariant?.sku || currentVariant?.id || "" })}
          </div>
        )}
      </div>
    </OpsModal>
  );
}

export default OpsProductVariantModal;
