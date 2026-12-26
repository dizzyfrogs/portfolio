"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";

type Theme = "light" | "dark" | "system";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("system");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("theme") as Theme | null;
    if (stored === "light" || stored === "dark" || stored === "system") {
      setTheme(stored);
    }
  }, []);

  const applyTheme = (t: Theme) => {
    setTheme(t);
    localStorage.setItem("theme", t);
    const root = document.documentElement;
    if (t === "dark") {
      root.classList.add("dark");
    } else if (t === "light") {
      root.classList.remove("dark");
    } else {
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  };

  if (!mounted) return <div className="w-[84px] h-7" />;

  const options: { value: Theme; icon: React.ReactNode }[] = [
    { value: "light", icon: <Sun size={15} /> },
    { value: "system", icon: <Monitor size={15} /> },
    { value: "dark", icon: <Moon size={15} /> },
  ];

  return (
    <div className="flex items-center">
      {options.map(({ value, icon }) => (
        <button
          key={value}
          onClick={() => applyTheme(value)}
          className={`flex items-center justify-center w-7 h-7 ${
            theme === value ? "text-accent" : "text-muted hover:text-ink"
          }`}
          aria-label={`${value} theme`}
          aria-pressed={theme === value}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
