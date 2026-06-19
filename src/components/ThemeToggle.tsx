"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
  }, []);

  function toggle() {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("vp-theme", next ? "light" : "dark");
    } catch {}
  }

  return (
    <button
      onClick={toggle}
      className="btn-subtle w-full"
      title="Cambiar tema"
      aria-label="Cambiar tema"
    >
      {light ? "🌙 Modo oscuro" : "☀️ Modo claro"}
    </button>
  );
}
