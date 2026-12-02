# The Reliables

> *Dependable crews for undependable holes in the ground. Insurance not included.*

**The Reliables** is a dark-humored bureaucratic dungeon-crawling and company-management browser game. As a newly chartered subsidiary of the **Bank of Mild Threats**, you have been advanced **350g** and given **eight days** to repay the principal by sending under-equipped workers into a series of increasingly hostile cellars.

---

## Core Gameplay

- **Crew & Roster Management:** Assemble expeditions of up to three workers across 20 distinct roles—including *Haulers, Scouts, Brawlers, Medics, Accountants, Clerks, Union Reps, Lawyers, Bureaucrat, Auditors,* and *Occultists*. Workers gain XP, level up to Veteran status (Level 10), unlock role-specific specialities, suffer lasting injuries, and can eventually retire to Headquarters staff.
- **Six Subterranean Zones:** Descend through *The Leaky Cellar*, *The Gut Mines*, *The Bank’s Basement*, *The Original Works*, *The Unpaid City*, and *The First Account*, uncovering the history of Mr. Gripe and the First Receiver.
- **Lantern Oil & Risk-Reward:** Deeper floors and dimmer lantern light increase crate yields while escalating danger, ambushes, and crew stress.
- **Stress Slips & Breakdowns:** High stress causes role-specific slips (such as Accountants stopping mid-tunnel to audit crates or Union Reps calling unauthorized recesses). At 10/10 stress, workers snap—dumping cargo, smashing oil flasks, filing Stop-Work Orders, or triggering ambushes.
- **Turn-Based Clashes & Multi-Stage Negotiations:** Resolve encounters through combat using role abilities (like *Form 27B*, *Quarterly Performance Review*, *Work Stoppage*, and *Technicality*) or negotiate with underground factions such as the **Rat Council**, **Foreman Ghost**, **Guild Safety Inspector**, and **Collection Agent**.
- **Institutional Progression & Endgame:** Manage standing across six factions, complete contracts, build eight major company projects, and unlock **The Permanent Charter**—an endless postgame featuring rotating directives, rival seasons, historic discoveries, and prestige projects.

---

## Tech Stack & Architecture

- **Zero-Dependency Vanilla Web:** Plain HTML, CSS and JavaScript with no framework, bundler or package manager. `index.html` loads 4 stylesheets and 20 classic scripts (see [ARCHITECTURE.md](ARCHITECTURE.md) for the map). CSS custom properties provide dark/light theming and zone-specific palettes.
- **Procedural Vector Graphics:** All character portraits, equipment indicators, injury bandages, stress animations, enemy sprites, and expedition depth tracks are rendered dynamically via inline SVG.
- **Synthesized Web Audio Engine:** Features a built-in procedural sound effects engine powered by the Web Audio API (`AudioContext`, oscillators, and filtered noise buffers) with zero external audio assets.
- **Client-Side Persistence:** Automatically saves active runs, lifetime commendations, and prestige perks to `localStorage`.

---

## Running Locally

No build step, package manager, or backend is required.

```bash
git clone https://github.com/afuchi/TheReliables.git
cd TheReliables
```

Then either:

- **Open `index.html` directly** in a browser, or
- **Serve it locally** (recommended, avoids any browser file-access quirks):
  ```bash
  python3 -m http.server 8000
  ```
  and visit <http://localhost:8000>.

An internet connection is only needed for the two Google Fonts (Alegreya and Pirata One). Without it the game falls back to system serif fonts.

Progress is stored in your browser's `localStorage` (keys `rel_save`, `rel_ach`, `rel_mute`, `rel_volume`, `rel_theme`). Clear site data to start over.

---

## Quick Start (for new players)

1. Read the Bank's letter and press **Start company**. You begin with two workers and 350g of debt to repay.
2. Pick a **contract** and up to **three workers**, then send them down.
3. Each descent, choose how to handle what you meet. Going deeper pays more crates but costs more oil and stress.
4. Retreat when the lantern runs low or stress climbs, and sell the salvage.
5. Spend gold on hiring, upgrades and projects before the eight days run out.

You don't need to understand every system at once. Stress, factions, negotiations and the Charter all introduce themselves as you go.

---

## Project Layout

```
index.html        page shell + script/stylesheet load order (order matters)
css/              4 stylesheets, later files override earlier ones
js/               20 scripts sharing one global state object `S`
ARCHITECTURE.md   how the code fits together, and how to add things
```

New to the code? Start with [ARCHITECTURE.md](ARCHITECTURE.md).
