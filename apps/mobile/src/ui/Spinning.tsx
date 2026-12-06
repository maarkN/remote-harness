import { type ReactNode, useEffect } from 'react'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

/** One turn of a working state's arc. */
const TURN_MS = 1100

/**
 * Turns its child around on the UI thread, a working state's arc (#667). With Reduce Motion it stays
 * still: the arc's shape still tells it apart from the other states.
 */
export function Spinning({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion()
  const rotation = useSharedValue(0)
  useEffect(() => {
    if (reduceMotion) return
    rotation.value = withRepeat(withTiming(360, { duration: TURN_MS, easing: Easing.linear }), -1, false)
    return () => {
      cancelAnimation(rotation)
      rotation.value = 0
    }
  }, [reduceMotion, rotation])
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }))
  return <Animated.View style={style}>{children}</Animated.View>
}
