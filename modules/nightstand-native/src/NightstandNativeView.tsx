import { requireNativeView } from 'expo';
import * as React from 'react';
import { View } from 'react-native';

import { HostedWidgetViewProps } from './NightstandNative.types';

let NativeView: React.ComponentType<HostedWidgetViewProps> | null = null;
try {
  NativeView = requireNativeView('NightstandNative');
} catch {
  NativeView = null;
}

/** Hosts another app's home screen widget. Renders an empty box where the native module is missing. */
export default function HostedWidgetView(props: HostedWidgetViewProps) {
  if (!NativeView) return <View style={props.style} />;
  return <NativeView {...props} />;
}
