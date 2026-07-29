# Architecture decisions (ADR log)

Short record of v1 choices. Expand when revisiting.

## ADR-001 — Three manifest primitives

**Decision:** `document`, `sections`, `blocks` only. Tables and links are block kinds, not top-level arrays.

**Why:** Smallest agent contract; derived indexes built by consumers (report scans blocks).

## ADR-002 — Dumb static report

**Decision:** `report.html` + `report.css` only. No React, Vite, hydration, or client router.

**Why:** Report is an instrument panel, not an app. Manifest is the API.

## ADR-003 — Order-based IDs (v1)

**Decision:** `s-NNN` / `b-NNN` assigned in parse order; `document.id` hashes raw bytes.

**Why:** Deterministic goldens and simple debugging. Content-durable anchors deferred to v2 ([`anchors.md`](anchors.md)).

## ADR-004 — Parser/report boundary

**Decision:** `@struct-index/report` depends only on `@struct-index/struct-core`. Never import `@struct-index/ingest-html`.

**Why:** Enforces `bytes → manifest → anything` pipeline invariant.

## ADR-005 — SEC as profile, not fork

**Decision:** SEC heuristics are a post-pass plugin setting `document.meta.profile` and `extensions.sec`.

**Why:** Generic HTML quality is the product; filings are one profile.
