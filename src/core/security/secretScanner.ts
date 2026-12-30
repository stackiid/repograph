import type { SecretFinding } from "../contracts/types";
import { patterns, placeholder } from "./patterns";

export function maskSecretValue(raw: string) {
  // Only known public token prefixes are safe to repeat.
  const prefix = /^(?:gh[pousr]_|AKIA|ASIA)/.exec(raw.trim())?.[0];
  return prefix ? prefix + "************" : "[masked]";
}
const hide = (text: string) => "x".repeat(text.length);
export const findingLimit = 500;
type Match = (line: number, rule: string, preview: string) => void;

// Redact a same-length copy for presentation and analysis. Keep line and column offsets.
export function maskText(content: string, report?: Match, partial?: () => void) {
  if (
    !/-----BEGIN |AKIA|ASIA|gh[pousr]_|github_pat_|sk_|xox|bearer|key|token|secret/i.test(content)
  )
    return content;
  let line = 0,
    pem = false;
  const safe = content.replace(/[^\r\n\u2028\u2029]+|\r\n|[\n\r\u2028\u2029]/g, (text) => {
    if (/^[\r\n\u2028\u2029]/.test(text)) {
      line++;
      return text;
    }
    // Keep delimiters and indentation for wrapped literals and comments. Mask
    // by UTF-16 unit, even for supplementary characters. Never return a raw tail.
    if (pem || text.includes("-----BEGIN ")) {
      const boundaries = /-----(BEGIN|END) (?:(?:RSA|EC|OPENSSH|DSA|ENCRYPTED) )?PRIVATE KEY-----/g;
      const protectedPart = (part: string) => part.replace(/[^ \t"'`,;:()[\]{}*#\/\\]/g, "x");
      let cursor = 0,
        next = "";
      for (const boundary of text.matchAll(boundaries)) {
        const piece = text.slice(cursor, boundary.index);
        next += pem ? protectedPart(piece) : piece;
        if (boundary[1] === "BEGIN") {
          if (pem) partial?.();
          report?.(line + 1, "Private Key Block", "[masked]");
          pem = true;
        } else pem = false;
        next += hide(boundary[0]);
        cursor = boundary.index + boundary[0].length;
      }
      const rest = text.slice(cursor);
      text = next + (pem ? protectedPart(rest) : rest);
    }
    if (!/-----BEGIN |AKIA|ASIA|gh[pousr]_|github_pat_|sk_|xox|bearer|key|token|secret/i.test(text))
      return text;
    let result = text;
    const ranges: { start: number; end: number }[] = [];
    for (const { name, regex } of patterns) {
      if (name === "Private Key Block") continue;
      for (const m of text.matchAll(regex)) {
        const candidate = m[1];
        const start = m.index + m[0].lastIndexOf(candidate),
          end = start + candidate.length;
        if (placeholder(name, candidate) || ranges.some((r) => start < r.end && end > r.start))
          continue;
        report?.(line + 1, name, maskSecretValue(candidate));
        ranges.push({ start, end });
        // Cap work for adversarial minified lines. Hide the remainder conservatively.
        if (ranges.length >= 64) {
          partial?.();
          return hide(text);
        }
      }
    }
    if (!ranges.length) return text;
    let cursor = 0;
    result = "";
    for (const r of ranges.sort((a, b) => a.start - b.start)) {
      result += text.slice(cursor, r.start) + hide(text.slice(r.start, r.end));
      cursor = r.end;
    }
    return result + text.slice(cursor);
  });
  if (pem) partial?.();
  return safe;
}
export function scanFileForSecretPatterns(filePath: string, content: string): SecretFinding[] {
  return inspectFile(filePath, content, findingLimit).findings;
}
export function inspectFile(filePath: string, content: string, limit: number) {
  const findings: SecretFinding[] = [];
  let limited = false,
    partial = false;
  const masked = maskText(
    content,
    (line, ruleName, maskedPreview) => {
      if (findings.length >= limit) {
        limited = true;
        return;
      }
      findings.push({
        id: "sec-" + filePath + ":" + line + ":" + findings.length,
        filePath,
        line,
        ruleName,
        maskedPreview,
        note: "Local pattern match. Verify in the original file.",
      });
    },
    () => {
      partial = true;
    },
  );
  return { masked, findings, limited, partial };
}
