# Wysheid — Game Studio Website

Official website for games created by Wysheid. Mobile-first, dark-themed, lightweight, no-framework site built with vanilla HTML, CSS, and JavaScript.

## Structure

```
imaging-studio/
├── index.html           # Homepage
├── games.html           # All games listing
├── game.html            # Game detail page template
├── about.html           # Studio info
├── contact.html         # Contact form & info
├── assets/
│   ├── images/          # Cover art, screenshots, UI images
│   ├── videos/          # Trailers, gameplay videos
│   └── audio/           # Sound effects, music
├── games/
│   └── crash-game/
│       ├── index.html   # Crash game detail page
│       ├── story.md     # Game story/lore
│       ├── features.md  # Planned features checklist
│       ├── rtp.md       # RTP explanation
│       ├── roadmap.md   # Development roadmap
│       ├── screenshots/ # Game screenshots
│       └── demo/        # Playable browser demo
│           ├── index.html
│           ├── style.css
│           └── game.js
├── data/
│   └── games.json       # Game metadata (title, genre, paths, etc.)
└── AGENTS.md            # Project instructions
```

## Run Locally

### Option 1: Python (recommended, works on Termux/Android)

```bash
cd ~/imaging-studio
python -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080` in your browser.

### Option 2: Node.js (if available)

```bash
cd ~/imaging-studio
npx serve .
```

Or:

```bash
cd ~/imaging-studio
python3 -m http.server 8080
```

## Development Workflow

1. **Edit files** in the project folder
2. **Refresh browser** to see changes
3. **Test on mobile** — use Chrome DevTools device toolbar or access from phone on same network (replace `127.0.0.1` with your machine's LAN IP)

## Adding a New Game

1. Create folder: `games/<game-name>/`
2. Add files: `story.md`, `features.md`, `rtp.md`, `roadmap.md`
3. Create demo: `games/<game-name>/demo/index.html`, `style.css`, `game.js`
4. Add entry to `data/games.json`
5. Add cover image to `assets/images/`

## Design Principles

- **Dark theme** — default, easy on eyes
- **Mobile-first** — test at 360px width first
- **Lightweight** — no frameworks, no large images, no autoplay media
- **Vanilla only** — HTML, CSS, JS (ES6 modules OK)
- **Relative paths** — works locally and on any static host
- **African-inspired accents** — colors, patterns, typography where appropriate

## Placeholder Assets

All images/videos/audio are placeholders. Replace with real assets when available.

## Responsible Play

The crash game demo uses **virtual credits only**. No real money, no deposits, no withdrawals, no prizes. Clear notices are displayed in-game.

## License

Proprietary — Wysheid. All rights reserved.