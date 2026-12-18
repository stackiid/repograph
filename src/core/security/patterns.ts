// Each match captures the candidate in group 1. Patterns operate on one line, without user-supplied regex.
export const patterns = [
  {
    name: "Private Key Block",
    regex: /(-----BEGIN (?:(?:RSA|EC|OPENSSH|DSA|ENCRYPTED) )?PRIVATE KEY-----)/g,
  },
  { name: "AWS Access Key ID", regex: /\b((?:AKIA|ASIA)[0-9A-Z]{16})\b/g },
  { name: "GitHub Token", regex: /\b((?:gh[pousr]_|github_pat_)[A-Za-z0-9_]{24,})\b/g },
  { name: "Stripe Secret Key", regex: /\b(sk_(?:live|test)_[0-9a-zA-Z]{16,})\b/g },
  { name: "Slack Token", regex: /\b(xox[baprs]-[0-9A-Za-z-]{20,})/g },
  { name: "Bearer Token", regex: /\bBearer[ \t]+([a-zA-Z0-9._~+/=-]{20,})/gi },
  {
    name: "Hardcoded Secret Assignment",
    regex:
      /\b(?:api[_-]?key|secret[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token)["']?\s*[:=]\s*['"\x60]?([A-Za-z0-9+/=._-]{20,})/gi,
  },
] as const;
export const privateEnd = /-----END (?:(?:RSA|EC|OPENSSH|DSA|ENCRYPTED) )?PRIVATE KEY-----/;
export function placeholder(name: string, value: string) {
  return (
    /example/i.test(value) ||
    (name === "Hardcoded Secret Assignment" &&
      (/placeholder|your_|changeme|dummy|mock|sample|xxxx/i.test(value) ||
        /^([a-zA-Z0-9])\1+$/.test(value)))
  );
}
