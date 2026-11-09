declare module "*.module.scss" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module "*.module.css" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module "react-native" {
  import type { ComponentType } from "react";

  export type GestureResponderEvent = any;
  export type PressableProps = {
    style?: any | ((state: { pressed: boolean }) => any);
    [key: string]: any;
  };
  export type ViewProps = any;
  export type ViewStyle = any;
  export type TextStyle = any;
  export type ImageStyle = any;
  export type StyleProp<T> = any;

  export const StyleSheet: {
    create<T extends Record<string, any>>(styles: T): T;
    flatten(style: any): any;
  };

  export const Platform: {
    OS: string;
    select<T>(specifics: { [platform: string]: T; default?: T }): T;
  };

  export const Linking: {
    openURL(url: string): Promise<any>;
  };

  export const View: ComponentType<any>;
  export const Text: ComponentType<any>;
  export const Image: ComponentType<any>;
  export const ScrollView: ComponentType<any>;
  export const Pressable: ComponentType<any>;
  export const ActivityIndicator: ComponentType<any>;
  export const Modal: ComponentType<any>;
}
