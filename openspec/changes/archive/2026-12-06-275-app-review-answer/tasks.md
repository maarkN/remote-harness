## 1. Notes and listing

- [x] 1.1 `scripts/app-review-notes.test.ts`: the notes text has at most 3,900 characters, and every quoted label in the file is an en-US catalog text or a demo session title (fails on a renamed label: checked by quoting "Leave demo" in a scratch copy)
- [x] 1.2 Notes: "Report a Problem", the Privacy Policy link in the shot list, and the character count in the header; the test passes
- [x] 1.3 Keywords: no `ssh` in the three listings, `vibe coding` in pt-BR and es-ES; `scripts/store-metadata.test.ts` passes (100-character limit)

## 2. Verification

- [x] 2.1 `pnpm turbo run typecheck test --filter='!@remote-harness/relay'` and `pnpm biome check --error-on-warnings .` pass
