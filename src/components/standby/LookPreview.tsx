import { View } from 'react-native';

import { widgetLayouts } from '../../lib/layouts';
import { Look } from '../../lib/looks';
import { FaceKind, useSettings } from '../../lib/settings';
import { Theme, useColors } from '../../theme/theme';
import { radius, space } from '../../theme/tokens';
import { PhoneFrame } from '../PhoneFrame';
import { ClockFace } from './ClockFace';
import { LayoutView } from './LayoutView';
import { useTileBox } from './TileStyle';
import { Backdrop, LookProvider } from './LookProvider';

const W = 800;
const H = 360;
const sample = new Date(2026, 11, 19, 10, 42, 18);

/** A small, true-to-life render of the ambient display. Always uses the Day theme. */
export function LookPreview(props: { look: Look; face: FaceKind; width: number; now?: Date; framed?: boolean; glow?: boolean; selected?: boolean }) {
  if (props.framed) {
    // Inside a phone bezel, as on the website.
    const bezel = Math.max(4, Math.round(props.width * 0.012));
    const border = props.selected ? 2 : 1;
    return (
      <PhoneFrame width={props.width} glow={props.glow} selected={props.selected}>
        <Screen {...props} width={props.width - 2 * bezel - 2 * border} />
      </PhoneFrame>
    );
  }
  return <Screen {...props} />;
}

function Screen({ look, face, width, now = sample }: { look: Look; face: FaceKind; width: number; now?: Date }) {
  const { settings } = useSettings();
  const scale = width / W;
  const spec = widgetLayouts[face];
  return (
    <Theme name="dark">
      <LookProvider look={look} night={false}>
        <View style={{ width, height: H * scale, borderRadius: radius.lg - 4, overflow: 'hidden', backgroundColor: '#000000' }}>
          <Backdrop />
          <View style={{ width: W, height: H, padding: space[10], transform: [{ scale }], transformOrigin: 'top left' }}>
            {spec ? (
              <LayoutView
                spec={spec}
                prefs={settings.layout}
                height={H - 80}
                renderClock={(h) => <ClockFace face={face} now={now} use24h={settings.use24h} height={h} showDate={settings.layout.showDate} />}
                renderStack={(i) => <FakeTile i={i} />}
              />
            ) : (
              <ClockFace face={face} now={now} use24h={settings.use24h} height={H - 80} secondZone={settings.secondZone} caption={now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} />
            )}
          </View>
        </View>
      </LookProvider>
    </Theme>
  );
}

/** A stand-in widget for previews: a tile with a label line and one big bar. */
function FakeTile({ i }: { i: number }) {
  const c = useColors();
  const box = useTileBox();
  return (
    <View style={[{ flex: 1, padding: 20, gap: 12, justifyContent: 'center' }, box]}>
      <View style={{ width: '45%', height: 12, borderRadius: 6, backgroundColor: c.surface2 }} />
      <View style={{ width: i % 2 ? '60%' : '75%', height: 32, borderRadius: 8, backgroundColor: c.surface2 }} />
    </View>
  );
}
