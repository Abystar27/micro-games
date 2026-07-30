const starsContainer = document.getElementById("stars");
const choicesContainer = document.getElementById("choices");
const feedback = document.getElementById("feedback");

let targetNumber = 0;
let audioCtx = null;

// Web Audio is created lazily, on the first user tap, so browsers
// that block autoplay before interaction don't throw errors.
function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

function playTone(frequency, duration, type = "sine") {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (error) {
    // If audio is unavailable, the game still works via visual feedback alone.
  }
}

function playSuccessSound() {
  playTone(660, 0.15);
  setTimeout(() => playTone(880, 0.2), 120);
}

function playTryAgainSound() {
  playTone(220, 0.25, "triangle");
}

function generateStars() {
  targetNumber = Math.floor(Math.random() * 5) + 1;
  starsContainer.innerHTML = "";
  starsContainer.setAttribute(
    "aria-label",
    `${targetNumber} star${targetNumber === 1 ? "" : "s"}`
  );

  for (let i = 0; i < targetNumber; i++) {
    const star = document.createElement("span");
    star.textContent = "★";
    star.classList.add("star");
    star.setAttribute("aria-hidden", "true"); // decorative; count is on the parent
    starsContainer.appendChild(star);
  }
}

function generateChoices() {
  choicesContainer.innerHTML = "";

  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.classList.add("choice-btn");
    btn.setAttribute("aria-label", `Choose ${i}`);
    btn.type = "button";

    btn.onclick = () => checkAnswer(i);

    choicesContainer.appendChild(btn);
  }
}

function checkAnswer(value) {
  if (value === targetNumber) {
    feedback.textContent = "Great job!";
    feedback.className = "feedback success";
    playSuccessSound();

    setTimeout(() => {
      feedback.textContent = "";
      generateStars();
    }, 1000);
  } else {
    feedback.textContent = "Try again!";
    feedback.className = "feedback try-again";
    playTryAgainSound();
  }
}

generateStars();
generateChoices();