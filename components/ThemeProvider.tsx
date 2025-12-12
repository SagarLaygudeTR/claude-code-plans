"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

export type Mode = "light" | "dark" | "system";
export type LightTheme = "warm" | "paper";
export type DarkTheme = "monokai" | "night";

export interface ThemeConfig {
  id: string;
  name: string;
  colors: {
    background: string;
    foreground: string;
    accent: string;
  };
}

export const lightThemes: Record<LightTheme, ThemeConfig> = {
  warm: {
    id: "warm",
    name: "Warm",
    colors: {
      background: "#faf8f5",
      foreground: "#3d3229",
      accent: "#d97706",
    },
  },
  paper: {
    id: "paper",
    name: "Paper",
    colors: {
      background: "#ffffff",
      foreground: "#1f2937",
      accent: "#3b82f6",
    },
  },
};

export const darkThemes: Record<DarkTheme, ThemeConfig> = {
  monokai: {
    id: "monokai",
    name: "Monokai",
    colors: {
      background: "#272822",
      foreground: "#f8f8f2",
      accent: "#a6e22e",
    },
  },
  night: {
    id: "night",
    name: "Night",
    colors: {
      background: "#0d1117",
      foreground: "#c9d1d9",
      accent: "#58a6ff",
    },
  },
};

interface ThemeContextType {
  mode: Mode;
  setMode: (mode: Mode) => void;
  lightTheme: LightTheme;
  setLightTheme: (theme: LightTheme) => void;
  darkTheme: DarkTheme;
  setDarkTheme: (theme: DarkTheme) => void;
  resolvedMode: "light" | "dark";
  currentTheme: string;
  setTheme: (theme: LightTheme | DarkTheme, type: "light" | "dark") => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("system");
  const [lightTheme, setLightThemeState] = useState<LightTheme>("warm");
  const [darkTheme, setDarkThemeState] = useState<DarkTheme>("monokai");
  const [resolvedMode, setResolvedMode] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    setMounted(true);
    const storedMode = localStorage.getItem("theme-mode") as Mode | null;
    const storedLightTheme = localStorage.getItem("theme-light") as LightTheme | null;
    const storedDarkTheme = localStorage.getItem("theme-dark") as DarkTheme | null;

    if (storedMode) setModeState(storedMode);
    if (storedLightTheme) setLightThemeState(storedLightTheme);
    if (storedDarkTheme) setDarkThemeState(storedDarkTheme);
  }, []);

  // Apply theme to document
  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;

    const applyTheme = (isDark: boolean) => {
      const resolved = isDark ? "dark" : "light";
      setResolvedMode(resolved);

      // Apply the correct theme based on resolved mode
      const themeName = isDark ? darkTheme : lightTheme;
      root.setAttribute("data-theme", themeName);
    };

    if (mode === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      applyTheme(mediaQuery.matches);

      const handler = (e: MediaQueryListEvent) => applyTheme(e.matches);
      mediaQuery.addEventListener("change", handler);
      return () => mediaQuery.removeEventListener("change", handler);
    } else {
      applyTheme(mode === "dark");
    }
  }, [mode, lightTheme, darkTheme, mounted]);

  const setMode = useCallback((newMode: Mode) => {
    setModeState(newMode);
    localStorage.setItem("theme-mode", newMode);
  }, []);

  const setLightTheme = useCallback((theme: LightTheme) => {
    setLightThemeState(theme);
    localStorage.setItem("theme-light", theme);
  }, []);

  const setDarkTheme = useCallback((theme: DarkTheme) => {
    setDarkThemeState(theme);
    localStorage.setItem("theme-dark", theme);
  }, []);

  // Set theme and switch to appropriate mode
  const setTheme = useCallback((theme: LightTheme | DarkTheme, type: "light" | "dark") => {
    if (type === "light") {
      setLightThemeState(theme as LightTheme);
      localStorage.setItem("theme-light", theme);
    } else {
      setDarkThemeState(theme as DarkTheme);
      localStorage.setItem("theme-dark", theme);
    }
    // Switch to the appropriate mode (not system)
    setModeState(type);
    localStorage.setItem("theme-mode", type);
  }, []);

  const currentTheme = resolvedMode === "dark" ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        lightTheme,
        setLightTheme,
        darkTheme,
        setDarkTheme,
        resolvedMode,
        currentTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
