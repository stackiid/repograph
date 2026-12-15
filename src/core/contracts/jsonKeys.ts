// Run after JSON.parse has validated the syntax. Skip string values without
// allocating copies, including long source strings and escaped quotes.
export function rejectDuplicateKeys(text: string) {
  const stack: Set<string>[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "{") stack.push(new Set());
    if (c === "}") stack.pop();
    if (c !== '"') continue;
    const start = i;
    for (i++; i < text.length; i++) {
      if (text[i] === "\\") i++;
      else if (text[i] === '"') break;
    }
    let j = i + 1;
    while (j < text.length && /\s/.test(text[j])) j++;
    if (text[j] !== ":") continue;
    const key: string = JSON.parse(text.slice(start, i + 1));
    const keys = stack[stack.length - 1];
    if (keys?.has(key))
      throw new Error("Duplicate JSON key " + key.slice(0, 80) + ". Keep only one value.");
    keys?.add(key);
  }
}
