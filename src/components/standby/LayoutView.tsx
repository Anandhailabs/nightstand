import { ReactNode } from 'react';
import { View } from 'react-native';

import { clockFlex, gapOf, LayoutPrefs, LayoutSpec } from '../../lib/layouts';
import { TileStyleProvider } from './TileStyle';

interface Props {
  spec: LayoutSpec;
  prefs: LayoutPrefs;
  /** Height of the content area, without padding. */
  height: number;
  renderClock: (height: number) => ReactNode;
  renderStack: (i: number, dotsSide: 'left' | 'right') => ReactNode;
}

/** Lays out the clock and widget stacks in columns (and an optional clock strip on top). */
export function LayoutView({ spec, prefs, height, renderClock, renderStack }: Props) {
  const gap = gapOf[prefs.spacing];
  const bannerH = spec.banner ? Math.round(height * 0.28) : 0;
  const colH = spec.banner ? height - bannerH - gap : height;
  const n = spec.columns.length;

  const row = (
    <View style={{ flex: 1, flexDirection: 'row', gap }}>
      {spec.columns.map((slot, idx) => {
        const side = idx < n / 2 ? 'left' : 'right';
        if (slot.kind === 'clock') {
          return (
            <View key={idx} style={{ flex: slot.flex ?? clockFlex[prefs.clockWidth], justifyContent: 'center' }}>
              {renderClock(colH)}
            </View>
          );
        }
        if (slot.kind === 'stack') {
          return (
            <View key={idx} style={{ flex: slot.flex ?? 1 }}>
              {renderStack(slot.i, side)}
            </View>
          );
        }
        const [a, b, c, d] = slot.i;
        return (
          <View key={idx} style={{ flex: slot.flex ?? 2, gap }}>
            <View style={{ flex: 1, flexDirection: 'row', gap }}>
              <View style={{ flex: 1 }}>{renderStack(a, 'left')}</View>
              <View style={{ flex: 1 }}>{renderStack(b, 'right')}</View>
            </View>
            <View style={{ flex: 1, flexDirection: 'row', gap }}>
              <View style={{ flex: 1 }}>{renderStack(c, 'left')}</View>
              <View style={{ flex: 1 }}>{renderStack(d, 'right')}</View>
            </View>
          </View>
        );
      })}
    </View>
  );

  return (
    <TileStyleProvider fill={prefs.tile} corners={prefs.corners}>
      {spec.banner ? (
        <View style={{ flex: 1, gap }}>
          <View style={{ height: bannerH, justifyContent: 'center' }}>{renderClock(bannerH)}</View>
          {row}
        </View>
      ) : (
        row
      )}
    </TileStyleProvider>
  );
}
