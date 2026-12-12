/** Markdown pages are bundled as strings by Vite (`?raw`), both in the Worker build and in Vitest. */
declare module '*.md?raw' {
  const content: string
  export default content
}

/** The installers at the repository root, bundled the same way (served by `/install`). */
declare module '*.sh?raw' {
  const content: string
  export default content
}
declare module '*.ps1?raw' {
  const content: string
  export default content
}
/** Images inlined by Vite as a `data:` URL (the link preview image). */
declare module '*.png?inline' {
  const content: string
  export default content
}

/**
 * When each page last changed (URL path → ISO 8601 time): `vite.config.ts` works it out from git and
 * writes it into the bundle in place of this name (page-dates.ts). It does not exist outside a build.
 */
declare const __PAGE_DATES__: Readonly<Record<string, string>> | undefined
