import { describe, expect, test } from 'vitest'
import { shortToolName, toolLine, toolTarget } from '../src/tool-target.ts'

describe('tool target', () => {
  test('commands give only their program, with the subcommand for a few programs', () => {
    const bash = (command: string) => toolTarget('Bash', { command })
    expect(bash('pnpm test --filter daemon')).toBe('pnpm test')
    expect(bash('git push origin secret-branch')).toBe('git push')
    expect(bash('cd apps/daemon && FOO=1 sudo npm run build')).toBe('npm run')
    expect(bash('/usr/local/bin/python3 script.py --token abc')).toBe('python3')
    expect(bash('curl -H "Authorization: Bearer x" https://api')).toBe('curl')
    expect(bash('echo hunter2')).toBe('echo')
    // The subcommand must be a plain word: no flags, paths or values.
    expect(bash('git -C /secret/path status')).toBe('git')
    expect(bash('npm Secret')).toBe('npm')
    expect(bash('"./my script.sh" arg')).toBeNull()
    expect(bash('   ')).toBeNull()
  })

  test('files give their base name, web fetches their host, subagents their type', () => {
    expect(toolTarget('Edit', { file_path: '/Users/me/project/src/app.ts' })).toBe('app.ts')
    expect(toolTarget('Read', { file_path: 'C:\\Users\\me\\notes.md' })).toBe('notes.md')
    expect(toolTarget('NotebookEdit', { notebook_path: '/x/analysis.ipynb' })).toBe('analysis.ipynb')
    expect(toolTarget('WebFetch', { url: 'https://github.com/org/private-repo?token=1' })).toBe('github.com')
    expect(toolTarget('WebFetch', { url: 'not a url' })).toBeNull()
    expect(toolTarget('Agent', { subagent_type: 'Explore', prompt: 'secret' })).toBe('Explore')
    expect(toolTarget('Task', { subagent_type: 'has spaces in it' })).toBeNull()
    expect(toolTarget('Write', { file_path: `/x/${'a'.repeat(60)}.ts` })?.length).toBe(40)
  })

  test('tools with free text give no target', () => {
    expect(toolTarget('Grep', { pattern: 'password', path: '/secret' })).toBeNull()
    expect(toolTarget('Glob', { pattern: '**/*.env' })).toBeNull()
    expect(toolTarget('WebSearch', { query: 'private question' })).toBeNull()
    expect(toolTarget('mcp__github__create_issue', { title: 'x' })).toBeNull()
    expect(toolTarget('Edit', {})).toBeNull()
  })

  test('one line: the short tool name and the target', () => {
    expect(toolLine('Bash', 'pnpm test')).toBe('Bash · pnpm test')
    expect(toolLine('mcp__github__create_issue', null)).toBe('create_issue')
    expect(shortToolName('Edit')).toBe('Edit')
  })
})
