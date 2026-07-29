/**
 * v1 HTML cleanup before parse.
 * - Strip script, style, noscript (string pass + DOM pass).
 * - UTF-8 decode with replacement on invalid sequences.
 */

export function decodeHtmlBytes(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

export function stripNonContentMarkup(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "");
}

export function removeNonContentNodes(document: Document): void {
  for (const selector of ["script", "style", "noscript"]) {
    for (const el of Array.from(document.querySelectorAll(selector))) {
      el.remove();
    }
  }
}
