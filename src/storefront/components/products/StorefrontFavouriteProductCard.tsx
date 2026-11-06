import type React from "react";
import { Image, Text, View } from "react-native";
import type { Product } from "../../types/storefront.types";
import { StorefrontPressable as Pressable } from "@polyform/storefront/components/common/StorefrontPressable";
import { StorefrontCard } from "../common/StorefrontCard";

export type StorefrontFavouriteProductCardProps = {
  product: Product;
  imageUrl?: string | null;
  priceLabel: string;
  originalPriceLabel?: string | null;
  stockState: "in-stock" | "low-stock" | "out-of-stock";
  currentInCart: number;
  maxQuantity: number;
  onMoveToCart: () => void;
  onRemove: () => void;
};

/** Favourite row card; action controls use PolyForm and visual styles use Tailwind. */
export const StorefrontFavouriteProductCard = ({
  product,
  imageUrl,
  priceLabel,
  originalPriceLabel,
  stockState,
  currentInCart,
  maxQuantity,
  onMoveToCart,
  onRemove,
}: StorefrontFavouriteProductCardProps): React.JSX.Element => {
  const isOutOfStock = stockState === "out-of-stock";
  const isAtMaxQuantity = currentInCart >= maxQuantity;
  const moveDisabled = isOutOfStock || isAtMaxQuantity;

  return (
    <StorefrontCard className="!overflow-visible !rounded-[1.75rem] !border !border-slate-200/80 !bg-white !shadow-sm transition duration-200 hover:!border-slate-300 hover:!shadow-lg dark:!border-slate-700 dark:!bg-slate-900 dark:hover:!border-slate-600">
      <View className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5">
      <View className="relative h-52 w-full shrink-0 overflow-hidden rounded-[1.35rem] bg-gradient-to-br from-rose-50 via-stone-100 to-amber-50 sm:h-32 sm:w-32 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700">
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} className="h-full w-full" resizeMode="cover" />
        ) : (
          <View className="relative h-full w-full items-center justify-center overflow-hidden">
            <View className="absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-white/50" />
            <View className="h-16 w-16 items-center justify-center rounded-full border border-white/80 bg-white/75 shadow-sm dark:border-slate-600 dark:bg-slate-800/75">
              <Text className="font-serif text-2xl font-bold text-storefront-accent">
                {(product.brand || product.title || "S").trim().charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">
              Saved for later
            </Text>
          </View>
        )}
        <Pressable
          iconButton
          className="absolute right-2.5 top-2.5 h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/75 shadow-none transition hover:border-rose-200 hover:bg-rose-50 dark:border-slate-600 dark:bg-slate-800/80 dark:hover:border-rose-900 dark:hover:bg-rose-950/70"
          onPress={onRemove}
          accessibilityLabel="Remove from favourites"
        >
          <Text className="text-2xl font-light leading-none text-slate-500 dark:text-slate-300">×</Text>
        </Pressable>
      </View>

      <View className="min-w-0 flex-1 gap-2">
        {Boolean(product.brand) && (
          <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-storefront-accent">
            {product.brand}
          </Text>
        )}
        <Text className="text-lg font-semibold leading-6 tracking-tight text-slate-950 dark:text-white" numberOfLines={2}>
          {product.title || `Product #${product.productId}`}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {Boolean(product.condition) && (
            <View className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 dark:border-slate-700 dark:bg-slate-800">
              <Text className="text-[11px] font-medium capitalize text-slate-600 dark:text-slate-300">
                {product.condition?.replaceAll("_", " ")}
              </Text>
            </View>
          )}
          {Boolean(product.colorLabel) && (
            <View className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 dark:border-slate-700 dark:bg-slate-800">
              <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {product.colorLabel}
              </Text>
            </View>
          )}
          {Boolean(product.categoryPath) && (
            <View className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 dark:border-slate-700 dark:bg-slate-800">
              <Text className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {product.categoryPath?.split(">").pop()?.trim()}
              </Text>
            </View>
          )}
        </View>
        <View className="mt-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
          <Text className="text-xl font-bold tracking-tight text-storefront-accent">{priceLabel}</Text>
          {originalPriceLabel && (
            <Text className="text-sm text-slate-400 line-through dark:text-slate-500">
              {originalPriceLabel}
            </Text>
          )}
          <View
            className={`rounded-full px-2.5 py-1 ${
              stockState === "out-of-stock"
                ? "bg-rose-50 dark:bg-rose-950/60"
                : stockState === "low-stock"
                  ? "bg-amber-50 dark:bg-amber-950/50"
                  : "bg-emerald-50 dark:bg-emerald-950/50"
            }`}
          >
            <Text
              className={`text-[11px] font-bold ${
                stockState === "out-of-stock"
                  ? "text-rose-700 dark:text-rose-300"
                  : stockState === "low-stock"
                    ? "text-amber-700 dark:text-amber-300"
                    : "text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {stockState === "out-of-stock"
                ? "Out of stock"
                : stockState === "low-stock"
                  ? `Only ${product.availableQuantity} left`
                  : "In stock"}
            </Text>
          </View>
        </View>
      </View>

      <View className="w-full flex-row items-center justify-end border-t border-slate-100 pt-3 sm:w-auto sm:border-t-0 sm:pt-0 dark:border-slate-800">
        <Pressable
          className="min-h-11 flex-row items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 px-4 py-2 transition hover:border-storefront-accent/30 hover:bg-storefront-accent/5 active:scale-[0.98] disabled:border-slate-200 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600 dark:hover:bg-slate-700/70 dark:disabled:border-slate-700 dark:disabled:bg-slate-800"
          disabled={moveDisabled}
          onPress={onMoveToCart}
          accessibilityLabel={
            isOutOfStock
              ? "Out of stock"
              : isAtMaxQuantity
                ? "Maximum quantity in cart"
                : "Move to cart"
          }
        >
          {!moveDisabled && (
            <Text className="text-base font-medium leading-none text-storefront-accent">＋</Text>
          )}
          <Text className={`text-xs font-semibold ${moveDisabled ? "text-slate-400 dark:text-slate-500" : "text-slate-700 dark:text-slate-200"}`}>
            {isOutOfStock ? "Out of stock" : isAtMaxQuantity ? "Max in cart" : "Move to cart"}
          </Text>
        </Pressable>
      </View>
      </View>
    </StorefrontCard>
  );
};
