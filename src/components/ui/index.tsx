import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { useColors } from '../../theme/theme';
import { opacity, radius, space, type } from '../../theme/tokens';
import { Icon, IconName } from '../Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';

export function Button({
  label, onPress, variant = 'primary', size = 'md', icon, disabled, loading, style,
}: {
  label: string; onPress?: () => void; variant?: Variant; size?: 'sm' | 'md' | 'lg';
  icon?: IconName; disabled?: boolean; loading?: boolean; style?: ViewStyle;
}) {
  const c = useColors();
  const fg = { primary: c.onAccent, secondary: c.ink, ghost: c.accent, destructive: c.danger }[variant];
  const height = { sm: 40, md: 48, lg: 52 }[size];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      hitSlop={height < 48 ? (48 - height) / 2 : 0}
      style={({ pressed }) => [
        styles.btn,
        { height, paddingHorizontal: size === 'sm' ? space[3] : size === 'md' ? space[5] : space[6] },
        variant === 'primary' && { backgroundColor: c.accent },
        variant === 'secondary' && { borderColor: c.borderStrong, borderWidth: 1 },
        variant === 'destructive' && { borderColor: c.danger, borderWidth: 1 },
        pressed && variant !== 'primary' && { backgroundColor: c.surface2 },
        pressed && variant === 'primary' && { opacity: 0.85 },
        disabled && { opacity: opacity.disabled },
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={fg} /> : icon ? <Icon name={icon} size={18} color={fg} /> : null}
      <Text style={[type.labelMd, size !== 'sm' && { fontSize: 16, letterSpacing: 0 }, { color: fg }]}>{loading ? 'Working' : label}</Text>
    </Pressable>
  );
}

export function Switch({ value, onValueChange, disabled }: { value: boolean; onValueChange?: (v: boolean) => void; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      onPress={() => onValueChange?.(!value)}
      disabled={disabled}
      hitSlop={8}
      style={[
        styles.track,
        { borderColor: value ? c.accent : c.borderStrong, backgroundColor: value ? c.accent : 'transparent', justifyContent: value ? 'flex-end' : 'flex-start' },
        disabled && { opacity: opacity.disabled },
      ]}
    >
      <View style={[styles.knob, value ? { width: 24, height: 24, backgroundColor: c.onAccent } : { width: 16, height: 16, backgroundColor: c.borderStrong }]}>
        {value && <Icon name="check" size={14} color={c.accent} />}
      </View>
    </Pressable>
  );
}

export function ListGroup({ children }: { children: ReactNode }) {
  const c = useColors();
  return <View style={[styles.group, { backgroundColor: c.surface1, borderColor: c.hairline }]}>{children}</View>;
}

export function ListItem({
  title, support, icon, trailing, onPress, disabled, last,
}: {
  title: string; support?: string; icon?: IconName; trailing?: ReactNode | 'chevron'; onPress?: () => void; disabled?: boolean; last?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [
        styles.item,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.hairline },
        pressed && { backgroundColor: c.surface2 },
        disabled && { opacity: opacity.disabled },
      ]}
    >
      {icon && <Icon name={icon} size={24} color={c.inkMuted} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[type.bodyMd, { color: c.ink }]}>{title}</Text>
        {support ? <Text style={[type.labelMd, { fontFamily: type.bodyMd.fontFamily, color: c.inkMuted }]}>{support}</Text> : null}
      </View>
      {trailing === 'chevron' ? <Icon name="chevron" size={20} color={c.inkMuted} /> : trailing}
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const c = useColors();
  return (
    <View accessibilityRole="radiogroup" style={[styles.seg, { borderColor: c.hairline, backgroundColor: c.surface1 }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[styles.segItem, on && { backgroundColor: c.surface2 }]}
          >
            <Text style={[type.labelMd, { color: on ? c.ink : c.inkMuted }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Banner({ tone, title, body, action, onAction }: { tone: 'warning' | 'info' | 'success'; title: string; body: string; action?: string; onAction?: () => void }) {
  const c = useColors();
  const color = c[tone];
  return (
    <View style={[styles.banner, { backgroundColor: c.surface1, borderColor: color }]}>
      <Icon name={tone === 'warning' ? 'warn' : tone === 'info' ? 'info' : 'check'} size={24} color={color} />
      <View style={{ flex: 1, gap: space[2] }}>
        <Text style={[type.bodyMd, { fontFamily: type.titleMd.fontFamily, color: c.ink }]}>{title}</Text>
        <Text style={[type.labelMd, { fontFamily: type.bodyMd.fontFamily, lineHeight: 20, color: c.inkMuted }]}>{body}</Text>
        {action && <Button label={action} onPress={onAction} variant="secondary" size="sm" style={{ alignSelf: 'flex-start' }} />}
      </View>
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  const c = useColors();
  return <Text style={[type.titleLg, { fontSize: 24, lineHeight: 28, color: c.ink, marginTop: space[10], marginBottom: space[4] }]} accessibilityRole="header">{children}</Text>;
}

/** Small brass caps above a heading, as on the website. */
export function Eyebrow({ children }: { children: string }) {
  const c = useColors();
  return <Text style={[type.labelMd, { color: c.accent, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: space[3] }]}>{children}</Text>;
}

/** A row of facts with brass dots, as under the website's hero. */
export function Facts({ items }: { items: string[] }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space[5], rowGap: space[2] }}>
      {items.map((t) => (
        <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.accent }} />
          <Text style={[type.labelMd, { fontFamily: type.bodyMd.fontFamily, color: c.inkMuted, fontSize: 15 }]}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

/** The website's stat strip: big Big Shoulders numbers over muted labels. */
export function StatStrip({ stats }: { stats: { value: string; label: string }[] }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.hairline, paddingVertical: space[5], gap: space[4] }}>
      {stats.map((s) => (
        <View key={s.label} style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontFamily: type.displayLg.fontFamily, fontSize: 40, lineHeight: 40, color: c.clock }} allowFontScaling={false}>{s.value}</Text>
          <Text style={[type.caption, { fontSize: 13, color: c.inkMuted }]}>{s.label}</Text>
        </View>
      ))}
    </View>
  );
}

/** The website's brand mark: a little phone on its side with a brass outline. */
export function Mark({ size = 22 }: { size?: number }) {
  const c = useColors();
  return (
    <View style={{ width: size, height: size * 0.52, borderRadius: 4, borderWidth: 2, borderColor: c.accent, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      {/* The clock's colon, as on the app icon. */}
      <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: c.clock }} />
      <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: c.clock }} />
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2], borderRadius: radius.md },
  track: { width: 52, height: 32, borderRadius: radius.full, borderWidth: 2, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center' },
  knob: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  group: { borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: space[4], paddingVertical: space[3], paddingHorizontal: space[4], minHeight: 56 },
  seg: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.md, borderWidth: 1 },
  segItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 40, borderRadius: 8 },
  banner: { flexDirection: 'row', gap: space[3], padding: space[4], borderRadius: radius.md, borderWidth: 1 },
});
