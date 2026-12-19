import { NativeModule, requireOptionalNativeModule } from 'expo';

declare class NightstandNativeModule extends NativeModule {
  getNextAlarm(): number | null;
  setShowOverLockscreen(on: boolean): void;
  isIgnoringBatteryOptimizations(): boolean;
  requestIgnoreBatteryOptimizations(): void;
  openScreenSaverSettings(): void;
  isScreenSaverSelected(): boolean | null;
  pickWidget(): Promise<number | null>;
  removeWidget(id: number): void;
  getWidgetLabel(id: number): string | null;
}

/** Null outside the Android app (web preview, Expo Go, tests). */
export default requireOptionalNativeModule<NightstandNativeModule>('NightstandNative');
