import { NativeModule, requireOptionalNativeModule } from 'expo';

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
  removeWidget(id: number): void;
  getWidgetLabel(id: number): string | null;
}

/** Null outside the Android app (web preview, Expo Go, tests). */
export default requireOptionalNativeModule<NightstandNativeModule>('NightstandNative');
