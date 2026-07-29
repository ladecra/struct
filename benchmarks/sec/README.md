# SEC benchmarks (week 4+)

Place locally obtained filing HTML excerpts here for goldens. Do not commit full multi-megabyte filings unless trimmed.

## Drop zone (when you have a file)

| File | Purpose |
|------|---------|
| `<ticker>-10k-excerpt.html` | Trimmed 10-K with Item/Part structure (&lt; 200 KB) |
| `<ticker>-10q-excerpt.html` | Optional 10-Q excerpt |

Add a line to this README: **CIK or ticker**, **form**, **source URL**, **trim notes**.

Acquisition: [SEC EDGAR](https://www.sec.gov/edgar/search/) or [edgartools](https://github.com/dgunning/edgartools) outside this repo.

Until then, CI uses [`fixtures/synthetic/sec-item-lines.html`](../fixtures/synthetic/sec-item-lines.html) for the SEC profile golden.
