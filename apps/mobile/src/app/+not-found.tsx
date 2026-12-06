import { Redirect } from 'expo-router'

/**
 * A link to a path the app has no screen for (#669) opens the session list, which leads an unpaired
 * app on to pairing, instead of Expo Router's "Unmatched Route" screen.
 */
export default function NotFound() {
  return <Redirect href="/" />
}
