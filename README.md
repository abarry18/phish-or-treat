# 🎃 Phish or Treat

*A Halloween-themed phishing awareness game built with plain HTML, CSS, and JavaScript.*
## 🎮 Play the Game

[Play Phish or Treat Online](https://abarry18.github.io/phish-or-treat/)

No installation required. Just open the link and start playing!

## About

Phish or Treat is a browser game where you read realistic email and SMS messages and decide whether each one is a phishing attempt or a legitimate communication, using the themed "Trick" and "Treat" buttons. After each answer, immediate feedback explains the red flags that were present — or the signs of legitimacy — so you learn real detection skills, not just the right answer to one question.

Every phishing scenario is fictional. All sender domains use organisations that don't exist and the reserved `.example` top-level domain (RFC 2606), so no real websites are referenced and no links in the game go anywhere.

## Features

- 12 scenarios: emails and SMS messages spanning banking, deliveries, university IT, online shopping, appointments, and a Halloween giveaway
- Trick (Phishing) and Treat (Legitimate) answer buttons with immediate educational feedback
- Mix of obvious and subtle phishing indicators to build real pattern recognition
- Live score tracking and a final results screen with percentage and performance message
- Personal best saved in `localStorage` — persists across browser sessions
- Responsive layout: works on phones (320 px) through wide desktops (1440 px+)
- Spooky Halloween theme: deep purple and black backgrounds, glowing orange accents, animated ghost mascot
- Halloween particle effects: candy bursts and a +1 pop on correct answers, bat swarms and a card shake on wrong answers, and a full candy-rain celebration for a perfect score
- Respects `prefers-reduced-motion` — animations are disabled for users who prefer them off
- No frameworks, no build step, no internet connection required

## How to play

1. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari). No server or install needed — just double-click the file.
2. Click **Start Game**.
3. Read each message carefully — pay attention to the sender address, subject line, and body text.
4. Click **🦇 Trick (Phishing)** if you think the message is a scam, or **🍬 Treat (Legitimate)** if you think it is genuine.
5. Read the feedback to learn what to look for. Click **Next Scenario →** to continue.
6. After 12 rounds your final score, percentage, and personal best are shown. Click **🎃 Play Again** for a new shuffled session.

## Project structure

```
phish-or-treat/
├── index.html      — Page structure and all screen layouts
├── styles.css      — Halloween theme, animations, and responsive layout
├── scenarios.js    — The 12 phishing and legitimate scenario objects
├── game.js         — Game logic, score tracking, and DOM rendering
└── README.md       — This file
```

| File | Purpose |
|---|---|
| `index.html` | Defines the three screens (start, game, results) using semantic HTML. Links to the stylesheet and scripts. |
| `styles.css` | All visual styling: colour palette, ghost animation, button styles, media queries for responsive layout. |
| `scenarios.js` | Exports the `SCENARIOS` array — 12 objects each with a sender, subject, body, type, channel, and educational indicators. |
| `game.js` | Pure logic functions (shuffle, score, high score) and DOM rendering functions (screen switching, scenario display, feedback, results). |

## Technologies

- **HTML5** — semantic elements (`<section>`, `<article>`, `<header>`), `hidden` attribute for screen switching
- **CSS3** — custom properties, flexbox, `clamp()` for fluid type, `@keyframes` animations, `prefers-reduced-motion` media query
- **Vanilla JavaScript (ES6)** — no frameworks, no build tools, no external dependencies
- **localStorage** — browser-native API for high score persistence

## Educational design notes

- Scenarios cover the most common real-world phishing pretexts: urgent account alerts, delivery fees, IT password resets, prize claims, and billing failures.
- Indicators are written to teach transferable patterns, not just the answer to one scenario (e.g. "look-alike domains swap characters like '0' for 'o'").
- Some phishing scenarios are deliberately subtle — professional tone and plausible wording — to reflect that polished appearance alone does not make a message safe.
- Players are taught to verify unexpected requests (fees, links, login prompts) through official apps or websites rather than through links in a message.
- All scenario domains use the IANA-reserved `.example` TLD, so accidental clicks go nowhere harmful.

## Browser support

Works in any modern browser that supports ES6 (Chrome 60+, Firefox 55+, Edge 79+, Safari 11+). No polyfills required.
