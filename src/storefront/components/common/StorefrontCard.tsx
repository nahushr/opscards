import type React from "react";
import type { AriaRole, CSSProperties } from "react";
import { Platform, StyleSheet, View } from "react-native";
import type { ViewProps } from "react-native";
import { OpsContentCard } from "../../../components/OpsContentCard";

export type StorefrontCardProps = ViewProps & {
  className?: string;
};

export const StorefrontCard = ({
  accessibilityLabel,
  accessibilityRole,
  children,
  className,
  nativeID,
  style,
  testID,
  ...viewProps
}: StorefrontCardProps): React.JSX.Element => {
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
    <OpsContentCard
      className={["storefront-ops-card", className].filter(Boolean).join(" ")}
      role={accessibilityRole as AriaRole | undefined}
      aria-label={accessibilityLabel} id={nativeID} data-testid={testID}
      style={StyleSheet.flatten(themedStyle) as CSSProperties | undefined}
      bodyStyle={{ padding: 0 }}>
      {children}
    </OpsContentCard>
  );
};

export default StorefrontCard;
