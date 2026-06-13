(function () {
  var mobileButton = document.querySelector(".mobile-toggle");
  var mobileNav = document.querySelector(".mobile-nav");
  if (mobileButton && mobileNav) {
    mobileButton.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("is-open");
      mobileButton.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var carousel = document.querySelector("[data-hero-carousel]");
  if (carousel) {
    var slides = Array.prototype.slice.call(
      carousel.querySelectorAll("[data-hero-slide]"),
    );
    var dots = Array.prototype.slice.call(
      carousel.querySelectorAll("[data-hero-dot]"),
    );
    var prev = carousel.querySelector("[data-hero-prev]");
    var next = carousel.querySelector("[data-hero-next]");
    var index = 0;
    var timer = null;

    function showSlide(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === index);
      });
    }

    function start() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        showSlide(index + 1);
      }, 5200);
    }

    if (prev) {
      prev.addEventListener("click", function () {
        showSlide(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        showSlide(index + 1);
        start();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        showSlide(Number(dot.getAttribute("data-hero-dot")) || 0);
        start();
      });
    });

    showSlide(0);
    start();
  }

  document.querySelectorAll("[data-filter-scope]").forEach(function (scope) {
    var input = scope.querySelector(".js-filter-input");
    var typeFilter = scope.querySelector(".js-type-filter");
    var yearFilter = scope.querySelector(".js-year-filter");
    var sortFilter = scope.querySelector(".js-sort-filter");
    var grid = scope.querySelector(".js-card-grid");
    var cards = grid
      ? Array.prototype.slice.call(grid.querySelectorAll("[data-movie-card]"))
      : [];
    var activeGenre = "";

    function normalize(value) {
      return String(value || "")
        .trim()
        .toLowerCase();
    }

    function applyFilter() {
      var query = normalize(input ? input.value : "");
      var typeValue = normalize(typeFilter ? typeFilter.value : "");
      var yearValue = normalize(yearFilter ? yearFilter.value : "");
      var genreValue = normalize(activeGenre);

      cards.forEach(function (card) {
        var haystack = normalize(
          [
            card.getAttribute("data-title"),
            card.getAttribute("data-genre"),
            card.getAttribute("data-region"),
            card.getAttribute("data-type"),
            card.getAttribute("data-year"),
          ].join(" "),
        );
        var matched = true;
        if (query && haystack.indexOf(query) === -1) {
          matched = false;
        }
        if (
          typeValue &&
          normalize(card.getAttribute("data-type")) !== typeValue
        ) {
          matched = false;
        }
        if (
          yearValue &&
          normalize(card.getAttribute("data-year")) !== yearValue
        ) {
          matched = false;
        }
        if (genreValue && haystack.indexOf(genreValue) === -1) {
          matched = false;
        }
        card.classList.toggle("is-filtered-out", !matched);
      });
    }

    function applySort() {
      if (!grid || !sortFilter) {
        return;
      }
      var value = sortFilter.value;
      var sorted = cards.slice();
      if (value === "score") {
        sorted.sort(function (a, b) {
          return (
            Number(b.getAttribute("data-score")) -
            Number(a.getAttribute("data-score"))
          );
        });
      } else if (value === "views") {
        sorted.sort(function (a, b) {
          return (
            Number(b.getAttribute("data-views")) -
            Number(a.getAttribute("data-views"))
          );
        });
      } else if (value === "year") {
        sorted.sort(function (a, b) {
          return (
            Number(b.getAttribute("data-year")) -
            Number(a.getAttribute("data-year"))
          );
        });
      } else {
        sorted = cards.slice();
      }
      sorted.forEach(function (card) {
        grid.appendChild(card);
      });
    }

    if (input) {
      input.addEventListener("input", applyFilter);
      var params = new URLSearchParams(window.location.search);
      var initialQuery = params.get("q");
      if (initialQuery) {
        input.value = initialQuery;
      }
    }

    if (typeFilter) {
      typeFilter.addEventListener("change", applyFilter);
    }

    if (yearFilter) {
      yearFilter.addEventListener("change", applyFilter);
    }

    if (sortFilter) {
      sortFilter.addEventListener("change", function () {
        applySort();
        applyFilter();
      });
    }

    scope.querySelectorAll(".js-genre-pill").forEach(function (button) {
      button.addEventListener("click", function () {
        var nextGenre = button.getAttribute("data-genre") || "";
        activeGenre = activeGenre === nextGenre ? "" : nextGenre;
        scope.querySelectorAll(".js-genre-pill").forEach(function (item) {
          item.classList.toggle(
            "is-active",
            item.getAttribute("data-genre") === activeGenre,
          );
        });
        applyFilter();
      });
    });

    applyFilter();
  });
})();
