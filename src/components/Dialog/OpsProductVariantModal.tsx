import { useMemo, useState, useEffect, useRef, type ReactNode } from "react";
import { OpsModal, type OpsModalMaxWidth, type OpsModalCloseReason } from "./OpsModal";
import { AppBox, AppAvatar } from "../Primitives";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";

export interface OpsProductVariantImage {
  key?: string;
  label?: string;
  url?: string;
  src?: string;
  alt?: string;
}

export interface OpsProductVariantItem {
  id: string | number;
  sku?: string;
  upc?: string;
  title?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  condition?: string;
  availableStock?: number;
  pickupLocations?: Array<{
    pickupLocationId?: number;
    locationName?: string;
    name?: string;
    availableStock?: number;
    stock?: number;
    packageQuantity?: number | null;
  }>;
  weightKgs?: number;
  dimensions?: {
    length?: number;
    breadth?: number;
    height?: number;
    unit?: string;
  };
  model?: string;
  countryOfManufacture?: string;
  certificate?: string;
  images?: readonly (string | OpsProductVariantImage)[] | Readonly<Record<string, string>>;
  previewUrl?: string;
  [key: string]: any;
}

export interface OpsProductVariantModalProps {
  open: boolean;
  onClose: (event?: any, reason?: OpsModalCloseReason) => void;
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
  const additionalMatch = key.match(/^additional(?:Image)?(\d+)$/i);
  if (additionalMatch) return `Additional ${additionalMatch[1]}`;
  const imageType = key.replace(/image$/i, "").replace(/[-_]/g, " ");
  return imageType.charAt(0).toUpperCase() + imageType.slice(1);
};

const normalizeVariantImages = (
  images?: readonly (string | OpsProductVariantImage)[] | Readonly<Record<string, string>>,
): NormalizedImage[] => {
  if (!images) return [];
  if (Array.isArray(images)) {
    return images.flatMap((img, index): NormalizedImage[] => {
      if (typeof img === "string") {
        const url = img.trim();
        return url ? [{ key: `img-${index}`, label: `Photo ${index + 1}`, url }] : [];
      }
      const url = img.url?.trim() || img.src?.trim();
      if (!url) return [];
      const label = img.label?.trim() || img.alt?.trim() || `Photo ${index + 1}`;
      const key = img.key?.trim() || `img-${index}`;
      return [{ key, label, url }];
    });
  }
  return Object.entries(images).flatMap(([key, value]): NormalizedImage[] => {
    const url = typeof value === "string" ? value.trim() : "";
    if (!url) return [];
    return [{ key, label: formatImageLabel(key), url }];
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
  placeholder?: string;
  searchPlaceholder?: string;
  testId?: string;
}

function SearchableSelect({
  label,
  value,
  options,
  onChange,
  placeholder = "Select...",
  searchPlaceholder = "Search options...",
  testId,
}: SearchableSelectProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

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
      <button
        type="button"
        className="ops-product-variant-modal__dropdown-btn"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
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
      </button>

      {isOpen && (
        <div className="ops-product-variant-modal__dropdown-menu" role="listbox">
          {options.length > 5 && (
            <div className="ops-product-variant-modal__search-box">
              <input
                ref={searchInputRef}
                type="text"
                className="ops-product-variant-modal__search-input"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                data-test-id={testId ? `${testId}-search` : undefined}
              />
            </div>
          )}
          <ul className="ops-product-variant-modal__options-list">
            {filteredOptions.length === 0 ? (
              <li style={{ padding: "0.75rem", fontSize: "0.8125rem", color: "#6b7280", textAlign: "center" }}>
                No matches for "{searchQuery}"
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
  open,
  onClose,
  title = "Product Variant & Packaging Inspector",
  subtitle,
  variants = [],
  selectedVariantId,
  initialVariantId,
  onVariantChange,
  productLabel = "Product",
  closeButtonLabel = "Close modal",
  maxWidth = "lg",
  fullWidth = true,
  dataTestId = "ops-product-variant-modal",
  className = "",
  actions,
}: OpsProductVariantModalProps): JSX.Element {
  // Fallback if variants is empty
  const safeVariants = useMemo(() => {
    if (variants && variants.length > 0) return variants;
    return [
      {
        id: "default",
        title: typeof title === "string" ? title : "Default Variant",
        sizeLabel: "Standard",
        colorLabel: "Default",
        packageType: "Single Unit",
        packageQuantity: 1,
      },
    ];
  }, [variants, title]);

  // Initial variant resolution
  const [internalVariantId, setInternalVariantId] = useState<string | number>(() => {
    if (selectedVariantId !== undefined) return selectedVariantId;
    if (initialVariantId !== undefined) {
      const matched = safeVariants.find((v) => String(v.id) === String(initialVariantId));
      if (matched) return matched.id;
    }
    return safeVariants[0]?.id ?? "default";
  });

  const activeId = selectedVariantId !== undefined ? selectedVariantId : internalVariantId;
  const currentVariant = useMemo(() => {
    return safeVariants.find((v) => String(v.id) === String(activeId)) ?? safeVariants[0];
  }, [safeVariants, activeId]);

  // Synchronize when initialVariantId changes externally
  useEffect(() => {
    if (initialVariantId !== undefined) {
      const matched = safeVariants.find((v) => String(v.id) === String(initialVariantId));
      if (matched) {
        setInternalVariantId(matched.id);
      }
    }
  }, [initialVariantId, safeVariants]);

  // Active image index within current variant
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Quick SKU / Barcode search text
  const [skuSearchQuery, setSkuSearchQuery] = useState("");

  // Extract unique colors with count and hex
  const availableColors = useMemo(() => {
    const colorMap = new Map<string, { label: string; hex?: string; count: number }>();
    safeVariants.forEach((v) => {
      const label = v.colorLabel?.trim() || v.color?.trim() || "Standard";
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
  }, [safeVariants]);

  // Extract unique sizes with count
  const availableSizes = useMemo(() => {
    const sizeMap = new Map<string, { label: string; count: number }>();
    safeVariants.forEach((v) => {
      const label = v.sizeLabel?.trim() || "One Size";
      const existing = sizeMap.get(label);
      if (existing) {
        existing.count += 1;
      } else {
        sizeMap.set(label, { label, count: 1 });
      }
    });
    return Array.from(sizeMap.values());
  }, [safeVariants]);

  // Extract unique package types with count
  const availablePackages = useMemo(() => {
    const pkgMap = new Map<string, { label: string; quantity?: number; count: number }>();
    safeVariants.forEach((v) => {
      const qty = v.packageQuantity ?? 1;
      const label = v.packageType?.trim() || (qty > 1 ? `${qty}-Pack` : "Single Unit");
      const existing = pkgMap.get(label);
      if (existing) {
        existing.count += 1;
      } else {
        pkgMap.set(label, { label, quantity: qty, count: 1 });
      }
    });
    return Array.from(pkgMap.values());
  }, [safeVariants]);

  // Resolve current attributes
  const currentColor = currentVariant?.colorLabel?.trim() || currentVariant?.color?.trim() || "Standard";
  const currentSize = currentVariant?.sizeLabel?.trim() || "One Size";
  const currentPackage =
    currentVariant?.packageType?.trim() ||
    (currentVariant?.packageQuantity && currentVariant.packageQuantity > 1
      ? `${currentVariant.packageQuantity}-Pack`
      : "Single Unit");

  // Selection handlers
  const handleSelectVariant = (targetVariant: OpsProductVariantItem) => {
    if (selectedVariantId === undefined) {
      setInternalVariantId(targetVariant.id);
    }
    setActiveImageIndex(0);
    onVariantChange?.(targetVariant);
  };

  const handleColorChange = (newColor: string) => {
    // Attempt exact match on currentSize and currentPackage
    let matched = safeVariants.find((v) => {
      const vColor = v.colorLabel?.trim() || v.color?.trim() || "Standard";
      const vSize = v.sizeLabel?.trim() || "One Size";
      const vPkg = v.packageType?.trim() || (v.packageQuantity && v.packageQuantity > 1 ? `${v.packageQuantity}-Pack` : "Single Unit");
      return vColor === newColor && vSize === currentSize && vPkg === currentPackage;
    });

    // Fallback: match color and currentSize
    if (!matched) {
      matched = safeVariants.find((v) => {
        const vColor = v.colorLabel?.trim() || v.color?.trim() || "Standard";
        const vSize = v.sizeLabel?.trim() || "One Size";
        return vColor === newColor && vSize === currentSize;
      });
    }

    // Fallback: first variant with newColor
    if (!matched) {
      matched = safeVariants.find((v) => {
        const vColor = v.colorLabel?.trim() || v.color?.trim() || "Standard";
        return vColor === newColor;
      });
    }

    if (matched) {
      handleSelectVariant(matched);
    }
  };

  const handleSizeChange = (newSize: string) => {
    let matched = safeVariants.find((v) => {
      const vColor = v.colorLabel?.trim() || v.color?.trim() || "Standard";
      const vSize = v.sizeLabel?.trim() || "One Size";
      const vPkg = v.packageType?.trim() || (v.packageQuantity && v.packageQuantity > 1 ? `${v.packageQuantity}-Pack` : "Single Unit");
      return vColor === currentColor && vSize === newSize && vPkg === currentPackage;
    });

    if (!matched) {
      matched = safeVariants.find((v) => {
        const vColor = v.colorLabel?.trim() || v.color?.trim() || "Standard";
        const vSize = v.sizeLabel?.trim() || "One Size";
        return vColor === currentColor && vSize === newSize;
      });
    }

    if (!matched) {
      matched = safeVariants.find((v) => {
        const vSize = v.sizeLabel?.trim() || "One Size";
        return vSize === newSize;
      });
    }

    if (matched) {
      handleSelectVariant(matched);
    }
  };

  const handlePackageChange = (newPkg: string) => {
    let matched = safeVariants.find((v) => {
      const vColor = v.colorLabel?.trim() || v.color?.trim() || "Standard";
      const vSize = v.sizeLabel?.trim() || "One Size";
      const vPkg = v.packageType?.trim() || (v.packageQuantity && v.packageQuantity > 1 ? `${v.packageQuantity}-Pack` : "Single Unit");
      return vColor === currentColor && vSize === currentSize && vPkg === newPkg;
    });

    if (!matched) {
      matched = safeVariants.find((v) => {
        const vPkg = v.packageType?.trim() || (v.packageQuantity && v.packageQuantity > 1 ? `${v.packageQuantity}-Pack` : "Single Unit");
        return vPkg === newPkg;
      });
    }

    if (matched) {
      handleSelectVariant(matched);
    }
  };

  // Quick SKU jump handler
  const handleSkuSearch = (query: string) => {
    setSkuSearchQuery(query);
    if (!query.trim()) return;
    const q = query.toLowerCase().trim();
    const matched = safeVariants.find((v) => {
      return (
        (v.sku && v.sku.toLowerCase().includes(q)) ||
        (v.upc && v.upc.toLowerCase().includes(q)) ||
        String(v.id).toLowerCase() === q
      );
    });
    if (matched) {
      handleSelectVariant(matched);
    }
  };

  // Normalized gallery images for current variant
  const galleryImages = useMemo(() => {
    if (currentVariant?.images) return normalizeVariantImages(currentVariant.images);
    return [];
  }, [currentVariant]);

  const currentImageIdx = Math.min(activeImageIndex, Math.max(0, galleryImages.length - 1));
  const currentImage = galleryImages[currentImageIdx] ?? galleryImages[0];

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
      title={title}
      subtitle={subtitle ?? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
          <span>Variant & Packaging Photo Inspector</span>
          <span style={{ fontSize: "0.75rem", padding: "1px 6px", borderRadius: "4px", background: "#e2e8e3", color: "#475569" }}>
            {safeVariants.length} Combinations
          </span>
        </span>
      )}
      closeButtonLabel={closeButtonLabel}
      dataTestId={dataTestId}
      classNames={{ content: `ops-product-variant-modal-dialog-content ${className}`.trim() }}
      actions={actions}
    >
      <div className="ops-product-variant-modal" data-test-id={`${dataTestId}-container`}>
        {/* Selector Control Bar */}
        <div className="ops-product-variant-modal__control-bar">
          <div className="ops-product-variant-modal__selector-group">
            {/* Color Selector */}
            {availableColors.length > 0 && (
              <SearchableSelect
                label="Color"
                value={currentColor}
                options={availableColors.map((c) => ({
                  value: c.label,
                  label: c.label,
                  colorHex: c.hex,
                  badge: `${c.count} ${c.count === 1 ? "opt" : "opts"}`,
                }))}
                onChange={handleColorChange}
                searchPlaceholder={`Search ${availableColors.length} colors...`}
                testId={`${dataTestId}-color-select`}
              />
            )}

            {/* Size Selector */}
            {availableSizes.length > 0 && (
              <SearchableSelect
                label="Size"
                value={currentSize}
                options={availableSizes.map((s) => {
                  const hasStockInCurrentColor = safeVariants.some((v) => {
                    const vColor = v.colorLabel?.trim() || v.color?.trim() || "Standard";
                    const vSize = v.sizeLabel?.trim() || "One Size";
                    return vColor === currentColor && vSize === s.label;
                  });
                  return {
                    value: s.label,
                    label: s.label,
                    badge: hasStockInCurrentColor ? "Available" : "No match",
                  };
                })}
                onChange={handleSizeChange}
                searchPlaceholder={`Search ${availableSizes.length} sizes...`}
                testId={`${dataTestId}-size-select`}
              />
            )}

            {/* Packaging / Package Type Selector */}
            {availablePackages.length > 0 && (
              <SearchableSelect
                label="Packaging"
                value={currentPackage}
                options={availablePackages.map((p) => ({
                  value: p.label,
                  label: p.label,
                  badge: p.quantity && p.quantity > 1 ? `${p.quantity} units` : "1 unit",
                }))}
                onChange={handlePackageChange}
                searchPlaceholder={`Search ${availablePackages.length} package types...`}
                testId={`${dataTestId}-package-select`}
              />
            )}
          </div>

          {/* Quick SKU / Barcode Search Input */}
          <div style={{ display: "inline-flex", alignItems: "center", position: "relative" }}>
            <input
              type="text"
              placeholder="Jump to SKU / UPC..."
              value={skuSearchQuery}
              onChange={(e) => handleSkuSearch(e.target.value)}
              className="ops-product-variant-modal__search-input"
              style={{ width: "11.5rem", paddingRight: "1.5rem" }}
              data-test-id={`${dataTestId}-sku-search`}
            />
            {skuSearchQuery && (
              <button
                type="button"
                onClick={() => setSkuSearchQuery("")}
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
                aria-label="Clear SKU search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Media Stage & Filmstrip */}
        {currentImage ? (
          <div style={{ padding: "0.75rem 0 1.25rem" }}>
            <AppBox className="product-details-gallery__modal-stage">
              <AppButton
                variant="outlined"
                size="small"
                aria-label="Previous image"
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
                alt={`${productLabel} photo ${currentImageIdx + 1}`}
                className="product-details-gallery__modal-image"
              />
              <AppButton
                variant="outlined"
                size="small"
                aria-label="Next image"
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
                {currentImageIdx + 1} of {galleryImages.length}
              </OpsText>
            </AppBox>

            {galleryImages.length > 1 && (
              <AppBox
                className="product-details-gallery__modal-thumbnails product-details-gallery__modal-thumbnails--no-labels"
                role="group"
                aria-label="Choose image"
              >
                {galleryImages.map((image, index) => (
                  <AppBox
                    key={image.key}
                    component="button"
                    type="button"
                    className={`product-details-gallery__modal-thumbnail product-details-gallery__modal-thumbnail--compact ${index === currentImageIdx ? "product-details-gallery__modal-thumbnail--selected" : ""}`}
                    data-test-id={`${dataTestId}-thumbnail-${image.key}`}
                    aria-label={`Show image ${index + 1}`}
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
                  </AppBox>
                ))}
              </AppBox>
            )}
          </div>
        ) : (
          <div style={{ padding: "3rem", textAlign: "center", color: "#6b7280" }}>
            No photography provided for variant {currentVariant?.sku || currentVariant?.id}
          </div>
        )}
      </div>
    </OpsModal>
  );
}

export default OpsProductVariantModal;
