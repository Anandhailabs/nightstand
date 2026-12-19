import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { PermissionsAndroid, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Nightstand } from '../../modules/nightstand-native';
import { Banner, Button, ListGroup, ListItem, SectionTitle, SegmentedControl, Switch } from '../components/ui';
import { NightMode } from '../lib/night';
import { isCustomized, presetById } from '../lib/looks';
import { useSettings } from '../lib/settings';
import { useColors, useSettingsThemeName } from '../theme/theme';
import { space, type } from '../theme/tokens';

const faceNames = { monolith: 'Monolith', stack: 'Stack', dial: 'Dial', dual: 'Dual', trio: 'Trio' } as const;
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export default function SettingsHome() {
  const c = useColors();
  const scheme = useSettingsThemeName();
  const { settings, update } = useSettings();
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

  const status =
    !auto && saver === false ? 'Not set to open when charging yet' : `Starts when charging · Night mode ${settings.night.mode === 'off' ? 'off' : `from ${hhmm(settings.night.start)}`}`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
      <ScrollView contentContainerStyle={{ padding: space[6], paddingBottom: space[16] }}>
        <Text style={[type.displayMd, { color: c.ink }]} accessibilityRole="header">Nightstand</Text>
        <Text style={[type.labelMd, { fontFamily: type.bodyMd.fontFamily, color: c.inkMuted, marginTop: space[2] }]}>{status}</Text>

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

        <Button label="Start now" size="lg" icon="clock" onPress={() => router.push('/standby')} style={{ marginTop: space[6] }} />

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
          <ListItem icon="clock" title="Clock face" trailing={<Text style={[type.labelMd, { color: c.inkMuted }]}>{faceNames[settings.face]}</Text>} onPress={() => router.push('/faces')} />
          <ListItem icon="widget" title="Widgets" support={`${settings.stacks[0].length + settings.stacks[1].length} in two stacks`} trailing="chevron" onPress={() => router.push('/widgets')} />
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
