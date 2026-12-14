import type { SecretFinding } from "../contracts/types";

interface SecretRule {
  name: string;
  regex: RegExp;
  note: string;
  isGenericHeuristic?: boolean;
}

const SECRET_RULES: SecretRule[] = [
  {
    name: "AWS Access Key ID",
    regex: /\b(AKIA[0-9A-Z]{16})\b/,
    note: "Matches standard AWS IAM access key prefix AKIA.",
  },
  {
    name: "GitHub Token",
    regex: /\b(gh[pousr]_[A-Za-z0-9_]{24,})\b/,
    note: "Matches GitHub personal or app token prefix.",
  },
  {
    name: "Private Key Block",
    regex: /(-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/,
    note: "Detected PEM private key header in source file.",
  },
  {
    name: "Stripe Secret Key",
    regex: /\b(sk_(?:live|test)_[0-9a-zA-Z]{16,})\b/,
    note: "Matches Stripe secret key prefix.",
  },
  {
    name: "Slack Token",
    regex: /\b(xox[baprs]-[0-9A-Za-z-]{20,})\b/,
    note: "Matches Slack API token prefix.",
  },
  {
    name: "Hardcoded Secret Assignment",
    regex:
      /(?:api[_-]?key|secret[_-]?key|client[_-]?secret|access[_-]?token)\s*[:=]\s*['"]([A-Za-z0-9+/=_-]{20,})['"]/i,
    note: "Heuristic pattern match on variable/property assignment. May flag test fixtures.",
    isGenericHeuristic: true,
  },
];

const PLACEHOLDER_WORDS = [
  "example",
  "placeholder",
  "your_",
  "changeme",
  "dummy",
  "mock",
  "sample",
  "xxxx",
];

export function maskSecretValue(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("-----BEGIN")) {
    return "-----BEGIN [REDACTED] PRIVATE KEY-----";
  }
  const visiblePrefix = trimmed.slice(0, Math.min(4, trimmed.length));
  return `${visiblePrefix}${"*".repeat(12)}`;
}

export function scanFileForSecretPatterns(filePath: string, content: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  const lines = content.split(/\r\n|[\n\r\u2028\u2029]/);

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (line.length > 600) continue; // Skip minified bundle lines

    for (const rule of SECRET_RULES) {
      const match = rule.regex.exec(line);
      if (!match) continue;
      const candidate = match[1] ?? match[0];
      const lower = candidate.toLowerCase();
      if (rule.isGenericHeuristic && PLACEHOLDER_WORDS.some((w) => lower.includes(w))) {
        continue;
      }
      if (!rule.isGenericHeuristic && lower.includes("example")) {
        continue;
      }

      findings.push({
        id: `sec-${filePath}:${idx + 1}:${rule.name}`,
        filePath,
        line: idx + 1,
        ruleName: rule.name,
        maskedPreview: maskSecretValue(candidate),
        note: rule.note,
      });
      break;
    }
  }

  return findings;
}
