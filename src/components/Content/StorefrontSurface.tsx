import type React from "react";
import type { AriaRole, CSSProperties } from "react";
import { Platform, StyleSheet, View } from "react-native";
import type { ViewProps } from "react-native";

export type StorefrontSurfaceProps = ViewProps & {
  className?: string;
};

export const StorefrontSurface = ({
  accessibilityLabel,
  accessibilityRole,
  children,
  className,
  nativeID,
  style,
  testID,
  ...viewProps
}: StorefrontSurfaceProps): React.JSX.Element => {
  const themedStyle = style;

  if (Platform.OS !== "web") {
    return (
      <View {...viewProps} className={className} accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole} nativeID={nativeID}
        style={themedStyle} testID={testID}>
        {children}
      </View>
    );
  }

  return (
    <section
      className={["ops-content-card", "storefront-ops-card", className].filter(Boolean).join(" ")}
      role={accessibilityRole as AriaRole | undefined}
      aria-label={accessibilityLabel}
      id={nativeID}
      data-test-id={testID}
      data-testid={testID}
      style={StyleSheet.flatten(themedStyle) as CSSProperties | undefined}
    >
      {children != null ? (
        <div className="ops-content-card__body" style={{ padding: 0 }}>
          {children}
        </div>
      ) : null}
    </section>
  );
};

export default StorefrontSurface;
