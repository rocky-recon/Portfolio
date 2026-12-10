(function () {
  "use strict";

  /* ---------- Project filter ----------
     Cards stay visible when JavaScript is off. Matching uses whole class
     names (classList), so "java" no longer matches "javascript". */
  var buttons = document.querySelectorAll("#myBtnContainer [data-filter]");
  var cards = document.querySelectorAll(".filterDiv");
  var filterStatus = document.getElementById("filter-status");
  var FILTERS = ["all", "java", "js", "python", "react"];

  function applyFilter(filter, announce) {
    if (FILTERS.indexOf(filter) === -1) filter = "all";
    var shown = 0;
    cards.forEach(function (card) {
      var match = filter === "all" || card.classList.contains(filter);
      card.hidden = !match;
      if (match) shown += 1;
    });
    buttons.forEach(function (button) {
      var on = button.getAttribute("data-filter") === filter;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (announce && filterStatus) {
      filterStatus.textContent =
        "Showing " + shown + (shown === 1 ? " project" : " projects");
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.getAttribute("data-filter"), true);
    });
  });
  applyFilter("all", false);

  /* ---------- Contact form ----------
     Sends in the background so visitors stay on the page and hear the
     result. Without JavaScript the form still posts normally. Messages
     are fixed strings set with textContent, never server text. */
  var form = document.getElementById("fs-frm");
  var formStatus = document.getElementById("form-status");
  var FORM_ACTION = "https://formspree.io/f/xoqylyrv";

  if (form && formStatus && window.fetch && window.FormData) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      formStatus.classList.remove("is-error");
      formStatus.textContent = "Sending your message…";

      fetch(FORM_ACTION, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
        credentials: "omit",
        referrerPolicy: "no-referrer",
      })
        .then(function (response) {
          if (!response.ok) {
            // Formspree turned the background send down (for example, its
            // spam check is on). Fall back to a normal post through its own
            // page so the visitor's message still gets through.
            formStatus.textContent = "Taking you to the form service to finish sending…";
            HTMLFormElement.prototype.submit.call(form);
            return;
          }
          form.reset();
          formStatus.textContent = "Thanks! Your message was sent.";
        })
        .catch(function () {
          formStatus.classList.add("is-error");
          formStatus.textContent =
            "Sorry, your message didn't send. Please try again, or use the Contact link at the bottom of the page to email me.";
        })
        .then(function () {
          submit.disabled = false;
        });
    });
  }
})();
