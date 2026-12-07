# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain static HTML, CSS and JavaScript. No build step, no framework, no runtime dependencies. Deployed to Freebuff Sites (worker.js sets security headers) and GitHub Pages.

## Users

Visitors to the portfolio of M4RDUK: potential clients and collaborators, listeners and fans arriving from Instagram, YouTube or X, on phones and on desktop. (Inferred from the repo; the owner has not described the audience in words.)

## Product Purpose

A single-page portfolio for M4RDUK, "the peaceful killer": software developer, growth hacker, gamer and music producer. Success: a visitor remembers the name, sees the four disciplines, plays the music, and follows a profile.

## Positioning

Four disciplines under one name, with a chrome-angel emblem as the identity mark. (Inferred.)

## Capabilities and Constraints

- Sections today: hero, ticker, disciplines (four cards), golden-ratio spiral, motion band, music (Winter sonatas, click-to-load YouTube embed), more.
- Owner decision: keep the content and links as they are.
- QA gates are binding: unit, Playwright e2e, axe WCAG 2.1 AA, Lighthouse (score at least 90, LCP at most 2.5 s, CLS at most 0.1, weight at most 500 KB), security (CSP, no third-party scripts, no HTML-injection sinks). Must respect prefers-reduced-motion.
- Parallax must work on desktop (pointer) and mobile (scroll, gyro where allowed).

## Brand Commitments

- Name: M4RDUK, tagline "the peaceful killer".
- Emblem: the supplied animated chrome angel in a circular red and black ring, wordmark "M4.Rduk" (assets/emblem.webm, assets/emblem-poster.webp). Binding: it appears on the site.
- Profiles: Instagram @m4.rduk, YouTube @m4rduk444, X @m4rduk3.

## Evidence on Hand

Real: the emblem animation, the three profile links, the Winter sonatas video (YouTube id 48dgUN3HQfo). Absent: client lists, testimonials, case studies, prices. Do not invent them.

## Product Principles

1. The emblem is the identity; the page serves it.
2. Depth is the signature: motion carries information, never decoration.
3. Fast and light: a phone on mobile data sees it in about a second.
4. Honest content: show only real work.

## Accessibility & Inclusion

WCAG 2.1 AA, keyboard navigation, reduced-motion respected, 44 px tap targets.
