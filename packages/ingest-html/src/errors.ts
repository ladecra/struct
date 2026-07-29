export class UnsupportedInputError extends Error {
  readonly code = "UNSUPPORTED_INPUT" as const;
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedInputError";
  }
}

export class ParseError extends Error {
  readonly code = "PARSE_ERROR" as const;
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}
