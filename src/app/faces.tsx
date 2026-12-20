import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "../components/Icon";
import { LookPreview } from "../components/standby/LookPreview";
import { faceInfo } from "../lib/faces";
import { ClockWidth, Corners, Spacing, TileFill } from "../lib/layouts";
import { useSettings } from "../lib/settings";
import { SectionTitle, SegmentedControl, Switch } from "../components/ui";
import { useColors } from "../theme/theme";
import { radius, space, type } from "../theme/tokens";

const W = 320;

export default function Faces() {
  const c = useColors();
  const { settings, update } = useSettings();
  const setPrefs = (patch: Partial<typeof settings.layout>) =>
    update({ layout: { ...settings.layout, ...patch } });
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: space[4],
          padding: space[3],
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => router.back()}
          style={{
            width: 48,
            height: 48,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="back" color={c.ink} />
        </Pressable>
        <Text
          style={[type.titleMd, { color: c.ink }]}
          accessibilityRole="header"
        >
          Layout
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: space[6], gap: space[6] }}>
        <SectionTitle>Clock and widgets</SectionTitle>
        {faceInfo.filter((f) => f.widgets).map(card)}
        <View style={{ gap: space[1] }}>
          <SectionTitle>Layout options</SectionTitle>
          <Text style={[type.labelMd, { color: c.inkMuted }]}>
            Clock column
          </Text>
          <SegmentedControl<ClockWidth>
            options={[
              { value: "narrow", label: "Narrow" },
              { value: "medium", label: "Medium" },
              { value: "wide", label: "Wide" },
            ]}
            value={settings.layout.clockWidth}
            onChange={(clockWidth) => setPrefs({ clockWidth })}
          />
          <Text
            style={[type.labelMd, { color: c.inkMuted, marginTop: space[3] }]}
          >
            Spacing
          </Text>
          <SegmentedControl<Spacing>
            options={[
              { value: "tight", label: "Tight" },
              { value: "normal", label: "Normal" },
              { value: "roomy", label: "Roomy" },
            ]}
            value={settings.layout.spacing}
            onChange={(spacing) => setPrefs({ spacing })}
          />
          <Text
            style={[type.labelMd, { color: c.inkMuted, marginTop: space[3] }]}
          >
            Widget tiles
          </Text>
          <SegmentedControl<TileFill>
            options={[
              { value: "filled", label: "Filled" },
              { value: "outline", label: "Outline" },
              { value: "clear", label: "Clear" },
            ]}
            value={settings.layout.tile}
            onChange={(tile) => setPrefs({ tile })}
          />
          <Text
            style={[type.labelMd, { color: c.inkMuted, marginTop: space[3] }]}
          >
            Corners
          </Text>
          <SegmentedControl<Corners>
            options={[
              { value: "square", label: "Square" },
              { value: "soft", label: "Soft" },
              { value: "round", label: "Round" },
            ]}
            value={settings.layout.corners}
            onChange={(corners) => setPrefs({ corners })}
          />
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: settings.layout.showDate }}
            onPress={() => setPrefs({ showDate: !settings.layout.showDate })}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: 56,
              marginTop: space[2],
            }}
          >
            <Text style={[type.bodyLg, { color: c.ink }]}>Show the date</Text>
            <Switch
              value={settings.layout.showDate}
              onValueChange={(showDate) => setPrefs({ showDate })}
            />
          </Pressable>
        </View>

        <SectionTitle>Clock only</SectionTitle>
        {faceInfo.filter((f) => !f.widgets).map(card)}
      </ScrollView>
    </SafeAreaView>
  );

  function card(f: (typeof faceInfo)[number]) {
    const on = settings.face === f.kind;
    return (
      <Pressable
        key={f.kind}
        accessibilityRole="radio"
        accessibilityState={{ selected: on }}
        onPress={() => update({ face: f.kind })}
        style={({ pressed }) => ({
          gap: space[2],
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}
      >
        <View
          style={{
            borderWidth: on ? 3 : 1,
            borderColor: on ? c.accent : c.borderStrong,
            borderRadius: radius.lg,
            padding: 6,
            alignSelf: "flex-start",
          }}
        >
          <LookPreview look={settings.look} face={f.kind} width={W} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {on && <Icon name="check" size={16} color={c.ink} />}
          <Text style={[type.labelMd, { color: on ? c.ink : c.inkMuted }]}>
            {f.name}
          </Text>
        </View>
        <Text
          style={[
            type.labelMd,
            { fontFamily: type.bodyMd.fontFamily, color: c.inkMuted },
          ]}
        >
          {f.about}
        </Text>
      </Pressable>
    );
  }
}
