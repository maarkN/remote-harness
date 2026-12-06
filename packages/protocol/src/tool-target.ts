/**
 * The short target of a tool call, from one fixed table shared by the daemon (live status, approval
 * log) and the app (the notification context, #662): a file's base name, a command's program, a
 * URL's host name, a subagent type. Nothing else of a tool's input ever leaves through it.
 */

/** Longest target shown after the tool name. */
export const TOOL_TARGET_MAX = 40

const FILE_TOOLS = new Set(['Read', 'Edit', 'MultiEdit', 'Write', 'NotebookEdit'])
/** Programs whose next word is a subcommand worth showing (`pnpm test`, `git push`). */
const SUBCOMMAND_PROGRAMS = new Set([
  'git',
  'pnpm',
  'npm',
  'yarn',
  'bun',
  'npx',
  'pnpx',
  'bunx',
  'cargo',
  'go',
  'make',
  'docker',
  'gh',
  'kubectl',
  'turbo',
  'uv',
  'pip',
  'brew',
])
/** Words that run the next one (`sudo make`, `env FOO=1 pnpm`). */
const WRAPPERS = new Set(['sudo', 'env', 'time', 'nohup', 'exec', 'command'])
const PLAIN_WORD = /^[a-z][a-z0-9._-]{0,23}$/
const IDENTIFIER = /^[A-Za-z][A-Za-z0-9_-]{0,39}$/

function clip(text: string): string {
  return text.length > TOOL_TARGET_MAX ? `${text.slice(0, TOOL_TARGET_MAX - 1)}…` : text
}

function baseName(path: string): string {
  return (
    path
      .replace(/[\\/]+$/, '')
      .split(/[\\/]/)
      .at(-1) ?? ''
  )
}

/** `pnpm test` from `cd app && FOO=1 pnpm test --filter x`: the program and maybe its subcommand. */
function commandTarget(command: string): string | null {
  for (const segment of command.split(/&&|\|\||;|\||\n/)) {
    const words = segment.trim().split(/\s+/).filter(Boolean)
    let index = 0
    while (WRAPPERS.has(words[index] ?? '') || /^\w+=/.test(words[index] ?? '')) index++
    const program = words[index]
    if (!program || program === 'cd') continue
    // A quoted or expanded program (`"./my script.sh"`, `$(…)`) is not shown.
    if (!/^[\w.+~/\\-]+$/.test(program)) return null
    const name = baseName(program)
    if (!name) return null
    const next = words[index + 1]
    return next && SUBCOMMAND_PROGRAMS.has(name) && PLAIN_WORD.test(next) ? `${name} ${next}` : name
  }
  return null
}

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname || null
  } catch {
    return null
  }
}

/**
 * A short target for a tool call, from a fixed table: a file's base name, a command's program (with
 * its subcommand for a few programs), a URL's host name, a subagent type. Nothing else of the input
 * (command arguments, directories, patterns, queries) ever leaves the daemon.
 */
export function toolTarget(name: string, input: Readonly<Record<string, unknown>>): string | null {
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null)
  let target: string | null = null
  if (FILE_TOOLS.has(name)) {
    const path = text(input.file_path) ?? text(input.notebook_path)
    target = path ? baseName(path) || null : null
  } else if (name === 'Bash') {
    const command = text(input.command)
    target = command ? commandTarget(command) : null
  } else if (name === 'WebFetch') {
    const url = text(input.url)
    target = url ? hostOf(url) : null
  } else if (name === 'Task' || name === 'Agent') {
    const type = text(input.subagent_type)
    target = type && IDENTIFIER.test(type) ? type : null
  }
  return target ? clip(target) : null
}

/** A tool name as shown: an MCP tool by its last segment (`mcp__github__create_issue` → `create_issue`). */
export function shortToolName(name: string): string {
  return name.startsWith('mcp__') ? (name.split('__').at(-1) ?? name) : name
}

/** A tool call as one line: "Bash · pnpm test", or the tool alone without a target. */
export function toolLine(name: string, target: string | null): string {
  const tool = shortToolName(name)
  return target ? `${tool} · ${target}` : tool
}
