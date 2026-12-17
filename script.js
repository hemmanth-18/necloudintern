/**
 * Candidate video filenames checked in order from this folder.
 * Rename your video to "prank.mp4" (or add its exact filename first below).
 */
const VIDEO_CANDIDATES = [
  "vidssave.com Doctor Doom Killed Thor -  Avengers Doomsday leaked footage 144P.mp4",
  "prank.mp4",
  "video.mp4",
  "prank.webm",
  "video.webm",
  "prank.mov",
  "video.mov",
  "prank.mkv",
  "video.mkv",
];

const form = document.getElementById("registrationForm");
const formView = document.getElementById("formView");
const loadingView = document.getElementById("loadingView");
const onboardingShell = document.getElementById("onboardingShell");

const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePassword");
const strengthBar = document.getElementById("strengthBar");

const loadingTitle = document.getElementById("loadingTitle");
const loadingSubtitle = document.getElementById("loadingSubtitle");
const progressTrack = document.getElementById("progressTrack");
const progressFill = document.getElementById("progressFill");
const statusSteps = Array.from(document.querySelectorAll("#statusSteps li"));

const videoStage = document.getElementById("videoStage");
const prankVideo = document.getElementById("prankVideo");
const unmutePrompt = document.getElementById("unmutePrompt");
const missingVideoNotice = document.getElementById("missingVideoNotice");
const resetBtn = document.getElementById("resetBtn");

let resolvedVideoSrc = null;
let videoUnavailable = false;
let candidateIndex = 0;

/**
 * Resolve the first playable local video file without using fetch()
 * so opening index.html directly via file:// works cleanly.
 */
function probeNextVideoCandidate() {
  if (candidateIndex >= VIDEO_CANDIDATES.length) {
    videoUnavailable = true;
    return;
  }
  const candidate = VIDEO_CANDIDATES[candidateIndex++];
  prankVideo.src = candidate;
  prankVideo.load();
}

prankVideo.addEventListener("loadeddata", () => {
  if (!resolvedVideoSrc) {
    resolvedVideoSrc = prankVideo.currentSrc || prankVideo.src;
    videoUnavailable = false;
  }
});

prankVideo.addEventListener("error", () => {
  if (!resolvedVideoSrc) {
    probeNextVideoCandidate();
  }
});

// Start resolving the local video file immediately on page load
probeNextVideoCandidate();

// Password visibility toggle
togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

// Password strength meter
passwordInput.addEventListener("input", () => {
  const val = passwordInput.value;
  let score = 0;
  if (val.length >= 6) score += 1;
  if (val.length >= 10) score += 1;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score += 1;
  if (/\d/.test(val) || /[^A-Za-z0-9]/.test(val)) score += 1;

  const widths = ["0%", "25%", "50%", "75%", "100%"];
  const colors = ["#94a3b8", "#ef4444", "#f59e0b", "#3b82f6", "#10b981"];

  strengthBar.style.width = val.length === 0 ? "0%" : widths[score];
  strengthBar.style.backgroundColor = colors[score];
});

function setFieldError(name, message) {
  const errorEl = document.querySelector(`.error-msg[data-for="${name}"]`);
  const inputEl = document.getElementById(name);
  const fieldEl = inputEl ? inputEl.closest(".field") : null;

  if (errorEl) errorEl.textContent = message || "";
  if (fieldEl) fieldEl.classList.toggle("invalid", Boolean(message));
}

function validateForm() {
  let valid = true;
  let firstInvalid = null;

  const checks = [
    {
      id: "firstName",
      test: (v) => v.trim().length > 0,
      msg: "First name is required.",
    },
    {
      id: "lastName",
      test: (v) => v.trim().length > 0,
      msg: "Last name is required.",
    },
    {
      id: "email",
      test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      msg: "Enter a valid email address.",
    },
    {
      id: "organization",
      test: (v) => v.trim().length > 0,
      msg: "Organization name is required.",
    },
    {
      id: "role",
      test: (v) => v.trim().length > 0,
      msg: "Please select your role.",
    },
    {
      id: "password",
      test: (v) => v.length >= 6,
      msg: "Password must be at least 6 characters.",
    },
  ];

  for (const check of checks) {
    const el = document.getElementById(check.id);
    const ok = check.test(el.value);
    setFieldError(check.id, ok ? "" : check.msg);
    if (!ok) {
      valid = false;
      if (!firstInvalid) firstInvalid = el;
    }
  }

  const terms = document.getElementById("terms");
  if (!terms.checked) {
    setFieldError("terms", "Please accept the terms to continue.");
    valid = false;
    if (!firstInvalid) firstInvalid = terms;
  } else {
    setFieldError("terms", "");
  }

  if (firstInvalid) firstInvalid.focus();
  return valid;
}

// Clear individual field errors as user edits
form.addEventListener("input", (e) => {
  if (e.target && e.target.id) {
    setFieldError(e.target.id, "");
  }
});

form.addEventListener("change", (e) => {
  if (e.target && e.target.id) {
    setFieldError(e.target.id, "");
  }
});

function setProgress(percent, activeStepIndex, title, subtitle) {
  progressFill.style.width = `${percent}%`;
  progressTrack.setAttribute("aria-valuenow", String(percent));
  if (title) loadingTitle.textContent = title;
  if (subtitle) loadingSubtitle.textContent = subtitle;

  statusSteps.forEach((step, idx) => {
    step.classList.toggle("done", idx < activeStepIndex);
    step.classList.toggle("active", idx === activeStepIndex);
  });
}

/**
 * Prime media playback during the submit gesture so the browser
 * allows unmuted playback once the loading animation completes.
 */
function primeMediaPlayback() {
  if (!resolvedVideoSrc) return;
  try {
    prankVideo.muted = true;
    const p = prankVideo.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        prankVideo.pause();
        prankVideo.currentTime = 0;
      }).catch(() => {});
    }
  } catch (_) {
    // Ignore priming failures; handled cleanly at reveal time
  }
}

function revealAndPlayVideo() {
  onboardingShell.hidden = true;
  videoStage.hidden = false;

  if (videoUnavailable && !resolvedVideoSrc) {
    missingVideoNotice.hidden = false;
    return;
  }

  missingVideoNotice.hidden = true;
  prankVideo.currentTime = 0;
  prankVideo.muted = false;
  prankVideo.volume = 1.0;

  // Attempt fullscreen (best-effort; full-viewport CSS covers the screen either way)
  if (videoStage.requestFullscreen) {
    videoStage.requestFullscreen().catch(() => {});
  }

  const playPromise = prankVideo.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      // Browser blocked unmuted autoplay; start muted and offer one-click unmute
      prankVideo.muted = true;
      prankVideo.play().catch(() => {});
      unmutePrompt.hidden = false;
    });
  }
}

function unmuteVideo() {
  prankVideo.muted = false;
  prankVideo.volume = 1.0;
  unmutePrompt.hidden = true;
  if (prankVideo.paused) {
    prankVideo.play().catch(() => {});
  }
}

unmutePrompt.addEventListener("click", unmuteVideo);
videoStage.addEventListener("click", () => {
  if (!unmutePrompt.hidden) {
    unmuteVideo();
  }
});

resetBtn.addEventListener("click", () => {
  missingVideoNotice.hidden = true;
  videoStage.hidden = true;
  onboardingShell.hidden = false;
  loadingView.hidden = true;
  formView.hidden = false;

  // Re-probe in case user added the video file without refreshing
  resolvedVideoSrc = null;
  videoUnavailable = false;
  candidateIndex = 0;
  probeNextVideoCandidate();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  primeMediaPlayback();

  formView.hidden = true;
  loadingView.hidden = false;

  setProgress(15, 0, "Creating your account...", "Validating registration details");

  setTimeout(() => {
    setProgress(48, 1, "Setting up workspace...", "Provisioning secure environment");
  }, 900);

  setTimeout(() => {
    setProgress(82, 2, "Finalizing setup...", "Applying account permissions");
  }, 1900);

  setTimeout(() => {
    setProgress(100, 3, "Account ready!", "Redirecting to your dashboard...");
  }, 2750);

  setTimeout(() => {
    revealAndPlayVideo();
  }, 3200);
});
