import * as Battery from 'expo-battery';
import { Text, View } from 'react-native';

import { useColors } from '../../theme/theme';
import { radius, space, type } from '../../theme/tokens';
import { Icon } from '../Icon';

/** Battery level pill. Shown for a few seconds after the display opens and on tap. */
export function ChargingBadge() {
  const c = useColors();
  const level = Battery.useBatteryLevel();
  const state = Battery.useBatteryState();
  const full = state === Battery.BatteryState.FULL || level >= 0.995;
  const charging = state === Battery.BatteryState.CHARGING;
  const pct = level < 0 ? '--' : `${Math.round(level * 100)}%`;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], paddingLeft: space[4], paddingRight: space[5], borderRadius: radius.full, backgroundColor: c.surface1 }}>
      <Icon name={full ? 'check' : 'bolt'} size={28} color={c.success} />
      <Text style={[type.displayLg, { fontSize: 40, lineHeight: 42, color: c.ink, fontVariant: ['tabular-nums'] }]} allowFontScaling={false}>
        {pct}
      </Text>
      <Text style={[type.bodyLg, { color: c.inkMuted }]}>{full ? 'Charged' : charging ? 'Charging' : 'Not charging'}</Text>
    </View>
  );
}
