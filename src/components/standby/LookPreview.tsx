import { View } from 'react-native';

import { Look } from '../../lib/looks';
import { FaceKind, useSettings } from '../../lib/settings';
import { Theme } from '../../theme/theme';
import { radius, space } from '../../theme/tokens';
import { ClockFace } from './ClockFace';
import { Backdrop, LookProvider } from './LookProvider';

const W = 800;
const H = 360;
const sample = new Date(2026, 11, 19, 10, 42, 18);

/** A small, true-to-life render of the ambient display. Always uses the Day theme. */
export function LookPreview({ look, face, width, now = sample }: { look: Look; face: FaceKind; width: number; now?: Date }) {
  const { settings } = useSettings();
  const scale = width / W;
  return (
    <Theme name="dark">
      <LookProvider look={look} night={false}>
        <View style={{ width, height: H * scale, borderRadius: radius.lg - 4, overflow: 'hidden', backgroundColor: '#000000' }}>
          <Backdrop />
          <View style={{ width: W, height: H, padding: space[10], transform: [{ scale }], transformOrigin: 'top left' }}>
            {face === 'trio' ? (
              <View style={{ flex: 1, flexDirection: 'row', gap: space[6] }}>
                <View style={{ flex: 1, borderRadius: radius.xl, backgroundColor: '#161310' }} />
                <View style={{ flex: 0.9 }}>
                  <ClockFace face={face} now={now} use24h={settings.use24h} height={H - 80} />
                </View>
                <View style={{ flex: 1, borderRadius: radius.xl, backgroundColor: '#161310' }} />
              </View>
            ) : (
              <ClockFace face={face} now={now} use24h={settings.use24h} height={H - 80} secondZone={settings.secondZone} caption="Saturday 19 December" />
            )}
          </View>
        </View>
      </LookProvider>
    </Theme>
  );
}
