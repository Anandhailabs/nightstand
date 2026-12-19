import * as Battery from 'expo-battery';
import { Text, View } from 'react-native';

import { HostedWidgetView } from '../../../modules/nightstand-native';
import { useAgenda } from '../../hooks/useAgenda';
import { useNextAlarm } from '../../hooks/useNextAlarm';
import { WidgetRef } from '../../lib/settings';
import { dayLabel, formatTime, untilLabel } from '../../lib/time';
import { useColors } from '../../theme/theme';
import { radius, type } from '../../theme/tokens';
import { Icon } from '../Icon';
import { GlanceTile } from './GlanceTile';

interface TileProps {
  now: Date;
  use24h: boolean;
  night: boolean;
}

export function AlarmTile({ now, use24h }: TileProps) {
  const c = useColors();
  const alarm = useNextAlarm(now);
  const icon = <Icon name="alarm" size={20} color={c.inkMuted} />;
  if (!alarm) return <GlanceTile label="Alarm" icon={icon} title="No alarm set" support="Set one in your clock app." />;
  return (
    <GlanceTile
      label="Alarm"
      icon={icon}
      value={formatTime(alarm, use24h)}
      support={`${dayLabel(now, alarm)} · ${untilLabel(now, alarm)}`}
    />
  );
}

export function AgendaTile({ now, use24h }: TileProps) {
  const c = useColors();
  const state = useAgenda(now);
  const icon = <Icon name="calendar" size={20} color={c.inkMuted} />;
  if (state.status === 'denied')
    return <GlanceTile label="Calendar" icon={icon} title="Calendar is off" support="Allow calendar access in Nightstand settings." />;
  if (state.status === 'error')
    return <GlanceTile label="Calendar" icon={<Icon name="warn" size={20} color={c.danger} />} tone="danger" title="Can't read calendar" support="Try again later." />;
  if (state.status === 'loading') return <GlanceTile label="Calendar" icon={icon} support="Loading" />;
  const next = state.items.filter((e) => !e.allDay || dayLabel(now, e.start) !== 'Today').slice(0, 2);
  if (next.length === 0) return <GlanceTile label="Calendar" icon={icon} title="Nothing planned" support="Today and tomorrow are clear." />;
  return (
    <GlanceTile label={dayLabel(now, next[0].start)} icon={icon}>
      {next.map((e, i) => (
        <View key={e.id} style={{ marginTop: i ? 8 : 0 }}>
          <Text style={[type.titleLg, { color: c.ink }]} numberOfLines={1}>{e.title}</Text>
          <Text style={[type.bodyLg, { color: c.inkMuted }]} numberOfLines={1}>
            {e.allDay ? 'All day' : formatTime(e.start, use24h)}
            {i === 0 && e.location ? ` · ${e.location}` : ''}
            {i === 1 && state.items.length > 2 ? ` · ${state.items.length - 2} more after` : ''}
          </Text>
        </View>
      ))}
    </GlanceTile>
  );
}

export function BatteryTile(_: TileProps) {
  const c = useColors();
  const level = Battery.useBatteryLevel();
  const state = Battery.useBatteryState();
  const charging = state === Battery.BatteryState.CHARGING;
  const full = state === Battery.BatteryState.FULL || level >= 0.995;
  const pct = level < 0 ? null : Math.round(level * 100);
  return (
    <GlanceTile
      label={full ? 'Charged' : charging ? 'Charging' : 'Battery'}
      icon={<Icon name={full ? 'check' : 'bolt'} size={20} color={c.success} />}
      value={pct == null ? '--' : `${pct}%`}
    >
      <View style={{ height: 12, borderRadius: radius.full, backgroundColor: c.surface2, overflow: 'hidden' }}>
        <View style={{ width: `${pct ?? 0}%`, height: '100%', backgroundColor: c.success }} />
      </View>
    </GlanceTile>
  );
}

export function HostedTile({ widgetId, night }: { widgetId: number; night: boolean }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, borderRadius: radius.xl, backgroundColor: c.surface1, overflow: 'hidden' }}>
      <HostedWidgetView widgetId={widgetId} nightTint={night} style={{ flex: 1 }} />
    </View>
  );
}

export function Tile({ item, ...p }: TileProps & { item: WidgetRef }) {
  switch (item.kind) {
    case 'alarm':
      return <AlarmTile {...p} />;
    case 'agenda':
      return <AgendaTile {...p} />;
    case 'battery':
      return <BatteryTile {...p} />;
    case 'hosted':
      return <HostedTile widgetId={item.widgetId} night={p.night} />;
  }
}
