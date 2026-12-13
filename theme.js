const TTTTheme = (() => {
  "use strict";

  const storageKey = "ttt-theme";
  const themeKeys = [storageKey, "tipografi-archive-theme", "tipografi-index-theme"];
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;

  function isTheme(value) {
    return value === "dark" || value === "light";
  }

  function readPreference() {
    const queryTheme = new URLSearchParams(window.location.search).get("theme");
    if (isTheme(queryTheme)) return queryTheme;

    try {
      for (const key of themeKeys) {
        const savedTheme = localStorage.getItem(key);
        if (isTheme(savedTheme)) return savedTheme;
      }
    } catch (_) {
      // Storage may be disabled.
    }
    return null;
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#121212" : "#F7F8F5";
  }

  function init() {
    let preference = readPreference();
    applyTheme(preference || (systemTheme.matches ? "dark" : "light"));

    document.addEventListener("DOMContentLoaded", () => {
      const button = document.getElementById("theme-toggle");

      function syncButton() {
        const isDark = root.dataset.theme === "dark";
        const label = window.TTTI18N.t(isDark ? "theme.toLight" : "theme.toDark", root.lang);
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("aria-label", label);
        button.title = label;
      }

      button.addEventListener("click", () => {
        preference = root.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(preference);
        try {
          localStorage.setItem(storageKey, preference);
        } catch (_) {
          // The new preference still applies to this page.
        }

        const url = new URL(window.location.href);
        if (url.searchParams.has("theme")) {
          url.searchParams.delete("theme");
          window.history.replaceState(window.history.state, "", url);
        }
        syncButton();
      });

      systemTheme.addEventListener?.("change", (event) => {
        if (preference) return;
        applyTheme(event.matches ? "dark" : "light");
        syncButton();
      });

      window.addEventListener("ttti:languagechange", syncButton);
      syncButton();
    });
  }

  return { init };
})();
