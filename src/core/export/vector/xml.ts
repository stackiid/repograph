// Replace invalid XML code points and directional overrides. Keep valid surrogate pairs.
export function xml(input: string) {
  return input
    .replace(
      /[\u0000-\u001f\u007f-\u009f\ud800-\udfff\ufffe\uffff\u202a-\u202e\u2066-\u2069]/gu,
      " ",
    )
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
