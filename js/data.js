const ROLES = {
  hauler: { c: "#8a6a3b", cap: 4, d: "Carries the most" },
  scout: { c: "#4f7a5a", cap: 2, d: "Lowers danger; reads intentions" },
  brawler: { c: "#a8403a", cap: 2, d: "Takes the edge off hits; intimidates" },
  accountant: {
    c: "#7a6aa8",
    cap: 2,
    d: "Quarterly Review; debt disputes and creative interpretation of totals",
  },
  clerk: {
    c: "#a8923a",
    cap: 2,
    d: "Form 27B; the correct form for situations in which no form is appropriate",
  },
  union: {
    c: "#5a8a8a",
    cap: 2,
    d: "Work Stoppage; collective bargaining and refusal to be eaten on company time",
  },
  lawyer: {
    c: "#8a5a7a",
    cap: 2,
    d: "Technicality; contracts, loopholes, and the precise definition of “alive”",
  },
  cutpurse: { c: "#6a6a6a", cap: 2, d: "Finds hidden compartments" },
  lamplighter: { c: "#c9922a", cap: 2, d: "Burns less oil" },
  debtor: { c: "#b08a6a", cap: 3, d: "Balanced generalist" },
  physician: { c: "#6aa88a", cap: 2, d: "Heals, halves injury chances" },
  huntsman: { c: "#7a8a4a", cap: 2, d: "Ranged shots, limited arrows" },
  smith: { c: "#8a7a7a", cap: 1, d: "Repairs items; tools take space" },
  negotiator: { c: "#5a7ab8", cap: 2, d: "Budget Meeting; general persuasion" },
  bureaucrat: {
    c: "#a89a6a",
    cap: 2,
    d: "Filing Error; delays, forms, and procedural obstruction",
  },
  auditor: {
    c: "#4a8a9a",
    cap: 2,
    d: "Inspection reveals weakness, discrepancies, and occasionally loot",
  },
  headsman: { c: "#7a2a2a", cap: 2, d: "Devastating single swing" },
  occultist: { c: "#4a2a6a", cap: 2, d: "Strong in the dark, at a price" },
  alchemist: { c: "#3a8a5a", cap: 2, d: "Tonics heal the whole party" },
  medic: { c: "#6a7fa8", cap: 2, d: "Patches 1 HP per stop" },
};

const ROLE_DLG = {
  accountant: { label: "Accountant", domain: "Financial arguments & debt disputes", bonus: 0.14 },
  lawyer: { label: "Lawyer", domain: "Contracts, loopholes & legal threats", bonus: 0.15 },
  union: { label: "Union Rep", domain: "Workers, labour disputes & bargaining", bonus: 0.15 },
  negotiator: { label: "Negotiator", domain: "General persuasion & de-escalation", bonus: 0.14 },
  bureaucrat: { label: "Bureaucrat", domain: "Forms, procedures & obstruction", bonus: 0.14 },
  brawler: { label: "Brawler", domain: "Intimidation & physical leverage", bonus: 0.12 },
  scout: { label: "Scout", domain: "Reading intentions & detecting deception", bonus: 0.12 },
  auditor: { label: "Auditor", domain: "Variance checks & book scrutiny", bonus: 0.11 },
  clerk: { label: "Clerk", domain: "Filing protocols & stamp verification", bonus: 0.1 },
};

const STANDING_TIERS = [
  { rank: 1, title: "Provisional Contractor", pressure: "Survival and debt" },
  { rank: 2, title: "Registered Concern", pressure: "Regular inspections" },
  { rank: 3, title: "Recognised Outfit", pressure: "Rival companies" },
  { rank: 4, title: "Chartered Enterprise", pressure: "Political obligations" },
  { rank: 5, title: "Public Institution", pressure: "Public expectations" },
  { rank: 6, title: "Departmental Authority", pressure: "Government interference" },
  { rank: 7, title: "Historical Institution", pressure: "Nobody remembers why it exists" },
];

const EXP_CONTRACTS = [
  {
    id: "salvage",
    name: "Standard Salvage Run",
    minStanding: 1,
    reqGuild: -5,
    quota: 1,
    rewardMult: 1,
    riskMod: 0,
    oilMod: 0,
    bonusGold: 0,
    reputation: {},
    desc: "A routine descent into the cellars. One crate is the minimum acceptable evidence that the day occurred.",
  },
  {
    id: "recovery",
    name: "Official Recovery Operation",
    minStanding: 1,
    reqGuild: -2,
    quota: 2,
    rewardMult: 1.2,
    riskMod: 0.03,
    oilMod: 0,
    bonusGold: 8,
    reputation: { bankStanding: 1, guildStanding: 1 },
    desc: "Recover company property, the ownership of which has never been in doubt (except during audits). Two crates required. Includes an 8g administrative fee and a 20% valuation uplift.",
  },
  {
    id: "rival_comm",
    name: "Rival Department Commission",
    minStanding: 2,
    reqGuild: 0,
    quota: 2,
    rewardMult: 1.25,
    riskMod: 0.04,
    oilMod: 0,
    bonusGold: 12,
    reputation: { guildStanding: 1, rivalRel: -1 },
    desc: "A rival department has commissioned work it cannot be seen commissioning. Two crates required. Includes 12g and a 25% valuation uplift. Relations may become complicated.",
  },
  {
    id: "high_stakes",
    name: "High-Risk Contract",
    minStanding: 2,
    reqGuild: 1,
    quota: 3,
    rewardMult: 1.45,
    riskMod: 0.08,
    oilMod: 0,
    bonusGold: 20,
    reputation: { bankStanding: 1 },
    desc: "Three crates required. The Bank has increased the valuation by 45% and added 20g. The danger allowance has also been increased, though nobody can locate the relevant form.",
  },
  {
    id: "property",
    name: "Company Asset Retrieval",
    minStanding: 3,
    reqGuild: 0,
    quota: 2,
    rewardMult: 1.3,
    riskMod: 0.05,
    oilMod: -0.5,
    bonusGold: 15,
    reputation: { bankStanding: 1, underRep: -1 },
    desc: "Retrieve assets belonging to the company, as established by a deed whose location is classified. Starts with 0.5 less oil; pays 15g and values crates 30% higher.",
  },
  {
    id: "investigation",
    name: "Past Expedition Investigation",
    minStanding: 3,
    reqGuild: 0,
    quota: 1,
    rewardMult: 1.2,
    riskMod: 0.04,
    oilMod: 0,
    bonusGold: 10,
    reputation: { settlements: 1, underRep: 1 },
    desc: "Investigate earlier shifts. The previous investigators are listed as missing, transferred, and successfully retired, depending on which department is asked.",
  },
  {
    id: "creature_debt",
    name: "Unpaid Creature Debt Collection",
    minStanding: 4,
    reqGuild: 1,
    quota: 2,
    rewardMult: 1.4,
    riskMod: 0.07,
    oilMod: 0,
    bonusGold: 18,
    reputation: { underRep: -1, guildStanding: 1 },
    desc: "Collect from entities that do not recognise currency, debt, or the authority of the Bank. Pays 18g and values crates 40% higher. Danger increases by 7%.",
  },
  {
    id: "gov_sponsored",
    name: "Government-Sponsored Run",
    minStanding: 5,
    reqGuild: 1,
    quota: 3,
    rewardMult: 1.55,
    riskMod: 0.06,
    oilMod: -0.5,
    bonusGold: 25,
    reputation: { bankStanding: 1, settlements: 1, rivalRel: -1 },
    desc: "A government-backed descent under strict terms. Starts with 0.5 less oil; requires three crates; pays 25g and increases crate value by 55%. The Minister has declined to visit.",
  },
];

const MAJOR_PROJECTS = [
  {
    id: "hq",
    name: "Company Headquarters",
    goldCost: 140,
    minStanding: 2,
    minTrips: 3,
    reqClues: 0,
    reqHeals: 0,
    reqRetired: 0,
    desc: "Establishes formal offices: +1 max roster cap, +2 daily upkeep, and +1 Standing progress.",
  },
  {
    id: "infirmary",
    name: "Medical Infirmary",
    goldCost: 120,
    minStanding: 1,
    minTrips: 2,
    reqClues: 0,
    reqHeals: 2,
    reqRetired: 0,
    desc: "Requires 2+ medical acts. Improves medical recovery (+1 HP) & lowers injury odds.",
  },
  {
    id: "training",
    name: "Training Hall",
    goldCost: 130,
    minStanding: 2,
    minTrips: 4,
    reqClues: 0,
    reqHeals: 0,
    reqRetired: 0,
    desc: "Grants +25% crew XP from expeditions and sharper field readiness.",
  },
  {
    id: "archive",
    name: "Expedition Archive",
    goldCost: 150,
    minStanding: 2,
    minTrips: 3,
    reqClues: 2,
    reqHeals: 0,
    reqRetired: 0,
    desc: "Requires 2+ recovered records. Unlocks archival value (+2g per recovered record).",
  },
  {
    id: "depot",
    name: "Supply Depot",
    goldCost: 125,
    minStanding: 1,
    minTrips: 2,
    reqClues: 0,
    reqHeals: 0,
    reqRetired: 0,
    desc: "Expeditions start with +1 oil and +1 crate capacity.",
  },
  {
    id: "memorial",
    name: "Memorial Hall",
    goldCost: 110,
    minStanding: 1,
    minTrips: 2,
    reqClues: 0,
    reqHeals: 0,
    reqRetired: 0,
    desc: "Honours fallen crew and grants +2 Prestige points plus civic/underground standing.",
  },
  {
    id: "legal",
    name: "Legal Department",
    goldCost: 155,
    minStanding: 3,
    minTrips: 5,
    reqClues: 1,
    reqHeals: 0,
    reqRetired: 0,
    desc: "Requires 1+ record. Reduces daily maintenance by 25% and eases penalties.",
  },
  {
    id: "pension",
    name: "Pension Office",
    goldCost: 145,
    minStanding: 4,
    minTrips: 6,
    reqClues: 1,
    reqHeals: 0,
    reqRetired: 1,
    desc: "Requires 1+ retired veteran. Boosts retired staff bonuses (+2g/retired upkeep).",
  },
  {
    id: "clinic2",
    name: "Village Clinic: Second Bed",
    goldCost: 55,
    minStanding: 1,
    minTrips: 1,
    reqClues: 0,
    reqHeals: 0,
    reqRetired: 0,
    reqClinicLevel: 1,
    desc: "Adds a second recovery bed to the Village Clinic.",
  },
  {
    id: "clinic3",
    name: "Village Clinic: Treatment Room",
    goldCost: 90,
    minStanding: 1,
    minTrips: 2,
    reqClues: 0,
    reqHeals: 0,
    reqRetired: 0,
    reqClinicLevel: 2,
    desc: "Adds a third bed and improves daily patient recovery by 1 HP.",
  },
  {
    id: "clinic4",
    name: "Village Clinic: Expanded Ward",
    goldCost: 140,
    minStanding: 1,
    minTrips: 3,
    reqClues: 0,
    reqHeals: 0,
    reqRetired: 0,
    reqClinicLevel: 3,
    desc: "Adds a fourth bed and improves daily patient recovery by another 1 HP.",
  },
];

/* ===== THE PERMANENT CHARTER (endgame) ===== */
const CHARTER_FEE = 550;
const CHARTER_RESERVE = 150;
const CHARTER_FACTIONS = ["bankStanding", "guildStanding", "settlements", "underRep", "rivalRel"];
const charterStoryRecords = () =>
  (S.clues || []).filter(
    c => c && c.n && !/^\[(Incident|Rival Company Report|Founding Record)\]/.test(c.n),
  ).length;
const lvlOf = w => w.level || levelFromXp(w.xp || 0);
const upTiers = () => ["sacks", "lamp", "mkt", "dorm"].filter(k => (S[k] || 0) >= 2).length;
const CHARTER_REQ = [
  {
    k: "rank",
    t: "Company Standing Rank 7 (Historical Institution)",
    ok: () => computeStanding() && S.standingRank >= 7,
    p: () => "Rank " + (S.standingRank || 1) + "/7",
  },
  {
    k: "proj",
    t: "All eight major projects built",
    ok: () => MAJOR_PROJECTS.every(p => S.projects[p.id]),
    p: () => MAJOR_PROJECTS.filter(p => S.projects[p.id]).length + "/8",
  },
  {
    k: "rec",
    t: "14+ recovered records on file",
    ok: () => (S.clues || []).length >= 14,
    p: () => (S.clues || []).length + "/14",
  },
  {
    k: "story",
    t: "2+ story, field or discovery records (not incident or rival filler)",
    ok: () => charterStoryRecords() >= 2,
    p: () => Math.min(2, charterStoryRecords()) + "/2",
  },
  {
    k: "bank",
    t: "Bank Standing +4 or better",
    ok: () => (S.rep.bankStanding || 0) >= 4,
    p: () => (S.rep.bankStanding || 0) + "/4",
  },
  {
    k: "guild",
    t: "Guild standing +4 or better",
    ok: () => (S.rep.guildStanding || 0) >= 4,
    p: () => (S.rep.guildStanding || 0) + "/4",
  },
  {
    k: "settle",
    t: "Settlements +2 or better, or no faction below -1",
    ok: () => (S.rep.settlements || 0) >= 2 || CHARTER_FACTIONS.every(f => (S.rep[f] || 0) >= -1),
  },
  {
    k: "under",
    t: "Underground Reputation +2 or better",
    ok: () => (S.rep.underRep || 0) >= 2,
    p: () => (S.rep.underRep || 0) + "/2",
  },
  {
    k: "rat",
    t: "Rat Council Favour +2 or better",
    ok: () => (S.rep.ratFavour || 0) >= 2,
    p: () => (S.rep.ratFavour || 0) + "/2",
  },
  {
    k: "ret",
    t: "3+ retired veterans on headquarters staff",
    ok: () => (S.retired || []).length >= 3,
    p: () => (S.retired || []).length + "/3",
  },
  {
    k: "retlv",
    t: "At least one veteran retired at Level 7+",
    ok: () => (S.retired || []).some(r => (r.level || 0) >= 7),
  },
  {
    k: "crew6",
    t: "A full roster of 6+ active crew",
    ok: () => S.crew.length >= 6,
    p: () => S.crew.length + "/6",
  },
  {
    k: "lv5",
    t: "Two active crew at Level 5 or higher",
    ok: () => S.crew.filter(w => lvlOf(w) >= 5).length >= 2,
    p: () => Math.min(2, S.crew.filter(w => lvlOf(w) >= 5).length) + "/2",
  },
  {
    k: "deep",
    t: "One expedition at depth 7+ with the full quota met",
    ok: () => (S.deepQuota || 0) >= 7,
    p: () => "best " + (S.deepQuota || 0) + "/7",
  },
  {
    k: "quota5",
    t: "Meet the quota on 5 expeditions",
    ok: () => (S.quotaRuns || 0) >= 5,
    p: () => Math.min(5, S.quotaRuns || 0) + "/5",
  },
  {
    k: "types",
    t: "Complete 4 different contract types",
    ok: () => Object.keys(S.contractsDone || {}).length >= 4,
    p: () => Math.min(4, Object.keys(S.contractsDone || {}).length) + "/4",
  },
  {
    k: "flaw",
    t: "3 expeditions with quota met and nobody lost",
    ok: () => (S.cleanRuns || 0) >= 3,
    p: () => Math.min(3, S.cleanRuns || 0) + "/3",
  },
  {
    k: "clean",
    t: "No defaults on the ledger (or debt settled at least once)",
    ok: () => (S.defs || 0) === 0 || !!S.debtPaidOnce,
  },
  {
    k: "earn",
    t: "1,500g earned over the company's lifetime",
    ok: () => (S.total || 0) >= 1500,
    p: () => Math.min(1500, S.total || 0) + "/1500",
  },
  {
    k: "outfit",
    t: "Sacks, lamp, market and dormitory each upgraded to tier 2+",
    ok: () => upTiers() >= 4,
    p: () => upTiers() + "/4",
  },
  {
    k: "fee",
    t:
      CHARTER_FEE +
      "g filing fee plus " +
      CHARTER_RESERVE +
      "g reserve (" +
      (CHARTER_FEE + CHARTER_RESERVE) +
      "g on hand)",
    ok: () => S.gold >= CHARTER_FEE + CHARTER_RESERVE,
    p: () => S.gold + "/" + (CHARTER_FEE + CHARTER_RESERVE) + "g",
  },
];
const CHARTER_MODS = [
  {
    id: "ceremonial",
    name: "Ceremonial Year",
    desc: "Rewards +15%, but the Guild wants a speech: risk +3%.",
    rewardMult: 1.15,
    riskMod: 0.03,
    bonusGold: 0,
    oilMod: 0,
  },
  {
    id: "austerity",
    name: "Austerity Directive",
    desc: "Oil allowance −1, rewards +25%.",
    rewardMult: 1.25,
    riskMod: 0,
    bonusGold: 0,
    oilMod: -1,
  },
  {
    id: "audit",
    name: "Surprise Inspection Season",
    desc: "Risk +6%, +18g commendation per run.",
    rewardMult: 1,
    riskMod: 0.06,
    bonusGold: 18,
    oilMod: 0,
  },
  {
    id: "surplus",
    name: "Surplus Quarter",
    desc: "Start with +1.5 oil; rewards −10%.",
    rewardMult: 0.9,
    riskMod: -0.02,
    bonusGold: 0,
    oilMod: 1.5,
  },
  {
    id: "heritage",
    name: "Heritage Week",
    desc: "Historical discoveries are far more likely. Risk +2%.",
    rewardMult: 1,
    riskMod: 0.02,
    bonusGold: 0,
    oilMod: 0,
    disc: 0.18,
  },
  {
    id: "merger",
    name: "Merger Rumours",
    desc: "Rewards +35%, risk +8%. Nobody can say who merged.",
    rewardMult: 1.35,
    riskMod: 0.08,
    bonusGold: 0,
    oilMod: 0,
  },
];
const CHARTER_CONTRACTS = [
  {
    id: "ch_commission",
    charter: true,
    name: "Charter Commission",
    minStanding: 7,
    reqGuild: 0,
    quota: 3,
    rewardMult: 1.7,
    riskMod: 0.08,
    oilMod: 0,
    bonusGold: 30,
    reputation: { guildStanding: 1, bankStanding: 1 },
    desc: "Standing government business. 3+ crates, +70% value, +30g, elevated risk.",
  },
  {
    id: "ch_survey",
    charter: true,
    name: "Deep Survey for the Record",
    minStanding: 7,
    reqGuild: 0,
    quota: 4,
    rewardMult: 1.9,
    riskMod: 0.13,
    oilMod: -0.5,
    bonusGold: 45,
    reputation: { settlements: 1, rivalRel: -1 },
    desc: "Hazardous cartography. 4+ crates, +90% value, +45g, severe risk. Better odds of historic finds.",
  },
  {
    id: "ch_unfinished",
    charter: true,
    name: "Ministry of Unfinished Business",
    minStanding: 7,
    reqGuild: 1,
    quota: 2,
    rewardMult: 2.2,
    riskMod: 0.17,
    oilMod: -1,
    bonusGold: 60,
    reputation: { underRep: -1, guildStanding: 1 },
    desc: "Things nobody remembers ordering. 2+ crates, +120% value, +60g, extreme risk.",
  },
];
const ADV_SPECS = [
  {
    id: "inst_memory",
    name: "Institutional Memory",
    desc: "+3 XP and +4g per expedition. Remembers every form ever filed.",
  },
  {
    id: "charter_authority",
    name: "Charter Authority",
    desc: "Expedition danger −4%. Speaks with the Charter's voice.",
  },
  {
    id: "chief_of_section",
    name: "Chief of Section",
    desc: "Adds +1 crate to the party's carrying capacity (a sub-department follows them).",
  },
  {
    id: "historian",
    name: "Company Historian",
    desc: "Historic discoveries +15% likely and worth +15g more.",
  },
];
const PRESTIGE_PROJECTS = [
  {
    id: "p_atrium",
    name: "The Grand Atrium",
    goldCost: 260,
    pts: 4,
    desc: "A lobby large enough to accommodate the company, its creditors, and the creditors of its creditors. Daily upkeep −3g; Guild +1.",
  },
  {
    id: "p_statue",
    name: "Founders' Statue",
    goldCost: 300,
    pts: 5,
    desc: "Bronze likeness of someone. Recovered crates sell +10%; Settlements +1.",
  },
  {
    id: "p_bureau",
    name: "Deep Survey Bureau",
    goldCost: 340,
    pts: 4,
    desc: "Expeditions start with +1 oil; historic discoveries 10% likelier.",
  },
  {
    id: "p_rail",
    name: "Private Rail Siding",
    goldCost: 380,
    pts: 5,
    desc: "A private railway descending into the hole. Nobody has established who is responsible for the return journey. +1 crate capacity; danger −3%.",
  },
  {
    id: "p_dept",
    name: "Department of Departments",
    goldCost: 480,
    pts: 8,
    desc: "A department whose sole purpose is to supervise the other departments. It has requested a larger department. Upkeep −15%; +4g per run in paperwork rebates.",
  },
];
const HIST_FINDS = [
  {
    n: "The Founding Ledger",
    detail: "The company's first account book. The first entry reads: 'Why are we down here?'",
    gold: 40,
    pts: 3,
  },
  {
    n: "Surveyor's Brass Compass",
    detail:
      "Points towards the Bank regardless of where it is held, how it is turned, or whether the Bank is on the same continent. Cataloguers have classified this as a feature.",
    gold: 30,
    pts: 2,
  },
  {
    n: "Charter of the Lower Cellars",
    detail: "A forgotten treaty granting the company the right to 'be here'.",
    gold: 50,
    pts: 3,
  },
  {
    n: "Rival Founder's Tombstone",
    detail: "Gripe & Sons, 'We Were Here First'. The date predates the hole.",
    gold: 35,
    pts: 3,
  },
  {
    n: "Sealed Minutes of the First Strike",
    detail: "The earliest recorded work stoppage. It is still ongoing.",
    gold: 45,
    pts: 3,
  },
  {
    n: "The Unlabelled Crate",
    detail: "Inventory number zero. Opening it was forbidden by a memo that has since been lost.",
    gold: 55,
    pts: 4,
  },
  {
    n: "A Portrait of the Previous Company",
    detail: "Smiling employees. All of them look like the current ones.",
    gold: 40,
    pts: 3,
  },
  {
    n: "Map of the Deepest Floor",
    detail:
      "The final room is marked “HEAD OFFICE”. A note beneath it reads “temporarily unavailable pending review”.",
    gold: 60,
    pts: 4,
  },
];
const ABSURD_DUTIES = [
  { t: "The Guild requires a ceremonial ribbon-cutting for a door that was already open.", g: -6 },
  { t: "A commemorative plaque is unveiled for a memo. The memo is thrilled.", g: -4, p: 1 },
  {
    t: "The Ministry audits the audit of the audit. The company is found “broadly consistent”, the highest rating available to an organisation that has not misplaced the original audit.",
    g: 8,
  },
  {
    t: "A statue of the company's mascot is delivered. Nobody recalls adopting a mascot.",
    g: -8,
    p: 1,
  },
  {
    t: "The Bank sends flowers on the company’s behalf, charges the company for them, and requests reimbursement for the time spent arranging delivery.",
    g: -5,
  },
  { t: "A school child's essay on the company wins a prize. Licensing fees arrive.", g: 12 },
  {
    t: "The government adds the company to its flag, then invoices the company for the ink on the grounds that it is now partly responsible for national representation.",
    g: -7,
    p: 1,
  },
];
const LEGACY_TITLES = [
  [0, "Newly Chartered"],
  [10, "Established Fixture"],
  [25, "Local Landmark"],
  [45, "National Monument"],
  [70, "Institution Beyond Reason"],
  [100, "Geological Feature"],
];

EXP_CONTRACTS.push(...CHARTER_CONTRACTS);
const QUIRK = {
  recovery: {
    ambCrate: 0.03,
    txt: "Company crates attract thieves: +3% ambush chance per crate carried.",
  },
  rival_comm: {
    sneak: 0.06,
    talk: -0.04,
    txt: "Rivals are watching: sneak choices +6% risk, talk choices −4%.",
  },
  high_stakes: {
    deepStress: 1,
    txt: "Every descent below depth 4 adds +1 stress to the whole party.",
  },
  property: { sneak: 0.08, txt: "Bypassing is trespass: sneak choices +8% risk." },
  investigation: {
    talk: -0.06,
    fight: 0.04,
    txt: "Witnesses cooperate: talk −6% risk, fighting +4%.",
  },
  creature_debt: {
    talk: 0.08,
    fight: -0.04,
    txt: "Creatures ignore money: talk +8% risk, fighting −4%.",
  },
  gov_sponsored: {
    sneak: 0.06,
    xc: 1.25,
    txt: "Paperwork forbids stealth (+6% sneak risk) and safe extraction costs 25% more.",
  },
};
EXP_CONTRACTS.forEach(c => {
  if (QUIRK[c.id]) c.desc += " Wrinkle: " + QUIRK[c.id].txt;
});
const quirkRisk = (ct, c) => {
  const q = QUIRK[ct && ct.id] || {};
  return c.y === "s" ? q.sneak || 0 : c.y === "t" ? q.talk || 0 : c.y === "f" ? q.fight || 0 : 0;
};
const depthHazard = d => (d >= 12 ? 0.1 : d >= 8 ? 0.06 : d >= 5 ? 0.03 : 0);
const ambExtra = T => {
  const q = QUIRK[(T.contract || {}).id] || {};
  return (T.depth >= 8 ? 0.02 : 0) * T.crates + (q.ambCrate || 0) * T.crates;
};
const rivalLocked = c => !!(S.rivalBlock && S.rivalBlock.id === c.id && S.day < S.rivalBlock.until);
const RIVAL_OUTFITS = [
  "The Unfortunate Associates",
  "Gripe & Sons Salvage",
  "The Brass Ledger Co.",
  "Midnight Pick & Shovel",
  "The Subterranean Receivers",
];

const ROLE_SPECIALITIES = {
  brawler: [
    {
      id: "hard_knuckles",
      name: "Hard Knuckles",
      desc: "Heavy Blow & attacks deal +2 bonus damage.",
    },
    {
      id: "thick_skull",
      name: "Thick Skull",
      desc: "Reduces physical damage taken by 1 more point.",
    },
    {
      id: "last_one_standing",
      name: "Last One Standing",
      desc: "Deals +3 damage when alone or at/below 50% HP.",
    },
  ],
  scout: [
    {
      id: "keen_eye",
      name: "Keen Eye",
      desc: "Lowers encounter danger by 6% and spots extra loot.",
    },
    {
      id: "quick_escape",
      name: "Quick Escape",
      desc: "Reduces ambush risk by 12% and retreat crate loss.",
    },
    {
      id: "trap_sense",
      name: "Trap Sense",
      desc: "Reduces hazard stress on sneak choices & aids talks.",
    },
  ],
  medic: [
    {
      id: "field_surgery",
      name: "Field Surgery",
      desc: "Patch Up heals +2 extra HP and clears 1 stress.",
    },
    {
      id: "steady_hands",
      name: "Steady Hands",
      desc: "Further halves lasting injury odds on heavy blows.",
    },
    {
      id: "emergency_stimulant",
      name: "Emergency Stimulant",
      desc: "Grants +1 extra HP on expedition return.",
    },
  ],
  accountant: [
    {
      id: "expense_manipulation",
      name: "Expense Manipulation",
      desc: "Cuts daily upkeep by 2g per completed expedition.",
    },
    {
      id: "contingency_fund",
      name: "Contingency Fund",
      desc: "Recovers +6g on successful expedition returns.",
    },
    {
      id: "creative_accounting",
      name: "Creative Accounting",
      desc: "Quarterly Review also recovers +1 crate.",
    },
  ],
  hauler: [
    { id: "pack_mule", name: "Pack Mule", desc: "Adds +2 personal carry capacity on expeditions." },
    {
      id: "iron_back",
      name: "Iron Back",
      desc: "Reduces stress when carrying heavy loads (5+ crates).",
    },
    {
      id: "extra_capacity",
      name: "Extra Capacity",
      desc: "Adds +1 bonus crate on salvages at depth 2+.",
    },
  ],
  bureaucrat: [
    {
      id: "procedural_delay",
      name: "Procedural Delay",
      desc: "Form 27B also weakens enemy attack (−1) for 1 turn.",
    },
    { id: "form_27_b", name: "Form 27-B", desc: "Files a signed Form R-19 on successful returns." },
    {
      id: "mandatory_reconsideration",
      name: "Mandatory Reconsideration",
      desc: "Reduces negotiation failure risk by 10%.",
    },
  ],
};
const DEFAULT_SPECS = [
  {
    id: "field_tactics",
    name: "Field Tactics",
    desc: "Role ability gains +2 potency in combat & +5% talk poise.",
  },
  {
    id: "deep_acumen",
    name: "Deep Acumen",
    desc: "Lowers subterranean danger by 6% & adds +1 XP/run.",
  },
  { id: "iron_ledger", name: "Iron Ledger", desc: "Adds +6g bonus salvage on successful returns." },
];
function specsForRole(role) {
  return ROLE_SPECIALITIES[role] || DEFAULT_SPECS;
}
function hasSpec(w, id) {
  return !!(w && Array.isArray(w.specs) && w.specs.includes(id));
}
function levelFromXp(xp) {
  const thresholds = [0, 15, 35, 60, 90, 125, 165, 210, 260, 315];
  let lvl = 1;
  for (let i = 0; i < thresholds.length; i++) {
    if ((xp || 0) >= thresholds[i]) lvl = i + 1;
  }
  return Math.min(10, lvl);
}
function nextLevelXp(lvl) {
  const thresholds = [0, 15, 35, 60, 90, 125, 165, 210, 260, 315, 999];
  return thresholds[Math.min(10, lvl)] || 999;
}
function pushBio(w, line) {
  if (!w || !line) return;
  w.bio = w.bio || [];
  if (!w.bio.includes(line)) {
    w.bio.push(line);
    if (w.bio.length > 12) w.bio.shift();
  }
}
function lRankNote(lvl) {
  if (lvl === 5) return " · Role ability upgraded (Tier I)";
  if (lvl === 9) return " · Role ability upgraded (Tier II)";
  if (lvl === 10) return " · Veteran";
  return "";
}
function grantXp(w, amount, reason, tierLabel) {
  if (!w || amount <= 0) return;
  const prevLvl = w.level || levelFromXp(w.xp || 0);
  const prevMax = w.max;
  w.xp = (w.xp || 0) + amount;
  const newLvl = levelFromXp(w.xp);
  w.level = newLvl;
  for (let l = prevLvl + 1; l <= newLvl; l++) {
    if ([2, 4, 6, 8].includes(l)) {
      w.max += 1;
      w.hp = Math.min(w.max, w.hp + 1);
    }
    if (l === 10) pushBio(w, "Attained Veteran status (Level 10) through sheer persistence.");
    if (l === 10 && S && S.charter) queueCharterSpec(w);
    if ([3, 7].includes(l)) {
      w.pendingSpecs = w.pendingSpecs || [];
      const slot = l === 3 ? 1 : 2;
      if (!w.pendingSpecs.some(x => x.slot === slot) && (!w.specs || w.specs.length < slot)) {
        w.pendingSpecs.push({ slot, level: l, options: specsForRole(w.role).map(s => s.id) });
      }
    }
  }
  if (newLvl > prevLvl) {
    const hpGain = w.max - prevMax;
    pushBio(
      w,
      `Reached Level ${newLvl}${hpGain > 0 ? ` (+${hpGain} max HP)` : ""}${lRankNote(newLvl)}.`,
    );
  }
  if (reason) pushBio(w, `${reason} (+${amount} XP${tierLabel ? ", " + tierLabel : ""}).`);
}
function queueCharterSpec(w) {
  w.pendingSpecs = w.pendingSpecs || [];
  w.specs = w.specs || [];
  if ((w.level || 1) >= 10 && w.specs.length < 3 && !w.pendingSpecs.some(x => x.slot === 3))
    w.pendingSpecs.push({ slot: 3, level: 10, options: ADV_SPECS.map(x => x.id) });
}
function chooseSpeciality(workerId, slot, specId) {
  const w = S.crew.find(x => x.id === workerId);
  if (!w) return;
  w.specs = w.specs || [];
  if (!w.specs.includes(specId)) w.specs.push(specId);
  w.pendingSpecs = (w.pendingSpecs || []).filter(p => p.slot !== slot);
  const so =
    specsForRole(w.role).find(x => x.id === specId) ||
    DEFAULT_SPECS.concat(ADV_SPECS).find(x => x.id === specId);
  if (so) pushBio(w, `Adopted speciality “${so.name}” — ${so.desc}`);
  sfx("promotion");
  render();
}
function retiredRoleBonusText(role) {
  const map = {
    medic: "Retired Medic: +1 HP recovery on clinic/leave & −15% injury chance.",
    scout: "Retired Scout: −6% expedition encounter danger.",
    accountant: "Retired Accountant: −3g off daily company maintenance.",
    brawler: "Retired Brawler: +1 combat damage across expedition clashes.",
    hauler: "Retired Hauler: +2 company crate carry capacity.",
    bureaucrat: "Retired Bureaucrat: −6% negotiation failure risk & +1 Form R-19 on return.",
  };
  return map[role] || `Retired ${role}: provides institutional oversight and occasional favours.`;
}
function retireCrewMember(id) {
  if (!S || S.trip) return;
  const idx = S.crew.findIndex(w => w.id === id);
  if (idx < 0) return;
  const w = S.crew[idx];
  const lvl = w.level || levelFromXp(w.xp || 0);
  if (lvl < 5) {
    S.msg = `${esc(w.name)} must reach at least Level 5 before retiring.`;
    render();
    return;
  }
  if (S.gold < 12) {
    S.msg = "The retirement ceremony costs 12g.";
    render();
    return;
  }
  if ((S.r19Forms || 0) < 3) {
    S.msg = "Retirement requires three signed copies of Form R-19.";
    render();
    return;
  }
  S.gold -= 12;
  S.sp = (S.sp || 0) + 12;
  S.r19Forms -= 3;
  S.crew.splice(idx, 1);
  S.sel = S.sel.filter(x => x !== id);
  if (S.inspect === id) S.inspect = null;
  S.retired = S.retired || [];
  pushBio(w, "Retired with ceremony and three signed copies of Form R-19 into Headquarters staff.");
  S.retired.push({
    id: w.id,
    name: w.name,
    role: w.role,
    level: lvl,
    xp: w.xp || 0,
    trips: w.trips || 0,
    earn: w.earn || 0,
    best: w.best || 0,
    bio: [...(w.bio || [])],
    favourUsedDay: 0,
    benefitText: retiredRoleBonusText(w.role),
  });
  modRep("guildStanding", 1);
  S.msg = `<span class="stamp">RETIRED</span> ${esc(w.name)} (${esc(w.role)}, Lv.${lvl}) completed the 12g ceremony with three signed copies of Form R-19 and joined Headquarters staff.`;
  sfx("stamp");
  render();
}
function claimRetiredFavour(retIdx) {
  S.retired = S.retired || [];
  const r = S.retired[retIdx];
  if (!r || r.favourUsedDay === S.day) return;
  r.favourUsedDay = S.day;
  const roll = rnd(3);
  if (roll === 0) {
    S.gold += 15;
    S.total += 15;
    S.msg = `${esc(r.name)} calls in an old debt from Headquarters: +15g for the company.`;
  } else if (roll === 1) {
    S.oil = Math.min(8 + 2 * S.lamp, oil1(S.oil + 1.5));
    S.msg = `${esc(r.name)} routes a spare drum of oil to the lamp: +1.5 oil.`;
  } else {
    S.r19Forms = (S.r19Forms || 0) + 1;
    S.msg = `${esc(r.name)} countersigns a spare copy of Form R-19: +1 Form R-19.`;
  }
  sfx(roll === 0 ? "coin" : roll === 1 ? "oilRefill" : "paperwork");
  render();
}
function computeStanding() {
  ensureRep();
  const projCount = Object.values(S.projects).filter(Boolean).length;
  const score =
    S.round -
    1 +
    (S.pres || 0) +
    projCount +
    S.retired.length +
    Math.floor(S.clues.length / 2) +
    Math.max(0, (S.rep.guildStanding || 0) + (S.rep.bankStanding || 0));
  const rank = Math.max(1, Math.min(7, 1 + Math.floor(score / 2)));
  S.standingRank = rank;
  if (S.charter) {
    S.standingRank = 7;
    return Object.assign({}, STANDING_TIERS[6], {
      rank: 7,
      pressure: "Maintaining an increasingly absurd institution",
      title: "Historical Institution (Chartered)",
    });
  }
  return STANDING_TIERS[rank - 1];
}
function dailyMaintenanceCost() {
  if (!S) return 0;
  const st = computeStanding();
  const accRetired = (S.retired || []).filter(r => r.role === "accountant").length;
  const expAccBonus = (S.crew || []).reduce(
    (a, w) => a + (hasSpec(w, "expense_manipulation") ? (w.trips || 0) * 2 : 0),
    0,
  );
  let base =
    4 +
    (S.crew || []).length +
    (st.rank - 1) * 2 +
    (S.projects && S.projects.hq ? 2 : 0) +
    (S.projects && S.projects.pension ? (S.retired || []).length * 2 : 0);
  base -=
    accRetired * 3 +
    expAccBonus +
    ((S.crew || []).some(w => w.assignment === "quartermaster") ? 1 : 0);
  if (S.projects && S.projects.legal) base = Math.round(base * 0.75);
  if (((S.rep && S.rep.bankStanding) || 0) <= -2) base += 3;
  if (S.charter) {
    base += charterOverhead();
    if (prestigeHas("p_atrium")) base -= 3;
    if (prestigeHas("p_dept")) base = Math.round(base * 0.85);
  }
  return Math.max(2, base);
}
const BUILD_DAYS = {
  infirmary: 1,
  training: 1,
  depot: 1,
  memorial: 1,
  clinic2: 1,
  clinic3: 1,
  clinic4: 2,
  hq: 2,
  archive: 2,
  pension: 2,
  legal: 3,
};
MAJOR_PROJECTS.forEach(p => (p.buildDays = BUILD_DAYS[p.id] || 1));
const dayWord = n => n + " day" + (n === 1 ? "" : "s");
function completeProject(id) {
  const p = MAJOR_PROJECTS.find(x => x.id === id);
  if (!p) return "";
  S.projects[id] = true;
  if (id === "memorial") {
    LIFE.pp = (LIFE.pp || 0) + 2;
    svL();
    modRep("settlements", 1);
    modRep("underRep", 1);
  }
  if (id === "hq") {
    modRep("guildStanding", 1);
  }
  computeStanding();
  S.projNote = `<span class="stamp">PROJECT BUILT</span> Completed <b>${esc(p.name)}</b>. ${esc(p.desc)}`;
  sfx("upgrade");
  return S.projNote;
}
function tickProjectConstruction() {
  const a = S && S.activeProject;
  if (!a) return "";
  a.daysLeft--;
  if (a.daysLeft > 0) return "";
  S.activeProject = null;
  const note = completeProject(a.id);
  S.msg = (S.msg ? S.msg + " " : "") + note;
  return note;
}
function buildProject(id) {
  const p = MAJOR_PROJECTS.find(x => x.id === id);
  if (!p || S.trip) return;
  ensureRep();
  if (S.projects[id] || S.activeProject) return;
  const st = computeStanding();
  const totalTrips =
    (S.crew || []).reduce((a, w) => a + (w.trips || 0), 0) +
    (S.retired || []).reduce((a, r) => a + (r.trips || 0), 0);
  const heals = S.healsCount || 0;
  const clues = (S.clues || []).length;
  const retCount = (S.retired || []).length,
    clinicLevel = S.clinic?.level || 1;
  if (
    S.gold < p.goldCost ||
    st.rank < p.minStanding ||
    totalTrips < p.minTrips ||
    clues < p.reqClues ||
    heals < p.reqHeals ||
    retCount < p.reqRetired ||
    (p.reqClinicLevel && clinicLevel !== p.reqClinicLevel)
  )
    return;
  S.gold -= p.goldCost;
  S.spent = 1;
  S.sp = (S.sp || 0) + p.goldCost;
  S.activeProject = { id, daysLeft: p.buildDays, total: p.buildDays, start: S.day };
  S.projNote = "";
  S.msg = `<span class="stamp">CONSTRUCTION STARTED</span> <b>${esc(p.name)}</b> will be ready in ${dayWord(p.buildDays)}. Its benefits only apply once it is finished.`;
  sfx("paperwork");
  render();
}
