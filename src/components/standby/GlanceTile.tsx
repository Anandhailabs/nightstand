import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useColors } from '../../theme/theme';
import { radius, space, type } from '../../theme/tokens';

interface Props {
  label: string;
  icon?: ReactNode;
  value?: string;
  title?: string;
  support?: string;
  tone?: 'default' | 'danger';
  children?: ReactNode;
  /** Big number size: 96 when the tile is roomy, 56 otherwise. */
  big?: boolean;
}

/** One widget on the ambient display: label, one big value, one supporting line. */
export function GlanceTile({ label, icon, value, title, support, tone = 'default', children, big = true }: Props) {
  const c = useColors();
  return (
    <View style={[styles.tile, { backgroundColor: c.surface1 }]}>
      <View style={styles.label}>
        {icon}
        <Text style={[type.bodyLg, { fontFamily: type.titleMd.fontFamily, color: tone === 'danger' ? c.danger : c.inkMuted }]}>
          {label}
        </Text>
      </View>
      {value ? (
        <Text
          style={[type.displayLg, big && { fontSize: 96, lineHeight: 86, fontFamily: type.clockSmall.fontFamily }, { color: c.ink, fontVariant: ['tabular-nums'] }]}
          allowFontScaling={false}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {value}
        </Text>
      ) : null}
      {title ? <Text style={[type.titleLg, { color: c.ink }]} numberOfLines={2}>{title}</Text> : null}
      {support ? <Text style={[type.bodyLg, { color: c.inkMuted }]} numberOfLines={2}>{support}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, borderRadius: radius.xl, padding: space[6], gap: space[2], overflow: 'hidden' },
  label: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
