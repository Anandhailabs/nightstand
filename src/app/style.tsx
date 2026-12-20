import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '../components/Icon';
import { LookPreview } from '../components/standby/LookPreview';
import { Button, SectionTitle, SegmentedControl } from '../components/ui';
import { Backdrop, ClockFont, ClockSize, clockFonts, DigitMotion, Glow, isCustomized, Look, lookOf, presetById, presets, swatches } from '../lib/looks';
import { useSettings } from '../lib/settings';
import { useColors } from '../theme/theme';
import { radius, space, type } from '../theme/tokens';

const CARD = 168;

export default function Style() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const { settings, update } = useSettings();
  const look = settings.look;
  const edited = isCustomized(look);
  const base = presetById(look.base);

  const tweak = (patch: Partial<Look>) => update({ look: { ...look, ...patch } });

  // The big preview ticks a minute every 2.5 seconds so the digit motion can be seen.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 2500);
    return () => clearInterval(t);
  }, []);
  const previewNow = new Date(2026, 11, 19, 10, 42 + (tick % 18), 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4], padding: space[3] }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" color={c.ink} />
        </Pressable>
        <Text style={[type.titleMd, { color: c.ink }]} accessibilityRole="header">Style</Text>
      </View>

      {/* Live preview stays on top while the options scroll. */}
      <View style={{ paddingHorizontal: space[6], paddingBottom: space[4] }}>
        <LookPreview look={look} face={settings.face} width={width - space[6] * 2} now={previewNow} />
        <Text style={[type.labelMd, { color: c.inkMuted, marginTop: space[2] }]}>
          {base?.name ?? 'Custom'}
          {edited ? ' (edited)' : ''}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: space[16] }}>
        <View style={{ paddingHorizontal: space[6] }}>
          <SectionTitle>Presets</SectionTitle>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space[6], gap: space[4] }}>
          {presets.map((p) => {
            const on = look.base === p.base && !edited;
            return (
              <Pressable
                key={p.base}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${p.name}. ${p.about}`}
                onPress={() => update({ look: lookOf(p) })}
                style={({ pressed }) => ({ width: CARD + 12, gap: space[1], transform: [{ scale: pressed ? 0.97 : 1 }] })}
              >
                <View style={{ borderWidth: on ? 3 : 1, borderColor: on ? c.accent : c.hairline, borderRadius: radius.lg, padding: on ? 4 : 6 }}>
                  <LookPreview look={lookOf(p)} face={settings.face} width={CARD - 4} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space[1] }}>
                  {on && <Icon name="check" size={16} color={c.ink} />}
                  <Text style={[type.labelMd, { color: on ? c.ink : c.inkMuted }]}>{p.name}</Text>
                </View>
                <Text style={[type.caption, { color: c.inkMuted }]} numberOfLines={2}>{p.about}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ paddingHorizontal: space[6] }}>
          <SectionTitle>Clock color</SectionTitle>
          <Swatches value={look.clock} onChange={(clock) => tweak({ clock })} label="Clock color" />

          <SectionTitle>Accent</SectionTitle>
          <Swatches value={look.accent} onChange={(accent) => tweak({ accent })} label="Accent color" />

          <SectionTitle>Digits</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[3] }}>
            {(Object.keys(clockFonts) as ClockFont[]).map((f) => {
              const on = look.font === f;
              return (
                <Pressable
                  key={f}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={clockFonts[f].name}
                  onPress={() => tweak({ font: f })}
                  style={{ width: 100, height: 88, borderRadius: radius.md, borderWidth: on ? 2 : 1, borderColor: on ? c.accent : c.hairline, backgroundColor: c.surface1, alignItems: 'center', justifyContent: 'center', gap: 2 }}
                >
                  <Text style={{ fontFamily: clockFonts[f].family, fontSize: 40 * clockFonts[f].scale, color: c.ink }} allowFontScaling={false}>10:42</Text>
                  <Text style={[type.caption, { color: on ? c.ink : c.inkMuted }]}>{clockFonts[f].name}</Text>
                </Pressable>
              );
            })}
          </View>

          <SectionTitle>Digit animation</SectionTitle>
          <SegmentedControl<DigitMotion>
            options={[{ value: 'fade', label: 'Fade' }, { value: 'slide', label: 'Slide' }, { value: 'flip', label: 'Flip' }, { value: 'pop', label: 'Pop' }, { value: 'none', label: 'Off' }]}
            value={look.motion}
            onChange={(motion) => tweak({ motion })}
          />

          <SectionTitle>Glow</SectionTitle>
          <SegmentedControl
            options={[{ value: '0', label: 'Off' }, { value: '1', label: 'Soft' }, { value: '2', label: 'Neon' }]}
            value={String(look.glow)}
            onChange={(v) => tweak({ glow: Number(v) as Glow })}
          />

          <SectionTitle>Background</SectionTitle>
          <SegmentedControl<Backdrop>
            options={[{ value: 'black', label: 'Black' }, { value: 'halo', label: 'Halo' }, { value: 'horizon', label: 'Horizon' }]}
            value={look.backdrop}
            onChange={(backdrop) => tweak({ backdrop })}
          />

          <SectionTitle>Clock size</SectionTitle>
          <SegmentedControl<ClockSize>
            options={[{ value: 'compact', label: 'Compact' }, { value: 'normal', label: 'Normal' }, { value: 'huge', label: 'Huge' }]}
            value={look.size}
            onChange={(size) => tweak({ size })}
          />

          <Text style={[type.labelMd, { fontFamily: type.bodyMd.fontFamily, color: c.inkMuted, marginTop: space[4], lineHeight: 20 }]}>
            Night mode still turns everything red and dim, and digits only fade at night, so the display never keeps you awake.
          </Text>

          {edited && base && (
            <Button label={`Reset to ${base.name}`} variant="secondary" onPress={() => update({ look: lookOf(base) })} style={{ marginTop: space[6] }} />
          )}
          <Button label="Clock faces" variant="secondary" icon="clock" onPress={() => router.push('/faces')} style={{ marginTop: space[3] }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Swatches({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[3] }}>
      {swatches.map((s) => {
        const on = s.toLowerCase() === value.toLowerCase();
        return (
          <Pressable
            key={s}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${label} ${s}`}
            onPress={() => onChange(s)}
            hitSlop={4}
            style={{ width: 44, height: 44, borderRadius: 22, borderWidth: on ? 3 : 1, borderColor: on ? c.ink : c.hairline, padding: 3 }}
          >
            <View style={{ flex: 1, borderRadius: 20, backgroundColor: s }} />
          </Pressable>
        );
      })}
    </View>
  );
}
