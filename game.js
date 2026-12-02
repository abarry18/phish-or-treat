// game.js — core game logic for Phish or Treat
// This file holds the game state and the pure functions that drive the game:
// shuffling scenarios, grading answers, tracking the score, and saving the
// high score. It contains no DOM code — rendering and event wiring come later.
// The scenario data itself lives in scenarios.js (the SCENARIOS array).

// gameState holds everything that changes as the game progresses.
// All game functions read from or write to this object.
const gameState = {
  shuffledScenarios: [],           // the 12 scenarios in a randomised order for this session
  currentRoundIndex: 0,            // which scenario we are on (0-based index into shuffledScenarios)
  score: 0,                        // number of correct answers so far
  answeredCurrentScenario: false   // prevents the player answering the same round twice
};

// shuffleScenarios returns a new array with all scenarios in a random order.
// It uses the Fisher-Yates algorithm: work from the end of a copy of the array,
// and swap each item with a randomly chosen item before it (or itself).
function shuffleScenarios(scenarios) {
  // Make a shallow copy so the original SCENARIOS array is never changed
  const shuffled = scenarios.slice();

  // Walk backwards from the last item to the second item
  for (let i = shuffled.length - 1; i > 0; i--) {
    // Pick a random index from 0 up to and including i
    const randomIndex = Math.floor(Math.random() * (i + 1));

    // Swap the item at i with the item at randomIndex
    const temp = shuffled[i];
    shuffled[i] = shuffled[randomIndex];
    shuffled[randomIndex] = temp;
  }

  return shuffled;
}

// isCorrectAnswer checks whether the player picked the right answer.
// scenario.type is either "phishing" or "legitimate".
// playerChoice is the string from the button's data-answer attribute
// ("phishing" or "legitimate").
function isCorrectAnswer(scenario, playerChoice) {
  return scenario.type === playerChoice;
}

// updateScore calculates the new score after an answer.
// If the answer was correct, the score goes up by 1.
// If wrong, the score stays the same.
// Returns the new score value (does not modify gameState directly).
function updateScore(currentScore, wasCorrect) {
  if (wasCorrect) {
    return currentScore + 1;
  }
  return currentScore;
}

// updateHighScore compares the current session's final score against
// the best score from previous sessions and returns the higher of the two.
function updateHighScore(storedHighScore, finalScore) {
  if (finalScore > storedHighScore) {
    return finalScore;
  }
  return storedHighScore;
}

// loadHighScore reads the saved best score from the browser's localStorage.
// Returns 0 if no score has been saved yet, or if storage is unavailable.
function loadHighScore() {
  try {
    const saved = localStorage.getItem("phishOrTreatHighScore");

    // getItem returns null if the key doesn't exist
    if (saved === null) {
      return 0;
    }

    // Convert the stored string to a number
    const parsed = parseInt(saved, 10);

    // parseInt returns NaN for corrupt/non-numeric values — treat those as 0
    if (isNaN(parsed)) {
      return 0;
    }

    return parsed;
  } catch (error) {
    // localStorage can be blocked in private browsing or restricted environments
    console.warn("Could not read high score from localStorage:", error);
    return 0;
  }
}

// saveHighScore writes the new best score to localStorage so it persists
// across browser sessions. Silently handles storage errors.
function saveHighScore(score) {
  try {
    localStorage.setItem("phishOrTreatHighScore", score);
  } catch (error) {
    console.warn("Could not save high score to localStorage:", error);
  }
}

// buildFeedbackText returns the list of educational indicator strings for a scenario.
// These explain why the message is phishing or legitimate.
// The caller (the DOM rendering code) is responsible for displaying them.
function buildFeedbackText(scenario, wasCorrect) {
  // The indicators are the same whether the player was right or wrong —
  // they always explain what to look for in this type of message.
  return scenario.indicators;
}

// ============================================================
// DOM ELEMENT REFERENCES
// Grab every element we need to read or update, once, at the
// top. This is faster than searching the DOM repeatedly and
// makes it easy to see what the script controls.
// ============================================================

const startScreen    = document.getElementById("start-screen");
const gameScreen     = document.getElementById("game-screen");
const resultsScreen  = document.getElementById("results-screen");

const highScoreDisplay  = document.getElementById("high-score-value");   // start screen
const roundCounterEl    = document.getElementById("round-counter");
const scoreDisplayEl    = document.getElementById("score-display");

const scenarioSenderEl  = document.getElementById("scenario-sender");
const scenarioSubjectEl = document.getElementById("scenario-subject");
const scenarioBodyEl    = document.getElementById("scenario-body-text");

const trickBtn = document.getElementById("trick-btn");
const treatBtn = document.getElementById("treat-btn");

const feedbackPanel   = document.getElementById("feedback-panel");
const feedbackVerdict = document.getElementById("feedback-verdict");
const feedbackExplain = document.getElementById("feedback-explanation");
const nextBtn         = document.getElementById("next-btn");

const startBtn      = document.getElementById("start-btn");
const playAgainBtn  = document.getElementById("play-again-btn");

const finalScoreEl       = document.getElementById("final-score");
const finalTotalEl       = document.getElementById("final-total");
const resultsHighScoreEl = document.getElementById("results-high-score");

// ============================================================
// SCREEN SWITCHING
// ============================================================

// showScreen hides all three screens, then reveals only the
// one you pass in. This keeps exactly one screen visible at
// a time without needing to track which one is currently shown.
function showScreen(screenToShow) {
  startScreen.hidden   = true;
  gameScreen.hidden    = true;
  resultsScreen.hidden = true;

  screenToShow.hidden = false;
}

// ============================================================
// STARTING THE GAME
// ============================================================

// startGame resets everything and begins a fresh round.
// It is called when the player clicks "Start Game" or "Play Again".
function startGame() {
  // Check that there are scenarios to play — if the array is somehow
  // empty, show a friendly message and stop early.
  if (!SCENARIOS || SCENARIOS.length === 0) {
    alert("No scenarios available. Please check scenarios.js.");
    return;
  }

  // Reset all game state for a new session
  gameState.shuffledScenarios       = shuffleScenarios(SCENARIOS);
  gameState.currentRoundIndex       = 0;
  gameState.score                   = 0;
  gameState.answeredCurrentScenario = false;

  // Switch to the game screen
  showScreen(gameScreen);

  // Render the first scenario
  renderScenario();
}

// ============================================================
// RENDERING A SCENARIO
// ============================================================

// renderScenario paints the current scenario onto the game screen.
// It reads gameState to know which scenario to show and what
// the current score and round number are.
function renderScenario() {
  const scenario     = gameState.shuffledScenarios[gameState.currentRoundIndex];
  const roundNumber  = gameState.currentRoundIndex + 1;   // display as 1-based (Round 1, not Round 0)
  const totalRounds  = gameState.shuffledScenarios.length;

  // Update the HUD (heads-up display) at the top of the game screen
  roundCounterEl.textContent = "Round " + roundNumber + " of " + totalRounds;
  scoreDisplayEl.textContent = "Score: " + gameState.score;

  // Fill in the scenario fields using textContent (never innerHTML)
  // so that any special characters in the scenario data display safely
  scenarioSenderEl.textContent  = scenario.sender;

  // SMS scenarios have an empty subject — show a dash instead of a blank gap
  scenarioSubjectEl.textContent = scenario.subject !== "" ? scenario.subject : "—";

  scenarioBodyEl.textContent    = scenario.body;

  // Make sure the answer buttons are visible and enabled for the new round
  trickBtn.hidden   = false;
  treatBtn.hidden   = false;
  trickBtn.disabled = false;
  treatBtn.disabled = false;

  // Hide the feedback panel — it only appears after the player answers
  feedbackPanel.hidden = true;

  // Clear any leftover verdict/explanation from the previous round
  feedbackVerdict.textContent = "";
  feedbackVerdict.className   = "";
  feedbackExplain.textContent = "";

  // Reset the answered flag so the player can answer this new scenario
  gameState.answeredCurrentScenario = false;
}

// ============================================================
// INITIALISATION
// ============================================================

// init runs once when the page loads.
// It wires up button click listeners and shows the saved high score.
function init() {
  // Show the saved high score on the start screen
  // (loadHighScore returns 0 if nothing has been saved yet)
  highScoreDisplay.textContent = loadHighScore();

  // "Start Game" button on the start screen
  startBtn.addEventListener("click", function () {
    startGame();
  });

  // "Play Again" button on the results screen (Task 9 will add showResults,
  // but the button listener can be wired now — it just calls startGame again)
  playAgainBtn.addEventListener("click", function () {
    startGame();
  });

  // Note: Trick and Treat button listeners are added in Task 8
  // alongside the answerScenario() function that handles them.
}

// Start everything up when the page has finished loading
window.addEventListener("load", init);

// ============================================================
// ANSWER HANDLING AND FEEDBACK  (Task 8)
// ============================================================

// escapeHtml converts special HTML characters in a string to their safe
// display equivalents. This prevents any text in the scenario data from
// accidentally being treated as HTML markup.
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// answerScenario is called when the player clicks Trick or Treat.
// playerChoice is the string "phishing" or "legitimate" from the
// button's data-answer attribute.
function answerScenario(playerChoice) {
  // Guard: ignore clicks if the player has already answered this round.
  // This prevents double-scoring if someone clicks very quickly.
  if (gameState.answeredCurrentScenario) {
    return;
  }

  // Mark this round as answered straight away
  gameState.answeredCurrentScenario = true;

  // Look up the current scenario
  const scenario = gameState.shuffledScenarios[gameState.currentRoundIndex];

  // Check the answer using the pure logic function from Task 6
  const wasCorrect = isCorrectAnswer(scenario, playerChoice);

  // Update the score (only increases if wasCorrect is true)
  gameState.score = updateScore(gameState.score, wasCorrect);

  // Update the live score display in the HUD immediately
  scoreDisplayEl.textContent = "Score: " + gameState.score;

  // Disable both answer buttons so the player cannot click again
  trickBtn.disabled = true;
  treatBtn.disabled = true;

  // Show the educational feedback
  renderFeedback(scenario, wasCorrect);

  // Fire the visual effect for correct or incorrect answers (Task 14)
  if (wasCorrect) {
    spawnCandyBurst();
    spawnScorePop();
  } else {
    spawnBatSwarm();
  }
}

// renderFeedback shows the verdict (correct/wrong) and the educational
// explanation (the indicators list) after the player has answered.
function renderFeedback(scenario, wasCorrect) {
  // Set the verdict text and colour class
  if (wasCorrect) {
    feedbackVerdict.textContent = "✅ Correct!";
    feedbackVerdict.className   = "verdict-correct";  // green glow (defined in styles.css)
  } else {
    feedbackVerdict.textContent = "❌ Wrong!";
    feedbackVerdict.className   = "verdict-wrong";    // red glow (defined in styles.css)
  }

  // Build the indicators list.
  // buildFeedbackText returns the scenario's indicators array.
  // We build a <ul> from it, escaping each string so it is safe to
  // set via innerHTML.
  const indicators = buildFeedbackText(scenario, wasCorrect);

  // Start building the HTML string for the list
  let listHtml = "<ul>";
  for (let i = 0; i < indicators.length; i++) {
    listHtml += "<li>" + escapeHtml(indicators[i]) + "</li>";
  }
  listHtml += "</ul>";

  // Set the explanation area — innerHTML is used intentionally here
  // because we are building a <ul> structure, and every string inside
  // it has been passed through escapeHtml above.
  feedbackExplain.innerHTML = listHtml;

  // Reveal the feedback panel (hidden by renderScenario between rounds)
  feedbackPanel.hidden = false;
}

// nextScenario is called when the player clicks "Next Scenario →".
// It moves to the next round, or ends the game if all rounds are done.
function nextScenario() {
  // Prevent double-clicks: disable the Next button immediately
  nextBtn.disabled = true;

  // Move to the next scenario
  gameState.currentRoundIndex++;

  // Check whether we have used up all scenarios
  const totalRounds = gameState.shuffledScenarios.length;

  if (gameState.currentRoundIndex >= totalRounds) {
    // All rounds are complete — show the results screen.
    // showResults() will be implemented in Task 9.
    // For now, log a message so Task 8 can be tested without Task 9.
    if (typeof showResults === "function") {
      showResults();
    } else {
      // Temporary placeholder until Task 9 is implemented
      alert(
        "Game over! You scored " + gameState.score +
        " out of " + totalRounds + ".\n\n(Results screen coming in Task 9.)"
      );
    }
    return;
  }

  // Re-enable the Next button for the upcoming round
  nextBtn.disabled = false;

  // Render the next scenario
  renderScenario();
}

// ============================================================
// WIRE TASK 8 BUTTON LISTENERS
// These listeners couldn't be added in init() (Task 7) because
// answerScenario and nextScenario didn't exist yet. We add them
// here by re-selecting the buttons and attaching the handlers.
// ============================================================

// Trick button — player thinks it's phishing
trickBtn.addEventListener("click", function () {
  answerScenario(trickBtn.dataset.answer);  // dataset.answer === "phishing"
});

// Treat button — player thinks it's legitimate
treatBtn.addEventListener("click", function () {
  answerScenario(treatBtn.dataset.answer);  // dataset.answer === "legitimate"
});

// Next Scenario button — advance to the next round
nextBtn.addEventListener("click", function () {
  nextScenario();
});

// ============================================================
// RESULTS SCREEN AND HIGH SCORE  (Task 9)
// ============================================================

// getPerformanceMessage returns an encouraging message based on how
// many questions the player got right out of the total.
// It is a pure function — no DOM access, easy to read and test.
function getPerformanceMessage(score, total) {
  const percentage = Math.round((score / total) * 100);

  if (score === total) {
    return "🏆 Perfect score! You're a phishing detection expert!";
  } else if (percentage >= 80) {
    return "🎃 Great work! You spotted most of the tricks and treats.";
  } else if (percentage >= 60) {
    return "👻 Not bad! Keep practising to sharpen your instincts.";
  } else if (percentage >= 40) {
    return "🕷️ The phishers fooled you a few times. Review the clues and try again!";
  } else {
    return "💀 Tricky stuff! Read the feedback and play again to improve.";
  }
}

// showResults is called by nextScenario() when all rounds are complete.
// It calculates the final outcome, updates the high score if needed,
// and switches to the results screen.
function showResults() {
  const totalRounds = gameState.shuffledScenarios.length;
  const finalScore  = gameState.score;

  // Work out the percentage (rounded to the nearest whole number)
  const percentage = Math.round((finalScore / totalRounds) * 100);

  // Load the existing high score from localStorage
  const previousHighScore = loadHighScore();

  // Calculate the new high score (updateHighScore returns the higher of the two)
  const newHighScore = updateHighScore(previousHighScore, finalScore);

  // Did the player set a new personal best this session?
  const isNewHighScore = finalScore > previousHighScore;

  // Save the (possibly updated) high score to localStorage
  saveHighScore(newHighScore);

  // --- Fill in the results screen elements ---

  // Final score fraction (e.g. "9")
  finalScoreEl.textContent = finalScore;

  // Total rounds (e.g. "12")
  finalTotalEl.textContent = totalRounds;

  // Best score display on results screen
  resultsHighScoreEl.textContent = newHighScore;

  // Also update the start screen high score so it's correct if the
  // player goes back without refreshing
  highScoreDisplay.textContent = newHighScore;

  // Build the performance summary paragraph
  // We'll insert it into a <p> in the results summary section
  // Find (or create) the performance message element
  let perfMessageEl = document.getElementById("performance-message");
  if (!perfMessageEl) {
    // Create the element if it doesn't exist yet (keeps HTML clean)
    perfMessageEl = document.createElement("p");
    perfMessageEl.id = "performance-message";
    perfMessageEl.style.textAlign   = "center";
    perfMessageEl.style.marginTop   = "0.25rem";
    perfMessageEl.style.fontSize    = "1.05rem";
    perfMessageEl.style.color       = "var(--text-secondary)";
    // Insert it after the results summary div
    const resultsSummary = document.querySelector(".results-summary");
    resultsSummary.appendChild(perfMessageEl);
  }
  perfMessageEl.textContent = getPerformanceMessage(finalScore, totalRounds);

  // Build the new high score celebration message (or clear it)
  let newBestEl = document.getElementById("new-best-message");
  if (!newBestEl) {
    newBestEl = document.createElement("p");
    newBestEl.id = "new-best-message";
    newBestEl.style.textAlign  = "center";
    newBestEl.style.fontWeight = "700";
    newBestEl.style.fontSize   = "1rem";
    const resultsSummary = document.querySelector(".results-summary");
    resultsSummary.appendChild(newBestEl);
  }

  if (finalScore === totalRounds) {
    // Perfect score — special celebration (takes priority over new-best message)
    newBestEl.textContent = "🎉 You got every single one right!";
    newBestEl.style.color = "var(--accent-gold)";
  } else if (isNewHighScore) {
    newBestEl.textContent = "⭐ New personal best!";
    newBestEl.style.color = "var(--accent-gold)";
  } else {
    // No new best — clear the element so it doesn't show stale text
    newBestEl.textContent = "";
  }

  // Add the percentage to the score line for extra context
  // Find the paragraph that holds final-score and append percentage
  let percentEl = document.getElementById("score-percentage");
  if (!percentEl) {
    percentEl = document.createElement("span");
    percentEl.id = "score-percentage";
    percentEl.style.color    = "var(--text-secondary)";
    percentEl.style.fontSize = "1rem";
    percentEl.style.fontWeight = "400";
    // Append it after the final-total span, inside its parent <p>
    finalTotalEl.parentNode.appendChild(percentEl);
  }
  percentEl.textContent = " (" + percentage + "%)";

  // Switch to the results screen
  showScreen(resultsScreen);

  // Fire the perfect-score celebration if the player got every answer right (Task 14)
  if (finalScore === totalRounds) {
    spawnPerfectScoreCelebration();
  }
}

// ============================================================
// HALLOWEEN ANIMATIONS  (Task 14)
// Visual effects for correct answers (candy burst + score pop),
// wrong answers (bat swarm + card shake), and perfect scores
// (candy rain on the results screen). All effects are pure CSS
// keyframes triggered from vanilla JS, and every spawn function
// bails out immediately if the user prefers reduced motion.
// ============================================================

// prefersReducedMotion returns true if the user has enabled the
// "reduce motion" accessibility setting in their OS or browser.
// All animation functions check this before creating any elements.
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// spawnCandyBurst creates a burst of candy and sparkle particles
// flying inward from both sides of the screen on a correct answer.
function spawnCandyBurst() {
  if (prefersReducedMotion()) return;

  // The emojis to use as particles — mix of candy, lollipop, sparkle, star
  const candyEmoji = ["🍬", "🍭", "✨", "⭐", "🍬", "✨", "🍭"];

  // Spawn from the left side and from the right side
  const sides = ["left", "right"];

  sides.forEach(function (side) {
    candyEmoji.forEach(function (emoji, index) {
      // Stagger each particle by 60ms so they don't all appear at once
      setTimeout(function () {
        const el = document.createElement("span");
        el.className = "particle";
        el.textContent = emoji;

        // Random vertical position between 20% and 80% of the viewport
        const topPercent = 20 + Math.random() * 60;
        el.style.top = topPercent + "vh";

        // Start just off the left or right edge
        if (side === "left") {
          el.style.left = "-2rem";
          // Drift rightward and upward
          el.style.setProperty("--dx", (60 + Math.random() * 80) + "px");
        } else {
          el.style.right = "-2rem";
          // Drift leftward and upward
          el.style.setProperty("--dx", "-" + (60 + Math.random() * 80) + "px");
        }

        // Random rotation during flight
        el.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");

        // Apply the animation
        el.style.animation = "candy-burst 1.2s ease-out forwards";

        document.body.appendChild(el);

        // Remove the element after the animation finishes
        setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 1300);

      }, index * 60);
    });
  });
}

// spawnScorePop shows a floating "+1" above the score display
// to reinforce the correct-answer reward visually.
function spawnScorePop() {
  if (prefersReducedMotion()) return;

  // Find the score display element to position the pop near it
  const scoreEl = document.getElementById("score-display");
  if (!scoreEl) return;

  const rect = scoreEl.getBoundingClientRect();

  const el = document.createElement("span");
  el.className = "score-pop";
  el.textContent = "+1";

  // Position it centred above the score display
  el.style.left = (rect.left + rect.width / 2 - 16) + "px";
  el.style.top  = (rect.top - 10) + "px";

  document.body.appendChild(el);

  // Remove after the animation (0.9s + small buffer)
  setTimeout(function () {
    if (el.parentNode) el.parentNode.removeChild(el);
  }, 1000);
}

// spawnBatSwarm sends a diagonal swarm of bats flying from the top-right
// corner toward the bottom-left corner on a wrong answer.
// Bats vary in size, speed, starting position, and flight path to look
// like a natural swarm rather than a uniform line.
// They stay visible throughout most of their flight and fade out only
// as they exit through the bottom-left corner.
function spawnBatSwarm() {
  if (prefersReducedMotion()) return;

  const batCount = 9;

  for (let i = 0; i < batCount; i++) {
    // Stagger the launch times unevenly so bats feel like a loose swarm,
    // not a regiment. Earlier bats get shorter delays, later ones longer.
    const launchDelay = i * 120 + Math.random() * 80;

    setTimeout(function () {
      const el = document.createElement("span");
      el.className = "particle";
      el.textContent = "🦇";

      // Bigger bats: 2rem to 3.4rem, so they read clearly on screen
      const size = 2.0 + Math.random() * 1.4;
      el.style.fontSize = size + "rem";

      // Start just outside the top-right corner of the viewport.
      // Scatter the entry points across the top-right quadrant so bats
      // don't all emerge from the exact same pixel.
      el.style.left = (90 + Math.random() * 15) + "vw";    // 90-105vw (off right edge)
      el.style.top  = (-5 + Math.random() * -8) + "vh";    // -5 to -13vh (above top edge)

      // Each bat travels to roughly the bottom-left corner, with per-bat variation
      // so the swarm spreads out naturally.
      const dxBase = -(100 + Math.random() * 20);           // -100vw to -120vw
      const dyBase =   100 + Math.random() * 20;            //  100vh to 120vh

      // A small sideways wobble gives each bat a slightly different arc
      const wobble = Math.random() * 12 - 6;                // -6 to +6 vw sideways nudge

      // 80% keyframe position (bat is still fully opaque here)
      el.style.setProperty("--bat-dx",     (dxBase * 0.8 + wobble) + "vw");
      el.style.setProperty("--bat-dy",     (dyBase * 0.8) + "vh");
      // 100% keyframe position (bat finishes fading out just past the edge)
      el.style.setProperty("--bat-dx-end", (dxBase + wobble) + "vw");
      el.style.setProperty("--bat-dy-end", dyBase + "vh");

      // Duration 2.5-3.0 seconds — slow enough to be clearly visible
      const duration = 2.5 + Math.random() * 0.5;
      el.style.animation = "bat-fly " + duration + "s ease-in forwards";

      document.body.appendChild(el);

      // Clean up after the animation finishes
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, (duration * 1000) + 150);

    }, launchDelay);
  }

  // Shake the scenario card to give tactile wrong-answer feedback.
  // The shake class is removed after 0.55s so it can replay on the next wrong answer.
  const card = document.querySelector(".scenario-card");
  if (card) {
    card.classList.add("shake");
    setTimeout(function () {
      card.classList.remove("shake");
    }, 550);
  }
}

// spawnPerfectScoreCelebration rains Halloween candy from the top of the
// screen when the player gets a perfect score on the results screen.
function spawnPerfectScoreCelebration() {
  if (prefersReducedMotion()) return;

  const celebrationEmoji = [
    "🍬", "🍭", "🎃", "✨", "⭐", "🍬", "🍭",
    "🎃", "✨", "🍬", "⭐", "🍭", "🎃", "🍬", "✨"
  ];

  celebrationEmoji.forEach(function (emoji, index) {
    setTimeout(function () {
      const el = document.createElement("span");
      el.className = "particle";
      el.textContent = emoji;
      el.style.fontSize = (1.6 + Math.random() * 1.0) + "rem";

      // Spread randomly across the full viewport width
      el.style.left = (Math.random() * 95) + "vw";
      el.style.top  = "-2rem";

      // Slight horizontal drift as it falls
      el.style.setProperty("--dx", (Math.random() * 60 - 30) + "px");
      el.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");

      // Vary fall speed slightly
      const duration = 1.4 + Math.random() * 0.6;
      el.style.animation = "confetti-fall " + duration + "s ease-in forwards";

      document.body.appendChild(el);

      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, (duration * 1000) + 100);

    }, index * 80);
  });
}
