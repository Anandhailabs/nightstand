import { NativeModule, requireOptionalNativeModule } from 'expo';

export interface WidgetProvider {
  provider: string;
  label: string;
  app: string;
  minWidth: number;
  minHeight: number;
}

declare class NightstandNativeModule extends NativeModule {
  getNextAlarm(): number | null;
  setShowOverLockscreen(on: boolean): void;
  isIgnoringBatteryOptimizations(): boolean;
  requestIgnoreBatteryOptimizations(): void;
  openScreenSaverSettings(): void;
  /** Open the display whenever charging starts, from inside the app. */
  isAutoStartOn(): boolean;
  setAutoStart(on: boolean): void;
  /** Android lets a background app open a screen only with "Display over other apps". */
  canOpenOverOtherApps(): boolean;
  requestOpenOverOtherApps(): void;
  isScreenSaverSelected(): boolean | null;
  pickWidget(): Promise<number | null>;
  /** Every installed app widget, for Nightstand's own picker. */
  getWidgetProviders(): WidgetProvider[];
  /** Binds a provider (asking once if needed) and runs its setup. Null if cancelled. */
  addWidget(provider: string): Promise<number | null>;
  removeWidget(id: number): void;
  getWidgetLabel(id: number): string | null;
}

/** Null outside the Android app (web preview, Expo Go, tests). */
export default requireOptionalNativeModule<NightstandNativeModule>('NightstandNative');
