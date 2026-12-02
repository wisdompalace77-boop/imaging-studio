# IMAGING STUDIO — Project Instructions

## Project purpose

This repository is the official website and studio hub for games created by Imaging Studio.

The website is NOT a research-search website.

Its purpose is to:

- Present Imaging Studio as a game studio.
- Showcase every game developed by the studio.
- Tell the story, world, characters, features, and development progress of each game.
- Allow visitors to play browser-based game demos directly on the website.
- Provide clear information about each game: genre, gameplay, features, RTP where applicable, release status, screenshots, trailers, and roadmap.
- Act as the public home for future games and apps created using OpenCode, Termux, and FreeLLMAPI.

The Namibia research project in ~/namibia-research is separate. It is research material that may inspire future games, graphics, features, stories, and cultural content. Do not copy research files into this website unless they are needed for a specific game page.

## Current game focus

The first game to build is a browser-based crash-style game.

It must be clearly presented as an entertainment/demo game. It must not accept real-money deposits, process withdrawals, offer casino services, or imply guaranteed winnings.

The game must include:

- Virtual/demo credits only.
- A clear “For entertainment only” notice.
- A visible RTP explanation.
- A responsible-play notice.
- No real-money gambling functionality.
- No payment processing.
- No promises of profit or guaranteed wins.

Crash games use random outcomes; RTP represents the long-term theoretical return, not a guarantee for an individual session. Responsible-play messaging and clear odds/RTP disclosure are important. [71][73][76]

## Website goals

Build a mobile-first, fast, premium, dark-themed game studio website.

The design should feel:

- Cinematic
- Modern
- African-inspired where appropriate
- Clean and easy to navigate
- Optimised for Android phones
- Fast on low-data connections

Avoid heavy frameworks, unnecessary JavaScript libraries, large images, autoplaying sound, and complicated build tools.

Use plain HTML, CSS, and JavaScript unless a later stage specifically requires a framework.

## Website structure

Create this structure:

~/imaging-studio/
├── index.html
├── games.html
├── game.html
├── about.html
├── contact.html
├── assets/
│   ├── images/
│   ├── videos/
│   └── audio/
├── games/
│   └── crash-game/
│       ├── index.html
│       ├── story.md
│       ├── features.md
│       ├── rtp.md
│       ├── roadmap.md
│       ├── screenshots/
│       └── demo/
│           ├── index.html
│           ├── style.css
│           └── game.js
├── data/
│   └── games.json
└── AGENTS.md

## Required pages

### Homepage — index.html

The homepage must immediately show:

- Studio name: Imaging Studio
- Studio tagline
- Featured game
- Play Demo button
- Short studio mission
- Games preview section
- Newsletter or contact section
- Footer with social links and contact information

The homepage must not look like a research catalogue.

### Games page — games.html

Show every game as a card containing:

- Cover image
- Game title
- Genre
- One-line pitch
- Development status
- Play Demo button or Coming Soon button
- Link to the full game page

### Game page — game.html

Each game must have its own detailed page showing:

- Game title
- Genre
- Status
- Short pitch
- Full story
- World and setting
- Main characters
- Core gameplay loop
- Features
- RTP explanation, if applicable
- Screenshots or concept art
- Trailer or gameplay video placeholder
- Development roadmap
- Play Demo button
- Credits and research/cultural-consultation section
- Responsible-play notice, if applicable

### About page — about.html

Explain:

- What Imaging Studio is
- Its mission
- The kind of games it creates
- The studio’s Namibian and African creative inspiration
- Future games and apps
- Contact information

### Contact page — contact.html

Include:

- Contact form
- Email address
- Social links
- Collaboration enquiry
- Press/media enquiry
- Player support message

## First game: Crash Game

Create a demo crash game with a unique studio identity.

Do not copy an existing crash-game brand, interface, artwork, sound, or name.

The first crash game should have:

- A clear game name
- A story/theme that fits the Imaging Studio brand
- A starting balance of virtual credits
- A bet amount selector
- A cash-out button
- A rising multiplier
- A randomly determined crash point
- A round history display
- A simple animated graph or rocket-style visual
- Sound-effect placeholders
- Mobile-friendly controls
- A clear RTP explanation
- A responsible-play notice
- A demo-complete or session-end screen

Use virtual credits only.

## RTP rules

Create a separate rtp.md file for the crash game.

Explain:

- What RTP means.
- The selected RTP percentage.
- How the crash-point formula relates to RTP.
- That RTP is a long-term statistical measure, not a per-session guarantee.
- That outcomes are random.
- That players can lose virtual credits.

Use a transparent formula and document it in plain language.

For example, if the target RTP is 97 percent, clearly explain how that value was chosen and how the crash-point distribution was calculated.

Do not claim that the game is “provably fair” unless a proper cryptographic commit-reveal system is fully implemented and verified.

## Development rules

Work in small stages.

Never build the entire website or full game in one response.

After each stage:

- Show exactly which files were created or changed.
- Explain what was added.
- Test the result.
- Wait for approval before moving to the next stage.
- Do not add features that were not requested.
- Do not overwrite existing working files without permission.
- Keep code readable and organised.
- Use relative links so the site works locally and when uploaded.
- Keep all assets lightweight.
- Use placeholder images only until real artwork is available.
- Do not add real payments, user accounts, databases, or backend servers unless specifically requested in a later stage.

## Testing

After each stage, provide the exact Termux commands to test the work:

```bash
cd ~/imaging-studio
python -m http.server 8080 --bind 127.0.0.1


