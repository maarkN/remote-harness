import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { type GitRunner, listDocFiles, pageDates } from './src/page-dates.ts'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/** git in this folder, without taking the index lock other work may want; a failure only costs the sitemap its dates. */
const git: GitRunner = (args) =>
  execFileSync('git', ['--no-optional-locks', ...args], {
    cwd: here('.'),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  })

// One self-contained file for the container: `?raw`/`?inline` imports and every dependency bundled.
export default defineConfig({
  // When each page last changed, read from this checkout's history for the sitemap (src/page-dates.ts).
  define: { __PAGE_DATES__: JSON.stringify(pageDates(git, listDocFiles(here('content')))) },
  build: {
    ssr: 'src/main.ts',
    outDir: 'dist',
    target: 'node22',
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'server.js' } },
  },
  ssr: { noExternal: true, target: 'node' },
})
