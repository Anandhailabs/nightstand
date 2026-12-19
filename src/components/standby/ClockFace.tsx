import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { clockParts } from '../../lib/time';
import { FaceKind } from '../../lib/settings';
import { useColors } from '../../theme/theme';
import { space, type } from '../../theme/tokens';
import { useDigitStyle } from './LookProvider';

interface Props {
  face: FaceKind;
  now: Date;
  use24h: boolean;
  /** Line under the Monolith clock, e.g. "Thursday 19 December · Alarm 6:30". */
  caption?: string;
  secondZone?: { tz: string; label: string };
  homeLabel?: string;
  /** Hide the seconds hand at night: motion wakes people. */
  night?: boolean;
  /** Available height, used to scale the digits. */
  height: number;
}

const tabular = { fontVariant: ['tabular-nums' as const] };

export function ClockFace(p: Props) {
  switch (p.face) {
    case 'monolith':
      return <Monolith {...p} />;
    case 'stack':
      return <Stacked {...p} />;
    case 'dial':
      return <Dial {...p} />;
    case 'dual':
      return <Dual {...p} />;
    case 'trio':
      return <Trio {...p} />;
  }
}

function Digits({ now, use24h, size }: { now: Date; use24h: boolean; size: number }) {
  const c = useColors();
  const t = clockParts(now, use24h);
  const digit = useDigitStyle(size, c.clock);
  return (
    <Text style={[digit, tabular]} allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit>
      {t.hours}
      <Text style={{ color: c.accent, textShadowColor: 'transparent' }}>:</Text>
      {t.minutes}
    </Text>
  );
}

function Monolith({ now, use24h, caption, height }: Props) {
  const c = useColors();
  const size = Math.min(240, height * 0.7);
  return (
    <View style={styles.center}>
      <Digits now={now} use24h={use24h} size={size} />
      {caption ? <Text style={[type.bodyLg, { color: c.inkMuted, marginTop: space[4] }]}>{caption}</Text> : null}
    </View>
  );
}

function Stacked({ now, use24h, height }: Props) {
  const c = useColors();
  const t = clockParts(now, use24h);
  const size = Math.min(160, height * 0.46);
  const style = [useDigitStyle(size, c.clock), tabular];
  return (
    <View style={{ justifyContent: 'center' }}>
      <Text style={style} allowFontScaling={false} numberOfLines={1}>{t.hours.padStart(2, '0')}</Text>
      <Text style={style} allowFontScaling={false} numberOfLines={1}>{t.minutes}</Text>
    </View>
  );
}

/** Narrow, centered clock for the middle of three columns. */
function Trio({ now, use24h, height }: Props) {
  const c = useColors();
  const t = clockParts(now, use24h);
  const size = Math.min(150, height * 0.4);
  const style = [useDigitStyle(size, c.clock), tabular, { textAlign: 'center' as const }];
  return (
    <View style={styles.center}>
      <Text style={style} allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit>{t.hours.padStart(2, '0')}</Text>
      <Text style={style} allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit>{t.minutes}</Text>
      <Text style={[type.bodyLg, { color: c.inkMuted, marginTop: space[3] }]} numberOfLines={1}>
        {now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
      </Text>
    </View>
  );
}

function Dial({ now, night, height, caption }: Props) {
  const c = useColors();
  const dateStyle = useDigitStyle(type.clockSmall.fontSize, c.clock);
  const size = Math.min(280, height * 0.85);
  const r = size / 2;
  const h = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5;
  const m = now.getMinutes() * 6;
  const s = now.getSeconds() * 6;
  const hand = (deg: number, len: number, back = 0) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x1: r - Math.cos(a) * back, y1: r - Math.sin(a) * back, x2: r + Math.cos(a) * len, y2: r + Math.sin(a) * len };
  };
  return (
    <View style={[styles.row, { gap: space[8] }]}>
      <Svg width={size} height={size} accessibilityLabel={now.toLocaleTimeString()}>
        {Array.from({ length: 12 }, (_, i) => {
          const major = i % 3 === 0;
          const a = (i * 30 * Math.PI) / 180;
          const r1 = r - (major ? size * 0.064 : size * 0.086);
          const r2 = r - size * 0.136;
          return (
            <Line key={i} x1={r + Math.sin(a) * r1} y1={r - Math.cos(a) * r1} x2={r + Math.sin(a) * r2} y2={r - Math.cos(a) * r2}
              stroke={major ? c.clock : c.inkMuted} strokeWidth={major ? 6 : 3} strokeLinecap="round" />
          );
        })}
        <Line {...hand(h, r * 0.42)} stroke={c.clock} strokeWidth={10} strokeLinecap="round" />
        <Line {...hand(m, r * 0.64)} stroke={c.clock} strokeWidth={6} strokeLinecap="round" />
        {!night && <Line {...hand(s, r * 0.68, r * 0.12)} stroke={c.accent} strokeWidth={2.5} strokeLinecap="round" />}
        <Circle cx={r} cy={r} r={7} fill={c.accent} />
      </Svg>
      <View style={{ gap: space[2] }}>
        <Text style={dateStyle} allowFontScaling={false}>
          {now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}
        </Text>
        {caption ? <Text style={[type.bodyLg, { color: c.inkMuted }]}>{caption}</Text> : null}
      </View>
    </View>
  );
}

function zoneTime(now: Date, tz: string): Date | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(now)
      .reduce<Record<string, string>>((acc, x) => ({ ...acc, [x.type]: x.value }), {});
    const d = new Date(now);
    d.setHours(Number(parts.hour) % 24, Number(parts.minute));
    return d;
  } catch {
    return null;
  }
}

function Dual({ now, use24h, secondZone, homeLabel = 'Here', height }: Props) {
  const c = useColors();
  const other = secondZone ? zoneTime(now, secondZone.tz) : null;
  return (
    <View style={[styles.row, { flex: 1, alignSelf: 'stretch' }]}>
      <View style={styles.zone}>
        <Text style={[type.bodyLg, { color: c.inkMuted, fontFamily: type.titleMd.fontFamily }]}>{homeLabel}</Text>
        <Digits now={now} use24h={use24h} size={Math.min(160, height * 0.46)} />
      </View>
      <View style={{ width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: c.hairline }} />
      <View style={[styles.zone, { paddingLeft: space[8] }]}>
        <Text style={[type.bodyLg, { color: c.inkMuted, fontFamily: type.titleMd.fontFamily }]}>{secondZone?.label ?? ''}</Text>
        {other ? <Digits now={other} use24h={use24h} size={Math.min(96, height * 0.28)} /> : (
          <Text style={[type.bodyLg, { color: c.inkMuted }]}>Time zone not available</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  zone: { flex: 1, justifyContent: 'center', gap: space[2] },
});
