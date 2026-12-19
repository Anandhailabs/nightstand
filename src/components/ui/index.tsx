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
  const height = { sm: 32, md: 40, lg: 52 }[size];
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
      <Text style={[type.labelMd, size === 'lg' && { fontSize: 16 }, { color: fg }]}>{loading ? 'Working' : label}</Text>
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
  return <View style={[styles.group, { backgroundColor: c.surface1 }]}>{children}</View>;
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
    <View accessibilityRole="radiogroup" style={[styles.seg, { borderColor: c.borderStrong, backgroundColor: c.canvas }]}>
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
            {on && <Icon name="check" size={14} color={c.ink} />}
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
  return <Text style={[type.titleMd, { color: c.ink, marginTop: space[8], marginBottom: space[3] }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2], borderRadius: radius.md },
  track: { width: 52, height: 32, borderRadius: radius.full, borderWidth: 2, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center' },
  knob: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  group: { borderRadius: radius.md, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: space[4], paddingVertical: space[3], paddingHorizontal: space[4], minHeight: 56 },
  seg: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.md, borderWidth: 1 },
  segItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 40, borderRadius: radius.md - 4 },
  banner: { flexDirection: 'row', gap: space[3], padding: space[4], borderRadius: radius.md, borderWidth: 1 },
});
