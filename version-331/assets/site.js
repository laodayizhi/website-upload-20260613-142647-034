(function () {
    'use strict';

    function normalize(value) {
        return String(value || '').trim().toLowerCase();
    }

    function initMobileMenu() {
        var toggle = document.querySelector('[data-menu-toggle]');
        var links = document.querySelector('[data-nav-links]');

        if (!toggle || !links) {
            return;
        }

        toggle.addEventListener('click', function () {
            links.classList.toggle('is-open');
        });
    }

    function initHeroCarousel() {
        var carousel = document.querySelector('[data-hero-carousel]');

        if (!carousel) {
            return;
        }

        var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-dot]'));
        var prev = carousel.querySelector('[data-hero-prev]');
        var next = carousel.querySelector('[data-hero-next]');
        var index = 0;
        var timer = null;

        if (!slides.length) {
            return;
        }

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;

            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === index);
            });

            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5000);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (prev) {
            prev.addEventListener('click', function () {
                show(index - 1);
                start();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                show(index + 1);
                start();
            });
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(Number(dot.getAttribute('data-hero-dot')) || 0);
                start();
            });
        });

        carousel.addEventListener('mouseenter', stop);
        carousel.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    function initFilters() {
        var panels = Array.prototype.slice.call(document.querySelectorAll('[data-filter-panel]'));

        panels.forEach(function (panel) {
            var targetId = panel.getAttribute('data-target');
            var target = document.getElementById(targetId);

            if (!target) {
                return;
            }

            var cards = Array.prototype.slice.call(target.querySelectorAll('.filter-card'));
            var search = panel.querySelector('[data-filter-search]');
            var region = panel.querySelector('[data-filter-region]');
            var type = panel.querySelector('[data-filter-type]');
            var year = panel.querySelector('[data-filter-year]');
            var count = panel.querySelector('[data-filter-count]');
            var reset = panel.querySelector('[data-filter-reset]');

            function applyFilter() {
                var query = normalize(search && search.value);
                var selectedRegion = normalize(region && region.value);
                var selectedType = normalize(type && type.value);
                var selectedYear = normalize(year && year.value);
                var visible = 0;

                cards.forEach(function (card) {
                    var haystack = normalize([
                        card.getAttribute('data-title'),
                        card.getAttribute('data-region'),
                        card.getAttribute('data-type'),
                        card.getAttribute('data-year'),
                        card.getAttribute('data-genre'),
                        card.getAttribute('data-tags')
                    ].join(' '));

                    var matchesQuery = !query || haystack.indexOf(query) !== -1;
                    var matchesRegion = !selectedRegion || normalize(card.getAttribute('data-region')) === selectedRegion;
                    var matchesType = !selectedType || normalize(card.getAttribute('data-type')) === selectedType;
                    var matchesYear = !selectedYear || normalize(card.getAttribute('data-year')) === selectedYear;
                    var isVisible = matchesQuery && matchesRegion && matchesType && matchesYear;

                    card.classList.toggle('is-hidden', !isVisible);

                    if (isVisible) {
                        visible += 1;
                    }
                });

                if (count) {
                    count.textContent = String(visible);
                }
            }

            [search, region, type, year].forEach(function (control) {
                if (control) {
                    control.addEventListener('input', applyFilter);
                    control.addEventListener('change', applyFilter);
                }
            });

            if (reset) {
                reset.addEventListener('click', function () {
                    if (search) {
                        search.value = '';
                    }
                    if (region) {
                        region.value = '';
                    }
                    if (type) {
                        type.value = '';
                    }
                    if (year) {
                        year.value = '';
                    }
                    applyFilter();
                });
            }

            var params = new URLSearchParams(window.location.search);
            var query = params.get('q');

            if (query && search) {
                search.value = query;
            }

            applyFilter();
        });
    }

    function initPlayers() {
        var videos = Array.prototype.slice.call(document.querySelectorAll('[data-hls-player]'));

        videos.forEach(function (video) {
            var source = video.getAttribute('data-src');
            var shell = video.closest('.player-shell');
            var trigger = shell ? shell.querySelector('[data-player-trigger]') : null;
            var hasLoaded = false;
            var hlsInstance = null;

            function loadSource() {
                if (!source || hasLoaded) {
                    return;
                }

                if (window.Hls && window.Hls.isSupported()) {
                    hlsInstance = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true
                    });
                    hlsInstance.loadSource(source);
                    hlsInstance.attachMedia(video);
                    hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
                        if (data && data.fatal) {
                            hlsInstance.destroy();
                            hlsInstance = null;
                            video.src = source;
                        }
                    });
                } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = source;
                } else {
                    video.src = source;
                }

                hasLoaded = true;
            }

            function playVideo() {
                loadSource();

                if (shell) {
                    shell.classList.add('is-playing');
                }

                var playPromise = video.play();

                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(function () {
                        video.controls = true;
                    });
                }
            }

            if (trigger) {
                trigger.addEventListener('click', playVideo);
            }

            video.addEventListener('play', function () {
                if (shell) {
                    shell.classList.add('is-playing');
                }
            });

            video.addEventListener('pause', function () {
                if (shell && video.currentTime === 0) {
                    shell.classList.remove('is-playing');
                }
            });

            video.addEventListener('click', function () {
                if (!hasLoaded) {
                    playVideo();
                }
            });

            window.addEventListener('beforeunload', function () {
                if (hlsInstance) {
                    hlsInstance.destroy();
                    hlsInstance = null;
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initMobileMenu();
        initHeroCarousel();
        initFilters();
        initPlayers();
    });
})();
