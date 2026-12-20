import { createContext, ReactNode, useContext, useMemo } from 'react';
import { ViewStyle } from 'react-native';

import { Corners, radiusOf, TileFill } from '../../lib/layouts';
import { useColors } from '../../theme/theme';

interface TileStyleValue {
  fill: TileFill;
  radius: number;
}

const Ctx = createContext<TileStyleValue>({ fill: 'filled', radius: radiusOf.round });

/** How widget tiles look on the display: filled, outlined or clear, and their corner radius. */
export function TileStyleProvider({ fill, corners, children }: { fill: TileFill; corners: Corners; children: ReactNode }) {
  const value = useMemo(() => ({ fill, radius: radiusOf[corners] }), [fill, corners]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTileStyle = () => useContext(Ctx);

/** Background, border and radius for a tile in the current style. */
export function useTileBox(): ViewStyle {
  const { fill, radius } = useTileStyle();
  const c = useColors();
  if (fill === 'clear') return { borderRadius: radius, backgroundColor: 'transparent' };
  if (fill === 'outline') return { borderRadius: radius, borderWidth: 1.5, borderColor: c.hairline, backgroundColor: 'transparent' };
  return { borderRadius: radius, backgroundColor: c.surface1 };
}
