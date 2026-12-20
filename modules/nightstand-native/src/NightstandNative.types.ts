import type { StyleProp, ViewStyle } from 'react-native';

export type HostedWidgetViewProps = {
  widgetId: number;
  /** Tint the widget red (night mode). */
  nightTint?: boolean;
  style?: StyleProp<ViewStyle>;
};
