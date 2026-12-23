/** Characters outside the PDF's built-in font (Latin-1 and the Windows punctuation block) become something readable. */
const REPLACEMENTS: Record<string, string> = {
  "→": "->",
  "←": "<-",
  "↔": "<->",
  "⇒": "=>",
  "≥": ">=",
  "≤": "<=",
  "≠": "!=",
  "✓": "v",
  "✔": "v",
  "✗": "x",
  "✘": "x",
  "−": "-",
  "\u2011": "-",
  "\u200b": "",
};
const WINDOWS_PUNCTUATION = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

/** `undefined`: the font has no such character and nothing readable replaces it. */
function toPdfCharacter(char: string) {
  const code = char.codePointAt(0) ?? 0;
  return code <= 0xff || WINDOWS_PUNCTUATION.has(char)
    ? char
    : REPLACEMENTS[char];
}

// shortcut: only the PDF's built-in Latin font; register a TTF font when documents need other scripts.
export function pdfSafe(text: string) {
  return Array.from(text, (char) => toPdfCharacter(char) ?? "?").join("");
}

/** Whether `pdfSafe` turns part of this text into question marks. */
export function hasUnsupportedCharacters(text: string) {
  return Array.from(text).some((char) => toPdfCharacter(char) === undefined);
}
