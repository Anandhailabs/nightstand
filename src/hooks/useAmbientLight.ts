import { LightSensor } from 'expo-sensors';
import { useEffect, useState } from 'react';

/** Ambient light in lux, smoothed, or null if the phone has no light sensor. Only runs when enabled. */
export function useAmbientLight(enabled: boolean): number | null {
  const [lux, setLux] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let sub: { remove(): void } | undefined;
    let smoothed: number | null = null;
    LightSensor.isAvailableAsync()
      .then((ok) => {
        if (!ok) return;
        LightSensor.setUpdateInterval(2000);
        sub = LightSensor.addListener(({ illuminance }) => {
          smoothed = smoothed == null ? illuminance : smoothed * 0.8 + illuminance * 0.2;
          setLux(Math.round(smoothed));
        });
      })
      .catch(() => {});
    return () => sub?.remove();
  }, [enabled]);
  return lux;
}
