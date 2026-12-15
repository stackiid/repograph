import { type GraphFilterState } from "@/core/contracts/types";
import { ALL_RELATIONSHIP_KINDS } from "@/shared/ui/IconMeta";

export function createInitialFilterState(): GraphFilterState {
  return {
    searchQuery: "",
    selectedExtensions: [],
    selectedDirectories: [],
    enabledRelationshipKinds: [...ALL_RELATIONSHIP_KINDS],
    onlyCycles: false,
    onlyOrphans: false,
    hideIsolated: false,
    focusNodeId: null,
    focusDepth: 1,
    focusDirection: "both",
    groupBy: "folder",
    autoGroup: true,
    collapsedDirectories: [],
  };
}
