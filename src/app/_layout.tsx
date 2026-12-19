import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { SettingsProvider, useSettings } from '../lib/settings';
import { Theme, useSettingsThemeName } from '../theme/theme';
import { fonts } from '../theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Root() {
  const { ready } = useSettings();
  const [loaded] = useFonts({
    [fonts.displayLight]: require('../../assets/fonts/BigShouldersDisplay-Light.ttf'),
    [fonts.display]: require('../../assets/fonts/BigShouldersDisplay-Regular.ttf'),
    [fonts.displayMedium]: require('../../assets/fonts/BigShouldersDisplay-Medium.ttf'),
    [fonts.displaySemiBold]: require('../../assets/fonts/BigShouldersDisplay-SemiBold.ttf'),
    [fonts.text]: require('../../assets/fonts/AtkinsonHyperlegibleNext-Regular.ttf'),
    [fonts.textSemiBold]: require('../../assets/fonts/AtkinsonHyperlegibleNext-SemiBold.ttf'),
    // Clock faces for the looks (src/lib/looks.ts).
    'DMSerifDisplay-Regular': require('../../assets/fonts/DMSerifDisplay-Regular.ttf'),
    'SpaceMono-Regular': require('../../assets/fonts/SpaceMono-Regular.ttf'),
    'Quicksand-Light': require('../../assets/fonts/Quicksand-Light.ttf'),
    'Orbitron-Medium': require('../../assets/fonts/Orbitron-Medium.ttf'),
  });
  const themeName = useSettingsThemeName();

  useEffect(() => {
    if (loaded && ready) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, ready]);

  if (!loaded || !ready) return null;
  return (
    <Theme name={themeName}>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="standby" options={{ animation: 'fade', orientation: 'landscape' }} />
      </Stack>
    </Theme>
  );
}

export default function Layout() {
  return (
    <SettingsProvider>
      <Root />
    </SettingsProvider>
  );
}
