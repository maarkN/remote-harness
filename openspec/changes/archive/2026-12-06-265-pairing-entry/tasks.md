## 1. Link field

- [x] 1.1 `PasteForm`: URL keyboard, `textContentType="URL"`, Go submits, accessibility label, Paste button (`expo-clipboard`), Connect disabled while empty

## 2. Confirmation code

- [x] 2.1 `confirm-code.ts` (`codeEntry`, `shownCode`) with Vitest tests
- [x] 2.2 `ConfirmCodeStep`: digits only, Pair enabled at six, the sixth digit submits

## 3. Rejected banner

- [x] 3.1 `ConnectionBanner`: the unauthorized strip is a 44 pt button with "This phone was removed from {{machine}}." and **Pair Again**, opening Pair
- [x] 3.2 Strings in en-US, pt-BR and es-ES (`connection.banner.unauthorized`, `connection.banner.pairAgain`, `pairing.paste`, `pairing.linkLabel`)

## 4. Verification

- [x] 4.1 `pnpm turbo run typecheck test` (without the Go relay), Biome with `--error-on-warnings`, `npx expo export --platform ios`
