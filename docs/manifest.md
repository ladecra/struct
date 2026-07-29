# Manifest v1 — agent contract

struct-index exposes **three primitives**: `document`, `sections`, `blocks`. Agents should iterate `blocks` in `order` and use `sections` for navigation; treat `document.meta` as optional context.

## Shape

```json
{
  "schemaVersion": "1.0",
  "document": {
    "id": "sha256:…",
    "title": "Example",
    "meta": {
      "source": { "filename": "doc.html", "mediaType": "text/html", "byteLength": 1234 },
      "profile": "generic",
      "pipeline": { "name": "struct-index", "version": "0.1.0", "stages": [] },
      "stats": { "sectionCount": 2, "blockCount": 5, "tableBlockCount": 0, "linkBlockCount": 1, "maxDepth": 1 }
    }
  },
  "sections": [
    {
      "id": "s-001",
      "anchor": "#s-001",
      "label": "Introduction",
      "parentId": null,
      "level": 0,
      "kind": "section",
      "confidence": 1,
      "method": "dom:h1"
    }
  ],
  "blocks": [
    {
      "id": "b-001",
      "anchor": "#b-001",
      "sectionId": "s-001",
      "order": 0,
      "kind": "heading",
      "text": "Introduction",
      "confidence": 1,
      "method": "dom:h1"
    }
  ]
}
```

## Tables and links

There is no top-level `tables` or `links` array. Find them by scanning `blocks`:

- `kind === "table"` — dimensions in `block.meta.rowCount`, `colCount`, optional `headers`.
- `kind === "link"` or paragraph with `meta.href` — internal targets in `meta.targetAnchor`.

## Stability

Re-running `struct-index analyze` on the same file bytes yields the same manifest (IDs and order). Changing normalization rules requires a pipeline version bump.

## Profiles

- `document.meta.profile: "generic"` — headings and HTML landmarks only.
- `"sec"` — Item/Part/exhibit heuristics applied; see `document.meta.extensions.sec`.

Schema: [`schemas/manifest.v1.schema.json`](../schemas/manifest.v1.schema.json).

See also: [`anchors.md`](anchors.md), [`heuristics.md`](heuristics.md).
