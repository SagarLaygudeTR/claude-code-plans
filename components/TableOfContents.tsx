"use client";

import { useState, useCallback } from "react";
import { ChevronRight, ChevronDown, List } from "lucide-react";
import { TOCItem } from "@/lib/toc";

interface TableOfContentsProps {
  items: TOCItem[];
  activeId: string | null;
}

interface TOCItemProps {
  item: TOCItem;
  activeId: string | null;
  depth: number;
  expandedIds: Set<string>;
  toggleExpanded: (id: string) => void;
}

function TOCItemComponent({ item, activeId, depth, expandedIds, toggleExpanded }: TOCItemProps) {
  const isActive = activeId === item.id;
  const hasChildren = item.children.length > 0;
  const isExpanded = expandedIds.has(item.id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const element = document.getElementById(item.id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleExpanded(item.id);
  };

  return (
    <div>
      <div
        className={`group flex items-center gap-1 py-1.5 text-sm cursor-pointer transition-colors relative ${
          isActive
            ? "text-toc-active font-medium"
            : "text-muted-foreground hover:text-foreground"
        }`}
        style={{ paddingLeft: `${depth * 12}px` }}
      >
        {hasChildren ? (
          <button
            onClick={handleToggle}
            className="p-0.5 -ml-1 rounded hover:bg-accent transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <a
          href={`#${item.id}`}
          onClick={handleClick}
          className={`flex-1 truncate ${isActive ? "relative pl-2" : ""}`}
        >
          {isActive && (
            <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-toc-active rounded-full" />
          )}
          {item.text}
        </a>
      </div>
      {hasChildren && isExpanded && (
        <div>
          {item.children.map((child) => (
            <TOCItemComponent
              key={child.id}
              item={child}
              activeId={activeId}
              depth={depth + 1}
              expandedIds={expandedIds}
              toggleExpanded={toggleExpanded}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TableOfContents({ items, activeId }: TableOfContentsProps) {
  // Initialize all items as expanded
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const ids = new Set<string>();
    function collectIds(items: TOCItem[]) {
      for (const item of items) {
        if (item.children.length > 0) {
          ids.add(item.id);
          collectIds(item.children);
        }
      }
    }
    collectIds(items);
    return ids;
  });

  const toggleExpanded = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const collapseAll = useCallback(() => {
    setExpandedIds(new Set());
  }, []);

  const expandAll = useCallback(() => {
    const ids = new Set<string>();
    function collectIds(items: TOCItem[]) {
      for (const item of items) {
        if (item.children.length > 0) {
          ids.add(item.id);
          collectIds(item.children);
        }
      }
    }
    collectIds(items);
    setExpandedIds(ids);
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  const allExpanded = expandedIds.size > 0;

  return (
    <nav className="text-sm">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
        <div className="flex items-center gap-2 text-muted-foreground">
          <List className="w-4 h-4" />
          <span className="font-medium text-foreground">Contents</span>
        </div>
        <button
          onClick={allExpanded ? collapseAll : expandAll}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {allExpanded ? "Collapse" : "Expand"}
        </button>
      </div>
      <div className="space-y-0.5">
        {items.map((item) => (
          <TOCItemComponent
            key={item.id}
            item={item}
            activeId={activeId}
            depth={0}
            expandedIds={expandedIds}
            toggleExpanded={toggleExpanded}
          />
        ))}
      </div>
    </nav>
  );
}
