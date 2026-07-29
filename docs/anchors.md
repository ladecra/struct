# Anchors and IDs (v1)

## Manifest IDs

- **Sections:** `s-001`, `s-002`, … assigned in discovery order during a single parse pass.
- **Blocks:** `b-001`, `b-002`, … assigned in document order.
- **Anchors:** `#` + same id (`#s-001`, `#b-042`).
- **Document id:** `sha256:` of the **raw input bytes** (unchanged by HTML cleanup).

No randomness. Re-running analyze on the same file yields identical IDs.

## HTML `id` attributes

Source HTML `id` values are **not** used as manifest anchors in v1. When present, they are copied to `block.meta.htmlId` (or `section.meta.htmlId`) using a duplicate repair policy:

1. First occurrence keeps the raw id string.
2. Further occurrences get `__dup2`, `__dup3`, … suffixes (`foo`, `foo__dup2`, …).

This keeps metadata stable and avoids implying manifest fragments match author ids.

## Normalization

Plain text uses NFKC and collapsed whitespace (`struct-core` `normalizePlainText`). A preprocessor strips `script`, `style`, and `noscript` before DOM walk. Bumping normalization rules requires a pipeline version bump.

## v2 (not implemented)

**Content-durable anchors** — fingerprint from heading trail + text prefix so IDs survive benign HTML regeneration. Document here when designed; v1 stays order-based within a fixed byte stream.
