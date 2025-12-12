import { readdir, stat, readFile, realpath } from "fs/promises";
import { join, resolve, normalize } from "path";
import { homedir } from "os";

export interface PlanInfo {
  name: string;
  mtime: string;
  size: number;
}

/**
 * Validates that a path is safe to read:
 * - Must be a .md file
 * - Must be within ~/.claude/ directory (after resolving symlinks)
 */
export async function isValidPlanPath(path: string): Promise<boolean> {
  const expandedPath = expandPath(path);
  const normalizedPath = normalize(expandedPath);

  // Must be a markdown file
  if (!normalizedPath.endsWith(".md")) {
    return false;
  }

  // Get the allowed base directory
  const claudeDir = join(homedir(), ".claude");

  try {
    // Resolve to real path to prevent symlink attacks
    const realFilePath = await realpath(normalizedPath);
    const realClaudeDir = await realpath(claudeDir);

    // Must be within ~/.claude/ directory
    return realFilePath.startsWith(realClaudeDir + "/");
  } catch {
    // File doesn't exist yet or can't be resolved
    // Fall back to checking the normalized path
    return normalizedPath.startsWith(claudeDir + "/");
  }
}

export function expandPath(path: string): string {
  if (path.startsWith("~")) {
    return join(homedir(), path.slice(1));
  }
  return path;
}

export function getPlansDirectory(): string {
  return join(homedir(), ".claude", "plans");
}

export async function listPlans(): Promise<PlanInfo[]> {
  const plansDir = getPlansDirectory();

  try {
    const files = await readdir(plansDir);
    const mdFiles = files.filter((f) => f.endsWith(".md"));

    const plans = await Promise.all(
      mdFiles.map(async (name) => {
        const filePath = join(plansDir, name);
        const stats = await stat(filePath);
        return {
          name,
          mtime: stats.mtime.toISOString(),
          size: stats.size,
        };
      })
    );

    // Sort by mtime descending (newest first)
    plans.sort((a, b) => new Date(b.mtime).getTime() - new Date(a.mtime).getTime());

    return plans;
  } catch {
    return [];
  }
}

export async function readPlan(path: string): Promise<{ content: string; name: string } | null> {
  const expandedPath = expandPath(path);

  try {
    const content = await readFile(expandedPath, "utf-8");
    const name = expandedPath.split("/").pop() || "";
    return { content, name };
  } catch {
    return null;
  }
}
