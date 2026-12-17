(function () {
  var root = document.documentElement;

  var saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {}

  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));

  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try {
          localStorage.setItem("theme", next);
        } catch (e) {}
      });
    }

    function closeMenus(except) {
      document.querySelectorAll("details.menu[open]").forEach(function (menu) {
        if (!except || !menu.contains(except)) menu.removeAttribute("open");
      });
    }

    document.addEventListener("click", function (e) {
      closeMenus(e.target);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenus(null);
    });
  });
})();