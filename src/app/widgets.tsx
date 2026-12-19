import { router } from 'expo-router';
import * as Calendar from 'expo-calendar';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Nightstand } from '../../modules/nightstand-native';
import { Icon, IconName } from '../components/Icon';
import { Button, ListGroup, ListItem, SectionTitle } from '../components/ui';
import { useSettings, WidgetRef } from '../lib/settings';
import { useColors } from '../theme/theme';
import { space, type } from '../theme/tokens';

const builtIn: { ref: WidgetRef; name: string; icon: IconName }[] = [
  { ref: { kind: 'alarm' }, name: 'Next alarm', icon: 'alarm' },
  { ref: { kind: 'agenda' }, name: 'Calendar', icon: 'calendar' },
  { ref: { kind: 'battery' }, name: 'Battery', icon: 'bolt' },
];

function describe(w: WidgetRef): { name: string; icon: IconName } {
  if (w.kind === 'hosted') return { name: w.label ?? 'App widget', icon: 'widget' };
  return builtIn.find((b) => b.ref.kind === w.kind)!;
}

export default function Widgets() {
  const c = useColors();
  const { settings, update } = useSettings();

  const setStack = (i: 0 | 1, items: WidgetRef[]) => {
    const stacks: [WidgetRef[], WidgetRef[]] = [...settings.stacks];
    stacks[i] = items;
    update({ stacks });
  };

  const add = async (i: 0 | 1, ref: WidgetRef) => {
    if (ref.kind === 'agenda') await Calendar.requestCalendarPermissions().catch(() => {});
    setStack(i, [...settings.stacks[i], ref].slice(0, 8));
  };

  const addHosted = async (i: 0 | 1) => {
    const id = await Nightstand?.pickWidget();
    if (id == null) return;
    const label = Nightstand?.getWidgetLabel(id) ?? undefined;
    const ref: WidgetRef = { kind: 'hosted', widgetId: id, label };
    setStack(i, [...settings.stacks[i], ref].slice(0, 8));
  };

  const remove = (i: 0 | 1, idx: number) => {
    const w = settings.stacks[i][idx];
    if (w.kind === 'hosted') Nightstand?.removeWidget(w.widgetId);
    setStack(i, settings.stacks[i].filter((_, j) => j !== idx));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4], padding: space[3] }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" color={c.ink} />
        </Pressable>
        <Text style={[type.titleMd, { color: c.ink }]} accessibilityRole="header">Widgets</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: space[6], paddingTop: 0 }}>
        <Text style={[type.bodyMd, { color: c.inkMuted }]}>
          The display shows two stacks side by side. Swipe up and down on a stack to move between its widgets.
        </Text>
        {([0, 1] as const).map((i) => (
          <View key={i}>
            <SectionTitle>{i === 0 ? 'Left stack' : 'Right stack'}</SectionTitle>
            {settings.stacks[i].length > 0 && (
              <ListGroup>
                {settings.stacks[i].map((w, idx) => {
                  const d = describe(w);
                  return (
                    <ListItem
                      key={idx}
                      icon={d.icon}
                      title={d.name}
                      last={idx === settings.stacks[i].length - 1}
                      trailing={
                        <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${d.name}`} onPress={() => remove(i, idx)} hitSlop={12}>
                          <Icon name="close" size={20} color={c.inkMuted} />
                        </Pressable>
                      }
                    />
                  );
                })}
              </ListGroup>
            )}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginTop: space[3] }}>
              {builtIn
                .filter((b) => !settings.stacks[i].some((w) => w.kind === b.ref.kind))
                .map((b) => (
                  <Button key={b.name} label={b.name} icon="plus" variant="secondary" size="sm" onPress={() => add(i, b.ref)} />
                ))}
              <Button label="Any app widget" icon="widget" variant="secondary" size="sm" disabled={!Nightstand} onPress={() => addHosted(i)} />
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
