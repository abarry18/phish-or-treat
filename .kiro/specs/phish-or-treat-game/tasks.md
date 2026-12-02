# Implementation Plan: Phish or Treat Game

## Overview

Build the "Phish or Treat" game as a single-page, Halloween-themed web application using plain HTML, CSS, and vanilla JavaScript. Tasks are ordered so the core game functionality and Halloween styling come first, followed by responsiveness, results/persistence, and documentation. Testing tasks are optional and come last. Each task is small, beginner-friendly, and independently executable, so the user can complete and review one task at a time.

Conventions applying to every task:

- No frameworks, no build step, no external libraries in the game itself (Requirement 9.1, 9.2).
- All phishing scenario domains are fictional (e.g., `paypa1-secure.com`, `amaz0n-verify.net`, `micr0soft-support.com`).
- All links inside scenario bodies are rendered as plain text or styled code spans, never `<a href>` anchor tags (they must not be clickable).

## Tasks

- [x] 1. Project scaffold
  - Create the project file layout: `index.html` (shell with `<!DOCTYPE html>`, `<head>` linking `styles.css`, and `<body>` linking `scenarios.js` and `game.js` at the end of the body), an empty `styles.css`, an empty `scenarios.js`, and an empty `game.js`.
  - Add a `<!-- Phish or Treat -->` title and `<meta name="viewport" content="width=device-width, initial-scale=1">` so the page is mobile-ready from the start.
  - Verify the page opens with no console errors when double-clicked from the filesystem.
  - _Requirements: 9.1, 9.2_

- [x] 2. Scenario data
  - Create the `SCENARIOS` array in `scenarios.js`: at least 12 scenario objects (mix of `email` and `sms` channels, roughly half `phishing`, half `legitimate`), each with `type`, `channel`, `sender`, `subject`, `body`, and `indicators` fields per the design's data model.
  - Ensure every phishing scenario uses only fictional look-alike domains (e.g., `paypa1-secure.com`, `amaz0n-verify.net`, `micr0soft-support.com`, `netfl1x-billing.co`) and that no body contains real URLs.
  - Ensure every link-like string in bodies appears as plain text (optionally wrapped in `<code>`-style spans later); never write anchor tags.
  - For legitimate scenarios, `indicators` lists the signs of legitimacy, as in the design.
  - _Requirements: 1.3, 1.4, 9.3_

- [x] 3. HTML structure â€” all screens
  - Build four `<section>` elements in `index.html`: `#start-screen` (title, ghost decoration, high score display, Start button), `#game-screen` (scenario card with sender/subject/body, hidden feedback panel, Trick/Treat buttons, HUD for "Round X of Y" and "Score: N"), a Next Scenario button inside the feedback panel, and `#results-screen` (final score, total rounds, high score, Play Again button).
  - Trick/Treat buttons carry `data-answer="phishing"` / `data-answer="legitimate"`.
  - Ensure the scenario's classification (`type`) never appears in the question-phase markup.
  - _Requirements: 1.1, 1.2, 2.1, 3.3, 3.4, 5.1, 6.3_

- [x] 4. Halloween CSS theme
  - Implement `styles.css`: dark purple background (`#1a0b2e`), black panels, orange accents (`#ff8c00`/`#ffa500`), near-white text (`#f5f0ff`) for contrast.
  - Add ghost-themed visual elements: an inline SVG or CSS-drawn ghost in the header, plus 2â€“3 low-opacity floating ghosts animated with a `@keyframes` float (fallback: ðŸ‘» emoji).
  - Style the Trick button (orange-red tint) and Treat button (pumpkin orange) with large rounded shapes and readable text.
  - _Requirements: 7.1, 7.2, 7.3_

- [x] 5. Responsive layout
  - Make the layout mobile-first, single column, centered card with `max-width: 42rem`.
  - Add a media query below 768px increasing button height and font sizes for touch; verify no horizontal scrolling at 320px, 375px, 768px, 1024px, 1440px.
  - Use `overflow-wrap: anywhere` and a scrollable card body for long scenario text.
  - _Requirements: 8.1, 8.2, 8.3_

- [x] 6. Core game logic
  - In `game.js`, define the `gameState` object (`shuffledScenarios`, `currentRoundIndex`, `score`, `answeredCurrentScenario`) and the pure functions: `isCorrectAnswer(scenario, playerChoice)`, `updateScore(currentScore, wasCorrect)`, `updateHighScore(storedHighScore, finalScore)`, `buildFeedbackText(scenario, wasCorrect)`, and `shuffleScenarios(scenarios)` (Fisher-Yates on a copy, never mutating the input).
  - Keep these functions free of DOM access so they stay testable.
  - _Requirements: 2.2, 2.3, 3.2, 4.1, 4.2, 5.3, 6.1, 6.2_

- [x] 7. DOM rendering and screen switching
  - Implement `startGame()` (shuffle, reset score/round/answered flag, show round screen, render round 1), `renderScenario(scenario, roundNumber, totalRounds)` (paints sender, subject, body, HUD, buttons), and an `init()` that wires all button listeners once at the bottom of the file.
  - Toggle the `hidden` class on sections so exactly one screen is visible.
  - Include the defensive empty-deck check showing a friendly "No scenarios available" message.
  - _Requirements: 1.1, 1.2, 4.3, 4.4, 5.3_

- [x] 8. Feedback system and answer flow
  - Implement `answerScenario(playerChoice)` with the double-answer guard, `renderFeedback(scenario, playerChoice, wasCorrect)` showing the correct/incorrect banner and `buildFeedbackText` output, and `nextScenario()` advancing the round or calling `showResults()`; disable the Next button after its first click.
  - Feedback stays visible until the player proceeds; all indicator text is displayed.
  - _Requirements: 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4_

- [x] 9. Results screen, high score, and restart
  - Implement `showResults()` (final score, total rounds, high score updated via `updateHighScore`/`saveHighScore`, Play Again button) and `restartGame()`; add `loadHighScore()`/`saveHighScore()` with try/catch so blocked storage shows 0 and never breaks the game; treat `NaN`/corrupt values as 0.
  - Show the high score on the start screen and results screen when present.
  - _Requirements: 4.4, 5.1, 5.2, 5.3, 6.1â€“6.5_

- [ ] 10. README documentation
  - Create `README.md` describing: the game's purpose (Halloween-themed phishing-awareness training), how to run it (open `index.html` in a modern browser, no build or server), and a file structure overview (`index.html`, `styles.css`, `scenarios.js`, `game.js`) with a sentence per file.
  - _Requirements: 9.2_

- [x] 11. Checkpoint â€” full manual smoke test
  - Open `index.html` directly from the filesystem, play a complete session: start screen â†’ all rounds with answers and feedback â†’ results screen â†’ Play Again, confirm high score persists after reload, and confirm no console errors.
  - Ensure all prior tasks' manual checks pass; ask the user if questions arise.

- [x] 14. Visual polish — Halloween animations
  - Add a candy/sparkle burst animation (CSS keyframes + JS) that fires from both sides of the screen on a correct answer, plus a floating +1 score indicator anchored above the HUD score display.
  - Add a bat-swarm animation (CSS keyframes + JS) that sends several bat emoji flying across the screen on an incorrect answer, plus a shake animation on the scenario card.
  - Add a larger candy-and-confetti celebration triggered by showResults() when the player achieves a perfect score (12/12).
  - All animation elements are absolutely positioned, pointer-events: none, and overflow: hidden on the container so they never obscure buttons, feedback text, or cause horizontal scroll.
  - Each animation cleans up its DOM nodes automatically after completing (via setTimeout or nimationend).
  - Wrap every spawning call with a prefers-reduced-motion check — no particles or shakes are created when the user prefers reduced motion.
  - Keep all new code in game.js (animation functions) and styles.css (keyframes and particle classes). Do not modify index.html or scenarios.js.
  - Update README to mention the visual effects in the Features list.
  - _Requirements: 7.1, 7.2, 9.1, 9.2_
- [ ] 12. Example-based unit tests (optional)
  - [ ]* 12.1 Set up a test runner config (vitest or jest, `--run` mode only) â€” optional and dev-only; the game itself stays dependency-free.
    - _Requirements: 9.1_
  - [ ]* 12.2 Write rendering and flow unit tests: scenario fields in the DOM and answer key hidden before answering, button labels, feedback correct/incorrect cases, HUD text, restart resets, final screen values, `loadHighScore` returns 0 when storage throws (mock `window.localStorage`).
    - _Requirements: 1.2, 1.4, 2.1, 3.1, 4.3, 4.4, 5.1, 5.3, 6.3, 6.5_
  - [ ]* 12.3 Write property tests with fast-check for each design property:
    - **Property 1: Answer correctness matches the hidden classification** â€” **Validates: Requirements 2.2, 3.1**
    - **Property 2: Double answers are ignored (idempotence)** â€” **Validates: Requirements 2.3, 2.4**
    - **Property 3: Score changes exactly when the answer is correct** â€” **Validates: Requirements 4.1, 4.2**
    - **Property 4: Feedback lists every indicator of the scenario** â€” **Validates: Requirements 3.2**
    - **Property 5: Shuffling is a permutation** â€” **Validates: Requirements 5.3**
    - **Property 6: Deck composition invariant** â€” **Validates: Requirements 1.3**
    - **Property 7: High score is the maximum** â€” **Validates: Requirements 6.1, 6.2, 6.4**
    - Each test runs â‰¥100 iterations and is tagged `// Feature: phish-or-treat-game, Property N: <property text>`.

- [ ] 13. Final checkpoint â€” optional tests pass
  - Ensure all optional tests (if implemented) pass with a single `--run` execution; ask the user if questions arise.

## Notes

- Tasks 1â€“10 and the checkpoints are required core work; tasks 12.* marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirement clauses for traceability.
- Tests are deliberately last per the user's adjustment; the game must be fully playable and themed before any testing infrastructure is added.
- Property tests each validate a numbered property from the design document's Correctness Properties section.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3"] },
    { "id": 3, "tasks": ["4"] },
    { "id": 4, "tasks": ["5"] },
    { "id": 5, "tasks": ["6"] },
    { "id": 6, "tasks": ["7"] },
    { "id": 7, "tasks": ["8"] },
    { "id": 8, "tasks": ["9"] },
    { "id": 9, "tasks": ["10"] },
    { "id": 10, "tasks": ["11"] },
    { "id": 11, "tasks": ["12.1"] },
    { "id": 12, "tasks": ["12.2", "12.3"] },
    { "id": 13, "tasks": ["13"] }
  ]
}
```
