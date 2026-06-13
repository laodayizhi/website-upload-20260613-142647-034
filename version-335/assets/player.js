(function () {
  "use strict";

  window.setupMoviePlayer = function (source) {
    var video = document.getElementById("movie-player");
    var trigger = document.getElementById("play-trigger");
    var cover = document.querySelector("[data-player-cover]");
    var loaded = false;
    var hls = null;

    if (!video || !source) {
      return;
    }

    function loadVideo() {
      if (loaded) {
        return;
      }
      loaded = true;
      var nativeHls = video.canPlayType("application/vnd.apple.mpegurl") || video.canPlayType("application/x-mpegURL");
      if (nativeHls) {
        video.src = source;
      } else if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90
        });
        hls.loadSource(source);
        hls.attachMedia(video);
      } else {
        video.src = source;
      }
    }

    function playMovie(event) {
      if (event) {
        event.preventDefault();
      }
      loadVideo();
      if (cover) {
        cover.classList.add("is-hidden");
      }
      var result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(function () {
          if (cover) {
            cover.classList.remove("is-hidden");
          }
        });
      }
    }

    if (trigger) {
      trigger.addEventListener("click", playMovie);
    }

    if (cover && cover !== trigger) {
      cover.addEventListener("click", playMovie);
    }

    video.addEventListener("click", function () {
      if (!loaded) {
        playMovie();
      }
    });

    video.addEventListener("play", function () {
      if (cover) {
        cover.classList.add("is-hidden");
      }
    });

    window.addEventListener("beforeunload", function () {
      if (hls) {
        hls.destroy();
      }
    });
  };
})();
