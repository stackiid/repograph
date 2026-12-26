import cases from "./samples.json";
import type { LanguageId } from "../../core/contracts/types";
export const samples: [
  LanguageId,
  string,
  string,
  string,
  string,
  string,
  Record<string, string>?,
][] = cases as typeof samples;
