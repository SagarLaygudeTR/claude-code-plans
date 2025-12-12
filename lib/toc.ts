import GithubSlugger from 'github-slugger';

export interface TOCItem {
  id: string;
  text: string;
  level: number;
  children: TOCItem[];
}

export interface FlatHeading {
  id: string;
  text: string;
  level: number;
}

/**
 * Remove fenced code blocks and inline code from markdown
 * This prevents false positives from "# comments" inside code
 */
function removeCodeBlocks(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/gm, '')  // fenced code blocks
    .replace(/`[^`\n]+`/g, '');        // inline code (single line)
}

/**
 * Strip markdown formatting to get plain text
 * This ensures slugs match what react-markdown renders
 */
function stripMarkdownFormatting(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // [text](url) → text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1') // ![alt](url) → alt
    .replace(/\*\*([^*]+)\*\*/g, '$1')        // **bold** → bold
    .replace(/\*([^*]+)\*/g, '$1')            // *italic* → italic
    .replace(/__([^_]+)__/g, '$1')            // __bold__ → bold
    .replace(/_([^_]+)_/g, '$1')              // _italic_ → italic
    .replace(/`([^`]+)`/g, '$1')              // `code` → code
    .replace(/~~([^~]+)~~/g, '$1')            // ~~strike~~ → strike
    .trim();
}

/**
 * Extract headings from markdown content using GithubSlugger
 * Handles ATX headings (# style) and Setext headings (underline style)
 */
export function extractHeadings(markdown: string): FlatHeading[] {
  const slugger = new GithubSlugger();
  const headings: FlatHeading[] = [];
  const cleaned = removeCodeBlocks(markdown);
  const lines = cleaned.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const nextLine = lines[i + 1] || '';

    // ATX heading: # Heading, ## Heading, etc.
    const atxMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (atxMatch) {
      const level = atxMatch[1].length;
      const text = stripMarkdownFormatting(atxMatch[2].trim());
      headings.push({ id: slugger.slug(text), text, level });
      continue;
    }

    // Setext h1: text followed by === (any number of =)
    if (nextLine.match(/^=+\s*$/) && line.trim() && !line.startsWith('#')) {
      const text = stripMarkdownFormatting(line.trim());
      headings.push({ id: slugger.slug(text), text, level: 1 });
      i++; // skip the === line
      continue;
    }

    // Setext h2: text followed by --- (at least 2 dashes to avoid confusion with hr)
    if (nextLine.match(/^-{2,}\s*$/) && line.trim() && !line.startsWith('#') && !line.startsWith('-')) {
      const text = stripMarkdownFormatting(line.trim());
      headings.push({ id: slugger.slug(text), text, level: 2 });
      i++; // skip the --- line
      continue;
    }
  }

  return headings;
}

/**
 * Build a nested tree structure from flat headings
 */
export function buildHeadingTree(headings: FlatHeading[]): TOCItem[] {
  const root: TOCItem[] = [];
  const stack: { item: TOCItem; level: number }[] = [];

  for (const heading of headings) {
    const item: TOCItem = {
      id: heading.id,
      text: heading.text,
      level: heading.level,
      children: [],
    };

    // Pop items from stack until we find a parent with lower level
    while (stack.length > 0 && stack[stack.length - 1].level >= heading.level) {
      stack.pop();
    }

    if (stack.length === 0) {
      // No parent, add to root
      root.push(item);
    } else {
      // Add as child of last item in stack
      stack[stack.length - 1].item.children.push(item);
    }

    // Push current item to stack
    stack.push({ item, level: heading.level });
  }

  return root;
}

/**
 * Get all heading IDs in flat order (for scroll tracking)
 */
export function getAllHeadingIds(items: TOCItem[]): string[] {
  const ids: string[] = [];

  function traverse(items: TOCItem[]) {
    for (const item of items) {
      ids.push(item.id);
      if (item.children.length > 0) {
        traverse(item.children);
      }
    }
  }

  traverse(items);
  return ids;
}
