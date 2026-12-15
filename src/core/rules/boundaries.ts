import type { Owner } from "../contracts/rules";
export function checkBoundary(from: Owner, to: Owner) {
  if (from.name === to.name) return;
  if (from.deny.includes(to.name)) return from.name + " forbids dependencies on " + to.name + ".";
  if (from.allow !== null && !from.allow.includes(to.name))
    return to.name + " is outside the allowed owners for " + from.name + ".";
}
