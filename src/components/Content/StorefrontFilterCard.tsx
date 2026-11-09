import type React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { StorefrontCard } from "../Content/StorefrontCard";

export type StorefrontFilterCardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Card surface for the storefront filter panel; filter controls live in PolyForm. */
export const StorefrontFilterCard = ({
  children,
  style,
  testID,
}: StorefrontFilterCardProps): React.JSX.Element => (
  <StorefrontCard style={style} testID={testID}>
    {children}
  </StorefrontCard>
);
