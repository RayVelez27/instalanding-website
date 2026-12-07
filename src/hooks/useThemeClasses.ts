import { useLayoutEffect } from "react";
import { useTheme } from "@/lib/theme";

/**
 * The theme is the visitor's choice (light by default; see lib/theme.ts and the
 * pre-paint script in index.html). Dark is <html class="dark agent-dark">: the
 * dark styles are written against both classes. Runs once at the app root.
 */
export function useThemeClasses() {
  const theme = useTheme();
  useLayoutEffect(() => {
    const root = document.documentElement;
    const dark = theme === "dark";
    root.classList.toggle("dark", dark);
    root.classList.toggle("agent-dark", dark);
    root.classList.remove("agent-on");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#141518" : "#ffffff");
  }, [theme]);
}
