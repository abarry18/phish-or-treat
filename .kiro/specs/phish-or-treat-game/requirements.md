# Requirements Document

## Introduction

"Phish or Treat" is a Halloween-themed cybersecurity educational web game. The game presents users with realistic message scenarios (emails, SMS, and similar communications), each depicting either a phishing attempt or a legitimate message. Users judge each scenario, receive immediate educational feedback, accumulate a score, and can view a final score and restart. The game is built with plain HTML, CSS, and vanilla JavaScript, uses browser local storage to persist the highest score, and features a spooky Halloween visual theme that works on desktop and mobile devices.

## Glossary

- **Game**: The "Phish or Treat" web application, comprising all HTML, CSS, and JavaScript files.
- **Scenario**: A single presented message (e.g., email or SMS) that is either a Phishing_Message or a Legitimate_Message, together with its metadata (sender, subject, body) and its explanation.
- **Phishing_Message**: A scenario that contains one or more deceptive indicators (e.g., urgency, suspicious links, mismatched sender domain, requests for credentials).
- **Legitimate_Message**: A scenario that is a genuine communication with no deceptive indicators.
- **Player**: The user who plays the Game and classifies Scenarios.
- **Answer**: The Player's choice for a Scenario: "phishing" or "legitimate".
- **Feedback**: The explanation shown after an Answer, stating whether the Answer was correct and which indicators were present.
- **Score**: The count of correct Answers the Player has made during the current game session.
- **Round**: One presentation of a single Scenario and the collection of its Answer and Feedback.
- **High_Score**: The highest Score ever achieved by the Player, persisted in local storage.
- **Local_Storage**: The browser's built-in Web Storage API used to persist the High_Score.
- **Game_Session**: The sequence of Rounds from the first Scenario to the display of the final Score.

## Requirements

### Requirement 1: Scenario Presentation

**User Story:** As a Player, I want to view realistic message scenarios, so that I can practice identifying phishing.

#### Acceptance Criteria

1. THE Game SHALL display one Scenario at a time during a Game_Session.
2. WHEN a Round starts, THE Game SHALL display the Scenario's sender, subject, and body text.
3. THE Game SHALL present at least 10 Scenarios per Game_Session, with both Phishing_Messages and Legitimate_Messages included.
4. THE Game SHALL present each Scenario's classification (phishing or legitimate) in a data structure that is not visible to the Player before the Answer is submitted.

### Requirement 2: Answer Selection

**User Story:** As a Player, I want to choose whether a message is phishing or legitimate, so that I can test my judgment.

#### Acceptance Criteria

1. WHEN a Scenario is displayed, THE Game SHALL present two answer controls: "Phishing" and "Legitimate" (e.g., trick or treat).
2. WHEN the Player selects an answer control, THE Game SHALL record the Answer and advance to Feedback display.
3. THE Game SHALL accept only one Answer per Scenario.
4. IF the Player attempts to answer after an Answer has already been recorded for the current Scenario, THEN THE Game SHALL ignore the additional answer.

### Requirement 3: Immediate Feedback

**User Story:** As a Player, I want immediate explanations, so that I learn why my answer was right or wrong.

#### Acceptance Criteria

1. WHEN the Player submits an Answer, THE Game SHALL display within the current Round whether the Answer was correct or incorrect.
2. WHEN the Player submits an Answer, THE Game SHALL display an explanation identifying the specific phishing indicators present in the Scenario (e.g., mismatched sender domain, urgency, suspicious link) or the signs of legitimacy.
3. THE Game SHALL keep the Feedback visible until the Player proceeds to the next Round.
4. WHEN the Player has read the Feedback, THE Game SHALL provide a control that advances to the next Scenario.

### Requirement 4: Score Tracking

**User Story:** As a Player, I want my score tracked during the game, so that I can see how well I am doing.

#### Acceptance Criteria

1. WHEN the Player submits a correct Answer, THE Game SHALL increment the Score by 1.
2. WHEN the Player submits an incorrect Answer, THE Game SHALL leave the Score unchanged.
3. WHILE a Game_Session is in progress, THE Game SHALL display the current Score and the Round number (e.g., "Round 3 of 10").
4. WHEN the Player restarts the Game, THE Game SHALL reset the Score to 0.

### Requirement 5: Final Results and Restart

**User Story:** As a Player, I want a final score screen and the ability to play again, so that I can measure my improvement.

#### Acceptance Criteria

1. WHEN all Scenarios in a Game_Session have been answered, THE Game SHALL display the final Score as the count of correct Answers and the total number of Rounds.
2. WHEN the final Score is displayed, THE Game SHALL provide a restart control that starts a new Game_Session from the first Scenario.
3. WHEN a new Game_Session starts after a restart, THE Game SHALL reset the Round number to 1 and shuffle the Scenario order.

### Requirement 6: High Score Persistence

**User Story:** As a Player, I want my best score saved, so that my record persists between visits.

#### Acceptance Criteria

1. WHEN a Game_Session ends, THE Game SHALL save the final Score to Local_Storage as the High_Score if it is greater than the previously stored High_Score.
2. WHEN a Game_Session ends and the final Score is less than or equal to the stored High_Score, THE Game SHALL leave the stored High_Score unchanged.
3. WHEN a stored High_Score exists, THE Game SHALL display the High_Score on the start screen and on the final results screen.
4. IF no High_Score is stored, THEN THE Game SHALL treat the High_Score as 0.
5. IF Local_Storage is unavailable or blocked, THEN THE Game SHALL continue running without saving and SHALL show the High_Score as 0.

### Requirement 7: Halloween Theme

**User Story:** As a Player, I want a spooky Halloween look, so that the game feels festive and fun.

#### Acceptance Criteria

1. THE Game SHALL use a color palette consisting of dark purple, black, and orange as its primary theme colors.
2. THE Game SHALL display ghost-themed visual elements (e.g., ghost characters, floating decorations) as part of the user interface.
3. THE Game SHALL render all user interface text with sufficient contrast against the background colors for readability.

### Requirement 8: Responsive Design

**User Story:** As a Player, I want to play on desktop or mobile, so that I can practice anywhere.

#### Acceptance Criteria

1. THE Game SHALL be playable on screens as narrow as 320 pixels and as wide as 1920 pixels.
2. WHEN the viewport width is less than 768 pixels, THE Game SHALL present answer controls and Scenario text sized for touch interaction without horizontal scrolling.
3. THE Game SHALL maintain layout and readability at common device widths (e.g., 375px, 768px, 1024px, 1440px).

### Requirement 9: Technology Constraints

**User Story:** As a beginner developer, I want a simple stack, so that I can build and understand the whole project.

#### Acceptance Criteria

1. THE Game SHALL be implemented using only HTML, CSS, and vanilla JavaScript, without external frameworks or libraries.
2. THE Game SHALL run by opening the main HTML file in a modern browser, without a build step or server.
3. THE Game SHALL store all Scenario data in a plain JavaScript data structure (e.g., an array of objects) within the project files.
