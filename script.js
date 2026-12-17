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

const departmentSelect = document.getElementById("department");
const otherDepartmentField = document.getElementById("otherDepartmentField");
const otherDepartmentInput = document.getElementById("otherDepartment");

const resumeInput = document.getElementById("resume");
const resumeDropzone = document.getElementById("resumeDropzone");
const resumeFileName = document.getElementById("resumeFileName");
const resumeFileSub = document.getElementById("resumeFileSub");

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

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// Show/hide custom department input when "Other" is selected
departmentSelect.addEventListener("change", () => {
  const isOther = departmentSelect.value === "other";
  otherDepartmentField.hidden = !isOther;
  otherDepartmentInput.required = isOther;
  if (isOther) {
    otherDepartmentInput.focus();
  } else {
    otherDepartmentInput.value = "";
    setFieldError("otherDepartment", "");
  }
});

// Update resume dropzone display when a file is chosen
resumeInput.addEventListener("change", () => {
  const file = resumeInput.files && resumeInput.files[0];
  if (file) {
    resumeDropzone.classList.add("has-file");
    resumeFileName.textContent = file.name;
    resumeFileSub.textContent = `${formatFileSize(file.size)} — Ready to upload`;
  } else {
    resumeDropzone.classList.remove("has-file");
    resumeFileName.textContent = "Click to upload your resume";
    resumeFileSub.textContent = "PDF, DOC, or DOCX up to 10 MB";
  }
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
      id: "cgpa",
      test: (v) => {
        const trimmed = v.trim();
        if (!trimmed) return false;
        const num = Number(trimmed);
        return Number.isFinite(num) && num >= 0 && num <= 10;
      },
      msg: "Enter a valid CGPA between 0 and 10.",
    },
    {
      id: "department",
      test: (v) => v.trim().length > 0,
      msg: "Please select your department.",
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

  if (departmentSelect.value === "other") {
    const customOk = otherDepartmentInput.value.trim().length > 0;
    setFieldError("otherDepartment", customOk ? "" : "Please enter your department.");
    if (!customOk) {
      valid = false;
      if (!firstInvalid) firstInvalid = otherDepartmentInput;
    }
  } else {
    setFieldError("otherDepartment", "");
  }

  if (!resumeInput.files || resumeInput.files.length === 0) {
    setFieldError("resume", "Please upload your resume.");
    valid = false;
    if (!firstInvalid) firstInvalid = resumeInput;
  } else {
    setFieldError("resume", "");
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

  setProgress(15, 0, "Submitting registration...", "Validating candidate details");

  setTimeout(() => {
    setProgress(48, 1, "Screening profile...", "Processing CGPA and resume");
  }, 900);

  setTimeout(() => {
    setProgress(82, 2, "Finalizing submission...", "Confirming eligibility status");
  }, 1900);

  setTimeout(() => {
    setProgress(100, 3, "Registration complete!", "Opening results...");
  }, 2750);

  setTimeout(() => {
    revealAndPlayVideo();
  }, 3200);
});
