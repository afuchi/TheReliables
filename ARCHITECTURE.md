# The Reliables: code layout

The game is split into small files, but intentionally remains framework-free vanilla JavaScript.

## Load order

The scripts are classic browser scripts, loaded in order at the end of `index.html`. Keep that order intact.

They share the same page-level JavaScript environment. This is deliberate for the first refactor pass: the existing game uses shared top-level state and HTML-generated controls. Converting files independently to ES modules would change scope and break shared function access unless the event system and dependencies were migrated at the same time.

## Shared runtime contract

`core.js` owns the shared campaign state declarations:

- `S`: current company/campaign state, loaded and saved by `company.js`.
- `uid`: shared crew/candidate ID counter.
- `LIFE`: persistent achievement records, stored separately in `localStorage` under `rel_ach`.

Keep these declarations in `core.js` so feature files do not silently become competing owners of global state. `world.js` owns world content and crew creation helpers, not the lifetime of the shared state variables.

The headquarters shell (`hq-shell.js`), headquarters screens (`headquarters.js`), Guild/settings windows (`guild.js`) and records archive (`records.js`) use `data-action` attributes handled by one delegated document listener. This covers project commissioning, dialogue choices, company setup, banking, contracts, expedition controls, combat, upgrades, recovery, obligations, department shortcuts, Guild services, settings and records navigation. The isometric yard buildings also support Enter/Space activation. Remaining inline handlers are confined to smaller feature files; migrate them by feature area before considering ES modules.

## Stylesheets

The CSS files are linked in this order in `index.html`. Keep the order intact because later files intentionally override earlier rules.

| File | Responsibility |
|---|---|
| `base.css` | Original base styles and shared components |
| `refinements.css` | Follow-up layout and component refinements |
| `headquarters.css` | Main headquarters visual direction and workspace styling |
| `fixes.css` | Final responsive and interaction fixes |

## Game scripts

| File | Responsibility |
|---|---|
| `core.js` | DOM helpers, audio and shared primitives |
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
| `expedition.js` | Encounters, retreat, combat and rewards |
| `company.js` | Save/load, boot, economy and company state |
| `personnel.js` | Crew portraits, cards and personnel files |
| `guild.js` | Guild services and department windows |
| `headquarters.js` | Headquarters screens, upgrades and rendering |
| `journey.js` | Expedition flow and resolution |
| `hq-shell.js` | Headquarters drawer and navigation shell |
| `fight-log.js` | Fight-log auto-scroll behavior |

## Refactor rules

1. Preserve script order unless dependencies are deliberately changed.
2. Keep game state in one shared source; do not create duplicate crew, faction or economy state.
3. Keep this branch behavior-preserving until browser smoke tests pass.
4. Migrate inline handlers to explicit event listeners before converting the game to ES modules.
5. Make feature changes separately from structural changes so regressions are easier to locate.
