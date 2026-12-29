    // EDIT THESE: use her name and the video filename (keep the video beside this HTML file).
    const CONFIG = {
      name: "Maahi!",
      videoSrc: "Misbah Final.mp4"
    };

    const nameElement = document.querySelector("#person-name");
    const giftButton = document.querySelector("#gift-button");
    const videoPanel = document.querySelector("#video-panel");
    const video = document.querySelector("#birthday-video");
    const videoFrame = document.querySelector("#video-frame");
    const replayButton = document.querySelector("#replay-button");
    const videoNote = document.querySelector("#video-note");
    const playPauseButton = document.querySelector("#play-pause-button");
    const muteButton = document.querySelector("#mute-button");
    const fullscreenButton = document.querySelector("#fullscreen-button");
    const seekBar = document.querySelector("#seek-bar");
    const volumeBar = document.querySelector("#volume-bar");
    const currentTimeElement = document.querySelector("#current-time");
    const durationElement = document.querySelector("#video-duration");
    let opening = false;

    nameElement.textContent = CONFIG.name;
    video.src = CONFIG.videoSrc;

    function formatTime(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
      return hours
        ? `${hours}:${minutes.toString().padStart(2, "0")}:${remainingSeconds}`
        : `${minutes}:${remainingSeconds}`;
    }

    function updatePlayButton() {
      const isPlaying = !video.paused && !video.ended;
      playPauseButton.dataset.playing = String(isPlaying);
      playPauseButton.setAttribute("aria-label", isPlaying ? "Pause video" : "Play video");
    }

    function updateMuteButton() {
      const isMuted = video.muted || video.volume === 0;
      muteButton.dataset.muted = String(isMuted);
      muteButton.setAttribute("aria-label", isMuted ? "Unmute video" : "Mute video");
    }

    function updateTimeline() {
      const duration = video.duration;
      const progress = Number.isFinite(duration) && duration > 0
        ? (video.currentTime / duration) * 100
        : 0;

      seekBar.value = String(progress);
      seekBar.style.setProperty("--range-progress", `${progress}%`);
      currentTimeElement.textContent = formatTime(video.currentTime);
      durationElement.textContent = formatTime(duration);
    }

    function showPlaybackError() {
      if (window.location.protocol === "file:") {
        videoNote.textContent = "This browser can't load the MP4 from a file page. Open the site with VS Code Live Server or another local web server.";
      } else if (video.error?.code === 4) {
        videoNote.textContent = "The video couldn't load. Check its filename, location, and MP4 format.";
      } else {
        videoNote.textContent = "Playback couldn't start. Press play to try again.";
      }
    }

    function addSparkles() {
      const symbols = ["✦", "✧", "♡", "✦", "·", "✧", "♡", "✦"];
      const colors = ["#e87991", "#bea8e3", "#f0b970", "#d782a9"];

      symbols.forEach((symbol, index) => {
        const sparkle = document.createElement("span");
        const angle = (Math.PI * 2 * index) / symbols.length;
        sparkle.className = "sparkle";
        sparkle.textContent = symbol;
        sparkle.style.left = "50%";
        sparkle.style.top = "46%";
        sparkle.style.color = colors[index % colors.length];
        sparkle.style.fontSize = `${18 + (index % 3) * 7}px`;
        sparkle.style.setProperty("--x", `${Math.cos(angle) * 125}px`);
        sparkle.style.setProperty("--y", `${Math.sin(angle) * 100}px`);
        giftButton.parentElement.appendChild(sparkle);
        window.setTimeout(() => sparkle.remove(), 800);
      });
    }

    function revealVideo() {
      if (opening) return;
      opening = true;
      giftButton.classList.add("is-opening");
      addSparkles();
      video.play().catch(showPlaybackError);
      window.setTimeout(() => {
        giftButton.hidden = true;
        videoPanel.hidden = false;
        opening = false;
      }, 520);
    }

    function resetSurprise() {
      video.pause();
      video.currentTime = 0;
      videoPanel.hidden = true;
      giftButton.hidden = false;
      giftButton.classList.remove("is-opening");
      opening = false;
    }

    giftButton.addEventListener("click", revealVideo);
    replayButton.addEventListener("click", resetSurprise);

    playPauseButton.addEventListener("click", () => {
      if (video.paused) {
        video.play().catch(showPlaybackError);
      } else {
        video.pause();
      }
    });

    video.addEventListener("error", showPlaybackError);
    video.addEventListener("play", updatePlayButton);
    video.addEventListener("pause", updatePlayButton);
    video.addEventListener("ended", updatePlayButton);
    video.addEventListener("timeupdate", updateTimeline);
    video.addEventListener("loadedmetadata", updateTimeline);

    seekBar.addEventListener("input", () => {
      if (Number.isFinite(video.duration)) {
        video.currentTime = (Number(seekBar.value) / 100) * video.duration;
      }
    });

    muteButton.addEventListener("click", () => {
      video.muted = !video.muted;
    });
    video.addEventListener("volumechange", updateMuteButton);

    volumeBar.addEventListener("input", () => {
      video.volume = Number(volumeBar.value);
      video.muted = video.volume === 0;
      volumeBar.style.setProperty("--range-progress", `${video.volume * 100}%`);
    });

    fullscreenButton.addEventListener("click", () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {
          videoNote.textContent = "Couldn't exit fullscreen.";
        });
      } else if (videoFrame.requestFullscreen) {
        videoFrame.requestFullscreen().catch(() => {
          videoNote.textContent = "Fullscreen isn't available in this browser.";
        });
      } else {
        videoNote.textContent = "Fullscreen isn't available in this browser.";
      }
    });

    document.addEventListener("fullscreenchange", () => {
      fullscreenButton.setAttribute(
        "aria-label",
        document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen"
      );
    });

    updatePlayButton();
    updateMuteButton();
    updateTimeline();
