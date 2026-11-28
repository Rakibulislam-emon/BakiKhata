"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";

export function ClientToaster() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const syncTheme = () => {
      setTheme(
        document.documentElement.classList.contains("dark") ? "dark" : "light",
      );
    };

    syncTheme();
    window.addEventListener("baki-khata-theme-change", syncTheme);
    return () =>
      window.removeEventListener("baki-khata-theme-change", syncTheme);
  }, []);

  return (
    <Toaster
      theme={theme}
      position="top-center"
      richColors
      closeButton
      expand={true}
      toastOptions={{
        style: {
          fontFamily: "'Noto Sans Bengali', sans-serif",
          borderRadius: "1rem", // rounded-2xl
          padding: "1rem",
        },
        className: "!shadow-xl !font-medium",
      }}
    />
  );
}
