# Starfall Crash — Development Roadmap

## Stage 1: Project Foundation ✅
- [x] Folder structure created
- [x] assets/images, assets/videos, assets/audio folders
- [x] data/games.json with one game entry
- [x] games/crash-game/story.md
- [x] games/crash-game/features.md
- [x] games/crash-game/rtp.md
- [x] games/crash-game/roadmap.md
- [x] README.md with local run instructions

---

## Stage 2: Core Website Pages
- [ ] index.html — Homepage (studio name, tagline, featured game, mission, newsletter)
- [ ] games.html — All games as cards (cover, title, genre, pitch, status, demo link)
- [ ] game.html — Detailed game page template
- [ ] about.html — Studio mission, Namibian inspiration, future games
- [ ] contact.html — Contact form, email, social links
- [ ] Shared CSS: `style.css` (dark theme, mobile-first, African-inspired accents)
- [ ] Shared JS: `main.js` (navigation, smooth scroll, simple interactions)

---

## Stage 3: Crash Game Demo — Core Logic
- [ ] games/crash-game/demo/index.html — Demo page structure
- [ ] games/crash-game/demo/style.css — Demo styling (mobile-first)
- [ ] games/crash-game/demo/game.js — Core game logic:
  - [ ] Virtual credits state (1,000 starting)
  - [ ] Bet placement with validation
  - [ ] Crash point generation (weighted RTP distribution)
  - [ ] Multiplier animation loop (1.00x → crash)
  - [ ] Cash-out handling (instant settlement)
  - [ ] Round history (last 10 rounds)
  - [ ] Session persistence (localStorage for balance)
  - [ ] Responsible-play notice display
  - [ ] RTP explanation link

---

## Stage 4: Crash Game Demo — Visuals & Polish
- [ ] Falling star animation (CSS + JS)
- [ ] Stardust particle trail (Canvas or CSS)
- [ ] Multiplier display with smooth counter
- [ ] Crash effect (star disintegration)
- [ ] Background starfield with subtle constellations
- [ ] Sound effect placeholders (Web Audio API)
- [ ] Mute toggle (persists in localStorage)
- [ ] Auto cash-out feature
- [ ] Session end screen (summary stats)
- [ ] Touch-friendly controls (large tap targets)

---

## Stage 5: Game Detail Page
- [ ] games/crash-game/index.html — Full game page using game.html template
- [ ] Embed story.md content (rendered or linked)
- [ ] Embed features.md as checklist
- [ ] Embed rtp.md content
- [ ] Embed roadmap.md as timeline
- [ ] Screenshots gallery placeholder
- [ ] Trailer/video placeholder
- [ ] Play Demo button → links to demo/index.html
- [ ] Credits & cultural consultation section
- [ ] Responsible-play notice

---

## Stage 6: Polish & Deploy Prep
- [ ] Optimize all CSS/JS (minify for production)
- [ ] Add placeholder images (cover, screenshots)
- [ ] Test on mobile (360px–420px widths)
- [ ] Test offline capability (service worker optional)
- [ ] Accessibility audit (contrast, keyboard nav, ARIA)
- [ ] Performance check (< 200 KB total demo)
- [ ] Cross-browser test (Chrome, Firefox, Samsung Internet)
- [ ] Update README with deploy instructions

---

## Stage 7: Future Games (Post-Launch)
- [ ] Add second game to data/games.json
- [ ] Create games/<new-game>/ folder structure
- [ ] Build second game demo
- [ ] Studio blog/news section on homepage
- [ ] Newsletter signup (Formspree or similar)
- [ ] Analytics (privacy-friendly, optional)

---

## Development Principles (All Stages)

1. **Small increments** — One feature per commit/stage
2. **Test locally** — `python -m http.server 8080 --bind 127.0.0.1`
3. **No frameworks** — Vanilla HTML/CSS/JS only
4. **Lightweight** — No large images, no autoplay, no heavy libs
5. **Relative links** — Works locally and when uploaded
6. **Mobile-first** — Test on Android/Termux browser
7. **Placeholder assets only** — Real artwork later
7. **No backend** — No accounts, databases, payments
8. **Responsible play** — Virtual credits only, clear notices