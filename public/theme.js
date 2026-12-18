(function () {
  var STORAGE_KEY = "ip-exit-observer-theme";
  var NEXT = { system: "light", light: "dark", dark: "system" };

  function getTheme() {
    try {
      var val = localStorage.getItem(STORAGE_KEY);
      return val === "light" || val === "dark" ? val : "system";
    } catch (e) {
      return "system";
    }
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === "system") root.removeAttribute("data-theme");
    else root.dataset.theme = theme;
    document.querySelectorAll(".site-report, .public-shell").forEach(function (page) {
      if (theme === "system") page.removeAttribute("data-theme");
      else page.dataset.theme = theme;
    });
  }

  var current = getTheme();
  applyTheme(current);
  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(current);
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest("#theme-toggle")) return;
    current = NEXT[current];
    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch {}
    applyTheme(current);
  });
  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY || event.key === null) {
      current = getTheme();
      applyTheme(current);
    }
  });
})();
