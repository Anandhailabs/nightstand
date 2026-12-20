import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { PermissionsAndroid, Platform, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Nightstand } from '../../modules/nightstand-native';
import { LookPreview } from '../components/standby/LookPreview';
import { Banner, Button, Eyebrow, Facts, ListGroup, ListItem, Mark, SectionTitle, SegmentedControl, StatStrip, Switch } from '../components/ui';
import { useNow } from '../hooks/useNow';
import { NightMode } from '../lib/night';
import { faceName } from '../lib/faces';
import { isCustomized, presetById } from '../lib/looks';
import { useSettings } from '../lib/settings';
import { useColors } from '../theme/theme';
import { space, type } from '../theme/tokens';

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export default function SettingsHome() {
  const c = useColors();
  const { settings, update } = useSettings();
  const { width } = useWindowDimensions();
  const now = useNow('minute');
  const [saver, setSaver] = useState<boolean | null>(null);
  const [battery, setBattery] = useState<boolean | null>(null);
  const [auto, setAuto] = useState(false);
  const [overlay, setOverlay] = useState<boolean | null>(null);

  // Re-check permissions each time the person comes back from system settings.
  useFocusEffect(
    useCallback(() => {
      setSaver(Nightstand?.isScreenSaverSelected() ?? null);
      setBattery(Nightstand?.isIgnoringBatteryOptimizations() ?? null);
      setAuto(Nightstand?.isAutoStartOn() ?? false);
      setOverlay(Nightstand?.canOpenOverOtherApps() ?? null);
    }, []),
  );

  const lookName = `${presetById(settings.look.base)?.name ?? 'Custom'}${isCustomized(settings.look) ? ' (edited)' : ''}`;

  const toggleAuto = (on: boolean) => {
    Nightstand?.setAutoStart(on);
    setAuto(on);
    if (on && Platform.OS === 'android' && Number(Platform.Version) >= 33) {
      PermissionsAndroid.request('android.permission.POST_NOTIFICATIONS').catch(() => {});
    }
  };

  const ready = auto || saver === true;
  const status = ready
    ? 'Plug in your phone and Nightstand turns it into a calm bedside clock with your widgets beside it.'
    : 'Turn on Open when charging below, and Nightstand opens by itself each time you plug in.';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ padding: space[6], paddingBottom: space[16] }}>
        {/* Top bar, like the website's nav. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], marginBottom: space[8] }}>
          <Mark />
          <Text style={[type.titleMd, { color: c.ink, fontSize: 19 }]} accessibilityRole="header">Nightstand</Text>
        </View>

        <Eyebrow>StandBy for Android</Eyebrow>
        <Text style={{ fontFamily: type.titleLg.fontFamily, fontSize: 40, lineHeight: 42, color: c.ink }}>
          {ready ? 'Ready for ' : 'Almost ready for '}
          <Text style={{ color: c.accent }}>tonight.</Text>
        </Text>
        <Text style={[type.bodyLg, { color: c.inkMuted, marginTop: space[4] }]}>{status}</Text>

        <View style={{ marginTop: space[8], marginBottom: space[2] }}>
          <LookPreview look={settings.look} face={settings.face} width={width - space[6] * 2} now={now} framed />
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[3], marginTop: space[6] }}>
          <Button label="Start now" size="lg" icon="clock" onPress={() => router.push('/standby')} />
          <Button label="Change style" size="lg" variant="secondary" icon="sparkle" onPress={() => router.push('/style')} />
        </View>
        <View style={{ marginTop: space[5] }}>
          <Facts items={[`Layout: ${faceName(settings.face)}`, `Look: ${lookName}`, settings.night.mode === 'off' ? 'Night mode off' : `Night from ${hhmm(settings.night.start)}`]} />
        </View>

        <View style={{ marginTop: space[8] }}>
          <StatStrip
            stats={[
              { value: String(settings.stacks.reduce((n, st) => n + st.length, 0)), label: 'widgets' },
              { value: String(settings.stacks.filter((st) => st.length).length), label: 'stacks in use' },
              { value: '10', label: 'layouts' },
            ]}
          />
        </View>

        <View style={{ gap: space[3], marginTop: space[6] }}>
          {auto && overlay === false && (
            <Banner
              tone="warning"
              title="One more permission"
              body="Android only lets Nightstand open by itself when it may display over other apps. Turn it on for Nightstand, then come back."
              action="Allow"
              onAction={() => Nightstand?.requestOpenOverOtherApps()}
            />
          )}
          {battery === false && (
            <Banner
              tone="warning"
              title="Battery saver may stop Nightstand"
              body="Some phones put apps to sleep after a few days. Allow Nightstand to run in the background."
              action="Allow"
              onAction={() => Nightstand?.requestIgnoreBatteryOptimizations()}
            />
          )}
        </View>


        <SectionTitle>When charging</SectionTitle>
        <ListGroup>
          <ListItem
            icon="bolt"
            title="Open when charging"
            support="Nightstand opens by itself when you plug in"
            trailing={<Switch value={auto} onValueChange={toggleAuto} />}
            onPress={() => toggleAuto(!auto)}
          />
          <ListItem
            icon="moon"
            title="Use as screen saver instead"
            support={saver ? 'Nightstand is your screen saver' : 'The Android way, if your phone has it'}
            trailing="chevron"
            onPress={() => Nightstand?.openScreenSaverSettings()}
            last
          />
        </ListGroup>

        <SectionTitle>Display</SectionTitle>
        <ListGroup>
          <ListItem icon="sparkle" title="Style" support="Presets, colors, fonts and glow" trailing={<Text style={[type.labelMd, { color: c.inkMuted }]}>{lookName}</Text>} onPress={() => router.push('/style')} />
          <ListItem icon="clock" title="Layout" trailing={<Text style={[type.labelMd, { color: c.inkMuted }]}>{faceName(settings.face)}</Text>} onPress={() => router.push('/faces')} />
          <ListItem icon="widget" title="Widgets" support={`${settings.stacks.reduce((n, st) => n + st.length, 0)} in ${settings.stacks.filter((st) => st.length).length} stacks`} trailing="chevron" onPress={() => router.push('/widgets')} />
          <ListItem icon="bolt" title="Close when unplugged" trailing={<Switch value={settings.closeOnUnplug} onValueChange={(v) => update({ closeOnUnplug: v })} />} onPress={() => update({ closeOnUnplug: !settings.closeOnUnplug })} last />
        </ListGroup>

        <SectionTitle>Clock format</SectionTitle>
        <SegmentedControl
          options={[{ value: '12', label: '12 hour' }, { value: '24', label: '24 hour' }]}
          value={settings.use24h ? '24' : '12'}
          onChange={(v) => update({ use24h: v === '24' })}
        />

        <SectionTitle>Night mode</SectionTitle>
        <SegmentedControl<NightMode>
          options={[{ value: 'off', label: 'Off' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'auto', label: 'Dark room' }]}
          value={settings.night.mode === 'always' ? 'scheduled' : settings.night.mode}
          onChange={(mode) => update({ night: { ...settings.night, mode } })}
        />
        <Text style={[type.labelMd, { fontFamily: type.bodyMd.fontFamily, color: c.inkMuted, marginTop: space[3], lineHeight: 20 }]}>
          {settings.night.mode === 'auto'
            ? 'Turns red when the room is dark in the evening or at night, using the light sensor.'
            : `Everything turns red and dim from ${hhmm(settings.night.start)} to ${hhmm(settings.night.end)}.`}
        </Text>

        <SectionTitle>Night brightness</SectionTitle>
        <SegmentedControl
          options={[{ value: '0.3', label: 'Dim' }, { value: '0.45', label: 'Medium' }, { value: '0.7', label: 'Bright' }]}
          value={String(settings.nightBrightness)}
          onChange={(v) => update({ nightBrightness: Number(v) })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
