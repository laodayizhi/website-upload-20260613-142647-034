(function () {
    function rootPath() {
        return document.body.getAttribute('data-root') || './';
    }

    function normalize(text) {
        return String(text || '').toLowerCase().trim();
    }

    function setupMobileMenu() {
        var button = document.querySelector('[data-menu-toggle]');
        var menu = document.querySelector('[data-mobile-menu]');
        if (!button || !menu) {
            return;
        }
        button.addEventListener('click', function () {
            menu.classList.toggle('open');
        });
    }

    function setupHero() {
        var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
        if (!slides.length) {
            return;
        }
        var index = 0;
        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                show(i);
            });
        });
        show(0);
        window.setInterval(function () {
            show(index + 1);
        }, 5600);
    }

    function resultTemplate(item) {
        var root = rootPath();
        var title = item.title || '';
        var desc = item.desc || '';
        var meta = [item.year, item.region, item.genre].filter(Boolean).join(' · ');
        return '<a class="search-result-item" href="' + root + item.url + '">' +
            '<img src="' + root + item.cover + '" alt="' + escapeHtml(title) + '" loading="lazy">' +
            '<span><strong>' + escapeHtml(title) + '</strong><small style="display:block;color:#6b7280;margin-top:.25rem;">' + escapeHtml(meta) + '</small><em style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#6b7280;font-style:normal;margin-top:.25rem;font-size:.85rem;">' + escapeHtml(desc) + '</em></span>' +
            '</a>';
    }

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function setupSearch() {
        var inputs = Array.prototype.slice.call(document.querySelectorAll('[data-site-search]'));
        if (!inputs.length || !window.SEARCH_INDEX) {
            return;
        }
        inputs.forEach(function (input) {
            var box = input.closest('.search-box');
            var panel = box ? box.querySelector('.search-results') : null;
            if (!panel) {
                return;
            }
            input.addEventListener('input', function () {
                var q = normalize(input.value);
                if (q.length < 1) {
                    panel.classList.remove('open');
                    panel.innerHTML = '';
                    return;
                }
                var rows = window.SEARCH_INDEX.filter(function (item) {
                    return normalize(item.title + ' ' + item.desc + ' ' + item.genre + ' ' + item.region + ' ' + item.year).indexOf(q) !== -1;
                }).slice(0, 12);
                panel.innerHTML = rows.length ? rows.map(resultTemplate).join('') : '<div style="padding:1rem;color:#6b7280;">没有找到相关影片</div>';
                panel.classList.add('open');
            });
            document.addEventListener('click', function (event) {
                if (box && !box.contains(event.target)) {
                    panel.classList.remove('open');
                }
            });
        });
    }

    function setupLocalFilter() {
        var panel = document.querySelector('[data-filter-panel]');
        if (!panel) {
            return;
        }
        var cards = Array.prototype.slice.call(document.querySelectorAll('[data-movie-card]'));
        var keyword = panel.querySelector('[data-filter-keyword]');
        var year = panel.querySelector('[data-filter-year]');
        var region = panel.querySelector('[data-filter-region]');
        var type = panel.querySelector('[data-filter-type]');
        var empty = document.querySelector('[data-empty-state]');

        function currentValue(node) {
            return normalize(node && node.value);
        }

        function apply() {
            var q = currentValue(keyword);
            var y = currentValue(year);
            var r = currentValue(region);
            var t = currentValue(type);
            var count = 0;
            cards.forEach(function (card) {
                var hay = normalize(card.getAttribute('data-title') + ' ' + card.getAttribute('data-genre') + ' ' + card.getAttribute('data-tags'));
                var ok = (!q || hay.indexOf(q) !== -1) &&
                    (!y || normalize(card.getAttribute('data-year')) === y) &&
                    (!r || normalize(card.getAttribute('data-region')) === r) &&
                    (!t || normalize(card.getAttribute('data-type')) === t);
                card.style.display = ok ? '' : 'none';
                if (ok) {
                    count += 1;
                }
            });
            if (empty) {
                empty.style.display = count ? 'none' : 'block';
            }
        }

        [keyword, year, region, type].forEach(function (node) {
            if (node) {
                node.addEventListener('input', apply);
                node.addEventListener('change', apply);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        setupMobileMenu();
        setupHero();
        setupSearch();
        setupLocalFilter();
    });
})();
