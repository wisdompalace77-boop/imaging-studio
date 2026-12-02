# Starfall Crash — Planned Features

## Core Gameplay
- [ ] **Virtual Credits System** — Starting balance of 1,000 demo credits, reset on session end
- [ ] **Bet Amount Selector** — Preset buttons (10, 50, 100, 500) + custom input
- [ ] **Rising Multiplier** — Starts at 1.00x, increases in real-time until crash
- [ ] **Cash-Out Button** — Instant settlement at current multiplier, credits added to balance
- [ ] **Random Crash Point** — Determined per round using weighted RTP formula
- [ ] **Auto Cash-Out** — Optional preset multiplier for automatic cash-out

## Visual & Animation
- [ ] **Falling Star Animation** — Star descends along curved path, brightening as multiplier rises
- [ ] **Stardust Trail** — Particle trail follows the star, intensifying with multiplier
- [ ] **Multiplier Display** — Large, prominent number updating in real-time
- [ ] **Crash Effect** — Star disintegrates into particles with flash at crash point
- [ ] **Background Sky** — Subtle starfield with San-inspired constellations

## UI & UX
- [ ] **Mobile-First Touch Controls** — Large tap targets, thumb-friendly layout
- [ ] **Round History** — Last 10 rounds with multiplier and result (cashed out / crashed)
- [ ] **Balance Display** — Persistent virtual credits counter
- [ ] **Bet Confirmation** — Clear visual feedback when bet placed
- [ ] **Cash-Out Confirmation** — Animation + sound when successful
- [ ] **Session End Screen** — Summary of session (rounds played, peak multiplier, final balance)

## Audio (Placeholders)
- [ ] **Ambient Night Sound** — Low hum / wind
- [ ] **Multiplier Tick** — Subtle tone on each increment
- [ ] **Cash-Out Chime** — Positive confirmation sound
- [ ] **Crash Impact** — Soft whoosh / fade
- [ ] **Mute Toggle** — Persistent preference

## Information & Responsible Play
- [ ] **RTP Explanation Link** — Opens rtp.md in modal or new page
- [ ] **Responsible-Play Notice** — Persistent footer: "For entertainment only. Virtual credits have no real-world value."
- [ ] **Session Timer** — Shows elapsed time in current session
- [ ] **Reset Session Button** — Restart with fresh 1,000 credits

## Technical
- [ ] **No External Dependencies** — Vanilla HTML, CSS, JS only
- [ ] **Lightweight** — Total demo size < 200 KB (excluding placeholder assets)
- [ ] **Offline-Capable** — Works without network after first load
- [ ] **Responsive** — Works on 360px–1440px widths
- [ ] **Accessible** — Keyboard navigable, sufficient contrast, ARIA labels

## Future Enhancements (Post-Launch)
- [ ] **Provably Fair System** — Cryptographic commit-reveal (optional, documented)
- [ ] **Leaderboard** — Local storage high scores
- [ ] **Theme Variants** — Day/night, seasonal skies
- [ ] **Statistics Dashboard** — Lifetime stats, best multiplier, total cashed out