import type React from "react";
import { Image, Linking, Text, View } from "react-native";
import { StorefrontPressable as RNPressable } from "../Primitives/StorefrontPressable";
import type { BrandingResponse, StorefrontStyles } from "./storefrontTypes";
import { HOST_SUFFIX, safeInlineImageUrl, safeRemoteUrl } from "./utils/storefront";

export type StorefrontFooterLink = {
  id?: string;
  label: string;
  href?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export type StorefrontFooterSection = {
  id: string;
  title?: string;
  description?: string;
  backgroundColor?: string;
  links?: readonly StorefrontFooterLink[];
};

export type StorefrontFooterTrustItem = {
  id?: string;
  label: string;
  icon?: string;
};

export type StorefrontFooterVisualProps = {
  /** Optional style overrides. The component supplies its own OpsCards-themed layout. */
  styles?: StorefrontStyles;
  PressableComponent?: React.ComponentType<any>;
  branding?: BrandingResponse | null;
  domain?: string;
  brandName?: string;
  brandDescription?: string;
  brandLogoUrl?: string;
  brandLogoAccessibilityLabel?: string;
  brandHref?: string;
  brandLinkAccessibilityLabel?: string;
  sections?: readonly StorefrontFooterSection[];
  trustItems?: readonly StorefrontFooterTrustItem[];
  copyrightText?: string;
  poweredBy?: StorefrontFooterLink;
  themeColor?: string;
  backgroundColor?: string;
  sectionBackgroundColor?: string;
  borderColor?: string;
  headingColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  linkColor?: string;
  trustItemBackgroundColor?: string;
  contentMaxWidth?: number;
};

const defaultColors = {
  background: "#f7faf8",
  border: "#dce8e0",
  heading: "#122b20",
  body: "#4a6357",
  muted: "#6b8075",
  accent: "#087d70",
  accentSoft: "#eaf6f0",
};

const safeFooterHref = (value?: string): string | null => {
  const href = value?.trim();
  if (!href) return null;

  if (/^https?:\/\//i.test(href)) return safeRemoteUrl(href);
  if (/^mailto:/i.test(href)) {
    const email = href.slice(href.indexOf(":") + 1);
    const atIndex = email.indexOf("@");
    const dotIndex = email.lastIndexOf(".");
    return atIndex > 0 && dotIndex > atIndex + 1 && dotIndex < email.length - 1 && !/\s/.test(email)
      ? `mailto:${email}`
      : null;
  }
  if (/^tel:/i.test(href) && /^tel:[+0-9().\-\s]+$/i.test(href)) return href;
  if (href.startsWith("/") && !href.startsWith("//") && !/[\r\n]/.test(href)) return href;
  return null;
};

export const StorefrontFooterVisual = ({
  styles = {} as any,
  PressableComponent,
  branding,
  domain,
  brandName,
  brandDescription,
  brandLogoUrl,
  brandLogoAccessibilityLabel,
  brandHref,
  brandLinkAccessibilityLabel,
  sections = [],
  trustItems = [],
  copyrightText,
  poweredBy,
  themeColor,
  backgroundColor,
  sectionBackgroundColor,
  borderColor,
  headingColor,
  textColor,
  mutedTextColor,
  linkColor,
  trustItemBackgroundColor,
  contentMaxWidth = 1200,
}: StorefrontFooterVisualProps): React.JSX.Element => {
  const Pressable = PressableComponent || RNPressable;
  const storeName = brandName || branding?.clientName || domain?.replace(HOST_SUFFIX, "");
  const logoUrl =
    safeInlineImageUrl(brandLogoUrl || branding?.logoUrl) ??
    safeRemoteUrl(brandLogoUrl || branding?.logoUrl) ??
    undefined;
  const colors = {
    background: backgroundColor || defaultColors.background,
    sectionBackground: sectionBackgroundColor || "#ffffff",
    border: borderColor || defaultColors.border,
    heading: headingColor || defaultColors.heading,
    body: textColor || defaultColors.body,
    muted: mutedTextColor || defaultColors.muted,
    accent: linkColor || themeColor || branding?.themeColor || defaultColors.accent,
    accentSoft: trustItemBackgroundColor || defaultColors.accentSoft,
  };
  const validBrandHref = safeFooterHref(brandHref);
  const brandIdentity = logoUrl ? (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, alignSelf: "flex-start" }}>
      <Image
        source={{ uri: logoUrl }}
        resizeMode="cover"
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: colors.border,
          backgroundColor: "#ffffff",
        }}
        accessibilityLabel={brandLogoAccessibilityLabel || storeName || "Store logo"}
      />
      {storeName ? (
        <Text
          style={[
            {
              color: colors.heading,
              fontSize: 17,
              lineHeight: 1.25,
              fontWeight: "800",
              letterSpacing: 0.2,
            },
            styles.footerBrandName,
          ]}
        >
          {storeName}
        </Text>
      ) : null}
    </View>
  ) : storeName ? (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, alignSelf: "flex-start" }}>
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 9,
          backgroundColor: colors.accent,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#ffffff", fontSize: 16, lineHeight: 1, fontWeight: "800" }}>
          {storeName.slice(0, 1).toUpperCase()}
        </Text>
      </View>
      <Text
        style={[
          {
            color: colors.heading,
            fontSize: 17,
            lineHeight: 1.25,
            fontWeight: "800",
            letterSpacing: 0.2,
          },
          styles.footerBrandName,
        ]}
      >
        {storeName}
      </Text>
    </View>
  ) : null;

  const handleLinkPress = (link: StorefrontFooterLink): void => {
    if (link.onPress) {
      link.onPress();
      return;
    }
    const href = safeFooterHref(link.href);
    if (href) void Linking.openURL(href);
  };

  const renderLink = (link: StorefrontFooterLink, key: string): React.JSX.Element => {
    const isInteractive = Boolean(link.onPress || safeFooterHref(link.href));
    const linkStyle = [
      {
        alignSelf: "flex-start" as const,
        paddingVertical: 5,
      },
      styles.footerLink,
    ];
    const textStyle = [
      {
        color: colors.body,
        fontSize: 13.5,
        lineHeight: 1.45,
        fontWeight: "500" as const,
      },
      styles.footerLinkText,
    ];

    if (!isInteractive) {
      return (
        <Text key={key} style={textStyle}>
          {link.label}
        </Text>
      );
    }

    return (
      <Pressable
        key={key}
        onPress={() => handleLinkPress(link)}
        accessibilityRole="link"
        accessibilityLabel={link.accessibilityLabel || link.label}
        style={linkStyle}
      >
        <Text style={textStyle}>{link.label}</Text>
      </Pressable>
    );
  };

  const hasBrand = Boolean(storeName || brandDescription || logoUrl);

  return (
    <View
      style={[
        {
          width: "100%",
          backgroundColor: colors.background,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: colors.border,
          borderTopWidth: 3,
          borderTopStyle: "solid",
          borderTopColor: colors.accent,
          borderRadius: 16,
          paddingLeft: 36,
          paddingRight: 36,
          paddingTop: 40,
          paddingBottom: 24,
          overflow: "hidden",
          height: "auto",
          minHeight: 0,
          flexGrow: 0,
          justifyContent: "flex-start",
        },
        styles.footer,
      ]}
    >
      <View
        style={[
          {
            width: "100%",
            maxWidth: contentMaxWidth,
            alignSelf: "center",
            height: "auto",
            minHeight: 0,
            flexGrow: 0,
            justifyContent: "flex-start",
          },
          styles.footerInner,
        ]}
      >
        <View
          style={[
            {
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 24,
            },
            styles.footerColumns,
          ]}
        >
          {hasBrand && (
            <View
              style={[
                {
                  flexBasis: 230,
                  flexGrow: 1.35,
                  minWidth: 220,
                  minHeight: 0,
                  height: "auto",
                  alignSelf: "flex-start",
                  justifyContent: "flex-start",
                  gap: 14,
                },
                styles.footerBrandCol,
              ]}
            >
              {brandIdentity &&
                (validBrandHref ? (
                  <Pressable
                    onPress={() => void Linking.openURL(validBrandHref)}
                    accessibilityRole="link"
                    accessibilityLabel={brandLinkAccessibilityLabel || storeName || undefined}
                    style={{ alignSelf: "flex-start" }}
                  >
                    {brandIdentity}
                  </Pressable>
                ) : (
                  brandIdentity
                ))}
              {brandDescription ? (
                <Text
                  style={[
                    {
                      maxWidth: 380,
                      color: colors.body,
                      fontSize: 14,
                      lineHeight: 1.5,
                      flexShrink: 1,
                    },
                    styles.footerBrandDesc,
                  ]}
                >
                  {brandDescription}
                </Text>
              ) : null}
              {trustItems.length > 0 ? (
                <View
                  style={[
                    {
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 8,
                      marginTop: 6,
                    },
                    styles.footerPillsRow,
                  ]}
                >
                  {trustItems.map((item, index) => (
                    <View
                      key={item.id || `${item.label}-${index}`}
                      style={[
                        {
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 6,
                          backgroundColor: colors.accentSoft,
                          borderColor: "#c4e1d4",
                          borderWidth: 1,
                          borderStyle: "solid",
                          borderRadius: 999,
                          paddingLeft: 11,
                          paddingRight: 11,
                          paddingTop: 5,
                          paddingBottom: 5,
                        },
                        styles.footerPill,
                      ]}
                    >
                      {item.icon ? (
                        <Text style={{ color: colors.accent, fontSize: 12, fontWeight: "700" }}>
                          {item.icon}
                        </Text>
                      ) : null}
                      <Text
                        style={[
                          {
                            color: "#0f5c52",
                            fontSize: 12,
                            lineHeight: 1.35,
                            fontWeight: "600",
                          },
                          styles.footerPillText,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          )}

          {sections.map((section) => (
            <View
              key={section.id}
              style={[
                {
                  flexBasis: 120,
                  flexGrow: 0.7,
                  flexShrink: 1,
                  minWidth: 112,
                  minHeight: 0,
                  height: "auto",
                  alignSelf: "flex-start",
                  justifyContent: "flex-start",
                  paddingHorizontal: 0,
                  paddingVertical: 2,
                  gap: 6,
                  backgroundColor: section.backgroundColor || "transparent",
                },
                styles.footerCol,
              ]}
            >
              {section.title ? (
                <Text
                  style={[
                    {
                      marginBottom: 8,
                      color: colors.heading,
                      fontSize: 11.5,
                      lineHeight: 1.4,
                      fontWeight: "700",
                      letterSpacing: 0.9,
                      textTransform: "uppercase",
                    },
                    styles.footerColHeading,
                  ]}
                >
                  {section.title}
                </Text>
              ) : null}
              {section.description ? (
                <Text
                  style={[
                    {
                      color: colors.body,
                      fontSize: 13,
                      lineHeight: 1.5,
                    },
                    styles.footerSectionDescription,
                  ]}
                >
                  {section.description}
                </Text>
              ) : null}
              {(section.links || []).map((link, index) =>
                renderLink(link, link.id || `${section.id}-link-${index}`),
              )}
            </View>
          ))}
        </View>

        {(copyrightText || poweredBy) && (
          <View
            style={[
              {
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginTop: 36,
                paddingTop: 18,
                borderTopWidth: 1,
                borderTopStyle: "solid",
                borderTopColor: colors.border,
              },
              styles.footerBottom,
            ]}
          >
            {copyrightText ? (
              <Text
                style={[
                  {
                    color: colors.muted,
                    fontSize: 12,
                    lineHeight: 1.4,
                  },
                  styles.footerCopyright,
                ]}
              >
                {copyrightText}
              </Text>
            ) : null}
            {poweredBy ? (
              <Pressable
                onPress={() => handleLinkPress(poweredBy)}
                accessibilityRole="link"
                accessibilityLabel={poweredBy.accessibilityLabel || poweredBy.label}
                style={{ alignSelf: "center" }}
              >
                <Text
                  style={{
                    color: colors.accent,
                    fontSize: 12,
                    lineHeight: 1.4,
                    fontWeight: "600",
                  }}
                >
                  {poweredBy.label}
                </Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
};

export const StorefrontFooter = StorefrontFooterVisual;
