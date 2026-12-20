import * as Battery from "expo-battery";
import { useKeepAwake } from "expo-keep-awake";
import * as NavigationBar from "expo-navigation-bar";
import { router } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { Nightstand } from "../../modules/nightstand-native";
import { ChargingBadge } from "../components/standby/ChargingBadge";
import { ClockFace } from "../components/standby/ClockFace";
import { LayoutView } from "../components/standby/LayoutView";
import { Backdrop, LookProvider } from "../components/standby/LookProvider";
import { TileStyleProvider } from "../components/standby/TileStyle";
import { WidgetStack } from "../components/standby/WidgetStack";
import { useAmbientLight } from "../hooks/useAmbientLight";
import { useNextAlarm } from "../hooks/useNextAlarm";
import { useNow } from "../hooks/useNow";
import { driftOffset } from "../lib/drift";
import { isNight } from "../lib/night";
import { faceName, nextFace } from "../lib/faces";
import { widgetLayouts } from "../lib/layouts";
import { useSettings } from "../lib/settings";
import { formatTime } from "../lib/time";
import { Theme, useColors } from "../theme/theme";
import { motion, space, type } from "../theme/tokens";

/** The ambient display: full screen, landscape, black, over the lock screen. */
export default function Standby() {
  const { settings } = useSettings();
  const needsSeconds = settings.face === "dial";
  const now = useNow(needsSeconds ? "second" : "minute");
  const lux = useAmbientLight(settings.night.mode === "auto");
  const night = isNight(settings.night, now, lux);

  useKeepAwake();

  useEffect(() => {
    Nightstand?.setShowOverLockscreen(true);
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE,
    ).catch(() => {});
    NavigationBar.setVisibilityAsync("hidden").catch(() => {});
    return () => {
      Nightstand?.setShowOverLockscreen(false);
      ScreenOrientation.unlockAsync().catch(() => {});
      NavigationBar.setVisibilityAsync("visible").catch(() => {});
    };
  }, []);

  // Leave when the phone comes off the charger, if the person wants that.
  const state = Battery.useBatteryState();
  useEffect(() => {
    if (settings.closeOnUnplug && state === Battery.BatteryState.UNPLUGGED) {
      const t = setTimeout(
        () => (router.canGoBack() ? router.back() : router.replace("/")),
        3000,
      );
      return () => clearTimeout(t);
    }
  }, [state, settings.closeOnUnplug]);

  return (
    <Theme name={night ? "night" : "dark"}>
      <StatusBar hidden />
      <LookProvider look={settings.look} night={night}>
        <Display now={now} night={night} />
      </LookProvider>
    </Theme>
  );
}

function Display({ now, night }: { now: Date; night: boolean }) {
  const c = useColors();
  const { settings, update } = useSettings();
  const { width } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const alarm = useNextAlarm(now);
  const [fade] = useState(() => new Animated.Value(1));
  const [chrome] = useState(() => new Animated.Value(1));
  const [chromeOn, setChromeOn] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  // Day to night is a slow cross-fade of the whole layer to the night brightness.
  const target = night ? settings.nightBrightness : 1;
  useEffect(() => {
    Animated.timing(fade, {
      toValue: target,
      duration: motion.fade,
      useNativeDriver: true,
    }).start();
  }, [target, fade]);

  // The charging badge and Close button show for 5 seconds after opening and after each tap.
  const scheduleHide = () => {
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      Animated.timing(chrome, {
        toValue: 0,
        duration: motion.slow,
        useNativeDriver: true,
      }).start(() => setChromeOn(false));
    }, 5000);
  };
  const showChrome = () => {
    setChromeOn(true);
    chrome.setValue(1);
    scheduleHide();
  };
  useEffect(() => {
    scheduleHide();
    return () => clearTimeout(hideTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const minuteIndex = Math.floor(now.getTime() / 60000);
  const drift = driftOffset(minuteIndex);
  const caption = [
    now.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
    alarm ? `Alarm ${formatTime(alarm, settings.use24h)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const face = settings.face;
  const withStack = face === "stack" || face === "dial";
  const contentH = Math.max(0, height - space[10] * 2);

  const clock = (
    <ClockFace
      face={face}
      now={now}
      use24h={settings.use24h}
      caption={caption}
      secondZone={settings.secondZone}
      homeLabel="Here"
      night={night}
      height={contentH}
    />
  );
  const spec = widgetLayouts[face];
  const stackOf = (i: number, dotsSide: "left" | "right") => (
    <WidgetStack
      items={settings.stacks[i] ?? []}
      now={now}
      use24h={settings.use24h}
      night={night}
      dotsSide={dotsSide}
    />
  );
  const clockPage = spec ? (
    // Widget layouts: the clock and its stacks on one screen.
    <View style={[styles.page, { width }]}>
      <LayoutView
        spec={spec}
        prefs={settings.layout}
        height={contentH}
        renderClock={(h) => (
          <ClockFace
            face={face}
            now={now}
            use24h={settings.use24h}
            night={night}
            height={h}
            showDate={settings.layout.showDate}
          />
        )}
        renderStack={stackOf}
      />
    </View>
  ) : (
    <View style={[styles.page, { width, gap: space[8] }]}>
      <View style={withStack ? { justifyContent: "center" } : { flex: 1 }}>
        {clock}
      </View>
      {withStack && (
        <WidgetStack
          items={settings.stacks[0]}
          now={now}
          use24h={settings.use24h}
          night={night}
          dotsSide="right"
        />
      )}
    </View>
  );

  const widgetsPage = (
    <View style={[styles.page, { width, gap: space[6] }]}>
      <WidgetStack
        items={settings.stacks[0]}
        now={now}
        use24h={settings.use24h}
        night={night}
        dotsSide="left"
      />
      <WidgetStack
        items={settings.stacks[1]}
        now={now}
        use24h={settings.use24h}
        night={night}
        dotsSide="right"
      />
    </View>
  );

  return (
    <Pressable
      style={{ flex: 1, backgroundColor: c.canvas }}
      onPress={showChrome}
      onLayout={(e: LayoutChangeEvent) =>
        setHeight(e.nativeEvent.layout.height)
      }
      accessible={false}
    >
      <Backdrop />
      <Animated.View
        style={{
          flex: 1,
          opacity: fade,
          transform: [{ translateX: drift.x }, { translateY: drift.y }],
        }}
      >
        {height > 0 && (
          <TileStyleProvider
            fill={settings.layout.tile}
            corners={settings.layout.corners}
          >
            {/* Swipe sideways between the clock and the widget stacks. */}
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              contentOffset={{ x: 0, y: 0 }}
            >
              {clockPage}
              {!spec && widgetsPage}
            </ScrollView>
          </TileStyleProvider>
        )}
      </Animated.View>
      {chromeOn && (
        <Animated.View
          style={[styles.chrome, { opacity: chrome }]}
          pointerEvents="box-none"
        >
          <ChargingBadge />
          <View style={{ flexDirection: "row", gap: space[3] }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Switch layout"
              onPress={() => {
                update({ face: nextFace(face) });
                showChrome();
              }}
              style={[styles.close, { borderColor: c.borderStrong }]}
            >
              <Text style={[type.labelMd, { color: c.ink }]}>
                Layout: {faceName(face)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/")
              }
              style={[styles.close, { borderColor: c.borderStrong }]}
            >
              <Text style={[type.labelMd, { color: c.ink }]}>Close</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flexDirection: "row", alignItems: "stretch", padding: space[10] },
  chrome: {
    position: "absolute",
    left: space[10],
    right: space[10],
    bottom: space[6],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  close: {
    height: 48,
    paddingHorizontal: space[5],
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
