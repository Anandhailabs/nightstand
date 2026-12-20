import { useEffect, useState } from 'react';
import { Animated, FlatList, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

import { WidgetRef } from '../../lib/settings';
import { useColors } from '../../theme/theme';
import { motion, radius, space, type } from '../../theme/tokens';
import { Tile } from './tiles';
import { useTileStyle } from './TileStyle';

interface Props {
  items: WidgetRef[];
  now: Date;
  use24h: boolean;
  night: boolean;
  /** Which side the page dots sit on. */
  dotsSide: 'left' | 'right';
}

/** A vertical, snapping carousel of tiles. Page dots fade after 3 seconds (burn-in). */
export function WidgetStack({ items, now, use24h, night, dotsSide }: Props) {
  const c = useColors();
  const [h, setH] = useState(0);
  const [page, setPage] = useState(0);
  const [dots] = useState(() => new Animated.Value(1));

  useEffect(() => {
    dots.setValue(1);
    const t = setTimeout(() => Animated.timing(dots, { toValue: 0, duration: motion.slow, useNativeDriver: true }).start(), 3000);
    return () => clearTimeout(t);
  }, [page, dots]);

  const onLayout = (e: LayoutChangeEvent) => setH(e.nativeEvent.layout.height);

  const dotsView = items.length > 1 && (
    <Animated.View style={[styles.dots, { opacity: dots }]}>
      {items.map((_, i) => (
        <View key={i} style={[styles.dot, { backgroundColor: i === page ? c.ink : c.borderStrong, height: i === page ? 20 : 8 }]} />
      ))}
    </Animated.View>
  );

  const { radius: r } = useTileStyle();
  if (items.length === 0) {
    // An empty stack keeps its place, so the layout does not jump.
    return (
      <View style={[styles.empty, { borderRadius: r, borderColor: c.hairline }]}>
        <Text style={[type.bodyMd, { color: c.inkMuted, textAlign: 'center' }]}>Add widgets in Nightstand settings</Text>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {dotsSide === 'left' && dotsView}
      <View style={[styles.stack, { borderRadius: r }]} onLayout={onLayout}>
        {h > 0 && (
          <FlatList
            data={items}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item }) => (
              <View style={{ height: h }}>
                <Tile item={item} now={now} use24h={use24h} night={night} />
              </View>
            )}
            snapToInterval={h}
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.y / h))}
            getItemLayout={(_, i) => ({ length: h, offset: h * i, index: i })}
          />
        )}
      </View>
      {dotsSide === 'right' && dotsView}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', gap: space[3] },
  stack: { flex: 1, overflow: 'hidden' },
  empty: { flex: 1, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: space[4] },
  dots: { justifyContent: 'center', gap: space[2] },
  dot: { width: 8, borderRadius: radius.full },
});
