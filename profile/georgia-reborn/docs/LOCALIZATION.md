# Georgia-ReBORN Localization

Georgia-ReBORN keeps interface language as an independent user preference. Saving, loading, or restoring theme
configuration does not change the language selected under `Options > Settings > Language`.

## Locale Files

- `scripts/Base/gr-i18n-en-US.js` is the authoritative source catalog.
- `scripts/Base/gr-i18n-<locale>.js` contains locale translations.
- `scripts/Base/gr-i18n.locale-manifest.js` declares built-in locales.
- `scripts/Base/gr-i18n.js` provides registration, lookup, interpolation, and fallback behavior.

Theme-owned visible labels must use `Menu.i18nKey(...)`, `ContextMenu.i18nKey(...)`, `grLang.t(...)`, or a panel
helper such as `libLang(...)`. User-owned names, command identifiers, paths, configuration values, API values, and
main menu command paths (e.g. passed to `fb.RunMainMenuCommand`) must remain raw. Host menu paths are not theme
labels; they can differ from both English source labels and the selected interface language in localized foobar2000
environments. Prefer documented writable APIs or host-aware command discovery instead of translating command paths
with `grLang.t(...)`.

Messages use stable semantic keys with separate variants:

```text
message.<category>.<message>.prompt
message.<category>.<message>.feedback
```

Do not reuse one key for a confirmation prompt and its operation feedback.

## Validation

Run the full localization regression guard:

```powershell
node tools/test-i18n.js
```

Run the locale contribution validator:

```powershell
node tools/create-locale.js --check
```

`--check` validates locale files and the manifest, aliases, duplicate keys, placeholders, UTF-8 encoding,
replacement characters, known mojibake sequences, real runtime call-site declarations, and reports unused catalog
keys. ASCII `?` is valid punctuation in many languages and is not rejected by itself.

The i18n regression guard separately reports:

- Catalog coverage: keys explicitly present in each locale.
- True translation rate: entries that differ from the en-US source text.
- Runtime fallback count: extracted real-use keys not resolved by the locale.
- Dynamic call count: expressions that need runtime smoke coverage because their key cannot be determined statically.

Unresolved dynamic calls must match `tools/i18n-dynamic-allowlist.json`. The allowlist records call counts and
expression fingerprints by source file and i18n API, so a new or changed dynamic call fails validation until it is
reviewed. Update the allowlist only after confirming the call is intentionally dynamic and covered by runtime smoke
testing.

## Adding A Locale

Preview a complete locale skeleton:

```powershell
node tools/create-locale.js fr-FR Français --aliases=fr,french --dry-run
```

Remove `--dry-run` to create the locale and update the manifest. Generated skeleton entries are commented so the
new locale safely falls back until a contributor translates and uncomments them.

After editing a locale:

1. Run `node tools/create-locale.js --check`.
2. Run `node tools/test-i18n.js`.
3. Reload Georgia-ReBORN and smoke-test the changed menus, messages, and language switching.
4. Verify custom playlist, filter, theme, and other user-owned names remain unchanged.
