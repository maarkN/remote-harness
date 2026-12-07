import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  ANDROID_BLOCKED_PERMISSIONS,
  ANDROID_NDK_VERSION,
  ANDROID_PROGUARD_RULES,
  APP_LOCALES,
  addShortcutsMetaData,
  androidVersionCode,
  appIntentFiles,
  copyMainActivityFiltersToAliases,
  IPAD_ORIENTATIONS,
  IPHONE_ORIENTATIONS,
  iconVariants,
  KEPT_ANDROID_RESOURCES,
  LIVE_ACTIVITY_IMAGES,
  liveActivityImageSet,
  NOTIFICATION_SERVICE_TARGET,
  notificationServiceEntitlements,
  notificationServiceInfoPlist,
  pinNdkVersion,
  quickActionItems,
  resourceKeepXml,
  SPLASH,
  STATIC_QUICK_ACTIONS,
  USER_LEAVE_HINT_EVENT,
  widgetGalleryStrings,
  widgetPickerStrings,
} from '../app.config.ts'
import { USER_LEAVE_HINT_EVENT as APP_ICON_EVENT } from '../src/features/settings/app-icon.ts'

describe('R8 keep rules', () => {
  it('keeps the headless app loader Expo resolves from the manifest', () => {
    expect(ANDROID_PROGUARD_RULES).toContain(
      '-keep class * implements expo.modules.apploader.HeadlessAppLoader',
    )
  })

  it('writes the keep file the resource shrinker reads', () => {
    expect(resourceKeepXml(['@drawable/notification_icon', '@raw/ping'])).toBe(
      '<?xml version="1.0" encoding="utf-8"?>\n' +
        '<resources xmlns:tools="http://schemas.android.com/tools"\n' +
        '    tools:keep="@drawable/notification_icon,@raw/ping" />\n',
    )
  })

  it('lists every resource the native modules look up by name', () => {
    const modules = fileURLToPath(new URL('../modules', import.meta.url))
    const lookups = readdirSync(modules, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.kt'))
      .flatMap((file) =>
        [
          ...readFileSync(join(modules, file), 'utf8').matchAll(/getIdentifier\(\s*"([^"]+)",\s*"([^"]+)"/g),
        ].map((match) => `@${match[2]}/${match[1]}`),
      )
    expect(lookups).toContain('@drawable/notification_icon')
    for (const resource of lookups) expect(KEPT_ANDROID_RESOURCES).toContain(resource)
  })
})

describe('Android permissions', () => {
  it('removes the activity recognition permission expo-sensors declares for its pedometer', () => {
    const manifest = readFileSync(
      fileURLToPath(
        new URL('../node_modules/expo-sensors/android/src/main/AndroidManifest.xml', import.meta.url),
      ),
      'utf8',
    )
    const declared = [...manifest.matchAll(/<uses-permission android:name="([^"]+)"/g)].map(
      (match) => match[1],
    )
    expect(declared).toContain('android.permission.ACTIVITY_RECOGNITION')
    for (const permission of declared) expect(ANDROID_BLOCKED_PERMISSIONS).toContain(permission)
  })
})

describe('androidVersionCode', () => {
  it('grows with the version and stays above the codes Google Play already has', () => {
    expect(androidVersionCode('1.0.2')).toBe(1000002)
    expect(androidVersionCode('1.1.1')).toBe(1001001)
    expect(androidVersionCode('1.1.1')).toBeGreaterThan(androidVersionCode('1.0.2'))
    expect(androidVersionCode('2.0.0')).toBeGreaterThan(androidVersionCode('1.999.999'))
  })

  it('refuses anything but MAJOR.MINOR.PATCH', () => {
    expect(() => androidVersionCode('1.1')).toThrow()
    expect(() => androidVersionCode('1.1.1-beta')).toThrow()
    expect(() => androidVersionCode('1.1000.0')).toThrow()
  })
})

type Application = Parameters<typeof copyMainActivityFiltersToAliases>[0]

const launcher = () => ({
  action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
  category: [{ $: { 'android:name': 'android.intent.category.LAUNCHER' } }],
})
const deepLink = () => ({
  action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
  category: [
    { $: { 'android:name': 'android.intent.category.DEFAULT' } },
    { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
  ],
  data: [{ $: { 'android:scheme': 'remoteharness' } }, { $: { 'android:scheme': 'claude-remote' } }],
})
const alias = (name: string, target = '.MainActivity') => ({
  $: { 'android:name': name, 'android:targetActivity': target },
  'intent-filter': [launcher()],
})

function application(): Application {
  return {
    $: { 'android:name': '.MainApplication' },
    activity: [{ $: { 'android:name': '.MainActivity' }, 'intent-filter': [launcher(), deepLink()] }],
    'activity-alias': [alias('.MainActivityDark'), alias('.MainActivityLight')],
  } as Application
}

describe('copyMainActivityFiltersToAliases', () => {
  it("gives every alias MainActivity's deep link filter next to its launcher one", () => {
    const app = application()
    copyMainActivityFiltersToAliases(app)
    for (const item of app['activity-alias'] ?? []) {
      expect(item['intent-filter']).toEqual([launcher(), deepLink()])
    }
  })

  it('is idempotent', () => {
    const app = application()
    copyMainActivityFiltersToAliases(app)
    copyMainActivityFiltersToAliases(app)
    expect(app['activity-alias']?.[0]?.['intent-filter']).toHaveLength(2)
  })

  it('copies the filters instead of sharing them between activities', () => {
    const app = application()
    copyMainActivityFiltersToAliases(app)
    const [dark, light] = app['activity-alias'] ?? []
    expect(dark?.['intent-filter']?.[1]).not.toBe(light?.['intent-filter']?.[1])
    expect(dark?.['intent-filter']?.[1]).not.toBe(app.activity?.[0]?.['intent-filter']?.[1])
  })

  it('leaves aliases of other activities alone', () => {
    const app = application()
    app['activity-alias']?.push(alias('.ShareAlias', '.ShareActivity'))
    copyMainActivityFiltersToAliases(app)
    expect(app['activity-alias']?.[2]?.['intent-filter']).toEqual([launcher()])
  })
})

describe('USER_LEAVE_HINT_EVENT', () => {
  it('is the name the app icon store listens to', () => {
    expect(USER_LEAVE_HINT_EVENT).toBe(APP_ICON_EVENT)
  })
})

describe('appIntentFiles', () => {
  it('adds the Swift sources, the String Catalog and the phrases per language, not the strings module or tests', () => {
    expect(
      appIntentFiles(['strings.ts', 'SessionEntity.swift', 'AssistantBridge.swift', 'notes.md']),
    ).toEqual({
      swift: ['AssistantBridge.swift', 'SessionEntity.swift'],
      resources: [
        'Localizable.xcstrings',
        'en.lproj/AppShortcuts.strings',
        'pt-BR.lproj/AppShortcuts.strings',
        'es.lproj/AppShortcuts.strings',
      ],
    })
  })
})

describe('addShortcutsMetaData', () => {
  type Entry = { 'meta-data'?: { $: Record<string, string> }[] }
  const shortcuts = { $: { 'android:name': 'android.app.shortcuts', 'android:resource': '@xml/shortcuts' } }

  it('points MainActivity and its icon aliases at the App Actions, once', () => {
    const app = application()
    app['activity-alias']?.push(alias('.ShareAlias', '.ShareActivity'))
    addShortcutsMetaData(app)
    addShortcutsMetaData(app)
    const main = app.activity?.[0] as Entry
    const [dark, light, share] = (app['activity-alias'] ?? []) as Entry[]
    expect(main['meta-data']).toEqual([shortcuts])
    expect(dark?.['meta-data']).toEqual([shortcuts])
    expect(light?.['meta-data']).toEqual([shortcuts])
    expect(share?.['meta-data']).toBeUndefined()
  })

  it('keeps other meta-data', () => {
    const app = application()
    const other = { $: { 'android:name': 'some.flag', 'android:value': 'true' } }
    const main = app.activity?.[0] as Entry | undefined
    if (main) main['meta-data'] = [other]
    addShortcutsMetaData(app)
    expect(main?.['meta-data']).toEqual([other, shortcuts])
  })
})

describe('widget gallery strings', () => {
  it('maps the English gallery texts to each language for the iOS extension', () => {
    expect(widgetGalleryStrings('pt-BR')).toBe(
      '"Sessions" = "Sessões";\n' +
        '"See which sessions wait for you or work, answer permissions and check your usage limits." = ' +
        '"Veja as sessões que esperam por você ou trabalham, responda permissões e confira seus limites de uso.";\n',
    )
    expect(widgetGalleryStrings('en')).toContain('"Sessions" = "Sessions";')
  })

  it('writes the Android labels everywhere and the descriptions only as translations', () => {
    const en = widgetPickerStrings('en')
    expect(en).toContain('<string name="widget_sessions_small_label">Sessions (small)</string>')
    expect(en).not.toContain('_description')
    const es = widgetPickerStrings('es')
    expect(es).toContain('<string name="widget_sessions_medium_label">Sesiones (mediano)</string>')
    expect(es).toContain('<string name="widget_sessionssmall_description">Mira qué sesiones te esperan')
  })
})

describe('Notification Service Extension (#662)', () => {
  const group = 'group.com.alvyntech.remoteharness'

  it('declares the service extension point, its class and the App Group it reads', () => {
    const plist = notificationServiceInfoPlist(group)
    expect(plist).toContain('<string>com.apple.usernotifications.service</string>')
    expect(plist).toContain('<string>$(PRODUCT_MODULE_NAME).NotificationService</string>')
    expect(plist).toContain(`<key>RemoteHarnessAppGroup</key>\n  <string>${group}</string>`)
    // The App Store requires the extension's version to match the app's.
    expect(plist).toContain('<string>$(MARKETING_VERSION)</string>')
  })

  it('is entitled to the App Group only', () => {
    const entitlements = notificationServiceEntitlements(group)
    expect(entitlements).toContain('<key>com.apple.security.application-groups</key>')
    expect(entitlements.match(/<key>/g)).toHaveLength(1)
  })

  it('names the Swift class the Info.plist points at', () => {
    const swift = readFileSync(
      fileURLToPath(
        new URL('../modules/notification-context/extension/NotificationService.swift', import.meta.url),
      ),
      'utf8',
    )
    expect(swift).toContain('final class NotificationService: UNNotificationServiceExtension')
    expect(swift).toContain('"RemoteHarnessAppGroup"')
    expect(NOTIFICATION_SERVICE_TARGET).toBe('RemoteHarnessNotificationService')
  })

  it('reads and writes the context under the same key on both sides', () => {
    const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')
    const key = 'remoteHarness.notificationContext'
    expect(read('../modules/notification-context/extension/NotificationService.swift')).toContain(`"${key}"`)
    expect(read('../modules/notification-context/ios/NotificationContextModule.swift')).toContain(`"${key}"`)
  })
})

describe('Live Activity images (#663)', () => {
  it('marks the app mark as a template image and keeps the agent glyphs in color', () => {
    expect(JSON.parse(liveActivityImageSet(true)).properties).toEqual({
      'template-rendering-intent': 'template',
    })
    expect(JSON.parse(liveActivityImageSet())).not.toHaveProperty('properties')
  })

  it('ships every image the layout names, the waves and state symbols as templates (#667)', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    for (const image of LIVE_ACTIVITY_IMAGES) expect(existsSync(join(root, image.file))).toBe(true)
    const templates = LIVE_ACTIVITY_IMAGES.filter((image) => image.template).map((image) => image.asset)
    for (const asset of ['LiveActivityWaves1', 'LiveActivityWaves2', 'LiveActivityWaves3']) {
      expect(templates).toContain(asset)
    }
    expect(templates).toEqual(expect.arrayContaining(['StateWaiting', 'StateIdle', 'StateEnded']))
    // The names the layout spells out, and the waves it builds from the step count.
    const layout = readFileSync(join(root, 'src/features/live-status/SessionActivity.tsx'), 'utf8')
    const named = [...layout.matchAll(/'((?:State|LiveActivity)[A-Za-z]+)'/g)].map((match) => match[1])
    expect(named.length).toBeGreaterThan(3)
    for (const asset of named) expect(LIVE_ACTIVITY_IMAGES.map((image) => image.asset)).toContain(asset)
    expect(layout).toMatch(/assetName=\{`LiveActivityWaves\$\{waves\}`\}/)
  })
})

describe('app icon and launch screen (#665)', () => {
  it('points every icon at its dark and tinted variants, which the icons script generates', () => {
    const assets = fileURLToPath(new URL('..', import.meta.url))
    for (const light of ['./assets/icon.png', './assets/app-icon/dracula.png']) {
      const variants = iconVariants(light)
      expect(variants).toEqual({
        light,
        dark: light.replace('.png', '-dark.png'),
        tinted: light.replace('.png', '-tinted.png'),
      })
      for (const file of Object.values(variants))
        expect(readFileSync(join(assets, file)).length).toBeGreaterThan(0)
    }
  })

  it('gives iOS a plain launch screen per appearance and keeps the Android splash', () => {
    // Only a transparent image on iOS, which keeps the plugin's storyboard and shows nothing.
    expect(SPLASH).not.toHaveProperty('image')
    expect(SPLASH.ios.image).toBe('./assets/launch-blank.png')
    expect(SPLASH.backgroundColor).toBe('#F3F3F1')
    expect(SPLASH.dark.backgroundColor).toBe('#0D0D0D')
    expect(SPLASH.android.image).toBe('./assets/splash-icon.png')
  })
})

describe('Home Screen quick actions (#666)', () => {
  it('declares New Session and Waiting for You with their symbols', () => {
    expect(quickActionItems()).toEqual([
      {
        UIApplicationShortcutItemType: 'newSession',
        UIApplicationShortcutItemTitle: 'QuickActionNewSession',
        UIApplicationShortcutItemIconSymbolName: 'plus',
      },
      {
        UIApplicationShortcutItemType: 'waiting',
        UIApplicationShortcutItemTitle: 'QuickActionWaiting',
        UIApplicationShortcutItemIconSymbolName: 'hand.raised',
      },
    ])
  })

  it('translates every title in every language, next to the system prompts', () => {
    for (const locale of Object.values(APP_LOCALES)) {
      for (const action of STATIC_QUICK_ACTIONS) expect(locale[action.title]).toBeTruthy()
      expect(locale.NSCameraUsageDescription).toBeTruthy()
    }
    expect(APP_LOCALES['pt-BR']?.QuickActionNewSession).toBe('Nova sessão')
  })
})

describe('orientations (#668)', () => {
  it('turns an iPhone to both landscapes, never upside down', () => {
    expect(IPHONE_ORIENTATIONS).toEqual([
      'UIInterfaceOrientationPortrait',
      'UIInterfaceOrientationLandscapeLeft',
      'UIInterfaceOrientationLandscapeRight',
    ])
  })

  it('keeps the four orientations iPad multitasking requires', () => {
    expect([...IPAD_ORIENTATIONS].sort()).toEqual([
      'UIInterfaceOrientationLandscapeLeft',
      'UIInterfaceOrientationLandscapeRight',
      'UIInterfaceOrientationPortrait',
      'UIInterfaceOrientationPortraitUpsideDown',
    ])
  })
})

describe('pinNdkVersion', () => {
  const ROOT_GRADLE = [
    'allprojects {',
    '  repositories { google() }',
    '}',
    '',
    'apply plugin: "expo-root-project"',
    'apply plugin: "com.facebook.react.rootproject"',
    '',
  ].join('\n')

  it("sets ext.ndkVersion before Expo's root project plugin reads it", () => {
    const out = pinNdkVersion(ROOT_GRADLE, ANDROID_NDK_VERSION)
    const pin = out.indexOf(`ext.ndkVersion = '${ANDROID_NDK_VERSION}'`)
    expect(pin).toBeGreaterThan(-1)
    expect(pin).toBeLessThan(out.indexOf('apply plugin: "expo-root-project"'))
  })

  it('is idempotent and moves an earlier pin to the new version', () => {
    const once = pinNdkVersion(ROOT_GRADLE, '29.0.14206865')
    expect(pinNdkVersion(once, '29.0.14206865')).toBe(once)
    const moved = pinNdkVersion(once, '30.0.1')
    expect(moved.match(/ext\.ndkVersion/g)).toHaveLength(1)
    expect(moved).toContain("ext.ndkVersion = '30.0.1'")
  })

  it('fails the prebuild when the template no longer applies the plugin', () => {
    expect(() => pinNdkVersion('allprojects {}\n', ANDROID_NDK_VERSION)).toThrow(/expo-root-project/)
  })
})
