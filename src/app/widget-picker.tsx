import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, SectionList, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Nightstand, WidgetProvider } from '../../modules/nightstand-native';
import { Icon } from '../components/Icon';
import { useSettings, WidgetRef } from '../lib/settings';
import { useColors } from '../theme/theme';
import { radius, space, type } from '../theme/tokens';

/** Nightstand's own widget picker: every installed app widget, grouped by app. */
export default function WidgetPicker() {
  const c = useColors();
  const { stack } = useLocalSearchParams<{ stack?: string }>();
  const i = Math.min(3, Math.max(0, Number(stack) || 0));
  const { settings, update } = useSettings();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [providers] = useState<WidgetProvider[]>(() => {
    try {
      return Nightstand?.getWidgetProviders() ?? [];
    } catch {
      return [];
    }
  });

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups = new Map<string, WidgetProvider[]>();
    for (const p of providers) {
      if (q && !`${p.app} ${p.label}`.toLowerCase().includes(q)) continue;
      groups.set(p.app, [...(groups.get(p.app) ?? []), p]);
    }
    return [...groups.entries()].map(([title, data]) => ({ title, data }));
  }, [providers, query]);

  const pick = async (p: WidgetProvider) => {
    if (!Nightstand || busy) return;
    setBusy(p.provider);
    try {
      const id = await Nightstand.addWidget(p.provider);
      if (id != null) {
        const ref: WidgetRef = { kind: 'hosted', widgetId: id, label: p.label === p.app ? p.app : `${p.app}: ${p.label}` };
        const stacks: WidgetRef[][] = settings.stacks.map((x) => [...x]);
        stacks[i] = [...(stacks[i] ?? []), ref].slice(0, 8);
        update({ stacks });
        router.back();
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4], padding: space[3] }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" color={c.ink} />
        </Pressable>
        <Text style={[type.titleMd, { color: c.ink }]} accessibilityRole="header">Add to stack {i + 1}</Text>
      </View>
      <View style={{ paddingHorizontal: space[6], paddingBottom: space[3] }}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search apps and widgets"
          placeholderTextColor={c.inkMuted}
          style={[type.bodyLg, { color: c.ink, backgroundColor: c.surface1, borderRadius: radius.md, borderWidth: 1, borderColor: c.hairline, paddingHorizontal: space[4], height: 48 }]}
        />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(p) => p.provider}
        contentContainerStyle={{ paddingHorizontal: space[6], paddingBottom: space[16] }}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <Text style={[type.bodyMd, { color: c.inkMuted, marginTop: space[6] }]}>
            {providers.length === 0 ? 'No app widgets found on this phone.' : 'Nothing matches that search.'}
          </Text>
        }
        renderSectionHeader={({ section }) => (
          <Text style={[type.labelMd, { color: c.inkMuted, marginTop: space[5], marginBottom: space[2] }]}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => pick(item)}
            style={({ pressed }) => ({
              flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingHorizontal: space[4], marginBottom: space[2],
              borderRadius: radius.md, backgroundColor: pressed ? c.surface2 : c.surface1,
            })}
          >
            <Icon name="widget" size={20} color={c.inkMuted} />
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyLg, { color: c.ink }]} numberOfLines={1}>{item.label}</Text>
              <Text style={[type.caption, { color: c.inkMuted }]}>{Math.round(item.minWidth)} x {Math.round(item.minHeight)} dp</Text>
            </View>
            {busy === item.provider ? <ActivityIndicator color={c.accent} /> : <Icon name="plus" size={20} color={c.ink} />}
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
