import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { SearchField } from "@/shared/ui/controls/SearchField";
import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import type { GraphTableProps } from "./props";
import { FileRow, LinkRow } from "./PocketRows";
import "./pocket-table.css";

const pageSize = 50;

export function PocketTable(table: GraphTableProps) {
  const { visibleNodes, visibleEdges, selectedNodeId, selectedEdgeId } = table;
  const [links, showLinks] = useState(!!selectedEdgeId);
  const [query, change] = useState("");
  const [searching, search] = useState(false);
  const [page, go] = useState(() => {
    const index = selectedEdgeId
      ? visibleEdges.findIndex((e) => e.id === selectedEdgeId)
      : visibleNodes.findIndex((n) => n.id === selectedNodeId);
    return Math.max(0, Math.floor(index / pageSize));
  });
  const files = useMemo(() => new Map(visibleNodes.map((n) => [n.id, n])), [visibleNodes]);
  const term = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (links)
      return term
        ? visibleEdges.filter(
            (e) =>
              e.source.toLowerCase().includes(term) ||
              e.target.toLowerCase().includes(term) ||
              e.kinds.some((k) => k.toLowerCase().includes(term)),
          )
        : visibleEdges;
    return term ? visibleNodes.filter((n) => n.path.toLowerCase().includes(term)) : visibleNodes;
  }, [term, links, visibleNodes, visibleEdges]);
  const count = matches.length;
  const start = Math.min(page, Math.max(0, Math.ceil(count / pageSize) - 1)) * pageSize;
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (searching) input.current?.focus({ preventScroll: true });
  }, [searching]);
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [term, start, links]);
  useLayoutEffect(() => {
    list.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, []);
  function switchMode(value: boolean) {
    if (links === value) return;
    showLinks(value);
    change("");
    go(0);
  }
  return (
    <section className="pocket-matrix" aria-label="File and relationship table">
      <div className="matrix-tools">
        {searching ? (
          <SearchField
            ref={input}
            aria-label="Filter table"
            value={query}
            placeholder={links ? "Path or link type" : "File or folder"}
            onChange={(e) => {
              change(e.target.value);
              go(0);
            }}
          />
        ) : (
          <div className="matrix-modes" role="group" aria-label="Table contents">
            <Button variant="tab" aria-pressed={!links} onClick={() => switchMode(false)}>
              Files <span>{visibleNodes.length}</span>
            </Button>
            <Button variant="tab" aria-pressed={links} onClick={() => switchMode(true)}>
              Links <span>{visibleEdges.length}</span>
            </Button>
          </div>
        )}
        <IconButton
          aria-label={searching ? "Close table filter" : "Filter table"}
          onClick={() => {
            if (searching) change("");
            go(0);
            search(!searching);
          }}
        >
          <FontAwesomeIcon icon={searching ? faXmark : faMagnifyingGlass} />
        </IconButton>
      </div>
      <ScrollArea className="matrix-scroll" ref={list}>
        {!count && (
          <p role="status">
            {term
              ? "No matches. Try a shorter search."
              : links
                ? "No connections in this view."
                : "No files in this view."}
          </p>
        )}
        <ul aria-label={links ? "Individual relationships" : "Project files"}>
          {matches.slice(start, start + pageSize).map((item) => (
            <li key={item.id}>
              {"source" in item ? (
                <LinkRow edge={item} table={table} files={files} />
              ) : (
                <FileRow file={item} table={table} />
              )}
            </li>
          ))}
        </ul>
      </ScrollArea>
      {count > pageSize && (
        <div className="matrix-page">
          <IconButton
            aria-label="Previous table page"
            disabled={!start}
            onClick={() => go(start / pageSize - 1)}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </IconButton>
          <span role="status">
            {start + 1} to {Math.min(start + pageSize, count)} of {count}
          </span>
          <IconButton
            aria-label="Next table page"
            disabled={start + pageSize >= count}
            onClick={() => go(start / pageSize + 1)}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </IconButton>
        </div>
      )}
    </section>
  );
}
