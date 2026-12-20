import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, TextStyle, View } from 'react-native';

import type { DigitMotion } from '../../lib/looks';
import { useLook } from './LookProvider';

const tabular = { fontVariant: ['tabular-nums' as const] };

function useReduceMotion(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setOn).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOn);
    return () => sub.remove();
  }, []);
  return on;
}

/**
 * A row of characters where each one animates on its own when it changes,
 * in the look's motion style. Night mode always uses a slow fade: motion wakes people.
 */
export function AnimatedDigits({ text, style, accentIndex, accentColor }: { text: string; style: TextStyle; accentIndex?: number; accentColor?: string }) {
  const { look, night } = useLook();
  const reduce = useReduceMotion();
  const motion: DigitMotion = reduce ? 'none' : night ? 'fade' : look.motion;
  return (
    <View style={styles.row} accessible accessibilityRole="text" accessibilityLabel={text}>
      {text.split('').map((ch, i) => (
        <Char
          key={`${text.length}-${i}`}
          ch={ch}
          motion={motion}
          style={i === accentIndex && accentColor ? [style, { color: accentColor, textShadowColor: 'transparent' }] : style}
        />
      ))}
    </View>
  );
}

function Char({ ch, motion, style }: { ch: string; motion: DigitMotion; style: TextStyle | TextStyle[] }) {
  const [prev, setPrev] = useState<string | null>(null);
  const [p] = useState(() => new Animated.Value(1));
  const last = useRef(ch);
  const flat = StyleSheet.flatten(style);
  const h = Number(flat?.lineHeight ?? flat?.fontSize ?? 100);

  useEffect(() => {
    if (last.current === ch) return;
    const old = last.current;
    last.current = ch;
    if (motion === 'none') return;
    setPrev(old);
    p.setValue(0);
    Animated.timing(p, {
      toValue: 1,
      duration: motion === 'fade' ? 600 : motion === 'flip' ? 520 : 420,
      easing: motion === 'pop' ? Easing.out(Easing.back(1.6)) : Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => finished && setPrev(null));
  }, [ch, motion, p]);

  const { inStyle, outStyle } = transitions(motion, p, h);
  return (
    <View style={motion === 'slide' ? styles.clip : undefined}>
      <Animated.Text style={[style, tabular, prev !== null ? inStyle : null]} allowFontScaling={false}>
        {ch}
      </Animated.Text>
      {prev !== null && (
        <Animated.Text style={[style, tabular, styles.over, outStyle]} allowFontScaling={false} accessible={false}>
          {prev}
        </Animated.Text>
      )}
    </View>
  );
}

function transitions(motion: DigitMotion, p: Animated.Value, h: number) {
  const fadeIn = p.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const fadeOut = p.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  switch (motion) {
    case 'slide':
      return {
        inStyle: { transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [h * 0.9, 0] }) }] },
        outStyle: { transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.9] }) }] },
      };
    case 'flip':
      return {
        inStyle: {
          opacity: p.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [0, 0, 1, 1] }),
          transform: [{ perspective: 600 }, { rotateX: p.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-90deg', '-90deg', '0deg'] }) }],
        },
        outStyle: {
          opacity: p.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [1, 1, 0, 0] }),
          transform: [{ perspective: 600 }, { rotateX: p.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '90deg', '90deg'] }) }],
        },
      };
    case 'pop':
      return {
        inStyle: { opacity: fadeIn, transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }] },
        outStyle: { opacity: fadeOut, transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) }] },
      };
    case 'fade':
      return { inStyle: { opacity: fadeIn }, outStyle: { opacity: fadeOut } };
    default:
      return { inStyle: null, outStyle: { opacity: 0 } };
  }
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  clip: { overflow: 'hidden' },
  over: { position: 'absolute', left: 0, top: 0 },
});

