import React, { useMemo } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { plainText } from "../../api/storefrontApi";

export interface HtmlRendererProps {
  html?: string;
  style?: any;
}

/**
 * Scoped CSS styles injected for HTML content rendering in web browsers.
 */
const WEB_HTML_STYLES = `
  .storefront-html-content {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #334155;
    font-size: 14px;
    line-height: 1.65;
  }
  .storefront-html-content h1,
  .storefront-html-content h2,
  .storefront-html-content h3 {
    color: #0f172a;
    font-weight: 800;
    font-size: 17px;
    margin-top: 18px;
    margin-bottom: 8px;
    line-height: 1.3;
  }
  .storefront-html-content h4,
  .storefront-html-content h5 {
    color: #0f172a;
    font-weight: 700;
    font-size: 15px;
    margin-top: 14px;
    margin-bottom: 6px;
    line-height: 1.3;
  }
  .storefront-html-content p {
    margin-top: 0;
    margin-bottom: 10px;
    color: #334155;
  }
  .storefront-html-content ul,
  .storefront-html-content ol {
    margin-top: 4px;
    margin-bottom: 12px;
    padding-left: 22px;
  }
  .storefront-html-content li {
    margin-bottom: 6px;
    color: #334155;
  }
  .storefront-html-content li p {
    margin-bottom: 2px;
    display: inline;
  }
  .storefront-html-content strong,
  .storefront-html-content b {
    color: #0f172a;
    font-weight: 700;
  }
  .storefront-html-content em,
  .storefront-html-content i {
    font-style: italic;
  }
  .storefront-html-content blockquote {
    margin: 14px 0;
    padding: 10px 16px;
    border-left: 4px solid #127c78;
    background-color: #f0fdfa;
    border-radius: 4px;
    color: #134e4a;
    font-style: italic;
  }
  .storefront-html-content blockquote p {
    margin-bottom: 0;
    color: #134e4a;
  }
`;

let stylesInjected = false;
const ensureStylesInjected = () => {
  if (stylesInjected || typeof document === "undefined") return;
  const styleEl = document.createElement("style");
  styleEl.textContent = WEB_HTML_STYLES;
  document.head.appendChild(styleEl);
  stylesInjected = true;
};

export const HtmlRenderer: React.FC<HtmlRendererProps> = ({ html, style }) => {
  const content = html?.trim() || "";

  useMemo(() => {
    if (Platform.OS === "web") {
      ensureStylesInjected();
    }
  }, []);

  if (!content) return null;

  if (Platform.OS === "web") {
    return (
      <div
        className="storefront-html-content"
        style={style}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  // Fallback for native runtime
  return (
    <View style={[nativeStyles.container, style]}>
      <Text style={nativeStyles.fallbackText}>{plainText(content)}</Text>
    </View>
  );
};

const nativeStyles = StyleSheet.create({
  container: {
    paddingVertical: 4,
  },
  fallbackText: {
    fontSize: 14,
    lineHeight: 22,
    color: "#334155",
  },
});
