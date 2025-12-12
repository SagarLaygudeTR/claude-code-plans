"use client";

import { useState, useRef, useEffect } from "react";
import { Palette, Sun, Moon, Monitor, Check } from "lucide-react";
import {
  useTheme,
  lightThemes,
  darkThemes,
  LightTheme,
  DarkTheme,
} from "./ThemeProvider";

type ThemeOption = {
  key: string;
  name: string;
  type: "light" | "dark";
  colors: { background: string; foreground: string; accent: string };
};

// Combine all themes into a single list
const allThemes: ThemeOption[] = [
  ...Object.entries(lightThemes).map(([key, theme]) => ({
    key,
    name: theme.name,
    type: "light" as const,
    colors: theme.colors,
  })),
  ...Object.entries(darkThemes).map(([key, theme]) => ({
    key,
    name: theme.name,
    type: "dark" as const,
    colors: theme.colors,
  })),
];

export function ThemeSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    mode,
    setMode,
    currentTheme,
    setTheme,
  } = useTheme();

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on escape
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const handleThemeSelect = (theme: ThemeOption) => {
    if (theme.type === "light") {
      setTheme(theme.key as LightTheme, "light");
    } else {
      setTheme(theme.key as DarkTheme, "dark");
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg hover:bg-accent transition-colors"
        title="Theme settings"
      >
        <Palette className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          {/* Themes grid */}
          <div className="p-3">
            <div className="text-xs font-medium text-muted-foreground mb-2">Themes</div>
            <div className="grid grid-cols-2 gap-2">
              {allThemes.map((theme) => {
                const isActive = currentTheme === theme.key;
                const TypeIcon = theme.type === "light" ? Sun : Moon;
                return (
                  <button
                    key={theme.key}
                    onClick={() => handleThemeSelect(theme)}
                    className={`relative flex flex-col items-start p-2.5 rounded-lg border transition-colors ${
                      isActive
                        ? "border-toc-active bg-accent/50"
                        : "border-border hover:border-muted-foreground hover:bg-accent/30"
                    }`}
                  >
                    {/* Color preview */}
                    <div className="flex gap-1.5 mb-2">
                      <div
                        className="w-6 h-6 rounded-md border border-border"
                        style={{ backgroundColor: theme.colors.background }}
                      />
                      <div
                        className="w-6 h-6 rounded-md border border-border"
                        style={{ backgroundColor: theme.colors.foreground }}
                      />
                      <div
                        className="w-6 h-6 rounded-md border border-border"
                        style={{ backgroundColor: theme.colors.accent }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <TypeIcon className="w-3 h-3 text-muted-foreground" />
                      <span className="text-sm font-medium">{theme.name}</span>
                    </div>
                    {isActive && (
                      <div className="absolute top-1.5 right-1.5">
                        <Check className="w-4 h-4 text-toc-active" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* System preference toggle */}
          <div className="px-3 pb-3 pt-1 border-t border-border">
            <button
              onClick={() => setMode(mode === "system" ? "light" : "system")}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-xs rounded-md transition-colors ${
                mode === "system"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-accent"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              {mode === "system" ? "Following system preference" : "Use system preference"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
