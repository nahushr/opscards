import type React from "react";
import { Linking, Text, View } from "react-native";
import { StorefrontPressable as RNPressable } from "../Primitives/StorefrontPressable";
import type { BrandingResponse, StorefrontStyles } from "../../types/storefront";
import { HOST_SUFFIX, safeMailtoUrl } from "../../utils/storefront";

export type StorefrontFooterVisualProps = {
  styles?: StorefrontStyles;
  PressableComponent?: React.ComponentType<any>;
  branding?: BrandingResponse | null;
  domain?: string;
  isLocalDevelopment?: boolean;
  onClearDomainCache?: () => void;
  onOpenAuth?: () => void;
};

export const StorefrontFooterVisual = ({
  styles = {} as any,
  PressableComponent,
  branding,
  domain = "store.example.com",
  isLocalDevelopment = false,
  onClearDomainCache = () => {},
  onOpenAuth = () => {},
}: StorefrontFooterVisualProps): React.JSX.Element => {
  const Pressable = PressableComponent || RNPressable;
  const storeName = branding?.clientName || domain.replace(HOST_SUFFIX, "");
  const supportEmailUrl = safeMailtoUrl(branding?.supportEmail);
  const supportEmail = branding?.supportEmail?.trim() || "support@example.com";
  const currentYear = new Date().getFullYear();

  return (
    <View style={styles.footer}>
      <View style={styles.footerInner}>
        <View style={styles.footerColumns}>
          {/* Brand Col */}
          <View style={styles.footerBrandCol}>
            <Text style={styles.footerBrandName}>{storeName}</Text>
            <Text style={styles.footerBrandDesc}>
              Premium quality curated for your lifestyle. Shop verified items
              with guaranteed fast shipping and dedicated customer service.
            </Text>
            <View style={styles.footerPillsRow}>
              <View style={styles.footerPill}>
                <Text style={styles.footerPillText}>✓ 100% Authentic</Text>
              </View>
              <View style={styles.footerPill}>
                <Text style={styles.footerPillText}>⚡ Express Delivery</Text>
              </View>
              <View style={styles.footerPill}>
                <Text style={styles.footerPillText}>🔒 Secure Payments</Text>
              </View>
            </View>
          </View>

          {/* Customer Care Col */}
          <View style={styles.footerCol}>
            <Text style={styles.footerColHeading}>CUSTOMER CARE</Text>
            <Pressable
              disabled={!supportEmailUrl}
              onPress={() => {
                if (supportEmailUrl) void Linking.openURL(supportEmailUrl);
              }}
              style={styles.footerLink}
            >
              <Text style={styles.footerLinkText}>Contact Support</Text>
            </Pressable>
            <Text style={styles.footerEmailText}>{supportEmail}</Text>
            <Pressable style={styles.footerLink}>
              <Text style={styles.footerLinkText}>Shipping &amp; Delivery</Text>
            </Pressable>
            <Pressable style={styles.footerLink}>
              <Text style={styles.footerLinkText}>Returns &amp; Exchanges</Text>
            </Pressable>
          </View>

          {/* Store & Preview Col */}
          <View style={styles.footerCol}>
            <Text style={styles.footerColHeading}>ACCOUNT &amp; STORE</Text>
            <Pressable onPress={onOpenAuth} style={styles.footerLink}>
              <Text style={styles.footerLinkText}>Customer Account</Text>
            </Pressable>
            <Pressable style={styles.footerLink}>
              <Text style={styles.footerLinkText}>Privacy Policy</Text>
            </Pressable>
            <Pressable style={styles.footerLink}>
              <Text style={styles.footerLinkText}>Terms of Service</Text>
            </Pressable>
            {isLocalDevelopment && (
              <View style={styles.footerDevBox}>
                <Text style={styles.footerDevLabel}>DEVELOPER PREVIEW</Text>
                <Pressable
                  style={styles.footerSwitchButton}
                  onPress={onClearDomainCache}
                >
                  <Text style={styles.footerSwitchText}>Switch Storefront</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

        {/* Bottom copyright line */}
        <View style={styles.footerBottom}>
          <Text style={styles.footerCopyright}>
            © {currentYear} {storeName}. All rights reserved.
          </Text>
          <Text style={styles.footerPowered}>
            Powered by Operations Platform
          </Text>
        </View>
      </View>
    </View>
  );
};

export const StorefrontFooter = StorefrontFooterVisual;
