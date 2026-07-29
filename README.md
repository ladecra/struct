# struct-index

**Parser · instrument · contract** — deterministic structure from HTML before any LLM sees the document.

Every complicated document deserves a **deterministic structural representation** before an LLM sees it. struct-index parses HTML into a small JSON manifest (`document`, `sections`, `blocks`), then renders a static offline report from that manifest alone.

## Quickstart

```bash
npm install
npm run build
npx struct-index analyze fixtures/synthetic/minimal.html -o /tmp/out
# → /tmp/out/manifest.json, report.html, report.css
```

```bash
npx struct-index analyze filing.html -o ./out --profile sec   # SEC heuristics
npx struct-index analyze page.html -o ./out --profile auto      # sniff generic vs sec
npx struct-index analyze page.html -o ./out --no-report         # manifest only (CI)
```

## Architecture

```mermaid
flowchart LR
  bytes[HTML bytes] --> ingest["@struct-index/ingest-html"]
  ingest --> manifest[manifest.json]
  manifest --> report["@struct-index/report"]
  report --> html[report.html + report.css]
```

**Invariant:** `bytes → parser → manifest → (report | agents | anything)`. The report package **never** imports the parser ([`docs/decisions.md`](docs/decisions.md)).

| Package | Role |
|---------|------|
| `@struct-index/struct-core` | Manifest types, validation, stats |
| `@struct-index/ingest-html` | HTML → manifest (generic + optional SEC profile) |
| `@struct-index/report` | Manifest → static HTML + CSS |
| `@struct-index/cli` | `struct-index analyze` |

## Documentation

| Doc | Purpose |
|-----|---------|
| [`docs/manifest.md`](docs/manifest.md) | Agent-facing manifest contract |
| [`docs/heuristics.md`](docs/heuristics.md) | Section/block `method` registry |
| [`docs/anchors.md`](docs/anchors.md) | ID and anchor stability rules |
| [`docs/normalization.md`](docs/normalization.md) | Bytes, HTML cleanup, plain-text rules |
| [`docs/decisions.md`](docs/decisions.md) | Architecture decision log |

## Fixtures

- **`fixtures/synthetic/`** — edge cases (always in CI).
- **`fixtures/html/`** — generic real-world-style excerpts ([`fixtures/html/README.md`](fixtures/html/README.md)).
- **`benchmarks/sec/`** — optional SEC excerpts ([`benchmarks/sec/README.md`](benchmarks/sec/README.md)); full filings stay local.

Policy: commit HTML excerpts **under 200 KB** each.

## Testing

```bash
npm test          # build + all tests (CI)
npm run test:unit # vitest only (after build)
```

## v1 non-goals

MCP · agent integrations · watchlists · diffing · monitoring · XBRL · PDF · OCR · browser app · hosted SaaS · LLM summaries · chat UI

## License

MIT
