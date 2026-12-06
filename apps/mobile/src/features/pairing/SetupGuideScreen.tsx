import { router, Stack } from 'expo-router'
import { Check, Copy, ExternalLink, QrCode, Share2 } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, ScrollView, Share, View } from 'react-native'
import { makeStyles, radius, space, useTheme } from '@/core/theme'
import {
  BarButton,
  Button,
  Card,
  Chip,
  copyText,
  Heading,
  headerActions,
  Screen,
  Text,
  useCopied,
} from '@/ui'
import {
  buildSetupGuide,
  COMPUTER_SYSTEMS,
  type ComputerSystem,
  type GuideAction,
  REPO_URL,
} from './setup-guide'

function actionIcon(action: GuideAction, color: string) {
  if (action.kind === 'link') return <ExternalLink size={16} color={color} />
  if (action.kind === 'copy') return <Copy size={16} color={color} />
  if (action.kind === 'share') return <Share2 size={16} color={color} />
  return <QrCode size={16} color={color} />
}

/**
 * Step-by-step for people who installed the app before setting up the computer. The install step
 * asks for the computer's system first and then shows its command, to copy or send (#564).
 */
export function SetupGuideScreen() {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const [system, setSystem] = useState<ComputerSystem | null>(null)
  const guide = useMemo(() => buildSetupGuide(t, system), [t, system])
  // The copy button turns into a check with "Copied" for a moment (#655).
  const { copied, flash } = useCopied()
  const runAction = (action: GuideAction) => {
    if (action.kind === 'link') void Linking.openURL(action.url)
    else if (action.kind === 'copy') {
      void copyText(action.text, t('setupGuide.steps.install.copied')).then((ok) => {
        if (ok) flash()
      })
    } else if (action.kind === 'share') void Share.share({ message: action.text })
    else router.back()
  }
  return (
    <Screen>
      {/* A guide confirms nothing: Done closes it (#650). */}
      <Stack.Screen
        options={headerActions(
          <BarButton label={t('common.done')} prominent onPress={() => router.back()} />,
        )}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text size="xl" weight="bold">
          <Text size="xl" weight="bold" color="accentText">
            {'> '}
          </Text>
          {t('setupGuide.title')}
        </Text>
        <Text color="textMuted">{t('setupGuide.intro')}</Text>

        {guide.map((step, index) => {
          const last = index === guide.length - 1
          return (
            <Card key={step.id} accent={last ? colors.accent : undefined}>
              <View style={styles.step}>
                <View style={styles.header}>
                  <View style={styles.badge}>
                    <Text size="sm" weight="bold" color="accentInk">
                      {index + 1}
                    </Text>
                  </View>
                  <Heading style={styles.flex}>{step.title}</Heading>
                </View>
                {step.id === 'install' ? (
                  <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel={t('setupGuide.systemsLabel')}
                    style={styles.systems}
                  >
                    {COMPUTER_SYSTEMS.map((option) => (
                      <Chip
                        key={option}
                        label={t(`setupGuide.systems.${option}`)}
                        selected={system === option}
                        onPress={() => setSystem(option)}
                      />
                    ))}
                  </View>
                ) : null}
                <Text color="textMuted">{step.body}</Text>
                {step.code ? (
                  <View style={styles.code}>
                    <Text size="sm" color="accentText" selectable>
                      {`$ ${step.code}`}
                    </Text>
                  </View>
                ) : null}
                {step.actions.map((action) => {
                  const primary = action.kind === 'scan'
                  const done = action.kind === 'copy' && copied
                  return (
                    <Button
                      key={action.label}
                      label={done ? t('common.copied') : action.label}
                      variant={primary ? 'primary' : 'secondary'}
                      icon={
                        done ? (
                          <Check size={16} color={colors.success} />
                        ) : (
                          actionIcon(action, primary ? colors.accentInk : colors.text)
                        )
                      }
                      onPress={() => runAction(action)}
                    />
                  )
                })}
              </View>
            </Card>
          )
        })}

        <Text size="sm" color="textMuted" style={styles.footer}>
          {t('setupGuide.help', { url: REPO_URL })}
        </Text>
      </ScrollView>
    </Screen>
  )
}

const useStyles = makeStyles((theme) => ({
  content: { padding: space.lg, gap: space.lg },
  step: { gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  systems: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  code: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  footer: { textAlign: 'center' },
}))
