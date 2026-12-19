import type { ParserAdapter } from "../parsers/adapterContract";
export const API_VERSION = 1;
export type FileFact = Readonly<{
  id: string;
  fanIn: number;
  fanOut: number;
  cycle: boolean;
  lines: number;
}>;
export type Facts = readonly FileFact[];
export type Badge = { id: string; label: string };
type Declaration = { api: typeof API_VERSION; id: string; title: string };
export type ParserExtension = Declaration & { kind: "parser"; adapter: ParserAdapter };
export type AnalysisExtension = Declaration & { kind: "analyzer"; run: (files: Facts) => string };
export type OverlayExtension = Declaration & { kind: "overlay"; run: (files: Facts) => Badge[] };
export type ExportExtension = Declaration & {
  kind: "exporter";
  run: (files: Facts) => Record<string, number>;
};
export type Extension = ParserExtension | AnalysisExtension | OverlayExtension | ExportExtension;
