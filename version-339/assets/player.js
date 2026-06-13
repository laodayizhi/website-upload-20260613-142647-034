import { H as Hls } from "./hls.js";

function setupPlayer(wrapper) {
    var video = wrapper.querySelector("video");
    var start = wrapper.querySelector(".player-start");
    var videoUrl = wrapper.getAttribute("data-video-url");
    var loaded = false;
    var hls = null;

    function load() {
        if (!video || !videoUrl || loaded) {
            return Promise.resolve();
        }
        loaded = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = videoUrl;
            wrapper.classList.add("is-ready");
            return Promise.resolve();
        }
        if (Hls && Hls.isSupported()) {
            hls = new Hls({
                enableWorker: true,
                lowLatencyMode: true
            });
            hls.loadSource(videoUrl);
            hls.attachMedia(video);
            wrapper.classList.add("is-ready");
            return Promise.resolve();
        }
        video.src = videoUrl;
        wrapper.classList.add("is-ready");
        return Promise.resolve();
    }

    function play() {
        load().then(function () {
            var attempt = video.play();
            if (attempt && typeof attempt.catch === "function") {
                attempt.catch(function () {});
            }
        });
    }

    if (start) {
        start.addEventListener("click", play);
    }
    video.addEventListener("play", function () {
        wrapper.classList.add("is-ready");
    });
    window.addEventListener("pagehide", function () {
        if (hls) {
            hls.destroy();
            hls = null;
        }
    });
}

document.querySelectorAll(".js-video-player").forEach(setupPlayer);
