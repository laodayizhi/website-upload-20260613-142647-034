(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function setupMobileMenu() {
        var toggle = document.querySelector(".mobile-toggle");
        var nav = document.querySelector(".mobile-nav");
        if (!toggle || !nav) {
            return;
        }
        toggle.addEventListener("click", function () {
            var open = nav.classList.toggle("open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.textContent = open ? "×" : "☰";
        });
    }

    function setupHero() {
        var hero = document.querySelector("[data-hero]");
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
        var prev = hero.querySelector(".hero-prev");
        var next = hero.querySelector(".hero-next");
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("active", slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("active", dotIndex === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener("click", function () {
                show(dotIndex);
                start();
            });
        });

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

        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function setupFilterGrid() {
        var input = document.querySelector("[data-filter-input]");
        var grid = document.querySelector("[data-filter-grid]");
        var sort = document.querySelector("[data-sort-select]");
        if (!grid) {
            return;
        }
        var cards = Array.prototype.slice.call(grid.querySelectorAll(".movie-card"));

        function applyFilter() {
            var keyword = input ? input.value.trim().toLowerCase() : "";
            cards.forEach(function (card) {
                var text = [
                    card.getAttribute("data-title"),
                    card.getAttribute("data-genre"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-year")
                ].join(" ").toLowerCase();
                card.classList.toggle("hidden-card", keyword && text.indexOf(keyword) === -1);
            });
        }

        function applySort() {
            if (!sort) {
                return;
            }
            var value = sort.value;
            if (value === "default") {
                cards.sort(function (a, b) {
                    return cards.indexOf(a) - cards.indexOf(b);
                });
            } else {
                cards.sort(function (a, b) {
                    return Number(b.getAttribute("data-" + value) || 0) - Number(a.getAttribute("data-" + value) || 0);
                });
            }
            cards.forEach(function (card) {
                grid.appendChild(card);
            });
            applyFilter();
        }

        if (input) {
            input.addEventListener("input", applyFilter);
        }
        if (sort) {
            sort.addEventListener("change", applySort);
        }
    }

    function setupSearchPage() {
        var input = document.getElementById("siteSearchInput");
        var channel = document.getElementById("siteSearchChannel");
        var button = document.getElementById("siteSearchButton");
        var results = document.getElementById("siteSearchResults");
        var list = window.MovieSearchIndex || [];
        if (!input || !button || !results || !list.length) {
            return;
        }

        function escapeHtml(value) {
            return String(value).replace(/[&<>"']/g, function (char) {
                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    "\"": "&quot;",
                    "'": "&#39;"
                }[char];
            });
        }

        function render(items) {
            if (!items.length) {
                results.innerHTML = '<div class="search-empty">没有匹配内容</div>';
                return;
            }
            results.innerHTML = items.slice(0, 72).map(function (movie) {
                return '<article class="movie-card">' +
                    '<a class="movie-cover" href="./' + movie.url + '" aria-label="' + escapeHtml(movie.title) + '">' +
                        '<img src="' + movie.poster + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
                        '<span class="movie-score">' + movie.score + '</span>' +
                        '<span class="movie-play">▶</span>' +
                    '</a>' +
                    '<div class="movie-body">' +
                        '<div class="movie-meta-line"><span>' + escapeHtml(movie.year) + '</span><span>' + escapeHtml(movie.region) + '</span><span>' + escapeHtml(movie.type) + '</span></div>' +
                        '<h3><a href="./' + movie.url + '">' + escapeHtml(movie.title) + '</a></h3>' +
                        '<p>' + escapeHtml(movie.description) + '</p>' +
                        '<div class="tag-row"><span>' + escapeHtml(movie.genre) + '</span></div>' +
                    '</div>' +
                '</article>';
            }).join("");
        }

        function run() {
            var keyword = input.value.trim().toLowerCase();
            var selectedChannel = channel ? channel.value : "";
            var filtered = list.filter(function (movie) {
                var inChannel = !selectedChannel || movie.channel === selectedChannel;
                var text = [movie.title, movie.genre, movie.region, movie.year, movie.type, movie.tags].join(" ").toLowerCase();
                return inChannel && (!keyword || text.indexOf(keyword) !== -1);
            });
            render(filtered);
        }

        button.addEventListener("click", run);
        input.addEventListener("input", run);
        if (channel) {
            channel.addEventListener("change", run);
        }
        render(list.slice(0, 48));
    }

    ready(function () {
        setupMobileMenu();
        setupHero();
        setupFilterGrid();
        setupSearchPage();
    });
}());
