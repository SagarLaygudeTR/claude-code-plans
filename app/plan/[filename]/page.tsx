"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { PlanViewer } from "@/components/PlanViewer";
import { TableOfContents } from "@/components/TableOfContents";
import { Loader2, ArrowLeft, Copy, Check, List, X, RefreshCw } from "lucide-react";
import Link from "next/link";
import { extractHeadings, buildHeadingTree, getAllHeadingIds, FlatHeading } from "@/lib/toc";

export default function PlanPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const filename = decodeURIComponent(params.filename as string);
  const customPath = searchParams.get("path");

  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showMobileToc, setShowMobileToc] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPlan = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      }
      const url = customPath
        ? `/api/plan?path=${encodeURIComponent(customPath)}`
        : `/api/plan?filename=${encodeURIComponent(filename)}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Plan not found");
      }
      const data = await response.json();
      setContent(data.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load plan");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customPath, filename]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  // Extract headings and build TOC tree
  const headings = useMemo((): FlatHeading[] => {
    if (!content) return [];
    return extractHeadings(content);
  }, [content]);

  const tocItems = useMemo(() => {
    return buildHeadingTree(headings);
  }, [headings]);

  const allHeadingIds = useMemo(() => {
    return getAllHeadingIds(tocItems);
  }, [tocItems]);

  // Scroll-based active heading tracking (more reliable than IntersectionObserver)
  useEffect(() => {
    if (allHeadingIds.length === 0) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const offset = 100; // Account for sticky header height

      // Find the last heading that's above the current scroll position
      let activeHeading = allHeadingIds[0];

      for (const id of allHeadingIds) {
        const element = document.getElementById(id);
        if (element) {
          const rect = element.getBoundingClientRect();
          const elementTop = rect.top + window.scrollY;

          if (elementTop <= scrollY + offset) {
            activeHeading = id;
          } else {
            break; // This heading is below viewport top, stop here
          }
        }
      }

      setActiveId(activeHeading);
    };

    // Calculate on mount
    handleScroll();

    // Throttle with requestAnimationFrame for performance
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [allHeadingIds]);

  const handleCopyPath = useCallback(async () => {
    const path = customPath || `~/.claude/plans/${filename}`;
    await navigator.clipboard.writeText(path);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [customPath, filename]);

  const handleRefresh = useCallback(() => {
    fetchPlan(true);
  }, [fetchPlan]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">{error}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to plans
        </Link>
      </div>
    );
  }

  const displayName = filename.replace(/\.md$/, "");
  const planPath = customPath || `~/.claude/plans/${filename}`;

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/"
            className="p-2 -ml-2 rounded-lg hover:bg-accent transition-colors flex-shrink-0"
            title="Back to plans"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold truncate">{displayName}</h1>
            <p className="text-xs text-muted-foreground truncate">{planPath}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Mobile TOC toggle */}
          {tocItems.length > 0 && (
            <button
              onClick={() => setShowMobileToc(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-accent transition-colors"
              title="Show contents"
            >
              <List className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={handleCopyPath}
            className="p-2 rounded-lg hover:bg-accent transition-colors flex-shrink-0"
            title="Copy path"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-lg hover:bg-accent transition-colors flex-shrink-0 disabled:opacity-50"
            title="Refresh document"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="flex gap-8">
        {/* Desktop TOC Sidebar */}
        {tocItems.length > 0 && (
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-4">
              <TableOfContents items={tocItems} activeId={activeId} />
            </div>
          </aside>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="border border-border rounded-lg p-8 bg-card">
            {content && <PlanViewer content={content} />}
          </div>
        </div>
      </div>

      {/* Mobile TOC Overlay */}
      {showMobileToc && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowMobileToc(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-background border-r border-border p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold">Contents</span>
              <button
                onClick={() => setShowMobileToc(false)}
                className="p-1 rounded hover:bg-accent"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <TableOfContents items={tocItems} activeId={activeId} />
          </div>
        </div>
      )}
    </div>
  );
}
