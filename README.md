# @mosetta/i18n-kit

The `@mosetta/i18n-kit` tile palette: one block, **i18n** — a page's words in every language the
project serves.

- Place it in the root of a page (a layout carries its own, for its own words). It draws nothing.
- Other blocks' settings **reference** its values instead of holding a literal:
  `"text": { "$ref": "i18n/t3" }`. A block declares which of its settings may do that
  (`bindable`), with what each holds (`{ text: 'text' }`); the ui-kit's texts, headings, list
  items, quotes, buttons, links, image alts and cards hold `text`, and only `text` fields are
  linked to i18n automatically — an address or an id never is.
- On a page the references read in the request's language (`/ru/blog/…` → Russian), falling back
  to the original where a translation is missing. Each visitor's page carries only their language
  and the original, not every language the block stores.
- In the editor a language switch sits in the canvas corner: with a language chosen, the settings
  forms show and write that language, and the preview shows it. Editing a text in the original
  language drops its translations — they no longer say the same thing.
- The block's form has **Translate**: every translatable text on the page gets linked to the
  block, and the missing languages are filled by the host's translator (`/__mosetta__/translate`).
- With **"Link new blocks' text fields to this block"** on, every block placed or pasted on the
  page later has its texts linked at once, in the same undo step as the block itself. The form
  shows what is not translated yet, text by text; the canvas switch warns per language.

The languages come from the project's content config (`config.json`: `languages`,
`defaultLanguage`), the same list the router uses to recognise a language in the address.

## Development

Use Node.js 24 and pnpm 9.15.9. All dependencies come from npm. The pinned CLI
supports packaging managed documents. The test harness uses the same SDK versions
as the palette so both code paths share one React and dependency injection context.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build --standalone
```

Testing runs lint, type checking, unit tests, both preview modes for each tile,
and a standalone build in a temporary directory. The last command also produces
a local showcase in `dist/public`.

## Release

Bump the patch version and record the changes before merging to `main`.
In npm, configure this GitHub repository and `publish-npm.yml` as the package's
trusted publisher. Run **Publish npm package** on `main` to publish with OIDC.

After npm lists the release, run **Publish stage palette** on the same commit
once for each target. Each GitHub environment (`stage-cf` and `stage-vps`) needs
its own `MOSETTA_API_TOKEN` with permission to release the shared platform catalog.
The workflow checks the installed npm files against this checkout with `bash tools/checkRelease.sh`,
then builds against that stage's catalog and pushes the new version there.
