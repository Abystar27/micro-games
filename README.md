# micro-games

# Micro-Games — Accessible Early Numeracy

A lightweight, browser-based micro-game prototype supporting early numeracy skills (counting) for children aged 3–5. Built with plain HTML, CSS, and JavaScript, following WCAG 2.2 and Child–Computer Interaction (CCI) design principles.

## Current games
- **Count the Stars** — tap the number that matches the star count shown.

## Accessibility features
- Semantic HTML structure (`header`, `main`, `footer`)
- High-contrast colour palette
- Large tap targets, single-step interactions
- `aria-live` region so feedback ("Great job!" / "Try again!") is announced to screen readers
- `aria-label` on the star count and each answer button
- Visible keyboard focus states
- Combined visual and auditory feedback (Web Audio tones) on correct/incorrect answers

## Tooling used in development
- Axe DevTools, WAVE, and Lighthouse for accessibility auditing
- GitHub for version control and issue tracking

## Planned
- Shape recognition micro-game
- Pattern identification micro-game