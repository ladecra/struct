# Generic HTML fixtures

| File | Notes |
|------|--------|
| [`rfc-style-excerpt.html`](rfc-style-excerpt.html) | Hand-authored stand-in (RFC/MDN-like structure). **Not** copied from IETF or MDN. |

When you add a licensed real excerpt:

1. Save as `mdn-or-rfc-excerpt.html` (or replace `rfc-style-excerpt.html`).
2. Keep each file under **200 KB**.
3. Add a row here with **source URL** and **license** (e.g. CC-BY-SA 2.5+ for MDN, RFC series for IETF).
4. Run `npm test -- -u` and review snapshot diffs.
