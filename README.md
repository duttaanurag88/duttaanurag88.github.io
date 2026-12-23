# Anurag Dutta — Developer Portfolio

A responsive, tech-forward, interactive personal portfolio built with vanilla HTML, CSS, and JavaScript (no build step required — ready for GitHub Pages).

## Highlights
- **Interactive tech aesthetic** — dark obsidian/navy palette with violet & cyan accents, ambient mesh blobs, subtle grid overlay, cursor spotlight glow, and an interactive neural constellation `<canvas>` background (toggleable via **FX: ON/OFF**)
- **Smooth scroll choreography** — top scroll-progress beam, active section scroll-spy, floating desktop section rail (`00–06` with live `%`), staggered blur-to-sharp reveals, scroll-linked parallax, animated count-up stats, and a circular progress back-to-top ring
- **Hero portrait stage** — arched frame with rotating orbital rings, HUD corners, scanline gleam, 3D mouse-tilt, multi-depth floating tech chips, rotating role typing effect, and a clickable command-cycling terminal chip
- **Interactive mini developer shell** — clickable quick-command chips (`whoami`, `skills`, `projects`, `certs`, `github`, `help`, `fx`, `date`, `clear`) plus real keyboard input with command history (`↑`/`↓`)
- **Command Palette (`Ctrl+K` / `⌘K`)** — quick keyboard-navigable jump menu for sections, projects, certificate filters, GitHub actions, and FX preferences
- **Interactive Toolkit & Projects** — click any skill card to inspect focus & code snippet; live animated mockups and an **Inspect** details modal for Fit Track and CareerConnect AI
- **Certificates & Achievements** — sliding filter tabs (`All`, `AI & Cloud`, `Microsoft Learn`, `Git`) and a zoomed-in **Lightbox modal** with prev/next navigation alongside direct links to original files and PDFs
- **Accessibility & performance** — full `prefers-reduced-motion` support, keyboard navigation (`Escape`, arrows, `Enter`), and touch-device handling

## Technologies
- HTML5
- CSS3
- JavaScript (Vanilla)

## Portfolio sections
- **About** — introduction, development philosophy, interactive mini terminal, and live stats
- **Skills** — Python, JavaScript, HTML, CSS, and SQL with interactive inspector panel
- **Projects** — Fit Track and CareerConnect AI with animated previews and inspect modal
- **Certificates** — AI For All (AI Aware and AI Appreciate), Google Cloud Introduction to Generative AI, Microsoft Learn achievements, and Foundations of Git
- **Contact** — GitHub link, one-click copy URL button with toast notification, and live IST footer clock

## Run locally
Open `index.html` in a browser, or use the VS Code Live Server extension.

## Publish with GitHub Pages
Keep `index.html`, `style.css`, `script.js`, `profile-photo.webp`, and the `certificates/` folder together in the repository root. Commit and push to the configured Pages branch.

## Add future certificates
1. Put the certificate image or PDF inside `certificates/`.
2. Add a new `.certificate-card` inside `#certificate-grid` in `index.html` (including `data-category`, `data-title`, `data-provider`, `data-meta`, `data-preview`, and `data-file` attributes so filtering and the lightbox pick it up automatically).
3. Update the category tab counts inside `.cert-filters`.
