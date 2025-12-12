"use client";

import Link from "next/link";
import { FileText, Clock } from "lucide-react";

interface PlanCardProps {
  name: string;
  mtime: string;
  size: number;
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString();
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PlanCard({ name, mtime, size }: PlanCardProps) {
  const displayName = name.replace(/\.md$/, "");

  return (
    <Link href={`/plan/${encodeURIComponent(name)}`}>
      <div className="group p-4 border border-border rounded-lg bg-card hover:border-primary/50 hover:bg-accent/50 transition-all cursor-pointer">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h3 className="font-medium truncate group-hover:text-primary transition-colors">
              {displayName}
            </h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatRelativeTime(mtime)}
              </span>
              <span>{formatBytes(size)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
