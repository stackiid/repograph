import type { TechnologyFinding } from "../../contracts/technologies";

export interface Signal extends Omit<TechnologyFinding, "scope"> {
  // Resolved after parsing, since dependency aliases can change without editing this file.
  dependency?: string;
  api?: string;
  requiresDeclaration?: boolean;
  modulePath?: string;
}
export interface Line {
  code: string;
  line: number;
  language: string;
  literal: (at: number) => string;
  state: Map<string, string>;
  emit: (id: string, at: number, rule: Signal["rule"], meta?: Partial<Signal>) => void;
}
export type Reader = (line: Line) => void;
export function mask(s: string) {
  return " ".repeat(s.length);
}
export const token = (name: string, root: string, separator = ".") =>
  name === root || name.startsWith(root + separator);
export function alias(name?: string) {
  return name && /^[a-zA-Z_]\w{0,99}$/.test(name) ? { alias: name } : {};
}
