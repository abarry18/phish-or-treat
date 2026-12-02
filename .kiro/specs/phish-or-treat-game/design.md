# Design Document: Phish or Treat Game

## Overview

"Phish or Treat" is a single-page, Halloween-themed cybersecurity training game. The player is shown one message scenario at a time and must decide whether it is a phishing attempt or a legitimate message. Answer buttons are labeled **"Trick (Phishing)"** and **"Treat (Legitimate)"**. After each answer, the game shows immediate feedback explaining the phishing indicators (or signs of legitimacy), tracks a running score, and ends with a final results screen offering a restart. The best score ever achieved is persisted in browser local storage.

The implementation is deliberately beginner-friendly: plain HTML, CSS, and vanilla JavaScript; no frameworks, no build tools, no database, no server. All scenario data lives in a plain JavaScript array of objects. File and folder names, variable names, and function names are chosen for readability, and comments explain non-obvious steps.

Design goals, in priority order:

1. **Simplicity** — a small number of files, small functions, one concern per function.
2. **Learnability** — the code should read top-to-bottom like a beginner's project, not an abstracted framework.
3. **Incremental buildability** — the components below map one-to-one onto small, individually testable coding tasks.
4. **Spooky aesthetic** — dark purple, black, and orange palette with ghost-themed decorations.

## Architecture

The game is a state machine driven by user clicks, rendered into a single HTML page.

```mermaid
flowchart TD
    A["Start Screen"] -->|Player clicks Start| B["Round: Scenario Display"]
    B -->|Player clicks Trick or Treat| C["Round: Feedback Display"]
    C -->|Player clicks Next Scenario| D{More scenarios?}
    D -->|Yes| B
    D -->|No| E["Final Results Screen"]
    E -->|Player clicks Play Again| F["Shuffle scenarios, reset score"] --> B
    E -.->|Save High Score if greater| LS[("Local Storage")]
    A -.->|Read High Score| LS
    E -.->|Read High Score| LS
```

### High-level flow

1. On page load, the game shows the start screen with the stored high score (or 0).
2. The player starts the game; the scenario order is shuffled and the score is reset to 0.
3. Each round renders the scenario's sender, subject, and body, plus the two answer buttons and the score/round HUD.
4. The player answers; the game records the answer (ignoring further clicks for that scenario), updates the score, and renders feedback.
5. The player clicks "Next Scenario"; the game advances, or, when the deck is exhausted, shows the final results screen.
6. The final screen shows the score, the total rounds, the high score, and a "Play Again" control that restarts the session.

### Design decisions and rationale

- **Single-page, screen-switching layout.** All screens (start, round, feedback, results) are `<section>` elements inside one HTML file; JavaScript toggles a `hidden` class. This avoids navigation, routing, or page reloads, and keeps the whole game openable directly from the filesystem.
- **State kept in one plain object.** A single `gameState` object (`currentRoundIndex`, `score`, `answeredCurrentScenario`, `shuffledScenarios`) makes the game's state inspectable and the flow obvious. State mutations happen only inside named functions (`startGame`, `answerScenario`, `nextScenario`, `restartGame`).
- **Pure logic separated from DOM.** Answer grading, score updates, high-score updates, and shuffling are written as small pure (or near-pure) functions in a `game-logic` script section, so they can be tested without a browser UI. DOM code only reads state and paints it.
- **Answer buttons.** "Trick" is the phishing answer; "Treat" is the legitimate answer. Each button carries a `data-answer` attribute of `phishing` or `legitimate` so the click handler can compare it directly to the scenario's hidden classification.
- **No framework, no build.** A `<script>` tag at the end of the body, plain CSS in one stylesheet, and ES5-safe/ES2015-basic JavaScript that runs in any modern browser when `index.html` is double-clicked.
- **Local storage guarded.** Every read/write is wrapped in try/catch helpers so the game keeps running when storage is blocked.

## Components and Interfaces

### File layout

```
phish-or-treat/
├── index.html          # page structure: start, round, feedback, results sections
├── styles.css          # Halloween theme, layout, responsive rules
├── scenarios.js        # the SCENARIOS array (data only, no logic)
└── game.js             # game state, logic functions, DOM rendering, event handlers
```

### Component: `scenarios.js` — Scenario data

A single global `const SCENARIOS = [...]` array. Each element is a plain object (see Data Models). The file contains no logic, only data plus a short comment per scenario listing the phishing indicators shown in feedback. At least 12 scenarios are included (Requirement 1.3 asks for at least 10 per session), with a mix of emails and SMS-style messages, roughly half phishing and half legitimate.

### Component: `game.js` — Game logic (pure functions)

| Function | Signature | Purpose |
|---|---|---|
| `isCorrectAnswer(scenario, playerChoice)` | `(object, string) -> boolean` | Returns `true` when `playerChoice` matches `scenario.type`. |
| `updateScore(currentScore, wasCorrect)` | `(number, boolean) -> number` | Returns `currentScore + 1` if correct, otherwise unchanged. |
| `updateHighScore(storedHighScore, finalScore)` | `(number, number) -> number` | Returns the new high score: the greater of the two. |
| `buildFeedbackText(scenario, wasCorrect)` | `(object, boolean) -> string` | Builds the explanation text: correct/incorrect summary plus each of the scenario's `indicators`. |
| `shuffleScenarios(scenarios)` | `(array) -> array` | Returns a shuffled copy (Fisher-Yates); never mutates the input. |

### Component: `game.js` — Game state and DOM

| Function | Purpose |
|---|---|
| `startGame()` | Shuffles scenarios, resets score/round/answered flags, shows the round screen, renders round 1. |
| `renderScenario(scenario, roundNumber, totalRounds)` | Paints sender, subject, body, HUD ("Round X of Y", "Score: N"), and the Trick/Treat buttons. |
| `answerScenario(playerChoice)` | Guards against double answers, grades with `isCorrectAnswer`, updates score, renders feedback and the Next button. |
| `renderFeedback(scenario, playerChoice, wasCorrect)` | Shows correct/incorrect banner and `buildFeedbackText` output. |
| `nextScenario()` | Advances the round or calls `showResults()` when the deck is exhausted. |
| `showResults()` | Shows final score, total rounds, high score (updated via `updateHighScore` and `saveHighScore`), and the Play Again button. |
| `restartGame()` | Same as `startGame()`. |
| DOM event wiring | Button `click` listeners bound once in an `init()` function at the bottom. |

### Component: Local storage helpers

```javascript
function loadHighScore()      // returns stored number or 0; try/catch -> 0
function saveHighScore(value) // writes value; try/catch -> silently ignore
```

### Component: `index.html` — Screens

Four `<section>` elements, one visible at a time:

- `#start-screen` — title, ghost decoration, high score display, Start button.
- `#game-screen` — scenario card (sender, subject, body), Trick/Treat buttons, HUD.
- The feedback panel lives inside `#game-screen` and is hidden until an answer is given (feedback is shown *within* the current round, per Requirement 3.1).
- `#results-screen` — final score, total rounds, high score, Play Again button.

### Component: `styles.css` — Theme

- Palette: background `#1a0b2e` (dark purple), panels `#0d0518`/black `#000000`, accents and buttons orange `#ff8c00` / `#ffa500`, text `#f5f0ff` (near-white) for contrast.
- Ghosts: an inline SVG or CSS-drawn ghost in the header, plus two or three low-opacity floating ghost decorations animated with a simple CSS `@keyframes` float. A tiny ghost emoji fallback (👻) is acceptable.
- Buttons: large, rounded, high-contrast; Trick button tinted orange-red, Treat button tinted pumpkin orange; both with dark readable text or white-on-orange.
- Responsive: single-column flex/grid layout; `max-width: 42rem` centered card; media query under 768px increases button height and font sizes for touch; base font sizes chosen so 320px width needs no horizontal scrolling.

## Data Models

### Scenario object (in `scenarios.js`)

```javascript
{
  type: "phishing" | "legitimate",
  channel: "email" | "sms",
  sender: "IT Support <helpdesk@micr0soft-support.com>",
  subject: "URGENT: Your account will be deleted in 24 hours",
  body: "Dear user, we detected unusual activity. Click the link below to verify your password immediately...",
  indicators: [
    "Mismatched sender domain (micr0soft-support.com is not microsoft.com)",
    "False urgency ('24 hours', 'immediately')",
    "Asks you to verify your password via a link",
    "Suspicious shortened link"
  ]
}
```

Notes:

- `type` is the hidden answer key. It never appears in the rendered DOM before the answer is submitted — only `sender`, `subject`, `body`, and `channel` are rendered during the question phase (Requirement 1.4).
- For legitimate scenarios, `indicators` contains the *signs of legitimacy* (e.g., "Sender domain matches the real company", "No links asking for credentials", "No urgency or threats"), so the same feedback rendering code works for both types.

### Game state object (in `game.js`)

```javascript
const gameState = {
  shuffledScenarios: [],   // Scenario[] — order for this session
  currentRoundIndex: 0,    // 0-based index into shuffledScenarios
  score: 0,                // number of correct answers
  answeredCurrentScenario: false // guard for one answer per round
};
```

### Local storage

- Key: `"phishOrTreatHighScore"`, value: a JSON/plain number string.
- Absent key, parse failure, or storage API throwing → high score is 0 and the game continues normally (Requirement 6.4, 6.5).

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The UI rendering and theming of this feature are example/snapshot tested; the following properties cover the pure game logic, which is where randomized inputs reveal real bugs.

### Property 1: Answer correctness matches the hidden classification

*For any* scenario and *any* player choice, `isCorrectAnswer(scenario, choice)` returns `true` if and only if `choice` equals the scenario's `type` ("phishing" or "legitimate").

**Validates: Requirements 2.2, 3.1**

### Property 2: Double answers are ignored (idempotence)

*For any* game state in which the current scenario has already been answered, any further answer submission leaves the score, round, and feedback unchanged.

**Validates: Requirements 2.3, 2.4**

### Property 3: Score changes exactly when the answer is correct

*For any* game state and *any* player choice, the score after the answer equals the score before plus 1 when the answer matches the classification, and equals the score before when it does not.

**Validates: Requirements 4.1, 4.2**

### Property 4: Feedback lists every indicator of the scenario

*For any* scenario and *any* player choice, the text produced by `buildFeedbackText` contains every string from the scenario's `indicators` array, together with a correct/incorrect statement consistent with Property 1.

**Validates: Requirements 3.2**

### Property 5: Shuffling is a permutation

*For any* scenario array, `shuffleScenarios` returns an array containing exactly the same elements (same length, same counts), and never mutates the input array. Repeated shuffles over 100+ runs must sometimes produce different orders (non-degenerate for decks of size ≥ 2).

**Validates: Requirements 5.3**

### Property 6: Deck composition invariant

*For any* prepared scenario dataset, every game session is built from a deck of at least 10 scenarios containing at least one phishing and at least one legitimate scenario.

**Validates: Requirements 1.3**

### Property 7: High score is the maximum

*For any* stored high score `h` (including 0 when nothing is stored) and *any* final score `s`, the resulting high score equals `max(h, s)`, and storage is written only when `s > h`.

**Validates: Requirements 6.1, 6.2, 6.4**

## Error Handling

| Situation | Handling |
|---|---|
| Local storage blocked or throws (private mode, disabled) | `loadHighScore`/`saveHighScore` catch the error; game runs normally; high score displays 0 (Requirement 6.5). |
| Corrupted/invalid stored value (e.g., `"abc"`) | `parseInt`/`Number` parse yields `NaN`; treated as 0. |
| No scenarios / empty array | Defensive check on load; if the deck is empty, show a friendly "No scenarios available" message instead of a blank round. (Should not occur; the dataset ships with 12+.) |
| Rapid double-click on Trick/Treat | `answeredCurrentScenario` guard ignores the second click (Requirement 2.4). |
| Rapid clicks on "Next Scenario" | The Next button is disabled/removed after the first click in the same round. |
| Clicking Next on the last scenario | `showResults()` is called; the round screen is hidden so no further interaction is possible. |
| Very long scenario body | CSS `overflow-wrap: anywhere` and a scrollable card body so the layout never overflows horizontally. |
| Missing fonts/images | Only system fonts and inline SVG/emoji are used, so nothing can 404. |

## Testing Strategy

**Property-based testing applies to the pure logic functions** in `game.js` (`isCorrectAnswer`, `updateScore`, `updateHighScore`, `buildFeedbackText`, `shuffleScenarios`) and the deck-composition check against `scenarios.js`. A property-based testing library is used rather than a hand-rolled generator.

- **Library:** [fast-check](https://github.com/dubzzz/fast-check) (property-based testing for JavaScript), loaded only for tests, not in the game itself.
- **Test command (single run, no watch):** `npx vitest --run` (or `npx jest`) — chosen when the coding tasks reach the testing step; no build step is needed for the game itself.
- **Minimum 100 iterations per property test** (fast-check default), each test tagged with a comment:
  `// Feature: phish-or-treat-game, Property N: <property text>`.

**Property tests (one per design property):**

1. `isCorrectAnswer` — generate random scenario objects and choices, assert equivalence with classification (Property 1).
2. Answer guard — generate random states with `answeredCurrentScenario = true`, assert repeated answers leave state unchanged (Property 2).
3. `updateScore` — generate random scores and correctness flags, assert +1 iff correct (Property 3).
4. `buildFeedbackText` — generate random scenarios with random indicator strings, assert all indicators appear in the output (Property 4).
5. `shuffleScenarios` — generate random arrays, assert permutation (multiset equality) and input non-mutation (Property 5).
6. Deck composition — assert against the real `SCENARIOS` array: length ≥ 10, both types present (Property 6).
7. `updateHighScore` — generate random `h`/`s` pairs, assert `max` behavior (Property 7).

**Example-based unit tests (small, focused set):**

- Rendering: given a scenario, `renderScenario` puts sender/subject/body in the DOM (Requirement 1.2), and the classification/answer key does not appear in the DOM before answering (Requirement 1.4).
- Answer buttons exist with labels "Trick (Phishing)" and "Treat (Legitimate)" (Requirement 2.1).
- Feedback screen shows a correct and an incorrect case end-to-end (Requirement 3.1).
- HUD shows "Round 3 of 10" style text and current score (Requirement 4.3).
- Restart resets score to 0 and round to 1 (Requirements 4.4, 5.3).
- Final screen shows score and total (Requirement 5.1).
- High score displayed on start and results screens when stored (Requirement 6.3).
- `loadHighScore` returns 0 when storage throws (Requirement 6.5) — mock `window.localStorage` to raise.

**Smoke test:** open `index.html` directly from the filesystem in a modern browser, click through a full session, confirm no console errors (Requirement 9.2).

**Manual/visual checks (not automatable in this stack):**

- Halloween palette, ghost elements, and text contrast (Requirement 7.1–7.3).
- Responsive behavior at 320px, 375px, 768px, 1024px, 1440px, 1920px widths: no horizontal scrolling, touch-sized buttons under 768px (Requirement 8.1–8.3).

**Task mapping:** the file/component breakdown (scenarios data → HTML structure → CSS theme → game state and pure logic → rendering → feedback → results/high score → responsive polish → tests) is intentionally incremental so each coding task is small, self-contained, and beginner-friendly.
