import type React from "react";
import { useMemo, useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import type { CartItem } from "../../types/storefront.types";
import { plainText } from "../../api/storefrontApi";
import { StorefrontPressable } from "@polyform/storefront/components/common/StorefrontPressable";
import { StorefrontCard } from "../common/StorefrontCard";
import { HtmlRenderer } from "../common/HtmlRenderer";

export type StorefrontCartImage = { url: string; label: string };

export type StorefrontCartItemCardProps = {
  item: CartItem;
  imageUrl?: string | null;
  images?: StorefrontCartImage[];
  variantMeta: string[];
  category?: string;
  color?: string;
  colorLabel?: string;
  sku?: string;
  availabilityLabel?: string;
  availableQuantity?: number | null;
  currency?: string;
  currencySymbol?: string;
  unitPriceLabel: string;
  originalPriceLabel?: string | null;
  unitDiscountLabel?: string | null;
  subtotalLabel?: string;
  discountAmountLabel?: string | null;
  taxAmountLabel?: string | null;
  taxEstimateMessage?: string;
  packagingFeeLabel?: string | null;
  packagingEstimateMessage?: string;
  lineTotalLabel: string;
  pending: boolean;
  onSelectProduct: () => void;
  onRemove: () => void;
  onSaveForLater?: () => void;
};

/** Storefront cart presentation. Quantity and price remain read-only on the customer side. */
export const StorefrontCartItemCard = ({
  item,
  imageUrl,
  images = [],
  variantMeta,
  category,
  color,
  colorLabel,
  sku,
  availabilityLabel,
  availableQuantity,
  currency,
  currencySymbol,
  unitPriceLabel,
  originalPriceLabel,
  unitDiscountLabel,
  subtotalLabel,
  discountAmountLabel,
  taxAmountLabel,
  taxEstimateMessage,
  packagingFeeLabel,
  packagingEstimateMessage,
  lineTotalLabel,
  pending,
  onSelectProduct,
  onRemove,
  onSaveForLater,
}: StorefrontCartItemCardProps): React.JSX.Element => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [policyModal, setPolicyModal] = useState<{ title: string; html: string; subtitle?: string } | null>(null);
  const productTitle = item.product.title || `Product ${item.product.productId}`;
  const productImages = useMemo(() => {
    if (images.length > 0) return images;
    return imageUrl ? [{ url: imageUrl, label: "Product image" }] : [];
  }, [imageUrl, images]);
  const activeImage = productImages[activeImageIndex] ?? productImages[0];
  const product = item.product;
  const variant = item.variant;
  const sizeLabel = variant?.sizeLabel ?? product.sizeLabel;
  const returnPolicyEntry = product.returnPolicies?.slice().reverse().find((policy) => policy.returnPolicy?.trim());
  const returnPolicyHtml = product.returnPolicy?.trim() || returnPolicyEntry?.returnPolicy?.trim() || "";
  const returnWindowDays = product.returnWindowDays ?? returnPolicyEntry?.returnWindowDays;
  const warrantyHtml = product.warrantyInformation?.trim() ?? "";
  const productInformation = [
    ["Brand", product.brand],
    ["Category", category ?? product.category?.fullPath ?? product.categoryPath],
    ["SKU", sku ?? variant?.sku ?? product.sku],
    ["Certificate", variant?.certificate ?? product.certificate],
    ["HS code", variant?.hsCode ?? product.hsCode],
    ["Country of manufacture", variant?.countryOfManufacture ?? product.countryOfManufacture],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const specifications = [
    ["Dimensions", formatDimensions(variant ?? product)],
    ["Weight", formatWeight(variant?.weightKgs ?? product.weightKgs)],
    ["Model / UPC", [variant?.model ?? product.model, variant?.upc ?? product.upc].filter(Boolean).join(" / ")],
    ["Condition", variant?.condition ?? product.condition],
    ["Tax category", product.taxCategory],
    ["Expiry date", variant?.expiryDate ?? product.expiryDate],
    ["Date of manufacture", variant?.dateOfManufacture ?? product.dateOfManufacture],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const description = plainText(
    item.variant?.descriptionHtml || item.product.descriptionHtml || "",
  ).trim();

  const moveImage = (direction: -1 | 1): void => {
    if (productImages.length < 2) return;
    setActiveImageIndex((current) =>
      (current + direction + productImages.length) % productImages.length,
    );
  };

  const policyCards = [
    warrantyHtml
      ? { title: "Warranty", description: "Review warranty coverage and exclusions.", html: warrantyHtml, subtitle: "Warranty information" }
      : null,
    returnPolicyHtml || returnWindowDays != null
      ? {
          title: "Return policy",
          description: "Review eligibility, return window, and item condition requirements.",
          html: returnPolicyHtml || `<p>Returns are available within ${returnWindowDays} days, subject to the seller's return requirements.</p>`,
          subtitle: returnWindowDays != null ? `Return window: ${returnWindowDays} days` : "Formatted return policy",
        }
      : null,
  ].filter((card): card is NonNullable<typeof card> => card != null);

  return (
    <StorefrontCard className="!overflow-hidden !rounded-2xl !border !border-[#e5e9e5] !bg-white !shadow-[0_8px_28px_rgba(25,43,33,0.05)]">
      <View className="p-4 sm:p-5">
        <View className="flex-row items-start gap-3 sm:gap-4">
          <Pressable
            className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl border border-[#e8e3d8] bg-[#f1eee7] sm:h-[104px] sm:w-[104px]"
            disabled={!activeImage}
            onPress={() => activeImage && setGalleryOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${productTitle} image gallery`}
          >
            {activeImage ? (
              <Image
                source={{ uri: activeImage.url }}
                className="h-full w-full"
                resizeMode="cover"
              />
            ) : (
              <View className="h-full w-full items-center justify-center">
                <Text className="text-3xl text-slate-400">◇</Text>
              </View>
            )}
            {productImages.length > 1 && (
              <View className="absolute bottom-2 right-2 rounded-full bg-slate-900/75 px-2 py-1">
                <Text className="text-[10px] font-semibold text-white">{activeImageIndex + 1} / {productImages.length}</Text>
              </View>
            )}
          </Pressable>

          <View className="min-w-0 flex-1 pt-1">
            {Boolean(category ?? item.product.category?.fullPath ?? item.product.categoryPath) && (
            <Text className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.11em] text-[#73807f]">
                {category ?? item.product.category?.fullPath ?? item.product.categoryPath}
              </Text>
            )}
            <Text className="text-[17px] font-bold leading-[22px] tracking-tight text-[#192b33] sm:text-[21px] sm:leading-[27px]" numberOfLines={2}>
              {productTitle}
            </Text>
            <View className="mt-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
              <Text className="text-xs leading-5 text-[#586966] sm:text-[13px]">
                {[
                  sizeLabel ? `Size: ${sizeLabel}` : "",
                  colorLabel ? `Variant: ${colorLabel}` : "",
                  ...variantMeta
                    .filter((value) => !/^sku\s*:/i.test(value) && !/^size\s*:/i.test(value))
                    .map((value) => value.replace(/^variant\s*:/i, "")),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
              {color && (
              <View className="h-[13px] w-[13px] rounded-full border border-[#192b33]/20" style={{ backgroundColor: color }} />
              )}
            </View>
            <View className="mt-1.5 flex-row flex-wrap items-center gap-1.5">
              <View className={`h-[7px] w-[7px] rounded-full ${/out|unavailable/i.test(availabilityLabel ?? "") ? "bg-[#c65252]" : "bg-[#078d5a]"}`} />
              <Text className={`text-xs font-semibold ${/out|unavailable/i.test(availabilityLabel ?? "") ? "text-[#a13d3d]" : "text-[#087c51]"}`}>
                {availabilityLabel ?? "In stock"}
              </Text>
            </View>
          </View>

          <StorefrontPressable
            className="min-h-9 flex-row items-center justify-center gap-1.5 rounded-lg px-0 text-[#687775] transition hover:text-rose-700 disabled:opacity-50"
            disabled={pending}
            onPress={onRemove}
            accessibilityLabel={pending ? "Removing item" : "Remove item from cart"}
          >
            <View className="h-5 w-5 items-center justify-center">
              <View className="relative h-5 w-5 items-center">
                <View className="absolute top-0 h-[2px] w-2 rounded-full bg-[#5d6d7e]" />
                <View className="absolute top-[4px] h-[2px] w-4 rounded-full bg-[#5d6d7e]" />
                <View className="mt-[7px] h-[12px] w-[12px] flex-row justify-evenly overflow-hidden rounded-b border-2 border-[#5d6d7e]">
                  <View className="h-full w-[1px] bg-[#5d6d7e]" />
                  <View className="h-full w-[1px] bg-[#5d6d7e]" />
                </View>
              </View>
            </View>
            <Text className="text-xs text-[#687775]">Remove</Text>
          </StorefrontPressable>
        </View>

        <View className="my-4 h-px bg-[#e5e9e5]" />

        <View className="gap-4 md:flex-row md:items-start md:gap-5">
          <View className="min-w-0 flex-[0.7] gap-2">
            <Text className="text-[13px] font-semibold text-[#263b40]">Quantity</Text>
            <View className="min-h-[43px] justify-center rounded-lg border border-[#d7e0dc] bg-white px-3">
              <Text className="text-center text-[15px] font-semibold tabular-nums text-[#192b33]">{item.quantity}</Text>
            </View>
            {availableQuantity != null && <Text className="text-[11px] text-[#73807f]">{availableQuantity.toLocaleString()} available</Text>}
          </View>
          <View className="min-w-0 flex-[0.9] gap-2">
            <Text className="text-[13px] font-semibold text-[#263b40]">Price per unit</Text>
            <View className="min-h-[43px] flex-row items-center gap-2 rounded-lg border border-[#d7e0dc] bg-white px-3">
              <Text className="text-[15px] font-semibold text-[#263b40]">{currencySymbol ?? (currency === "USD" ? "$" : currency ?? "")}</Text>
              <Text className="flex-1 text-[15px] font-semibold tabular-nums text-[#192b33]">{unitPriceLabel}</Text>
            </View>
            {originalPriceLabel && unitDiscountLabel && <View className="flex-row flex-wrap items-center gap-x-2 text-[11px] leading-4">
              <Text className="text-[11px] text-[#73807f] line-through">{originalPriceLabel}</Text>
              <Text className="text-[11px] font-semibold text-[#08776a]">{unitDiscountLabel} off / unit</Text>
            </View>}
          </View>
          <View className="min-w-0 flex-[1.3] justify-center gap-1.5 rounded-[11px] bg-[#edf6f2] px-4 py-3">
            <Text className="text-[10px] font-bold uppercase tracking-[0.11em] text-[#47675f]">Item total</Text>
            <View className="gap-1">
              <MoneyRow label="Subtotal" value={subtotalLabel ?? lineTotalLabel} />
              {discountAmountLabel && discountAmountLabel !== "—" && (
                <MoneyRow label="Discount" value={`−${discountAmountLabel}`} tone="discount" />
              )}
              <MoneyRow label="Tax" value={taxAmountLabel ?? taxEstimateMessage ?? "Enter ZIP to estimate"} />
              <MoneyRow label="Packaging fee" value={packagingFeeLabel ?? packagingEstimateMessage ?? "Add address to estimate"} />
            </View>
            <View className="my-1 h-px bg-[#cedbd4]" />
            <View className="flex-row items-end justify-between gap-3">
              <Text className="text-[13px] font-bold text-[#192b33]">Total</Text>
              <Text className="text-[22px] font-bold tracking-tight text-[#075b50]">{lineTotalLabel}</Text>
            </View>
          </View>
        </View>

        <View className="my-4 h-px bg-[#e5e9e5]" />
        <View className="flex-row items-center justify-between gap-4">
          <StorefrontPressable
            className="min-h-11 flex-row items-center gap-3 rounded-lg px-1 transition hover:text-emerald-800"
            onPress={() => setDetailsOpen((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={detailsOpen ? "Hide product details" : "Show product details"}
            accessibilityState={{ expanded: detailsOpen }}
          >
            <Text className="text-base leading-none text-[#47746c]">{detailsOpen ? "⌄" : "›"}</Text>
            <Text className="text-sm font-medium text-[#263b40]">{detailsOpen ? "Hide details" : "Product details"}</Text>
          </StorefrontPressable>
          {onSaveForLater && (
            <StorefrontPressable
              className="min-h-11 flex-row items-center gap-2 rounded-lg px-1 transition hover:text-emerald-800"
              onPress={onSaveForLater}
              accessibilityRole="button"
              accessibilityLabel="Save for later"
            >
              <Text className="text-xl leading-none text-[#617285]">♧</Text>
              <Text className="text-sm font-medium text-[#5d6d7e] sm:text-lg">Save for later</Text>
            </StorefrontPressable>
          )}
        </View>
        {detailsOpen && (
          <View className="mt-3 gap-4 rounded-xl bg-[#f7f8f6] p-4 sm:p-5">
            <View className="flex-col gap-5 md:flex-row">
              <DetailGroup title="Product information" items={productInformation} />
              <DetailGroup
                title="Specifications"
                items={specifications}
                color={color}
                colorLabel={colorLabel ?? variant?.colorLabel}
              />
            </View>
            {description ? (
              <View className="gap-2 border-t border-[#dedfdd] pt-4">
                <Text className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#627285]">About this item</Text>
                <Text className="text-sm leading-6 text-[#334155] sm:text-base">{description}</Text>
              </View>
            ) : null}
            {policyCards.length > 0 && (
              <View className="flex-row flex-wrap gap-3 border-t border-[#dedfdd] pt-4">
                {policyCards.map((policy) => (
                  <StorefrontPressable
                    key={policy.title}
                    className="min-w-[220px] flex-1 flex-row items-start gap-3 rounded-xl border border-emerald-100 bg-[#f0f6f1] p-4"
                    onPress={() => setPolicyModal(policy)}
                    accessibilityRole="button"
                    accessibilityLabel={`Read ${policy.title}`}
                  >
                    <Text className="text-xl font-semibold text-emerald-800">{policy.title === "Warranty" ? "◇" : "↶"}</Text>
                    <View className="min-w-0 flex-1 gap-1">
                      <Text className="text-sm font-bold text-[#10253d] sm:text-base">{policy.title}</Text>
                      <Text className="text-xs leading-5 text-[#507467] sm:text-sm">{policy.description}</Text>
                      {policy.title === "Return policy" && returnWindowDays != null && (
                        <Text className="text-xs font-semibold text-emerald-800">{returnWindowDays}-day return window</Text>
                      )}
                      <Text className="mt-1 text-xs font-bold text-emerald-800 sm:text-sm">Read {policy.title.toLowerCase()} ↗</Text>
                    </View>
                  </StorefrontPressable>
                ))}
              </View>
            )}
            <StorefrontPressable onPress={onSelectProduct} className="min-h-11 self-start flex-row items-center gap-2 rounded-lg px-0">
              <Text className="text-sm font-semibold text-emerald-800 sm:text-base">View full product page ↗</Text>
            </StorefrontPressable>
          </View>
        )}
      </View>

      <Modal
        visible={galleryOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setGalleryOpen(false)}
      >
        <View className="flex-1 items-center justify-center bg-slate-950/75 p-3 sm:p-6">
          <View className="max-h-[92%] w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-[#fffefc]">
            <View className="flex-row items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
              <View className="min-w-0 flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#627285]">Product photos</Text>
                <Text className="text-base font-semibold text-[#10253d]" numberOfLines={1}>{productTitle}</Text>
              </View>
              <Pressable className="h-10 w-10 items-center justify-center rounded-xl bg-slate-100" onPress={() => setGalleryOpen(false)} accessibilityLabel="Close image gallery">
                <Text className="text-2xl leading-none text-slate-600">×</Text>
              </Pressable>
            </View>
            <View className="h-[60vh] min-h-[240px] flex-row items-center gap-2 p-3 sm:p-5">
              {productImages.length > 1 && (
                <Pressable className="h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white" onPress={() => moveImage(-1)} accessibilityLabel="Previous image">
                  <Text className="text-2xl text-slate-700">‹</Text>
                </Pressable>
              )}
              {activeImage && <Image source={{ uri: activeImage.url }} className="h-full min-w-0 flex-1" resizeMode="contain" />}
              {productImages.length > 1 && (
                <Pressable className="h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white" onPress={() => moveImage(1)} accessibilityLabel="Next image">
                  <Text className="text-2xl text-slate-700">›</Text>
                </Pressable>
              )}
            </View>
            <View className="flex-row items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500 sm:px-6">
              <Text className="text-sm text-[#617285]">{activeImage?.label ?? "Product image"}</Text>
              <Text className="text-sm text-[#617285]">{activeImageIndex + 1} of {productImages.length}</Text>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={policyModal != null}
        transparent
        animationType="fade"
        onRequestClose={() => setPolicyModal(null)}
      >
        <View className="flex-1 items-center justify-center bg-slate-950/65 p-4 sm:p-8">
          <View className="max-h-[88%] w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-[#fffefc] shadow-2xl">
            <View className="flex-row items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
              <View className="min-w-0 flex-1 gap-1">
                <Text className="text-lg font-bold text-[#10253d] sm:text-2xl">{policyModal?.title}</Text>
                <Text className="text-sm text-[#627285]">{policyModal?.subtitle}</Text>
              </View>
              <Pressable
                className="h-10 w-10 items-center justify-center rounded-xl bg-slate-100"
                onPress={() => setPolicyModal(null)}
                accessibilityRole="button"
                accessibilityLabel={`Close ${policyModal?.title ?? "policy"}`}
              >
                <Text className="text-2xl leading-none text-slate-600">×</Text>
              </Pressable>
            </View>
            <ScrollView className="max-h-[65vh]" contentContainerClassName="p-5 sm:p-7">
              {policyModal && <HtmlRenderer html={policyModal.html} />}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </StorefrontCard>
  );
};

const formatDimensions = (product: {
  length?: number | string;
  breadth?: number | string;
  height?: number | string;
}): string => {
  const dimensions = [product.length, product.breadth, product.height];
  if (dimensions.some((value) => value == null || value === "")) return "";
  return `${dimensions.join(" × ")} cm`;
};

const formatWeight = (value?: number | string): string =>
  value == null || value === "" ? "" : `${value} kg`;

const MoneyRow = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "discount";
}): React.JSX.Element => (
  <View className="flex-row items-center justify-between gap-3">
    <Text className={`text-xs sm:text-base ${tone === "discount" ? "text-emerald-800" : "text-[#35516a]"}`}>{label}</Text>
    <Text className={`text-right text-xs font-semibold tabular-nums sm:text-base ${tone === "discount" ? "text-emerald-800" : "text-[#10253d]"}`}>
      {value}
    </Text>
  </View>
);

const DetailGroup = ({
  title,
  items,
  color,
  colorLabel,
}: {
  title: string;
  items: Array<[string, string]>;
  color?: string;
  colorLabel?: string;
}): React.JSX.Element => (
  <View className="min-w-0 flex-1 gap-3">
    <Text className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#73807f]">{title}</Text>
    {items.map(([label, value]) => (
      <View key={label} className="gap-0.5">
        <Text className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#73807f]">{label}</Text>
        <Text className="text-[13px] leading-5 text-[#263b40]">{value}</Text>
      </View>
    ))}
    {title === "Specifications" && (color || colorLabel) && (
      <View className="gap-0.5">
        <Text className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#73807f]">Color value</Text>
        <View className="flex-row items-center gap-2">
          {color && <View className="h-3.5 w-3.5 rounded-full border border-slate-900/15" style={{ backgroundColor: color }} />}
          <Text className="text-[13px] leading-5 text-[#263b40]">{colorLabel ?? color}</Text>
        </View>
      </View>
    )}
  </View>
);
