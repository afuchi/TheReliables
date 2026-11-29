# The Reliables

> *Dependable crews for undependable holes in the ground. Insurance not included.*

**The Reliables** is a single-file, dark-humored bureaucratic dungeon-crawling and company-management browser game. As a newly chartered subsidiary of the **Bank of Mild Threats**, you have been advanced **350g** and given **eight days** to repay the principal by sending under-equipped workers into a series of increasingly hostile cellars.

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

- **Zero-Dependency Vanilla Web:** Built entirely in a single self-contained HTML file (`index.html`) using semantic HTML, CSS custom properties (with automatic dark/light theme support and zone-specific palettes), and vanilla ES6+ JavaScript.
- **Procedural Vector Graphics:** All character portraits, equipment indicators, injury bandages, stress animations, enemy sprites, and expedition depth tracks are rendered dynamically via inline SVG.
- **Synthesized Web Audio Engine:** Features a built-in procedural sound effects engine powered by the Web Audio API (`AudioContext`, oscillators, and filtered noise buffers) with zero external audio assets.
- **Client-Side Persistence:** Automatically saves active runs, lifetime commendations, and prestige perks to `localStorage`.

---

## Running Locally

No build step, package manager, or backend server is required.

1. Clone the repository:
   ```bash
   git clone [https://github.com/afuchi/](https://github.com/afuchi/)<your-repo-name>.git
