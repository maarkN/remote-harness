## 1. Links

- [x] 1.1 `features/settings/links.ts`: `DOCS_URL` and `privacyPolicyUrl(locale)`, with a test that compares it with `STORE_METADATA[locale].privacyUrl` for each locale (fails first, then passes)
- [x] 1.2 `AppUpdatesCard`: `Privacy Policy` button next to `Documentation`, opening `privacyPolicyUrl` for the app language; check with `npx tsc --noEmit`
- [x] 1.3 `settings.privacyPolicy` in en-US ("Privacy Policy"), pt-BR and es-ES; the catalog parity test passes

## 2. Verification

- [x] 2.1 `pnpm turbo run typecheck test --filter='!@remote-harness/relay'`, `pnpm biome check --error-on-warnings .` and `npx expo export --platform ios` (in `apps/mobile`) pass
