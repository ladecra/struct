/** Dedupe author HTML id attributes for manifest metadata. */
export class HtmlIdRegistry {
  private counts = new Map<string, number>();

  register(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return trimmed;
    const seen = this.counts.get(trimmed) ?? 0;
    this.counts.set(trimmed, seen + 1);
    if (seen === 0) return trimmed;
    return `${trimmed}__dup${seen + 1}`;
  }
}
