---
name: M4RDUK
description: Ink and seal. A sumi-black portfolio where the chrome angel is the only thing that shines and vermilion hanko seals mark every action.
colors:
  ink: "#0a0908"
  ink-raised: "#131110"
  bone: "#ebe5da"
  muted-bone: "#a89f92"
  seal: "#bd3027"
  seal-pressed: "#a52921"
  seal-text: "#ee5a4b"
  brush-line: "rgba(235, 229, 218, 0.16)"
typography:
  display-xl:
    fontFamily: "Shippori Mincho, Hiragino Mincho ProN, Yu Mincho, Georgia, serif"
    fontSize: "clamp(2.4rem, 7.2vh, 5.6rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0"
  headline:
    fontFamily: "Shippori Mincho, Hiragino Mincho ProN, Yu Mincho, Georgia, serif"
    fontSize: "clamp(2rem, 4.4vw + 0.4rem, 3.9rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Shippori Mincho, Hiragino Mincho ProN, Yu Mincho, Georgia, serif"
    fontSize: "clamp(1.35rem, 1.6vw + 0.7rem, 1.85rem)"
    fontWeight: 700
    lineHeight: 1.15
  tagline:
    fontFamily: "Shippori Mincho, Hiragino Mincho ProN, Yu Mincho, Georgia, serif"
    fontSize: "clamp(1.4rem, 2.4vw + 0.6rem, 2.3rem)"
    fontWeight: 700
    lineHeight: 1.6
    letterSpacing: "0.16em"
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  body-lead:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1rem, 0.5vw + 0.9rem, 1.15rem)"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 600
    lineHeight: 1.6
rounded:
  sharp: "2px"
  seal: "3px"
  stamp: "4px"
  mist: "50%"
spacing:
  gutter: "20px"
  stack: "1.2rem"
  action-gap: "1.4rem"
  lane-pad: "clamp(26px, 3.6vw, 44px)"
  section: "clamp(80px, 11vw, 160px)"
  container: "1120px"
components:
  button-seal:
    backgroundColor: "{colors.seal}"
    textColor: "{colors.bone}"
    typography: "{typography.title}"
    rounded: "0"
    padding: "0 2rem"
    height: "52px"
  button-seal-hover:
    backgroundColor: "{colors.seal-pressed}"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    typography: "{typography.label}"
    padding: "0 0.9rem"
    height: "48px"
  nav-link:
    textColor: "{colors.muted-bone}"
    padding: "0 0.5rem"
    height: "44px"
  nav-link-hover:
    textColor: "{colors.bone}"
  lane-seal:
    backgroundColor: "{colors.seal}"
    textColor: "{colors.bone}"
    size: "64px"
  seal-mark:
    backgroundColor: "{colors.seal}"
    textColor: "{colors.bone}"
    rounded: "{rounded.seal}"
    size: "30px"
  video-frame:
    backgroundColor: "{colors.ink-raised}"
    rounded: "0"
---

# Design System: M4RDUK

## Overview

**Creative North Star: "Ink and Seal"**

One calm black ink painting. The ground is sumi black with a faint paper grain, text is warm bone, depth comes from grey mist planes and thin tapered brush strokes drifting at different speeds, and the supplied chrome angel emblem is the only bright, glossy thing on the page. Everything the visitor can act on is stamped in vermilion, like a hanko pressed onto paper: slightly off true, slightly rough at the edge.

The system is quiet and typographic. Shippori Mincho carries the name and every heading; a system sans carries reading text. Layout is asymmetric and lane-based rather than a grid of equal cards. Motion is depth: mist, streaks, wordmark and emblem shift at different rates, so parallax carries the scene.

The system refuses the glowing neon-on-dark portfolio and the equal-card grid. The old violet and teal look is gone and must not return.

**Key Characteristics:**
- Sumi black ground (#0a0908) with warm bone text, never pure black or white.
- Vermilion seal is the single accent and marks actions, marks and bullets only.
- Chrome is reserved for the emblem video; no other surface is glossy or metallic.
- Mist is radial gradients of bone at 10% or less; no blur filters on the page.
- Seals are square, tilted a few degrees, and edged with an SVG displacement filter.
- Reveal and parallax motion, all gated by prefers-reduced-motion.

## Colors

A near-monochrome ink palette with one vermilion voice.

### Primary
- **Hanko Vermilion** (#bd3027): Fill of every seal: Listen and Back-to-top buttons, the lane icons, nav seal-mark, the corner stamp on the video frame, ticker bullets, scroll progress bar, scrollbar thumb, text selection. Bone text on it passes AA.
- **Pressed Vermilion** (#a52921): Seal button hover only.
- **Vermilion Ink** (#ee5a4b): The same hue lightened for use as text or line on black: link underline sweeps, link icons, the "4 disciplines" facts line, spiral chambers, caret, scroll-hint drop line.

### Neutral
- **Sumi Black** (#0a0908): Page ground, html background, nav fade, and the mask color for hero scrims.
- **Raised Ink** (#131110): Video frame background only.
- **Bone** (#ebe5da): Primary text, brush strokes, mist, spiral line, focus ring.
- **Muted Bone** (#a89f92): Secondary text: sub copy, lane paragraphs, nav links, ticker, meta, footer note.
- **Brush Line** (rgba(235, 229, 218, 0.16)): Hairlines: ticker borders, video-frame border, footer top rule. The lane rule uses a tapered bone gradient at 38% fading to transparent.

### Named Rules
**The One Seal Rule.** Vermilion is the only chromatic color. It appears as a solid fill (seal) or, on black, as its lighter text variant. Never add a second hue.

**The Only Shine Rule.** Chrome and gloss belong to the emblem. No gradient sheen, metallic fill, glow or neon edge on any other element.

## Typography

**Display Font:** Shippori Mincho (700, plus 400 for the fraction denominator; self-hosted Latin woff2; falls back to Hiragino Mincho ProN, Yu Mincho, Georgia, serif)
**Body Font:** System sans stack (ui-sans-serif, system-ui, Segoe UI, Roboto, Arial)

**Character:** A brush-calligraphy serif against a neutral workhorse sans. The serif speaks (name, headings, seals, tagline, ticker); the sans explains.

### Hierarchy
- **Display XL** (700, clamp(2.4rem, 7.2vh, 5.6rem), 1): The vertical M4RDUK wordmark stacked letter by letter on the left edge, with a soft dark text-shadow.
- **Headline** (700, clamp(2rem, 4.4vw + 0.4rem, 3.9rem), 1.08, -0.015em): Section h2.
- **Title** (700, clamp(1.35rem, 1.6vw + 0.7rem, 1.85rem), 1.15): Lane and video h3. Seal button labels use 1.1rem at 0.08em tracking in the same face.
- **Tagline** (700, clamp(1.4rem, 2.4vw + 0.6rem, 2.3rem), 0.16em tracking, lowercase): "the peaceful killer" under the hero.
- **Body** (400, 1rem, 1.6): Default text. Lead copy (`.sub`) is clamp(1rem, 0.5vw + 0.9rem, 1.15rem) at 1.7 in Muted Bone, capped at 58ch; lane paragraphs cap at 52ch.
- **Label** (600, 0.95rem): Buttons and text links. Nav links are 0.9rem regular.

### Named Rules
**The Serif Speaks Rule.** Names, headings, seal captions and the ticker are Shippori Mincho; running text is always the sans.

**The Outline Echo Rule.** In the motion band, the first and third lines are outlined (1.5px bone stroke at 55%, transparent fill) and the middle line is solid bone. Outline plus solid is the only sanctioned text-stroke treatment.

## Layout

Single page, one centered 1120px container (`min(1120px, 100% - 40px)`) with a 20px minimum gutter. The hero breaks out full-bleed: a full-height (100svh) ink stage with the vertical wordmark pinned left, copy at left-center, and the emblem frame (9:16, up to 84svh) placed right of center at about 66% across. Mist and streak layers sit behind and in front of the emblem at distinct depths.

Disciplines are four horizontal lanes, not cards: a 64px seal, a title column and a text column on a 76px / 0.9fr / 1.3fr grid, separated by a tapered brush rule. Even lanes are indented up to 72px for rhythm. Sections use generous vertical padding (clamp 60 to 170px) and left-aligned copy. The ratio section is a two-column split that stacks below 860px with the figure first.

Responsive: at 899px and below the hero aligns copy to the bottom and the emblem shrinks and rises; at 760px nav links are hidden and lanes collapse to seal plus title over full-width text. Tap targets are at least 44px (buttons 48 to 52px).

## Elevation & Depth

Depth is optical, not shadowed: stacked mist planes, tapered streaks, perspective tilt on the hero copy and spiral, and parallax at three or more rates. Surfaces are flat. The only shadows are soft ambient drops under raised stamps, never hard offsets.

### Shadow Vocabulary
- **Seal rest** (`box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5)`): Seal buttons at rest; pressed state drops to `0 3px 10px rgba(0, 0, 0, 0.5)`.
- **Play stamp** (`box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55)`): The video play seal.
- **Wordmark lift** (`text-shadow: 0 4px 24px rgba(0, 0, 0, 0.7)`): The vertical title over the mist.

### Named Rules
**The Flat Ink Rule.** Panels have no cards, no fills and no borders beyond a hairline. Separation comes from space, a brush rule, or mist.

## Shapes

Almost everything is a hard rectangle. Seals are square (2 to 4px corners) and tilted: -1.2deg for the buttons, -4deg for the nav mark, -3 and 2.5deg alternating for lane seals, 7 to 8deg for the large stamp and small stamps. Seal fills are roughened by an SVG feTurbulence displacement filter (`#rough`, scale 5) so edges look pressed. The video frame is a sharp 16:9 rectangle with a 1px Brush Line border. The only round forms are the mist planes (50%) and the spiral. Outline icons are 2.4px-stroke round-cap line SVG inside seals; link icons use 1.7px strokes.

## Components

### Buttons
- **Seal (primary):** A vermilion rough-edged square stamp, bone Shippori label at 1.1rem and 0.08em tracking, 52px tall, 0 2rem padding, rotated -1.2deg. Hover straightens it, lifts 2px and darkens to Pressed Vermilion; active drops 1px.
- **Text (secondary and social links):** Bone 0.95rem semibold, 48px tall, no fill. A 1px (nav: 2px) Vermilion Ink underline sweeps in from the left on hover and focus; icon is Vermilion Ink.
- **Focus:** 2px bone outline at 4px offset, 2px radius, on every interactive element.

### Navigation
Fixed top bar over a downward ink fade (Sumi Black 30% to transparent). Brand is the 30px vermilion "M4" seal-mark plus M4RDUK in Mincho at 0.2em tracking. Links are Muted Bone 0.9rem with the 2px vermilion sweep underline; hidden under 760px. A 3px vermilion progress bar sits across the top.

### Lanes
Seal icon, Mincho title, muted paragraph, tapered brush rule on top. Reveals by opacity with a drift offset on scroll.

### Video Frame
16:9 Raised Ink rectangle, hairline border, a 22px vermilion stamp pressed in the top-right corner, and a greyscale poster that returns to color on hover or focus. The play control is an 84px vermilion square seal with a bone triangle.

### Ticker
A hairline-bordered band of muted Mincho discipline names separated by tilted 9px vermilion squares, edge-masked, scrolling at 38s linear.

### Emblem
The supplied chrome angel video in a 9:16 frame, left and right edges feathered by mask into the ground, entering with a 2.2s blur-to-clear fade. It is binding identity and the only glossy element.

## Do's and Don'ts

### Do:
- **Do** keep the ground Sumi Black (#0a0908) and text Bone (#ebe5da) or Muted Bone (#a89f92).
- **Do** mark every primary action or brand mark as a vermilion seal: square, 2 to 4px corners, slightly tilted, edge-roughened with the `#rough` filter.
- **Do** use Vermilion Ink (#ee5a4b) for any vermilion text or hairline on black; keep Hanko Vermilion (#bd3027) for fills carrying bone text.
- **Do** build sections as lanes and open stacks separated by a tapered brush rule or space.
- **Do** use the shared ease `cubic-bezier(0.16, 1, 0.3, 1)` for reveals and hover sweeps, and keep every animation silenced under prefers-reduced-motion.
- **Do** keep tap targets at 44px or more.

### Don't:
- **Don't** add neon, glow, or violet and teal accents; the old look is replaced.
- **Don't** put gloss, chrome, or metallic gradients on anything but the emblem.
- **Don't** use equal-weight card grids, boxed panels, or filled containers.
- **Don't** use hard offset shadows; seal shadows are soft, dark and ambient.
- **Don't** use pure #000 or #fff.
- **Don't** use blur filters on mist; it is gradient-only.

Not canonized (defects the build carries): the hero `scroll` label (tiny uppercase tracked micro-caption with a drop line) is an eyebrow-style device and is not a rule for new surfaces. The surface brief placed the emblem centered with the wordmark vertical on the left and Listen bottom-centre; the build places the emblem right of center and Listen left-aligned under the copy. The build is recorded as shipped. The text-button hover color is pure #fff in the build, which contradicts the no-pure-white rule; it is drift, and the rule stands.
