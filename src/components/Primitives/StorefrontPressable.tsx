import type React from "react";
import {
  PolyFormPressable,
  type PolyFormPressableProps,
} from "@simplishelf/polyform/buttons";
import type { PressableProps } from "react-native";

export type StorefrontPressableProps = PressableProps & {
  cardSurface?: boolean;
  iconButton?: boolean;
  className?: string;
};

export const StorefrontPressable = ({
  cardSurface: _cardSurface,
  iconButton: _iconButton,
  className,
  ...props
}: StorefrontPressableProps): React.JSX.Element => (
  <PolyFormPressable
    {...(props as unknown as PolyFormPressableProps)}
    {...({ className } as Record<string, unknown>)}
  />
);

export default StorefrontPressable;
