import { createContext, ReactNode, useContext, useMemo } from 'react';
import { StyleSheet, TextStyle, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { clockFonts, defaultLook, Look, sizeScale, withAlpha } from '../../lib/looks';
import { ColorTokens, darkColors } from '../../theme/tokens';
import { ThemeOverride } from '../../theme/theme';

interface Resolved {
  look: Look;
  /** Night mode keeps the red palette, drops the backdrop and softens the glow. */
  night: boolean;
  family: string;
  /** Multiplier for clock digit sizes. */
  scale: number;
  lineHeight: number;
}

const LookContext = createContext<Resolved>(resolve(defaultLook, false));

function resolve(look: Look, night: boolean): Resolved {
  const f = clockFonts[look.font] ?? clockFonts.shoulders;
  return { look, night, family: f.family, scale: f.scale * sizeScale[look.size], lineHeight: f.lineHeight };
}

/** Applies a look to the ambient display: clock and accent colors, digits font, glow and backdrop. */
export function LookProvider({ look, night, children }: { look: Look; night: boolean; children: ReactNode }) {
  const value = useMemo(() => resolve(look, night), [look, night]);
  const colors = useMemo<Partial<ColorTokens> | null>(
    () => (night ? null : { clock: look.clock, accent: look.accent }),
    [night, look.clock, look.accent],
  );
  return (
    <LookContext.Provider value={value}>
      {colors ? <ThemeOverride colors={colors}>{children}</ThemeOverride> : children}
    </LookContext.Provider>
  );
}

export const useLook = () => useContext(LookContext);

/** Text style for clock digits at a base size (the size Big Shoulders would use). */
export function useDigitStyle(baseSize: number, color: string): TextStyle {
  const { family, scale, lineHeight, look, night } = useLook();
  const size = baseSize * scale;
  const glow = night ? Math.min(look.glow, 1) : look.glow;
  return {
    fontFamily: family,
    fontSize: size,
    lineHeight: size * lineHeight,
    color,
    ...(glow > 0
      ? { textShadowColor: withAlpha(color, glow === 2 ? 0.85 : 0.55), textShadowRadius: glow === 2 ? 28 : 14, textShadowOffset: { width: 0, height: 0 } }
      : null),
  };
}

/** Soft color behind the clock. Gradients have no hard edges, so they do not burn in. */
export function Backdrop() {
  const { look, night } = useLook();
  if (night || look.backdrop === 'black') return null;
  const color = look.accent || darkColors.accent;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          {look.backdrop === 'halo' ? (
            <RadialGradient id="bg" cx="50%" cy="50%" rx="55%" ry="75%">
              <Stop offset="0" stopColor={color} stopOpacity={0.22} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </RadialGradient>
          ) : (
            <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.35" stopColor={color} stopOpacity={0} />
              <Stop offset="1" stopColor={color} stopOpacity={0.3} />
            </LinearGradient>
          )}
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#bg)" />
      </Svg>
    </View>
  );
}
