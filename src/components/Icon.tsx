import Svg, { Circle, Path, Rect } from 'react-native-svg';

const paths = {
  alarm: (
    <>
      <Circle cx={12} cy={13} r={7} />
      <Path d="M12 9.5V13l2.5 1.5M5 4 2.5 6.5M19 4l2.5 2.5" />
    </>
  ),
  calendar: (
    <>
      <Rect x={3.5} y={5} width={17} height={15} rx={2.5} />
      <Path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  bolt: <Path d="M13 3 5 14h6l-1 7 8-11h-6z" />,
  check: <Path d="m5 12.5 4.5 4.5L19 7.5" />,
  warn: <Path d="M12 4 2.5 20h19zM12 10v4.5M12 17.5v.01" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  close: <Path d="M6 6l12 12M18 6 6 18" />,
  chevron: <Path d="m9 6 6 6-6 6" />,
  back: <Path d="M19 12H5m6-6-6 6 6 6" />,
  widget: (
    <>
      <Rect x={3.5} y={3.5} width={7} height={7} rx={2} />
      <Rect x={13.5} y={3.5} width={7} height={7} rx={2} />
      <Rect x={3.5} y={13.5} width={17} height={7} rx={2} />
    </>
  ),
  moon: <Path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />,
  clock: (
    <>
      <Circle cx={12} cy={12} r={8.5} />
      <Path d="M12 7.5V12l3 2" />
    </>
  ),
  sparkle: <Path d="M12 3.5 13.8 10.2 20.5 12 13.8 13.8 12 20.5 10.2 13.8 3.5 12 10.2 10.2z" />,
  info: <Path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 11v5M12 8v.01" />,
};

export type IconName = keyof typeof paths;

/** Stroke icons drawn to the design system's 24dp grid, 1.75 stroke. */
export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </Svg>
  );
}
