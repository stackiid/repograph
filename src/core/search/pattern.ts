// Restricted regular expressions with bounded state. No user-provided pattern reaches RegExp.
type Predicate = (ch: string) => boolean;
interface Atom {
  match: Predicate;
  repeat: boolean;
  optional: boolean;
}
function fail(message: string): never {
  throw new Error(message);
}
const classes: Record<string, Predicate> = {
  d: (c) => /[0-9]/.test(c),
  w: (c) => /[a-zA-Z_0-9]/.test(c),
  s: (c) => /\s/.test(c),
};
export function compilePattern(pattern: string, matchCase: boolean) {
  if (!pattern || pattern.length > 128) fail("A pattern must contain 1 to 128 characters.");
  const norm = (s: string) => (matchCase ? s : s.toLowerCase());
  const tokens: Atom[] = [];
  let i = 0;
  const anchor = pattern[0] === "^";
  if (anchor) i++;
  let end = false;
  function unit(): Predicate {
    const ch = pattern[i++];
    if (ch === "\\") {
      const key = pattern[i++];
      if (!key) fail("Incomplete escape.");
      if (classes[key]) return classes[key];
      if (key === "t") return (c) => c === "\t";
      if (/[A-Za-z0-9]/.test(key)) fail("Unsupported escape. Use d, w, s or escape punctuation.");
      return (c) => c === key;
    }
    return (c) => norm(c) === norm(ch);
  }
  function characterClass(): Predicate {
    const neg = pattern[i] === "^";
    if (neg) i++;
    const tests: Predicate[] = [];
    while (i < pattern.length && pattern[i] !== "]") {
      if (
        pattern[i] !== "\\" &&
        pattern[i + 1] === "-" &&
        pattern[i + 2] &&
        pattern[i + 2] !== "]"
      ) {
        const from = norm(pattern[i]),
          to = norm(pattern[i + 2]);
        i += 3;
        if (from > to || to === "\\") fail("Invalid character range.");
        tests.push((c) => norm(c) >= from && norm(c) <= to);
      } else tests.push(unit());
    }
    if (!tests.length || pattern[i++] !== "]") fail("Empty or unclosed character class.");
    return (c) => tests.some((test) => test(c)) !== neg;
  }
  while (i < pattern.length) {
    const ch = pattern[i];
    if (ch === "$" && i === pattern.length - 1) {
      end = true;
      break;
    }
    if ("(){}|^$?*+]".includes(ch))
      fail(
        "Unsupported or misplaced operator. Groups, alternation and nested repetition are disabled.",
      );
    let match: Predicate;
    if (ch === ".") {
      match = () => true;
      i++;
    } else if (ch === "[") {
      i++;
      match = characterClass();
    } else match = unit();
    const op = pattern[i];
    if (op === "*" || op === "+" || op === "?") i++;
    tokens.push({ match, optional: op === "*" || op === "?", repeat: op === "*" || op === "+" });
  }
  if (tokens.every((t) => t.optional)) fail("A pattern must require at least one character.");
  const n = tokens.length;
  let active = new Uint8Array(n + 1),
    next = new Uint8Array(n + 1);
  function matches(line: string) {
    active.fill(0);
    for (let j = 0; j < line.length; j++) {
      if (!anchor || j === 0) active[0] = 1;
      next.fill(0);
      for (let k = 0; k < n; k++) {
        if (!active[k]) continue;
        const t = tokens[k];
        if (t.optional) active[k + 1] = 1;
        if (t.match(line[j])) {
          next[k + 1] = 1;
          if (t.repeat) next[k] = 1;
        }
      }
      const tmp = active;
      active = next;
      next = tmp;
      if (!end || j === line.length - 1) {
        for (let k = n; k >= 0; k--) {
          if (active[k]) return true;
          if (!k || !tokens[k - 1].optional) break;
        }
      }
    }
    return false;
  }
  return matches;
}
