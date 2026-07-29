# Heuristics registry

Methods appear on `sections[].method` and `blocks[].method`.

## Precedence (generic profile)

1. **Landmarks** — `dom:main`, `dom:article`, `dom:section`, `dom:nav`, `dom:aside`
2. **Heading tags** — `dom:h1` … `dom:h6`
3. **TOC** — `heuristic:toc` (fenced `kind: toc` section)
4. **Bold-line heading** — `heuristic:bold-line` (low confidence)
5. **DOM blocks** — `dom:p`, `dom:table`, `dom:ul`, `dom:ol`, `dom:li`, …
6. **Fallback** — `fallback:inline-text` for unwrapped text nodes; `fallback:body-text` when no blocks matched

**Rule:** never silently drop text — unclassified content stays as blocks under the nearest section or the document root.

## Method catalog

| Method | Meaning |
|--------|---------|
| `dom:root` | Virtual document root section |
| `dom:main` … `dom:aside` | HTML landmark container |
| `dom:h1` … `dom:h6` | Heading tag → section + heading block |
| `dom:p`, `dom:table`, `dom:ul`, `dom:ol`, `dom:li`, … | Direct block mapping |
| `heuristic:toc` | List of internal fragment links near document start |
| `heuristic:bold-line` | Paragraph styled as heading (bold / strong) |
| `fallback:inline-text` | Text node not inside a block element |
| `fallback:body-text` | Raw body text when walk found no blocks |

SEC profile: `sec:item-line`, `sec:part-line`, `sec:exhibit-line` (see `fixtures/synthetic/sec-item-lines.html`).

## Fixtures

| File | Exercises |
|------|-----------|
| `fixtures/synthetic/minimal.html` | h1 + paragraph |
| `fixtures/synthetic/hello-headings.html` | nested h1/h2 |
| `fixtures/synthetic/toc-list.html` | TOC nav + headings |
| `fixtures/synthetic/fake-h2-paragraph.html` | bold-line heuristic |
| `fixtures/synthetic/nested-table.html` | table in table |
| `fixtures/synthetic/duplicate-ids.html` | duplicate HTML `id` suffix policy |
