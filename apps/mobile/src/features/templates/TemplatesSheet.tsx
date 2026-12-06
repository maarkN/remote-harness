import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, TextInput, View } from 'react-native'
import { fontSize, makeStyles, radius, space, useTheme } from '@/core/theme'
import { Button, Heading, Sheet, Text } from '@/ui'
import {
  builtinValues,
  fillTemplate,
  missingPlaceholders,
  type PromptTemplate,
  placeholdersOf,
  type TemplateContext,
  templatePreview,
} from './logic'
import { useTemplatesStore } from './store'
import { TemplateEditorForm } from './TemplateEditorForm'

type Mode =
  | { kind: 'list' }
  /** A picked template whose placeholders the context does not all fill. */
  | { kind: 'fill'; template: PromptTemplate; names: string[]; values: Record<string, string> }
  /** A new template, from the current prompt or from scratch. */
  | { kind: 'edit'; text: string }

/**
 * Picker of the saved templates. Tapping one inserts its text at once when the context fills every
 * placeholder, else after a small form; it also saves the current prompt as a template and opens
 * the management screen. It only inserts into the draft: nothing is sent. Plain rows (no list of
 * its own), so it sits in the scroll view of a sheet, a sheet page or a screen (#649).
 */
export function TemplatesPicker({
  context,
  currentText = '',
  onPick,
  onClose,
}: {
  context: TemplateContext
  /** What the composer holds now: offered as a new template. */
  currentText?: string
  /** The filled text; the picker is done (`onClose` is not called after it). */
  onPick: (text: string) => void
  /** Leaves the picker without a pick (before opening the management screen). */
  onClose: () => void
}) {
  const { t } = useTranslation()
  const { colors } = useTheme()
  const styles = useStyles()
  const templates = useTemplatesStore((s) => s.templates)
  const [mode, setMode] = useState<Mode>({ kind: 'list' })

  const pick = (template: PromptTemplate) => {
    const values = builtinValues(context)
    if (missingPlaceholders(template.text, values).length === 0) {
      onPick(fillTemplate(template.text, values))
      return
    }
    const names = placeholdersOf(template.text)
    setMode({
      kind: 'fill',
      template,
      names,
      values: Object.fromEntries(names.map((name) => [name, values[name] ?? ''])),
    })
  }
  const manage = () => {
    onClose()
    router.push('/templates')
  }
  const backToList = () => setMode({ kind: 'list' })

  if (mode.kind === 'fill') {
    return (
      <View style={styles.page}>
        <Heading>{mode.template.title}</Heading>
        <Text size="xs" color="textMuted">
          {t('templates.fillTitle')}
        </Text>
        {mode.names.map((name) => (
          <View key={name} style={styles.field}>
            <Text size="xs" color="textMuted">
              {`{${name}}`}
            </Text>
            <TextInput
              value={mode.values[name] ?? ''}
              onChangeText={(value) => setMode({ ...mode, values: { ...mode.values, [name]: value } })}
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel={name}
              style={styles.input}
            />
          </View>
        ))}
        <View style={styles.actions}>
          <Button label={t('common.cancel')} variant="ghost" onPress={backToList} flex />
          <Button
            label={t('templates.insert')}
            variant="primary"
            onPress={() => onPick(fillTemplate(mode.template.text, mode.values))}
            flex
          />
        </View>
      </View>
    )
  }

  if (mode.kind === 'edit') {
    return (
      <View style={styles.page}>
        <Heading>{t('templates.new')}</Heading>
        <TemplateEditorForm
          template={null}
          initialText={mode.text}
          onDone={backToList}
          onCancel={backToList}
        />
      </View>
    )
  }

  return (
    <View style={styles.page}>
      <Text size="xs" color="textMuted">
        {templates.length > 0 ? t('templates.hint') : t('templates.empty')}
      </Text>
      {templates.length > 0 ? (
        templates.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            onPress={() => pick(item)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Text weight="medium" numberOfLines={1}>
              {item.title}
            </Text>
            <Text size="xs" color="textMuted" numberOfLines={2}>
              {templatePreview(item.text)}
            </Text>
          </Pressable>
        ))
      ) : (
        <Text size="sm" color="textMuted" style={styles.emptyHint}>
          {t('templates.emptyHint')}
        </Text>
      )}
      <View style={styles.actions}>
        {currentText.trim() ? (
          <Button
            label={t('templates.saveCurrent')}
            onPress={() => setMode({ kind: 'edit', text: currentText })}
            flex
          />
        ) : null}
        {templates.length > 0 ? (
          <Button label={t('templates.manage')} onPress={manage} flex />
        ) : (
          <Button label={t('templates.new')} onPress={() => setMode({ kind: 'edit', text: '' })} flex />
        )}
      </View>
    </View>
  )
}

/** The templates picker in a sheet (the session's composer). */
export function TemplatesSheet({
  visible,
  context,
  currentText,
  onPick,
  onClose,
}: {
  visible: boolean
  context: TemplateContext
  currentText?: string
  onPick: (text: string) => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  return (
    <Sheet visible={visible} onClose={onClose} title={t('templates.title')}>
      <TemplatesPicker
        context={context}
        currentText={currentText}
        onPick={(text) => {
          onPick(text)
          onClose()
        }}
        onClose={onClose}
      />
    </Sheet>
  )
}

const useStyles = makeStyles((theme) => ({
  page: { gap: space.sm },
  row: {
    gap: 2,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceRaised,
  },
  pressed: { borderColor: theme.colors.accent },
  emptyHint: { textAlign: 'center', padding: space.md },
  actions: { flexDirection: 'row', gap: space.sm },
  field: { gap: 4 },
  input: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    color: theme.colors.text,
    fontFamily: theme.fonts.regular,
    fontSize: fontSize.md,
  },
}))
