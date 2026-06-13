(function () {
  "use strict";

  function toggleMenu() {
    var panel = document.querySelector("[data-mobile-panel]");
    if (panel) {
      panel.classList.toggle("is-open");
    }
  }

  function initMenu() {
    var button = document.querySelector("[data-menu-toggle]");
    if (button) {
      button.addEventListener("click", toggleMenu);
    }
  }

  function initHero(hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
    var indicators = Array.prototype.slice.call(hero.querySelectorAll(".hero-indicator"));
    var prev = hero.querySelector("[data-hero-prev]");
    var next = hero.querySelector("[data-hero-next]");
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("active", i === index);
      });
      indicators.forEach(function (indicator, i) {
        indicator.classList.toggle("active", i === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5600);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    if (prev) {
      prev.addEventListener("click", function () {
        show(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        show(index + 1);
        start();
      });
    }

    indicators.forEach(function (indicator) {
      indicator.addEventListener("click", function () {
        show(Number(indicator.getAttribute("data-hero-index")) || 0);
        start();
      });
    });

    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initSearch(scope) {
    var input = scope.querySelector("[data-search-input]");
    var clear = scope.querySelector("[data-search-clear]");
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-movie-card]"));
    var buttons = Array.prototype.slice.call(scope.querySelectorAll("[data-filter-type]"));
    var empty = scope.querySelector("[data-empty-state]");
    var activeType = "all";

    function normalize(value) {
      return String(value || "").trim().toLowerCase();
    }

    function apply() {
      var term = normalize(input ? input.value : "");
      var visible = 0;
      cards.forEach(function (card) {
        var haystack = normalize([
          card.getAttribute("data-title"),
          card.getAttribute("data-year"),
          card.getAttribute("data-type"),
          card.getAttribute("data-tags")
        ].join(" "));
        var type = card.getAttribute("data-type") || "";
        var matchText = !term || haystack.indexOf(term) !== -1;
        var matchType = activeType === "all" || type.indexOf(activeType) !== -1;
        var show = matchText && matchType;
        card.classList.toggle("is-hidden", !show);
        if (show) {
          visible += 1;
        }
      });
      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    if (input) {
      input.addEventListener("input", apply);
    }

    if (clear) {
      clear.addEventListener("click", function () {
        if (input) {
          input.value = "";
        }
        activeType = "all";
        buttons.forEach(function (button) {
          button.classList.toggle("active", button.getAttribute("data-filter-type") === "all");
        });
        apply();
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        activeType = button.getAttribute("data-filter-type") || "all";
        buttons.forEach(function (item) {
          item.classList.toggle("active", item === button);
        });
        apply();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMenu();
    document.querySelectorAll("[data-hero]").forEach(initHero);
    document.querySelectorAll("[data-search-scope]").forEach(initSearch);
  });
})();
