import type React from "react";
import { Image, Linking, Text, View } from "react-native";
import { StorefrontPressable as RNPressable } from "../Primitives/StorefrontPressable";
import type { BrandingResponse, StorefrontStyles } from "../../types/storefront";
import { HOST_SUFFIX, safeInlineImageUrl, safeRemoteUrl } from "../../utils/storefront";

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
  background: "#f8fafc",
  border: "#e2e8f0",
  heading: "#1e293b",
  body: "#475569",
  muted: "#64748b",
  accent: "#0f766e",
  accentSoft: "#e6fffa",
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
    <Image
      source={{ uri: logoUrl }}
      resizeMode="contain"
      style={{ width: 168, height: 48, alignSelf: "flex-start" }}
      accessibilityLabel={brandLogoAccessibilityLabel}
    />
  ) : storeName ? (
    <Text
      style={[
        {
          color: colors.heading,
          fontSize: 20,
          lineHeight: 1.4,
          fontWeight: "700",
        },
        styles.footerBrandName,
      ]}
    >
      {storeName}
    </Text>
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
        color: colors.accent,
        fontSize: 14,
        lineHeight: 1.45,
        fontWeight: "600" as const,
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
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingHorizontal: 24,
          paddingVertical: 28,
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
              justifyContent: "flex-start",
              gap: 20,
            },
            styles.footerColumns,
          ]}
        >
          {hasBrand && (
            <View
              style={[
                {
                  flexBasis: 260,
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
                      marginTop: 2,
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
                          borderColor: colors.border,
                          borderWidth: 1,
                          borderRadius: 999,
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                        },
                        styles.footerPill,
                      ]}
                    >
                      {item.icon ? (
                        <Text style={{ color: colors.accent, fontSize: 12 }}>
                          {item.icon}
                        </Text>
                      ) : null}
                      <Text
                        style={[
                          {
                            color: colors.body,
                            fontSize: 12,
                            lineHeight: 1.4,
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
                  flexBasis: 170,
                  flexGrow: 1,
                  flexShrink: 1,
                  minWidth: 150,
                  minHeight: 0,
                  height: "auto",
                  alignSelf: "flex-start",
                  justifyContent: "flex-start",
                  padding: 16,
                  gap: 9,
                  backgroundColor: section.backgroundColor || colors.sectionBackground,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 14,
                },
                styles.footerCol,
              ]}
            >
              {section.title ? (
                <Text
                  style={[
                    {
                      marginBottom: 3,
                      color: colors.heading,
                      fontSize: 13,
                      lineHeight: 1.4,
                      fontWeight: "700",
                      letterSpacing: 0.7,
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
                marginTop: 32,
                paddingTop: 16,
                borderTopWidth: 1,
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
                    lineHeight: 1.5,
                  },
                  styles.footerCopyright,
                ]}
              >
                {copyrightText}
              </Text>
            ) : null}
            {poweredBy ? (
              renderLink(
                poweredBy,
                poweredBy.id || "storefront-footer-powered-by",
              )
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
};

export const StorefrontFooter = StorefrontFooterVisual;
