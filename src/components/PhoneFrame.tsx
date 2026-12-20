import { ReactNode } from 'react';
import { View } from 'react-native';

import { useColors } from '../theme/theme';

/**
 * A landscape phone, drawn like the website's: a dark bezel with a camera dot,
 * a hairline edge and a soft brass glow underneath.
 */
export function PhoneFrame({ width, children, glow = true, selected }: { width: number; children: ReactNode; glow?: boolean; selected?: boolean }) {
  const c = useColors();
  const bezel = Math.max(4, Math.round(width * 0.012));
  const r = Math.round(width * 0.055);
  return (
    <View
      style={{
        width,
        borderRadius: r,
        padding: bezel,
        backgroundColor: '#0e0d0b',
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? c.accent : '#34332f',
        boxShadow: glow ? `0 ${Math.round(width * 0.06)}px ${Math.round(width * 0.16)}px -${Math.round(width * 0.06)}px ${c.accent}73` : undefined,
      }}
    >
      <View style={{ borderRadius: r - bezel, overflow: 'hidden' }}>{children}</View>
      <View
        style={{
          position: 'absolute',
          left: Math.round(width * 0.02),
          top: '50%',
          width: bezel,
          height: bezel,
          marginTop: -bezel / 2,
          borderRadius: bezel,
          backgroundColor: '#000',
        }}
      />
    </View>
  );
}
