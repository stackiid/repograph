import { ViewportPortal } from "@xyflow/react";
// One non-interactive layer for containment, separate from dependency picking.
export function FolderBranches({ path }: { path: string }) {
  return path ? (
    <ViewportPortal>
      <svg aria-hidden="true" width="1" height="1" className="folder-branches">
        <path d={path} />
      </svg>
    </ViewportPortal>
  ) : null;
}
