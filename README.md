# Regret Radar

> **Think it through before you do it.**

Regret Radar is an AI-powered decision reflection tool designed to help you evaluate choices before making them. Rather than making deterministic predictions, it provides a structured simulation of two possible futures—**DO IT** and **DON'T DO IT**—helping you gain perspective on potential trade-offs, regret risks, and timeline consequences.

---

## ✦ Key Features

- **Dual Future Simulation**: Evaluates both paths side-by-side with outcome scores and estimated regret probabilities.
- **Regret Risk Scoring**: Provides an analytical score (0–100) and risk tier assessment based on financial, temporal, and emotional trade-offs.
- **Perspective Projection ("Future You")**: Generates thoughtful advice from a 30-day post-decision perspective.
- **Trade-Off Comparison Matrix**: Clean structured side-by-side analysis of key metrics (*Money, Time, Risk, Opportunity, Comfort*).
- **Interactive Timelines**: Step-by-step projection of how feelings, routines, and outcomes evolve from Day 1 to Day 30.
- **Local Decision History**: Automatically saves past decisions locally (`localStorage`) for quick reflection and review.
- **Zero Heavy Dependencies**: Lightweight, zero-framework implementation optimized for speed and reliability.

---

##  Design Philosophy

Designed with restraint, clarity, and focus:

- **Apple-level Simplicity & Notion-level Restraint**: Clean typography, high whitespace, and subtle structural borders (`#E5E5E5`).
- **Calm UI**: No neon glows, sci-fi particle effects, or overwhelming visual noise. The design keeps the focus entirely on thoughtful decision-making.
- **Transparent AI Disclaimer**: Explicitly framed as a probability-based reflection tool rather than a factual prediction machine.

---

##  Tech Stack

- **Frontend Core**: Semantic HTML5 & Modular Vanilla JavaScript (ES6+)
- **Styling**: Modern CSS3 using dynamic custom properties (CSS variables) and responsive flex/grid layouts
- **Fonts**: `Inter` via Google Fonts
- **Storage**: Web Storage API (`localStorage`)

---

##  Quick Start

Because Regret Radar is built with vanilla web technologies, no build tools or compilation steps are required.

### Method 1: Local HTTP Server (Recommended)

Run a local static server using Python or Node:

```bash
# Using Python 3
python3 -m http.server 8080

# Or using Node npx
npx serve .
```

Then open `http://localhost:8080` in your browser.

### Method 2: Direct File Access

Simply open `index.html` directly in any modern browser:

```bash
xdg-open index.html # Linux
open index.html     # macOS
```

---

##  Project Structure

```text
Regret_radar/
├── index.html   # Main application structure & semantic layout
├── style.css    # Clean minimalist design system & components
├── app.js       # Core application logic, mock AI analysis engine & history state
└── README.md    # Documentation
```

---

##  License

Distributed under the MIT License. Feel free to fork and adapt for your own decision-making tools.
