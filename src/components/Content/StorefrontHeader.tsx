import { useState } from "react";
import type React from "react";
import { Image, Text, View } from "react-native";
import type { PressableProps } from "react-native";
import { StorefrontPressable as RNPressable } from "../Primitives/StorefrontPressable";
import {
  type BrandingResponse,
  type Session,
  type StorefrontPageType,
  STOREFRONT_FEATURES,
  type StorefrontStyles,
} from "../../types/storefront";
import { HOST_SUFFIX, safeRemoteUrl } from "../../utils/storefront";
import { safeInlineImageUrl } from "../../utils/storefront";


export type StorefrontHeaderVisualProps = {
  styles: StorefrontStyles;
  PressableComponent: React.ComponentType<
    PressableProps & { cardSurface?: boolean; iconButton?: boolean }
  >;
  branding: BrandingResponse | null;
  domain: string;
  panel?: "cart" | "favourites" | null;
  currentPage?: StorefrontPageType;
  favouriteCount: number;
  cartCount: number;
  showOrders?: boolean;
  session: Session | null;
  onNavigate?: (page: StorefrontPageType) => void;
  onTogglePanel?: (panel: "cart" | "favourites") => void;
  onSignOut: () => void;
  onOpenAuth: () => void;
  themeMode?: "system" | "light" | "dark";
  showThemeToggle?: boolean;
  onToggleTheme?: () => void;
};

export const StorefrontHeaderVisual = ({
  styles = {} as any,
  PressableComponent,
  branding,
  domain = "store.example.com",
  panel,
  currentPage = "catalog",
  favouriteCount = 0,
  cartCount = 0,
  showOrders = false,
  session = null,
  onNavigate = () => {},
  onTogglePanel = () => {},
  onSignOut = () => {},
  onOpenAuth = () => {},
  themeMode = "system",
  showThemeToggle = false,
  onToggleTheme = () => {},
}: StorefrontHeaderVisualProps): React.JSX.Element => {
  const Pressable = (PressableComponent || RNPressable) as any;
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const logoUrl =
    safeInlineImageUrl(branding?.logoUrl) ?? safeRemoteUrl(branding?.logoUrl);
  const storeName = branding?.clientName || domain.replace(HOST_SUFFIX, "");
  const markSource = branding?.clientName || domain;

  const isFavActive = currentPage === "favourites" || panel === "favourites";
  const isCartActive = currentPage === "cart" || panel === "cart";
  const ordersEnabled =
    showOrders ??
    branding?.storefrontFeatures?.includes(STOREFRONT_FEATURES.VIEW_ORDERS) ??
    false;
  const addressBookEnabled =
    branding?.storefrontFeatures?.includes(STOREFRONT_FEATURES.ADDRESS_BOOK) ??
    false;
  const paymentBookEnabled =
    branding?.storefrontFeatures?.includes(STOREFRONT_FEATURES.PAYMENT_BOOK) ??
    false;
  const homePageEnabled =
    Boolean(branding?.homePageHtml?.trim()) &&
    (branding?.storefrontFeatures?.includes(STOREFRONT_FEATURES.HOME_PAGE) ??
      false);

  const handleGoHome = () => {
    setProfileMenuOpen(false);
    if (onNavigate) {
      onNavigate(homePageEnabled ? "home" : "catalog");
    }
  };

  const handleGoFavourites = () => {
    setProfileMenuOpen(false);
    if (onNavigate) {
      onNavigate(currentPage === "favourites" ? "catalog" : "favourites");
    } else if (onTogglePanel) {
      onTogglePanel("favourites");
    }
  };

  const handleGoCart = () => {
    setProfileMenuOpen(false);
    if (onNavigate) {
      onNavigate(currentPage === "cart" ? "catalog" : "cart");
    } else if (onTogglePanel) {
      onTogglePanel("cart");
    }
  };

  const handleGoOrders = (): void => {
    setProfileMenuOpen(false);
    onNavigate?.("orders");
  };

  const handleGoAddresses = (): void => {
    setProfileMenuOpen(false);
    if (!session) {
      onOpenAuth();
      return;
    }
    onNavigate?.("addresses");
  };

  const handleGoPaymentBook = (): void => {
    setProfileMenuOpen(false);
    if (!session) {
      onOpenAuth();
      return;
    }
    onNavigate?.("payment-book");
  };

  const handleSignOut = (): void => {
    setProfileMenuOpen(false);
    onSignOut();
  };

  return (
    <View style={styles.header}>
      <Pressable
        style={styles.headerBrand}
        onPress={handleGoHome}
        accessibilityLabel="Go to home"
      >
        <View style={styles.brandIdentity}>
          {logoUrl ? (
            <Image
              source={{ uri: logoUrl }}
              style={styles.brandLogo}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>
                {markSource.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.brandCopy}>
            <Text style={styles.storeName} numberOfLines={1}>
              {storeName}
            </Text>
          </View>
        </View>
      </Pressable>

      <View style={styles.headerActions}>
        {!session && (
          <Pressable
            style={styles.loginButton}
            onPress={onOpenAuth}
            accessibilityLabel="Sign in"
          >
            <Text style={styles.loginText}>Sign in</Text>
          </Pressable>
        )}

        {/* Profile Icon Anchor */}
        <View style={styles.profileMenuAnchor}>
          <Pressable
            iconButton
            style={[
              styles.profileButton,
              profileMenuOpen && styles.profileButtonActive,
            ]}
            onPress={() => setProfileMenuOpen((open: boolean) => !open)}
            accessibilityLabel="Open account menu"
            accessibilityRole="button"
            accessibilityState={{ expanded: profileMenuOpen }}
          >
            {session ? (
              <Text style={styles.profileInitials}>
                {(
                  session.firstName?.charAt(0) ||
                  session.email?.charAt(0) ||
                  "U"
                ).toUpperCase()}
              </Text>
            ) : (
              <Text style={styles.profileIcon}>👤</Text>
            )}
          </Pressable>

          {profileMenuOpen && (
            <View style={styles.profileMenu} accessibilityRole="menu">
              {session ? (
                <>
                  <Text style={styles.profileGreeting}>
                    Hi, {session.firstName || "there"}
                  </Text>
                  <Text style={styles.profileEmail} numberOfLines={1}>
                    {session.email}
                  </Text>
                </>
              ) : (
                <View style={styles.profileGuestHeader}>
                  <Text style={styles.profileGreeting}>Welcome</Text>
                  <Text style={styles.profileGuestSubtext}>
                    Sign in to track orders & save favourites
                  </Text>
                  <Pressable
                    style={styles.profileMenuSignInBtn}
                    onPress={() => {
                      setProfileMenuOpen(false);
                      onOpenAuth();
                    }}
                    accessibilityLabel="Sign in or register"
                  >
                    <Text style={styles.profileMenuSignInText}>
                      Sign In / Register
                    </Text>
                  </Pressable>
                </View>
              )}

              <View style={styles.profileMenuDivider} />

              {/* Favourites - Aptly placed inside Profile Menu */}
              <Pressable
                style={({ pressed }: { pressed: boolean }) => [
                  styles.profileMenuItem,
                  isFavActive && styles.profileMenuItemActive,
                  pressed && styles.profileMenuItemPressed,
                ]}
                onPress={handleGoFavourites}
                accessibilityLabel={`View favourites (${favouriteCount})`}
                accessibilityRole="menuitem"
              >
                <Text style={[styles.profileMenuIcon, { color: "#e11d48" }]}>
                  ♥
                </Text>
                <Text style={styles.profileMenuText}>Favourites</Text>
                <View style={styles.profileMenuBadge}>
                  <Text style={styles.profileMenuBadgeText}>
                    {favouriteCount}
                  </Text>
                </View>
              </Pressable>

              {/* Orders */}
              {ordersEnabled && (
                <Pressable
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.profileMenuItem,
                    currentPage === "orders" && styles.profileMenuItemActive,
                    pressed && styles.profileMenuItemPressed,
                  ]}
                  onPress={handleGoOrders}
                  accessibilityLabel="View orders"
                  accessibilityRole="menuitem"
                >
                  <Text style={styles.profileMenuIcon}>📦</Text>
                  <Text style={styles.profileMenuText}>Orders</Text>
                </Pressable>
              )}

              {session && addressBookEnabled && (
                <Pressable
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.profileMenuItem,
                    currentPage === "addresses" && styles.profileMenuItemActive,
                    pressed && styles.profileMenuItemPressed,
                  ]}
                  onPress={handleGoAddresses}
                  accessibilityLabel="Manage addresses"
                  accessibilityRole="menuitem"
                >
                  <Text style={styles.profileMenuIcon}>🏠</Text>
                  <Text style={styles.profileMenuText}>Address book</Text>
                </Pressable>
              )}

              {session && paymentBookEnabled && (
                <Pressable
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.profileMenuItem,
                    currentPage === "payment-book" &&
                      styles.profileMenuItemActive,
                    pressed && styles.profileMenuItemPressed,
                  ]}
                  onPress={handleGoPaymentBook}
                  accessibilityLabel="Manage saved payment methods"
                  accessibilityRole="menuitem"
                >
                  <Text style={styles.profileMenuIcon}>💳</Text>
                  <Text style={styles.profileMenuText}>Payment book</Text>
                </Pressable>
              )}

              {showThemeToggle && onToggleTheme && (
                <Pressable
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.profileMenuItem,
                    pressed && styles.profileMenuItemPressed,
                  ]}
                  onPress={() => {
                    onToggleTheme();
                    setProfileMenuOpen(false);
                  }}
                  accessibilityLabel="Switch storefront theme"
                  accessibilityRole="menuitem"
                >
                  <Text style={styles.profileMenuIcon}>
                    {themeMode === "dark"
                      ? "☀️"
                      : themeMode === "light"
                        ? "🌙"
                        : "🌓"}
                  </Text>
                  <Text style={styles.profileMenuText}>
                    Theme:{" "}
                    {themeMode.charAt(0).toUpperCase() + themeMode.slice(1)}
                  </Text>
                </Pressable>
              )}

              {session && (
                <>
                  <View style={styles.profileMenuDivider} />

                  <Pressable
                    style={({ pressed }: { pressed: boolean }) => [
                      styles.profileMenuItem,
                      pressed && styles.profileMenuItemPressed,
                    ]}
                    onPress={handleSignOut}
                    accessibilityLabel="Log out"
                    accessibilityRole="menuitem"
                  >
                    <Text
                      style={[
                        styles.profileMenuIcon,
                        styles.profileMenuLogoutIcon,
                      ]}
                    >
                      ↪
                    </Text>
                    <Text
                      style={[
                        styles.profileMenuText,
                        styles.profileMenuLogoutText,
                      ]}
                    >
                      Logout
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          )}
        </View>

        {/* Cart - Positioned AFTER Profile Icon with Icon & Chip Badge */}
        <Pressable
          iconButton
          style={[
            styles.cartIconButton,
            isCartActive && styles.cartIconButtonActive,
          ]}
          onPress={handleGoCart}
          accessibilityLabel={`Shopping cart with ${cartCount} items`}
          accessibilityRole="button"
        >
          <View style={styles.cartIconWrapper}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke={isCartActive ? "#127c78" : "#1e293b"}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <View style={styles.cartBadgeChip}>
              <Text style={styles.cartBadgeText}>
                {cartCount > 99 ? "99+" : cartCount}
              </Text>
            </View>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export const StorefrontHeader = StorefrontHeaderVisual;
