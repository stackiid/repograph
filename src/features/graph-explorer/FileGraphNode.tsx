import { TechnologyMark } from "../technologies/Icon";
import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { FileNode } from "@/core/contracts/types";
import { CATEGORY_VISUAL_META } from "@/shared/ui/IconMeta";

export interface FileGraphNodeData extends Record<string, unknown> {
  file: FileNode;
  isSelected: boolean;
  neighborRole: "incoming" | "outgoing" | "both" | null;
  pathStepIndex: number | null;
  isDimmed: boolean;
  compact: boolean;
  outline: boolean;
  pinned: boolean;
  badge?: string;
  internal?: number;
}
export function describeNode({
  file,
  neighborRole,
  isSelected,
  pathStepIndex,
  pinned,
  badge,
  internal,
}: FileGraphNodeData) {
  const title =
    internal != null ? "GROUP" : CATEGORY_VISUAL_META[file.category].shortTag;
  const tags = [
    title,
    isSelected && "SEL",
    pinned && "PIN",
    pathStepIndex && "#" + pathStepIndex,
    neighborRole === "both"
      ? "IN+OUT"
      : neighborRole === "incoming"
        ? "IN"
        : neighborRole === "outgoing"
          ? "OUT"
          : "",
    file.metrics.inCycle
      ? "CYCLE"
      : file.metrics.isOrphanCandidate
        ? "ORPHAN?"
        : "",
    internal != null && internal + " inside",
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    tags,
    description: [
      file.path,
      tags,
      badge ?? "",
      file.metrics.fanIn + " incoming",
      file.metrics.fanOut + " outgoing",
    ].join(", "),
  };
}
export const FileGraphNode = memo(({ data }: NodeProps) => {
  return <FileCard data={data as FileGraphNodeData} />;
});
export const FileCard = memo(
  ({
    data: d,
    locked = false,
  }: {
    data: FileGraphNodeData;
    locked?: boolean;
  }) => {
    const {
      file,
      compact,
      isSelected,
      neighborRole,
      pathStepIndex,
      outline,
      isDimmed,
    } = d;
    const cat = CATEGORY_VISUAL_META[file.category],
      { tags, description } = describeNode(d);
    const accent =
      isSelected || neighborRole === "outgoing"
        ? "--accent-primary"
        : pathStepIndex || neighborRole === "incoming"
          ? "--accent-secondary"
          : file.metrics.inCycle || neighborRole === "both"
            ? "--status-warning"
            : "--border-strong";
    return (
      <div
        data-hint={description}
        data-dim={isDimmed || undefined}
        className="w-[236px] rounded-lg px-2.5 py-2 font-mono text-[var(--text-primary)] select-none"
        style={{
          background: outline
            ? "var(--bg-canvas)"
            : isDimmed
              ? "var(--bg-raised)"
              : "var(--bg-surface)",
          borderWidth: 1,
          borderStyle: file.metrics.isOrphanCandidate ? "dashed" : "solid",
          borderColor: "var(" + accent + ")",
          boxShadow:
            isSelected || pathStepIndex || outline
              ? "inset 0 0 0 1px var(" +
                accent +
                ")" +
                (isSelected ? ", 0 0 0 3px var(--accent-primary-soft)" : "")
              : undefined,
        }}
      >
        {d.badge && <span className="rg-badge">{d.badge}</span>}
        {!locked && (
          <Handle
            type="target"
            position={Position.Left}
            className="!bg-[var(--text-secondary)]"
          />
        )}
        <div className="map-tags text-[10px] flex items-center gap-1 leading-4 text-[var(--text-secondary)]">
          {d.internal == null && (
            <LanguageIcon
              id={file.language}
              fallback={
                <FontAwesomeIcon
                  icon={cat.icon}
                  style={{ color: cat.accentColorVar }}
                />
              }
            />
          )}
          {tags}
          <TechnologyMark file={file} />
        </div>
        <div className="map-filename truncate text-[length:var(--file-label)] leading-5 font-semibold">
          {file.name}
        </div>
        {!compact && (
          <>
            <div className="map-folder truncate text-xs text-[var(--text-secondary)]">
              {file.directory === "." ? "Repository root" : file.directory}
            </div>
            <div className="map-counts mt-1 border-t border-[var(--border-default)] pt-1 text-xs flex justify-between">
              <span>In {file.metrics.fanIn}</span>
              <span>Out {file.metrics.fanOut}</span>
            </div>
          </>
        )}
        {!locked && (
          <Handle
            type="source"
            position={Position.Right}
            className="!bg-[var(--text-secondary)]"
          />
        )}
      </div>
    );
  },
);
