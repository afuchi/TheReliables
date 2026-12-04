# The Reliables: code layout

The game is split into small files, but intentionally remains framework-free vanilla JavaScript.

## Start here: how the game works in 60 seconds

There is **one big object, `S`**, that holds the whole game (gold, debt, crew, the current expedition...). Everything follows the same loop:

```mermaid
flowchart LR
    A["Page loads<br/>boot() in company.js"] --> B["render() in headquarters.js<br/>draws the screen from S<br/>and autosaves"]
    B --> C["Player clicks a button<br/>data-action='...'"]
    C --> D["The click handler in hq-shell.js<br/>runs a function"]
    D --> E["That function changes S"]
    E --> B
```

1. **Load:** `boot()` runs as the last line of `journey.js`. It restores `S` from `localStorage` (`rel_save`), or leaves `S` empty so the intro shows. Starting a company calls `init()`, which builds a fresh `S`.
2. **Draw:** `render()` rebuilds the screen as HTML strings from `S`, then saves. It never edits the page piece by piece; it just redraws.
3. **Click:** every button has `data-action="some-name"`. One click handler in `hq-shell.js` has a big `switch` that maps each name to a function.
4. **Change state, then `render()` again.** That's the whole loop.

### A day in the game

```
base screen ──"deploy"──> go()  ──> trip screen ──(choices, combat, retreat)──> end(ok)
   ▲        (journey.js)  creates S.trip                                  (journey.js)
   │                                                                         │
   └──────── S.day++ and back to "base" ─────────────────────────────────────┘
                              or to the "bank" screen once S.day >= S.due
```

- `go()` (journey.js) builds `S.trip`, the live expedition, and sets `S.screen = "trip"`.
- During the trip the player picks options. `ev()` picks the next random event (`ensureEncounter()` supplies a fallback rubble encounter if none was set), combat lives in `expedition.js`, negotiations from the `dialogue*.js` files.
- `end(ok)` (journey.js) clears `S.trip`, pays upkeep, advances the day, and returns to base. If it's the deadline day, the Bank arrives.

### The most important fields on `S`

| Field | Meaning |
|---|---|
| `screen` | What is showing: `"intro"`, `"base"` (village/HQ), `"trip"` (expedition), `"journal"`/`"rec"` (records), `"bank"` (deadline) |
| `over` | `null` normally. Set when the game ends and holds the game-over summary |
| `day`, `due` | Current day, and the day the Bank arrives |
| `gold`, `debt` | Money you have, and money you owe |
| `oil` | Lantern oil in stock. The expedition has its own `S.trip.oil` |
| `crew`, `dead`, `retired` | Living workers, the fallen, and those retired to HQ |
| `sel` | Ids of the workers chosen for the next expedition |
| `trip` | The live expedition, or `null`. Holds `depth`, `crates`, `oil`, `party`, `contract`, `dlg` (current negotiation)... |
| `projects`, `sacks`, `lamp`, `mkt`, `dorm` | Built projects and upgrade tiers |
| `rep`, `npcMem`, `docs` | Faction standing, what NPCs remember, documents held |
| `charter` | Set once the Permanent Charter (endgame) is granted |
| `msg` | HTML banner message shown to the player |

A worker (`S.crew[i]`) has, among others: `id`, `name`, `role`, `hp`, `max`, `st` (stress, 0 to 10), `xp`, `level`, `k` (trait key), `inj` (injuries), `assignment` (HQ post).

Fields are added to `S` over time, so older saves may lack newer ones. `boot()` back-fills what's missing.

### "Where do I...?"

| I want to... | Look in |
|---|---|
| Add or change a worker role | `ROLES` and `ROLE_SPECIALITIES` in `data.js` |
| Add an expedition event | the `EV` array in `world.js` (more events are added with `EV.push` in `journey.js` and `dialogue.js`) |
| Add a negotiation | `NEGOTIATIONS` in `negotiation-data.js` |
| Add a company project | `MAJOR_PROJECTS` in `data.js` |
| Add a button | put `data-action="..."` in the HTML, then add a `case` in the click handler in `hq-shell.js` |
| Change what starts in a new game | `init()` in `company.js` |
| Change how stress/breakdowns work | `crew.js` |
| Change combat | `expedition.js` |
| Add a sound | `sfx()` in `core.js` |


## Load order

The scripts are classic browser scripts, loaded in order at the end of `index.html`. Keep that order intact.

They share the same page-level JavaScript environment. This is deliberate for the first refactor pass: the existing game uses shared top-level state and HTML-generated controls. Converting files independently to ES modules would change scope and break shared function access unless the event system and dependencies were migrated at the same time.

## Shared runtime contract

`core.js` owns the shared campaign state declarations:

- `S`: current company/campaign state, loaded and saved by `company.js`.
- `uid`: shared crew/candidate ID counter.
- `LIFE`: persistent achievement records, stored separately in `localStorage` under `rel_ach`.

Keep these declarations in `core.js` so feature files do not silently become competing owners of global state. `world.js` owns world content and crew creation helpers, not the lifetime of the shared state variables.

All 20 JavaScript files now use delegated `data-action` controls rather than inline HTML event handlers. The single listener in `hq-shell.js` handles company setup and navigation, banking, contracts, expedition choices, combat, crew management, personnel specialities, Guild services, settings, records, recruitment, charter projects and retirement. The isometric yard buildings also support Enter/Space activation. Keep new UI actions in the shared dispatcher rather than adding inline handlers.

## Stylesheets

The CSS files are linked in this order in `index.html`. Keep the order intact because later files intentionally override earlier rules.

| File | Responsibility |
|---|---|
| `base.css` | Original base styles and shared components |
| `refinements.css` | Follow-up layout and component refinements |
| `headquarters.css` | Main headquarters visual direction and workspace styling |
| `fixes.css` | Final responsive and interaction fixes |
| `visual-overhaul.css` | Illustrated scene backdrops, tactile paper surfaces, larger crew portraits and interaction polish |

## Game scripts

| File | Responsibility |
|---|---|
| `core.js` | DOM helpers, the Web Audio sound engine (`sfx`), and the shared `S` / `uid` / `LIFE` declarations |
| `data.js` | Roles, specialities, upgrades and shared game data |
| `charter.js` | Permanent Charter, legacy and endgame systems |
| `crew.js` | Stress, incidents and breakdowns |
| `world.js` | Events, zones, traits, items and enemy presentation |
| `relations.js` | Faction reputation and standing |
| `negotiation-data.js` | Negotiation definitions and options |
| `dialogue.js` | Negotiation tactics and modifiers |
| `dialogue-flow.js` | Speaker selection and dialogue setup |
| `dialogue-resolution.js` | Resolving dialogue choices |
| `records.js` | Records, reports and dispatch panels |
| `expedition.js` | Encounter deals, retreat, and turn-based combat (`startClash`, `clash`, `enemyTurn`, `winClash`) |
| `company.js` | Save/load, boot, economy and company state |
| `personnel.js` | Drawing crew: SVG portraits, roster cards and personnel files |
| `personnel-dept.js` | Headquarters assignments, individual recovery, training, mentoring, morale and crew bonds |
| `guild.js` | Guild services, department windows, and the settings panel (`settingsMarkup`, `toggleTheme`) |
| `headquarters.js` | `render()` / `render0()` (the main screen drawing), plus the shop, obligations and favours |
| `journey.js` | Expedition lifecycle: `go()` starts a trip, `end()` finishes it and advances the day. Also picks encounters (`ev`, `ensureEncounter`) and handles the player's choices (`choose`) |
| `hq-shell.js` | **The click handler** (maps every `data-action` to a function) and the headquarters yard/navigation shell |
| `fight-log.js` | Keeps the fight log scrolled to the newest line |

## Refactor rules

1. Preserve script order unless dependencies are deliberately changed.
2. Keep game state in one shared source; do not create duplicate crew, faction or economy state.
3. Keep this branch behavior-preserving until browser smoke tests pass.
4. Migrate inline handlers to explicit event listeners before converting the game to ES modules.
5. Make feature changes separately from structural changes so regressions are easier to locate.
6. Keep the code formatted. The repo has a `.prettierrc.json`; run `npx prettier --write js css` before committing so lines stay short and diffs stay readable.


## Crew personality system

`world.js` creates a persistent personality profile for every new hire. `company.js` backfills profiles for existing saves without replacing profiles already stored. `personnel-dept.js` defines six temperaments, preferred and disliked expedition approaches, and preferred headquarters duties. Steady employees recover stress faster and slip less often; ambitious employees gain more morale from preferred successes; gregarious employees build stronger bonds with like-minded colleagues; reserved employees react more sharply to disliked approaches; proud employees suffer more morale loss on failure and hold stronger grudges; adaptable employees have no disliked approach. Matching an employee to their preferred HQ duty improves daily morale, while a poor fit lowers it. `journey.js` applies morale and stress reactions to successful and failed choices, and uses shared preferences and temperament when building relationships. `crew.js` adjusts stress-slip likelihood by temperament. The existing role, role trait, quirk, speciality and XP systems remain separate. Personality data is stored on each crew member in the normal campaign save.


## Village Clinic

The Village Clinic is a separate yard building with one starting bed and three paid upgrades, increasing capacity to four beds. Patients are removed from expedition selection while admitted. Each completed expedition advances clinic treatment by one day; a clinic attendant adds +1 HP per day, while the Medical Infirmary project improves treatment further. Patients automatically leave when fully healed. Clinic state is stored in the campaign save.

## Personnel events

`personnel-dept.js` maintains a persistent event queue and resolved-event history. Daily leave can generate transfer requests, promotion requests, formal recognition requests, workplace disputes, and friendship requests based on crew morale, seniority, service, and relationship scores. Management choices alter assignments, XP, morale, bonds, company costs, or deployment restrictions. Employees assigned to separate crews cannot be deployed together.

 
## Management memory

Personnel decisions are remembered by individual employees. Refused transfers, promotions and recognition can create temporary resentment that lowers morale during subsequent leave. Approved requests, mediation and supported friendships build temporary confidence in management. Formal recognition of a long-serving employee makes them a permanent company backbone, while their existing loyalty continues to support morale. The current standing and decision history are visible in each employee's personnel file.

 
## Expedition scars and memories

`pdExpeditionDebrief` runs once when an expedition ends. It records successful and failed returns, lasting injuries, close calls, deep milestones and crew losses in each surviving employee's personal memory. Repeated close calls can make an employee Hardened, reducing stress at the major depth thresholds. Three successful returns from depth six or deeper make a Deep Veteran, granting +1 XP on later successful expeditions. Shared losses affect survivor morale and stress and strengthen bonds between surviving crewmates. Each employee's personnel file displays the latest twelve memories and a career summary.


## Personnel Office navigation

The Personnel Office uses four sections: Staff, Assignments, Welfare, and Records. Hiring is opened from Staff. Assignments combines the five unique Headquarters posts with paid training and veteran mentoring. Appointments use a review/confirm step; moving an employee to another post releases only that employee's previous post and does not alter other assignments. Welfare combines individual treatment and crew bonds. Records combines pending personnel events with employment history. The Crew & Relations drawer is opened contextually from the Staff page rather than occupying a permanent edge tab over the village.
