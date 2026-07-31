


/* =========================================================================
   Accessible Micro-Games — shared script.js
   =========================================================================
   This single file drives all three micro-games (counting, shapes,
   patterns). Each HTML page sets a data-game attribute on <body>
   ("counting" | "shapes" | "patterns"); init() below reads that attribute
   and starts the matching game.

   All three games share the same DOM structure so the same shared markup,
   CSS, and logic can be reused:
     #instruction  – the task text (hardcoded per page)
     #display      – shows the stars / shape / pattern sequence
     #choices      – the answer buttons
     #feedback     – an aria-live region announcing "Great job!" / "Try again!"

   Accessibility features applied consistently across all three games:
     - aria-label on #display so screen readers get a text description
       of what's shown (star count, shape name, or pattern sequence)
     - aria-label on every choice button (not just the visible glyph/number)
     - aria-live feedback region (see each HTML file) so correct/incorrect
       results are announced automatically
     - combined visual + auditory feedback (Web Audio tones) on every answer
     - :focus-visible styling in styles.css for keyboard users
   ========================================================================= */

// ---- Shared DOM references ------------------------------------------------
const displayEl = document.getElementById("display");
const choicesEl = document.getElementById("choices");
const feedbackEl = document.getElementById("feedback");

// ---- Shared shape data (used by both the Shapes and Patterns games) ------
const SHAPES = [
  { name: "circle", symbol: "●" },
  { name: "square", symbol: "■" },
  { name: "triangle", symbol: "▲" },
  { name: "diamond", symbol: "◆" },
];

// ---- Small utility: Fisher–Yates shuffle, used to randomise choices ------
function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* =========================================================================
   Shared audio feedback
   -------------------------------------------------------------------------
   Chapter 3 specifies feedback should be both visual and auditory. These
   two short Web Audio tones provide that without needing any external
   sound files. The AudioContext is created lazily (on first use) because
   some browsers block audio until the user has interacted with the page.
   ========================================================================= */
let audioCtx = null;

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
    // Fade the tone out smoothly rather than cutting it off abruptly.
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (error) {
    // If Web Audio isn't available, the game still works via visual
    // feedback alone — sound is an enhancement, not a dependency.
  }
}

function playSuccessSound() {
  // Two short ascending notes read as a small "reward" chime.
  playTone(660, 0.15);
  setTimeout(() => playTone(880, 0.2), 120);
}

function playTryAgainSound() {
  // A single gentle low tone — deliberately not harsh, since this is
  // aimed at children aged 3–5.
  playTone(220, 0.25, "triangle");
}

/* =========================================================================
   Shared feedback handling
   -------------------------------------------------------------------------
   All three games funnel through this one function so the visual style,
   the aria-live announcement, and the sound stay consistent everywhere.
   ========================================================================= */
function showFeedback(isCorrect, onCorrectDelayMs, onCorrect) {
  if (isCorrect) {
    feedbackEl.textContent = "Great job!";
    feedbackEl.className = "feedback success";
    playSuccessSound();

    // Briefly show the success message, then clear it and start a new round.
    setTimeout(() => {
      feedbackEl.textContent = "";
      onCorrect();
    }, onCorrectDelayMs);
  } else {
    feedbackEl.textContent = "Try again!";
    feedbackEl.className = "feedback try-again";
    playTryAgainSound();
  }
}

/* =========================================================================
   Game 1: Counting ("Count the Stars")
   ========================================================================= */
let targetNumber = 0;

function generateCountingRound() {
  targetNumber = Math.floor(Math.random() * 5) + 1;
  displayEl.innerHTML = "";
  displayEl.className = "display-area";
  displayEl.setAttribute(
    "aria-label",
    `${targetNumber} star${targetNumber === 1 ? "" : "s"}`
  );

  for (let i = 0; i < targetNumber; i++) {
    const star = document.createElement("span");
    star.textContent = "★";
    star.classList.add("glyph");
    star.setAttribute("aria-hidden", "true"); // decorative; count is on the parent
    displayEl.appendChild(star);
  }

  choicesEl.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.type = "button";
    btn.classList.add("choice-btn");
    btn.setAttribute("aria-label", `Choose ${i}`);
    btn.onclick = () => checkCountingAnswer(i);
    choicesEl.appendChild(btn);
  }
}

function checkCountingAnswer(value) {
  showFeedback(value === targetNumber, 1000, generateCountingRound);
}

/* =========================================================================
   Game 2: Shapes ("Match the Shape")
   -------------------------------------------------------------------------
   One shape is shown; the child taps the matching shape among a shuffled
   set of choices.
   ========================================================================= */
let targetShape = null;

function generateShapeRound() {
  targetShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];

  displayEl.innerHTML = "";
  displayEl.className = "display-area";
  displayEl.setAttribute("aria-label", targetShape.name);

  const glyph = document.createElement("span");
  glyph.textContent = targetShape.symbol;
  glyph.classList.add("glyph");
  glyph.setAttribute("aria-hidden", "true"); // decorative; name is on the parent
  displayEl.appendChild(glyph);

  // Offer all four shapes as choices, in random order, so the target
  // position isn't predictable.
  const choiceShapes = shuffleArray(SHAPES);

  choicesEl.innerHTML = "";
  choiceShapes.forEach((shape) => {
    const btn = document.createElement("button");
    btn.textContent = shape.symbol;
    btn.type = "button";
    btn.classList.add("choice-btn");
    btn.setAttribute("aria-label", `Choose ${shape.name}`);
    btn.onclick = () => checkShapeAnswer(shape.name);
    choicesEl.appendChild(btn);
  });
}

function checkShapeAnswer(shapeName) {
  showFeedback(shapeName === targetShape.name, 1000, generateShapeRound);
}

/* =========================================================================
   Game 3: Patterns ("What Comes Next?")
   -------------------------------------------------------------------------
   Builds a simple alternating two-shape pattern (A B A B A ?) and asks
   the child to tap the shape that continues it.
   ========================================================================= */
const PATTERN_LENGTH = 5; // number of visible items before the blank
let nextPatternShape = null;

function generatePatternRound() {
  // Pick two distinct shapes to alternate for this round.
  const [shapeA, shapeB] = shuffleArray(SHAPES).slice(0, 2);
  const pattern = [shapeA, shapeB];

  const sequence = [];
  for (let i = 0; i < PATTERN_LENGTH; i++) {
    sequence.push(pattern[i % 2]);
  }
  nextPatternShape = pattern[PATTERN_LENGTH % 2];

  // Render the sequence, followed by a "blank" placeholder for the answer.
  displayEl.innerHTML = "";
  displayEl.className = "display-area display-area--sequence";

  const sequenceNames = sequence.map((shape) => shape.name).join(", ");
  displayEl.setAttribute(
    "aria-label",
    `Pattern: ${sequenceNames}, then blank`
  );

  sequence.forEach((shape) => {
    const glyph = document.createElement("span");
    glyph.textContent = shape.symbol;
    glyph.classList.add("glyph");
    glyph.setAttribute("aria-hidden", "true"); // decorative; sequence is on the parent
    displayEl.appendChild(glyph);
  });

  const blank = document.createElement("span");
  blank.textContent = "?";
  blank.classList.add("pattern-blank");
  blank.setAttribute("aria-hidden", "true");
  displayEl.appendChild(blank);

  // Offer the two pattern shapes plus one distractor, shuffled.
  const distractorPool = SHAPES.filter(
    (shape) => shape.name !== shapeA.name && shape.name !== shapeB.name
  );
  const distractor = distractorPool[Math.floor(Math.random() * distractorPool.length)];
  const choiceShapes = shuffleArray([shapeA, shapeB, distractor]);

  choicesEl.innerHTML = "";
  choiceShapes.forEach((shape) => {
    const btn = document.createElement("button");
    btn.textContent = shape.symbol;
    btn.type = "button";
    btn.classList.add("choice-btn");
    btn.setAttribute("aria-label", `Choose ${shape.name}`);
    btn.onclick = () => checkPatternAnswer(shape.name);
    choicesEl.appendChild(btn);
  });
}

function checkPatternAnswer(shapeName) {
  showFeedback(shapeName === nextPatternShape.name, 1200, generatePatternRound);
}

/* =========================================================================
   Init: read data-game off <body> and start the matching game
   ========================================================================= */
function init() {
  const game = document.body.dataset.game;

  switch (game) {
    case "counting":
      generateCountingRound();
      break;
    case "shapes":
      generateShapeRound();
      break;
    case "patterns":
      generatePatternRound();
      break;
    default:
      console.warn(`Unknown data-game value: "${game}"`);
  }
}

init();