import React, { forwardRef } from "react";
import { PolyFormPressable } from "@simplishelf/polyform/buttons";

function flattenStyle(style: any): Record<string, any> {
  if (!style) return {};
  if (Array.isArray(style)) {
    return Object.assign({}, ...style.map(flattenStyle).filter(Boolean));
  }
  if (typeof style === "object") {
    return style;
  }
  return {};
}

function cleanDomProps(props: Record<string, any>) {
  const {
    numberOfLines,
    adjustsFontSizeToFit,
    minimumFontScale,
    allowFontScaling,
    resizeMode,
    cardSurface,
    iconButton,
    accessibilityLabel,
    accessibilityRole,
    accessibilityState,
    accessibilityHint,
    testID,
    onPressIn,
    onPressOut,
    activeOpacity,
    underlayColor,
    showsHorizontalScrollIndicator,
    showsVerticalScrollIndicator,
    contentContainerStyle,
    keyboardShouldPersistTaps,
    bounces,
    scrollEventThrottle,
    overScrollMode,
    ...rest
  } = props;
  return rest;
}

export const View = forwardRef<HTMLDivElement, any>(({ style, ...props }, ref) => (
  <div
    ref={ref}
    style={{
      display: "flex",
      flexDirection: "column",
      boxSizing: "border-box",
      position: "relative",
      ...flattenStyle(style),
    }}
    {...cleanDomProps(props)}
  />
));

export const Text = forwardRef<HTMLSpanElement, any>(({ style, numberOfLines, ...props }, ref) => {
  const clampStyle: Record<string, any> = numberOfLines
    ? {
        display: "-webkit-box",
        WebkitLineClamp: numberOfLines,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      }
    : {};
  return (
    <span
      ref={ref}
      style={{
        boxSizing: "border-box",
        ...clampStyle,
        ...flattenStyle(style),
      }}
      {...cleanDomProps(props)}
    />
  );
});

export const Image = forwardRef<HTMLImageElement, any>(({ source, style, ...props }, ref) => {
  const src = typeof source === "string" ? source : source?.uri ?? "";
  return (
    <img
      ref={ref}
      src={src}
      style={{
        objectFit: "cover",
        ...flattenStyle(style),
      }}
      {...cleanDomProps(props)}
    />
  );
});

export const ScrollView = forwardRef<HTMLDivElement, any>(({ style, contentContainerStyle, horizontal, children, ...props }, ref) => (
  <div
    ref={ref}
    style={{
      overflow: "auto",
      display: "flex",
      flexDirection: horizontal ? "row" : "column",
      ...flattenStyle(style),
      ...flattenStyle(contentContainerStyle),
    }}
    {...cleanDomProps(props)}
  >
    {children}
  </div>
));

export const Pressable = forwardRef<HTMLButtonElement, any>(({
  onPress,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  accessibilityHint,
  accessibilityLabel,
  accessibilityRole,
  accessibilityState,
  disabled,
  focusable,
  hitSlop,
  nativeID,
  testID,
  type,
  style,
  children,
  ...props
}, ref) => {
  const resolved = typeof style === "function" ? style({ pressed: false }) : style;
  return (
    <PolyFormPressable
      ref={ref}
      type={type ?? "button"}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      disabled={disabled}
      focusable={focusable}
      hitSlop={hitSlop}
      nativeID={nativeID}
      testID={testID}
      style={{
        background: "transparent",
        border: "none",
        padding: 0,
        margin: 0,
        cursor: "pointer",
        textAlign: "left",
        font: "inherit",
        ...flattenStyle(resolved),
      }}
      {...cleanDomProps(props)}
    >
      {typeof children === "function" ? children({ pressed: false }) : children}
    </PolyFormPressable>
  );
});

export const Modal = ({ visible = true, children, style, ...props }: any) => {
  if (!visible) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        ...flattenStyle(style),
      }}
      {...cleanDomProps(props)}
    >
      {children}
    </div>
  );
};

export const ActivityIndicator = ({ size = "small", color = "#0284c7" }: any) => (
  <span
    style={{
      display: "inline-block",
      width: size === "small" ? 16 : 24,
      height: size === "small" ? 16 : 24,
      border: `2px solid ${color}`,
      borderTopColor: "transparent",
      borderRadius: "50%",
      animation: "spin 0.8s linear infinite",
    }}
  />
);

export const Platform = {
  OS: "web",
  select: (obj: any) => obj.web ?? obj.default,
};

export const Linking = {
  openURL: async (url: string) => {
    window.open(url, "_blank");
  },
};

export const StyleSheet = {
  create: <T extends Record<string, any>>(styles: T): T => styles,
  flatten: (style: any) => flattenStyle(style),
};

export default {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  Modal,
  ActivityIndicator,
  Platform,
  Linking,
  StyleSheet,
};
