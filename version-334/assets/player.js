(function () {
    function initMoviePlayer(videoId, sourceUrl) {
        var video = document.getElementById(videoId);
        if (!video) {
            return;
        }
        var box = video.closest('.player-box');
        var cover = box ? box.querySelector('.player-cover') : null;
        var loaded = false;
        var hls = null;

        function start() {
            if (!loaded) {
                loaded = true;
                if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = sourceUrl;
                } else if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true,
                        backBufferLength: 90
                    });
                    hls.loadSource(sourceUrl);
                    hls.attachMedia(video);
                    hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                        video.play().catch(function () {});
                    });
                    hls.on(window.Hls.Events.ERROR, function (event, data) {
                        if (!data || !data.fatal) {
                            return;
                        }
                        if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                            hls.startLoad();
                        } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                            hls.recoverMediaError();
                        } else {
                            hls.destroy();
                        }
                    });
                } else {
                    video.src = sourceUrl;
                }
            }
            if (cover) {
                cover.classList.add('hidden');
            }
            video.play().catch(function () {});
        }

        if (cover) {
            cover.addEventListener('click', start);
        }
        video.addEventListener('play', function () {
            if (cover) {
                cover.classList.add('hidden');
            }
        });
        video.addEventListener('click', function () {
            if (!loaded || video.paused) {
                start();
            }
        });
        window.addEventListener('pagehide', function () {
            if (hls) {
                hls.destroy();
            }
        });
    }

    window.initMoviePlayer = initMoviePlayer;
})();
