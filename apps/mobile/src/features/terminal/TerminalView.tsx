import { frameWrite, type PaneFrame, type ServerMessageOf } from '@remote-harness/protocol'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { StyleSheet } from 'react-native'
import { WebView } from 'react-native-webview'
import { useTheme } from '@/core/theme'
import { useScreenReader } from '@/ui'
import { terminalFontSize } from './font-size'
import { XTERM_HTML } from './xterm-html.generated'
import { xtermTheme } from './xterm-theme'

export type TerminalViewHandle = {
  render(frame: Pick<ServerMessageOf<'pane.frame'>, 'text' | 'cols' | 'rows'>): void
}

/**
 * Read-only xterm.js mirror of a tmux pane, drawn with the app theme (updated live on a switch).
 * Frames are drawn at most once per display frame (the latest wins), and only the rows that changed
 * are written. The font fits the pane's columns in the mirror's width, never under 10 px (#669): a
 * wider pane scrolls sideways, pinching zooms, and a new width (rotation, Split View, the inspector's
 * edge) draws the last frame again at the size that fits. With a screen reader on, the page exposes
 * the rows as text.
 */
export const TerminalView = forwardRef<TerminalViewHandle, { onReady?: () => void }>(function TerminalView(
  { onReady },
  ref,
) {
  const webview = useRef<WebView>(null)
  const theme = useTheme()
  const screenReader = useScreenReader()
  const screenReaderRef = useRef(screenReader)
  screenReaderRef.current = screenReader
  // What the page shows, the frame waiting for the next display frame, and that frame's callback.
  const drawn = useRef<PaneFrame | null>(null)
  const pending = useRef<PaneFrame | null>(null)
  const scheduled = useRef<number | null>(null)
  // The mirror's width in CSS px at zoom 1 (the WebView's own, unlike `innerWidth` after a pinch).
  const width = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (scheduled.current !== null) cancelAnimationFrame(scheduled.current)
    },
    [],
  )
  const xterm = useMemo(() => JSON.stringify(xtermTheme(theme)), [theme])
  const draw = useCallback((frame: PaneFrame) => {
    pending.current = frame
    if (scheduled.current !== null) return
    scheduled.current = requestAnimationFrame(() => {
      scheduled.current = null
      const next = pending.current
      pending.current = null
      if (!next) return
      const write = frameWrite(drawn.current, next)
      drawn.current = next
      if (!write.full && write.data === '') return
      const payload =
        write.full && width.current !== null
          ? { ...write, fontSize: terminalFontSize(width.current, write.cols) }
          : write
      webview.current?.injectJavaScript(
        `window.writeFrame && window.writeFrame(${JSON.stringify(payload)});true;`,
      )
    })
  }, [])
  useImperativeHandle(ref, () => ({
    render(frame) {
      draw({ text: frame.text, cols: frame.cols, rows: frame.rows })
    },
  }))
  useEffect(() => {
    webview.current?.injectJavaScript(`window.setTheme && window.setTheme(${xterm});true;`)
  }, [xterm])
  useEffect(() => {
    webview.current?.injectJavaScript(
      `window.setScreenReader && window.setScreenReader(${screenReader});true;`,
    )
  }, [screenReader])
  return (
    <WebView
      ref={webview}
      source={{ html: XTERM_HTML }}
      // The page reads the theme before its own scripts run, so the first paint has the colors.
      injectedJavaScriptBeforeContentLoaded={`window.__theme = ${xterm};true;`}
      // Inline HTML loads as about:blank; allow it, but never navigate anywhere else.
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={(request) => request.url === 'about:blank'}
      style={[styles.web, { backgroundColor: theme.colors.background }]}
      // A pane wider than the mirror at 10 px scrolls sideways; pinching zooms (the page's viewport).
      scrollEnabled
      javaScriptEnabled
      // Android: the page is self-contained, so no file/content access, popups or mixed content.
      allowFileAccess={false}
      allowFileAccessFromFileURLs={false}
      allowUniversalAccessFromFileURLs={false}
      setSupportMultipleWindows={false}
      mixedContentMode="never"
      overScrollMode="never"
      onLayout={(event) => {
        const next = event.nativeEvent.layout.width
        if (width.current === next) return
        width.current = next
        // Fit the font to the new width: the last frame again, in full (a waiting one is drawn in full).
        const last = drawn.current
        drawn.current = null
        if (last && !pending.current) draw(last)
      }}
      onMessage={(e) => {
        if (e.nativeEvent.data !== 'ready') return
        // A (re)loaded page is empty: the next frame is drawn in full.
        drawn.current = null
        webview.current?.injectJavaScript(`window.setScreenReader(${screenReaderRef.current});true;`)
        onReady?.()
      }}
    />
  )
})

const styles = StyleSheet.create({ web: { flex: 1 } })
