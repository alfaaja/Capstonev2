import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

type AnimatedEntranceProps = PropsWithChildren<{
  delay?: number;
  style?: StyleProp<ViewStyle>;
  variant?: 'fade' | 'rise';
}>;

/**
 * A restrained native equivalent of the Figma page-enter motion.
 * Delays are intentionally short so content is still immediately usable.
 */
export function AnimatedEntrance({
  children,
  delay = 0,
  style,
  variant = 'rise',
}: AnimatedEntranceProps) {
  const entering = variant === 'fade'
    ? FadeIn.delay(delay).duration(180)
    : FadeInDown.delay(delay).duration(180);

  return <Animated.View entering={entering} style={style}>{children}</Animated.View>;
}
