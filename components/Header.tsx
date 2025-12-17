"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, ArrowRight, Home } from "lucide-react";
import { ThemeSelector } from "./ThemeSelector";
import Link from "next/link";

export function Header() {
  const [path, setPath] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!path.trim()) return;

    setLoading(true);
    try {
      // Extract filename from path
      const filename = path.trim().split("/").pop() || "";
      if (filename.endsWith(".md")) {
        // Navigate to the plan viewer with the full path
        const encodedPath = encodeURIComponent(path.trim());
        router.push(`/plan/${encodeURIComponent(filename)}?path=${encodedPath}`);
      }
    } finally {
      setLoading(false);
      setPath("");
    }
  };

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div className="container mx-auto px-4 pl-20 h-14 flex items-center justify-between gap-4">
        <div
          className="flex items-center gap-4 flex-1"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <FileText className="w-5 h-5" />
            <span className="font-semibold hidden sm:inline">Claude Code Plans</span>
          </Link>

          <form onSubmit={handleSubmit} className="flex-1 max-w-xl flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                placeholder="Paste plan path: ~/.claude/plans/example.md"
                className="w-full px-3 py-1.5 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-muted-foreground"
              />
            </div>
            <button
              type="submit"
              disabled={!path.trim() || loading}
              className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div
          className="flex items-center gap-2"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <Link
            href="/"
            className="p-2 rounded-lg hover:bg-accent transition-colors"
            title="Home"
          >
            <Home className="w-5 h-5" />
          </Link>
          <ThemeSelector />
        </div>
      </div>
    </header>
  );
}
