# Normalization (v1)

## Input bytes

- **`document.id`** is `sha256:` of the **raw file bytes** as read from disk. Cleanup does not change the document id.
- Decode as **UTF-8** with replacement on invalid sequences (`TextDecoder` with `fatal: false`).

## HTML cleanup (before DOM walk)

Removed in two passes:

1. **String pass** — strip entire `script`, `style`, and `noscript` elements (including contents).
2. **DOM pass** — remove any remaining `script`, `style`, `noscript` nodes after parse.

## Plain text on blocks

All block `text` fields use [`normalizePlainText`](../packages/struct-core/src/ids.ts):

- Unicode **NFKC** normalization
- Collapse runs of whitespace to a single space
- Trim leading/trailing whitespace

## Version bumps

Changing decode, strip rules, or plain-text rules requires bumping `@struct-index/ingest-html` semver and documenting the change here.

See also: [`anchors.md`](anchors.md), [`heuristics.md`](heuristics.md).
