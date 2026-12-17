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

    document.querySelectorAll("[data-open-modal]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var dialog = document.getElementById(trigger.getAttribute("data-open-modal"));
        if (!dialog) return;
        closeMenus(null); 
        dialog.showModal(); 
      });
    });

    document.querySelectorAll("dialog.modal").forEach(function (dialog) {
      dialog.querySelectorAll("[data-close-modal]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          dialog.close();
        });
      });

      dialog.addEventListener("click", function (e) {
        if (e.target === dialog) dialog.close();
      });

      dialog.addEventListener("close", function () {
        dialog.querySelectorAll("form").forEach(function (form) {
          form.reset();
        });
        dialog.querySelectorAll(".auth-errors").forEach(function (box) {
          box.hidden = true;
        });
      });
    });

    var membershipForm = document.getElementById("membership-form");
    var membershipError = document.getElementById("membership-error");

    if (membershipForm && membershipError) {
      membershipForm.addEventListener("submit", function (e) {
        e.preventDefault();

        var submit = membershipForm.querySelector("button[type='submit']");

        function showError(message) {
          membershipError.textContent = message;
          membershipError.hidden = false;
          submit.disabled = false;
        }

        membershipError.hidden = true;
        submit.disabled = true;

        fetch(membershipForm.action, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new URLSearchParams(new FormData(membershipForm)),
        })
          .then(function (res) {
            return res
              .json()
              .catch(function () {
                return {};
              })
              .then(function (data) {
                return { ok: res.ok, data: data };
              });
          })
          .then(function (result) {
            if (result.ok) {
              window.location.reload(); 
            } else {
              showError(result.data.error || "Something went wrong. Try again.");
            }
          })
          .catch(function () {
            showError("Network error. Try again.");
          });
      });
    }
  });
})();