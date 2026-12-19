import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '../components/Icon';
import { LookPreview } from '../components/standby/LookPreview';
import { FaceKind, useSettings } from '../lib/settings';
import { useColors } from '../theme/theme';
import { radius, space, type } from '../theme/tokens';

const faces: { kind: FaceKind; name: string; about: string }[] = [
  { kind: 'monolith', name: 'Monolith', about: 'The time, as large as it gets' },
  { kind: 'stack', name: 'Stack', about: 'Hours over minutes, with a widget stack' },
  { kind: 'dial', name: 'Dial', about: 'Analog, with the date and a widget stack' },
  { kind: 'dual', name: 'Dual', about: 'Two time zones side by side' },
  { kind: 'trio', name: 'Trio', about: 'Three columns: widgets, the clock, widgets' },
];

const W = 320;

export default function Faces() {
  const c = useColors();
  const { settings, update } = useSettings();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4], padding: space[3] }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" color={c.ink} />
        </Pressable>
        <Text style={[type.titleMd, { color: c.ink }]} accessibilityRole="header">Clock faces</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: space[6], gap: space[6] }}>
        {faces.map((f) => {
          const on = settings.face === f.kind;
          return (
            <Pressable
              key={f.kind}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => update({ face: f.kind })}
              style={({ pressed }) => ({ gap: space[2], transform: [{ scale: pressed ? 0.98 : 1 }] })}
            >
              <View style={{ borderWidth: on ? 3 : 1, borderColor: on ? c.accent : c.borderStrong, borderRadius: radius.lg, padding: 6, alignSelf: 'flex-start' }}>
                <LookPreview look={settings.look} face={f.kind} width={W} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {on && <Icon name="check" size={16} color={c.ink} />}
                <Text style={[type.labelMd, { color: on ? c.ink : c.inkMuted }]}>{f.name}</Text>
              </View>
              <Text style={[type.labelMd, { fontFamily: type.bodyMd.fontFamily, color: c.inkMuted }]}>{f.about}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
