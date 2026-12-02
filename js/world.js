const EV = [
  {
    n: "A chest labelled “DO NOT OPEN. Management. This Means You.”",
    min: 1,
    c: [
      {
        t: "Open it",
        p: 0.4,
        g: 3,
        h: 3,
        s: 2,
        ok: "Coins, a mild curse, and a receipt for the curse. Mostly coins.",
        no: "It bites. Stores has confirmed that chests are not authorised to bite.",
      },
      {
        t: "Poke it with a stick",
        p: 0.1,
        g: 1,
        h: 1,
        s: 1,
        ok: "One coin rolls out. The stick is entered as a successful safety intervention.",
        no: "The stick is eaten. Morale is marked as “consumed with equipment”.",
      },
    ],
  },
  {
    n: "A patch of glowing mushrooms hums the company anthem. Nobody remembers approving one.",
    min: 1,
    c: [
      {
        t: "Harvest them",
        p: 0.3,
        g: 2,
        h: 2,
        s: 3,
        ok: "They scream a little, then sell well. Accounts classifies the screaming as packaging noise.",
        no: "The tune turns out to be a warning. The mushrooms have filed it under “staff communications”.",
      },
      {
        t: "Sing along",
        p: 0.15,
        g: 1,
        h: 1,
        s: 2,
        ok: "They drop a few spores of gratitude. Sellable.",
        no: "You were flat. They take it personally.",
      },
    ],
  },
  {
    n: "A cave-in has occupied the corridor. The Foreman insists the rubble is technically unassigned floor.",
    min: 1,
    c: [
      {
        t: "Squeeze through",
        p: 0.4,
        g: 3,
        h: 3,
        s: 2,
        ok: "You emerge on the other side, slightly flatter and carrying a revised understanding of ceiling ownership.",
        no: "The tunnel wins the argument. The company is advised not to appeal while still inside it.",
      },
      {
        t: "Dig around",
        p: 0.2,
        g: 1,
        h: 2,
        s: 1,
        ok: "Slow, dull, and profitable. The tunnel submits a complaint about unauthorised excavation.",
        no: "Digging is a mistake the ceiling shares.",
      },
    ],
  },
  {
    n: "Three cultists are conducting a procurement ritual around a vending machine.",
    min: 2,
    c: [
      {
        t: "Rob them",
        p: 0.35,
        g: 4,
        h: 3,
        s: 2,
        ok: "Their offering plate is full. The machine has been operating without a licence for years.",
        no: "The machine rejects the transaction and initiates debt recovery.",
      },
      {
        t: "Join the ritual",
        p: 0.25,
        g: 2,
        h: 2,
        s: 3,
        ok: "You are blessed with exact change.",
        no: "You were not on the guest list.",
      },
    ],
  },
  {
    n: "A skeleton asks whether the company dental plan covers employees who are already dead.",
    min: 2,
    c: [
      {
        t: "Lie and loot",
        p: 0.3,
        g: 3,
        h: 2,
        s: 2,
        ok: "The dentist is a lie. The loot is real. Benefits has declined to comment.",
        no: "It knows you lied. It has had several centuries to complete the relevant training.",
      },
      {
        t: "Help it search",
        p: 0.15,
        g: 1,
        h: 1,
        s: 3,
        ok: "You find the dentist. He is also a skeleton and accepts payment in teeth. The arrangement is not covered by the company plan.",
        no: "The dentist finds you instead. He has brought the invoice.",
      },
    ],
  },
  {
    n: "A vault door bears a plaque: “FREE SAMPLES. ONE PER CUSTOMER. CUSTOMERS MUST BE ALIVE.”",
    min: 3,
    c: [
      {
        t: "Force the door",
        p: 0.5,
        g: 5,
        h: 4,
        s: 2,
        ok: "The samples are gold bars. The vault has a generous interpretation of the word “sample”.",
        no: "The door was the sample. You have been charged for handling.",
      },
      {
        t: "Pick the lock",
        p: 0.3,
        g: 3,
        h: 2,
        s: 1,
        ok: "Click. Cha-ching. A tidy little profit, now awaiting approval from Finance.",
        no: "The lock picks back. Security has been informed that the lock is armed.",
      },
    ],
  },
  {
    n: "A grandmother appears. She is deceased, unfamiliar, and carrying a casserole with your name on it.",
    min: 4,
    c: [
      {
        t: "Eat her stew",
        p: 0.4,
        g: 5,
        h: 4,
        s: 3,
        ok: "Delicious, haunted, and surprisingly valuable. Catering has requested the recipe and a liability waiver.",
        no: "The stew has opinions. Your stomach has submitted a formal objection.",
      },
      {
        t: "Listen to her story",
        p: 0.2,
        g: 2,
        h: 1,
        s: 4,
        ok: "The story takes four hours and ends with a useful inheritance. The company has recorded the time as training.",
        no: "The story is true. This has been referred to Legal.",
      },
    ],
  },
  {
    n: "A mimic has disclosed its nature in writing and is awaiting the standard inspection.",
    min: 1,
    c: [
      {
        t: "Hug it",
        p: 0.3,
        g: 2,
        h: 2,
        s: 2,
        ok: "It is touched. It parts with some gold and asks whether this counts as a workplace relationship.",
        no: "It is not touched. It is hungry. The disclosure form did not mention this.",
      },
      {
        t: "Respect its boundaries",
        p: 0.1,
        g: 1,
        h: 1,
        s: 1,
        ok: "It tips you for being polite. A rare case of the service industry functioning as intended.",
        no: "It was a different kind of boundary. The company has no policy covering it.",
      },
    ],
  },
  {
    n: "A river of warm soup crosses the passage. Nobody has submitted the required environmental assessment.",
    min: 3,
    c: [
      {
        t: "Wade across",
        p: 0.4,
        g: 4,
        h: 3,
        s: 2,
        ok: "Pearls in the soup. The Health and Safety officer has requested that you stop describing it as soup.",
        no: "The soup is hot and has hands. The hands appear to be unionised.",
      },
      {
        t: "Skim the surface",
        p: 0.2,
        g: 2,
        h: 1,
        s: 1,
        ok: "A ladle of treasure. No questions are asked, which is itself a breach of procedure.",
        no: "Something skims you back. The incident is classified as reciprocal contact.",
      },
    ],
  },
];

const ZONES = [
  "The Leaky Cellar",
  "The Gut Mines",
  "The Bank’s Basement",
  "The Original Works",
  "The Unpaid City",
  "The First Account",
];
const TRAITS = {
    dark: { n: "Night hauler", d: "Finds +1 crate from depth 3" },
    panic: { n: "Nervy", d: "Gains +1 extra stress on a bad turn; shaky in tense talks" },
    tough: { n: "Hard case", d: "Takes 1 less damage" },
    steady: { n: "Steady nerves", d: "Gains 1 less stress on a bad turn" },
    lucky: { n: "Fortunate", d: "Reduces danger by 5%" },
    frugal: { n: "Oil miser", d: "Uses 0.25 less oil per descent" },
    silver: { n: "Silver tongue", d: "Reduces talk danger by 7%; unlocks persuasive lines" },
    nimble: { n: "Light-footed", d: "Reduces sneak danger by 7%" },
    sharp: { n: "Sharp-eyed", d: "Finds +1 crate on a successful sneak" },
    opportunist: { n: "Opportunist", d: "Finds +1 crate on a successful fight" },
  },
  KEY = Object.keys(TRAITS),
  KD = Object.fromEntries(Object.entries(TRAITS).map(([k, v]) => [k, v.d]));

const mk = (r, cand) => {
  const i = rnd(QUIRKS.length),
    m = 6 + (cand ? 0 : S ? S.dorm : 0);
  const name = NAMES.length ? NAMES.splice(rnd(NAMES.length), 1)[0] : "Intern " + uid;
  return {
    id: uid++,
    cand: cand ? 1 : 0,
    name,
    role: r,
    hp: m,
    max: m,
    st: 0,
    q: QUIRKS[i],
    k: pick(KEY),
    xp: 0,
    level: 1,
    specs: [],
    pendingSpecs: [],
    personality: pdNewProfile(),
    bio: [`Hired as a ${r} (${QUIRKS[i].toLowerCase()}).`],
  };
};

const MEMO = [
    "",
    "Memo: Thank you for your prompt payment. Should you find anything labelled “LEDGER”, it belongs to us. Do not read it. Previous shift records are not to be copied, discussed, or believed.",
    "Memo: Our founder, Mr Gripe, is buried at the bottom with his favourite pen. Please do not disturb him. Please bring the pen. The Collections Department has requested that all staff avoid the First Receiver.",
    "Memo: The Original Works predate the Bank’s current charter. Do not operate machinery marked PROPERTY OF THE FIRST RECEIVER. The warranty expired before the present accounting system.",
    "Memo: The Unpaid City is not a settlement. It is a temporary accommodation arrangement for former debtors. Residents are not employees, citizens, or customers. Please do not ask which.",
    "Memo: The First Account is not a department. It is a place. The Receiver is not a person. Please use the correct title in all correspondence.",
  ],
  FIN =
    "At the bottom of the First Account you find Mr Gripe’s office, the First Receiver, and the Master Ledger. Its first entry predates the Bank. Its final entry is waiting for your signature. The loan is paid. The Bank now holds the deed to your name. The Reliables are promoted to Collections.";
const bankStoryReply = () => {
  const story = (S && S.story) || {};
  if (story.final_account)
    return "Supplemental instruction: Reports that the First Account has accepted a signature are not to be circulated. The Bank does not recognise the First Account's authority to accept signatures on its behalf. Please do not send a copy.";
  if (story.gripe_office)
    return "Supplemental instruction: Mr Gripe's office is not part of the current premises. The deed reportedly found there is an obsolete instrument and should not be copied. Mr Gripe remains classified as a historical cost.";
  if (story.receiver_met)
    return "Supplemental instruction: The First Receiver is not a current employee, department, or recognised point of contact. Staff are not to accept instructions from an empty chair.";
  return "";
};
const finalText = () =>
  S.story && S.story.final_account
    ? FIN
    : S.story && S.story.gripe_office
      ? "You find Mr Gripe's office and the original deed, but the Master Ledger's final entry remains blank. The Bank accepts your payment and declines to answer further questions."
      : S.story && S.story.receiver_met
        ? "The First Receiver acknowledges your company, but the original account remains incomplete. The Bank accepts your payment without comment."
        : "The sixth account is settled. The Bank accepts the money, declines to explain the First Account, and offers you another contract.";
const grave = () =>
  S.dead.length
    ? `<h2>Graveyard</h2><div class="box">${S.dead
        .slice()
        .reverse()
        .map(
          d =>
            `<p><svg viewBox="0 0 20 24" width="16" height="20" aria-hidden="true"><path d="M2 24V9a8 8 0 0116 0v15z" fill="var(--line)"/><path d="M10 8v8M7 11h6" stroke="var(--bg)" stroke-width="1.6"/></svg> <b>${esc(d.n)}</b> the ${esc(d.r)}, day ${d.day}. Deepest: ${d.d}. Earned ${d.g}g for the company. Killed by ${esc(d.by)}. <span class="stamp">WRITTEN OFF</span></p>`,
        )
        .join("")}</div>`
    : "";
const officeGlyph = kind => {
  const common =
    'viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  const paths = {
    guild: '<path d="M5 19 18 6M13 5l6 1-1 6M4 20l3-1-2-2z"/><path d="m9 15 3 3"/>',
    hr: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 12h5M10 16h5"/>',
    baton: '<path d="M8 4 17 20"/><path d="m6 5 3-2 2 3-3 2zM15 18l3-2 2 3-3 2z"/>',
    mirror: '<circle cx="12" cy="9" r="6"/><path d="M10 15v5h4v-5"/>',
    broom: '<path d="m6 4 12 12M4 17l5 3 4-5-5-3z"/>',
    stamp: '<path d="M9 4h6v5l2 3H7l2-3zM6 14h12v6H6z"/><path d="M9 17h6"/>',
    wick: '<path d="M12 3c-2 2-2 3 0 4 2-1 2-2 0-4zM8 9h8v11H8zM6 20h12"/>',
    sack: '<path d="M9 4h6l-1 4c4 2 5 5 4 9-1 4-11 4-12 0-1-4 0-7 4-9z"/><path d="M9 4c1 2 5 2 6 0"/>',
    exemption: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v5h4M10 12h6M10 16h6"/>',
  };
  return `<svg ${common}>${paths[kind] || paths.stamp}</svg>`;
};
const favourGlyph = d =>
  officeGlyph(
    {
      baton: "baton",
      mirror: "mirror",
      broom: "broom",
      stamp: "stamp",
      wick: "wick",
      sack: "sack",
      exemption: "exemption",
    }[d.id],
  );
const ITEMS = [
  {
    id: "baton",
    n: "Security's confiscated baton",
    icon: "🏏",
    dept: "Security",
    y: "f",
    r: 0.08,
    u: 1,
    rank: 0,
    cost: 0,
    d: "Your next fight choice has −8% danger. Adds +1 crate if successful, then is used up.",
    approval:
      "You wait until Security is distracted, then remove the baton from the confiscated property rack. The sign-out sheet remains untouched. This is not a loan.",
    reprimand:
      "SECURITY REPRIMAND: The missing baton has been traced to your expedition. Security has billed the company for its replacement and added your name to the list of people not to be trusted near the property rack.",
  },
  {
    id: "mirror",
    n: "Agatha's hand mirror",
    icon: "🪞",
    dept: "Sales",
    y: "t",
    r: 0.1,
    u: 1,
    rank: 0,
    cost: 0,
    d: "Your next talk choice has −10% danger, then it is used up.",
    approval:
      "You lift Agatha's mirror from the Sales counter while she is busy explaining a commission. She notices immediately, but decides to let the matter develop.",
    reprimand:
      "AGATHA'S PERSONAL ACCOUNT: The mirror has been used and is now gone. Agatha has added its replacement cost to the company's informal account. The interest rate is described as personal.",
  },
  {
    id: "broom",
    n: "Janitor's good broom",
    icon: "🧹",
    dept: "Maintenance",
    y: "s",
    r: 0.1,
    u: 1,
    rank: 0,
    cost: 0,
    d: "Your next sneak choice has −10% danger, then it is used up.",
    approval:
      "You take the Janitor's good broom from its hook. The Janitor watches you leave, makes a note, and says nothing. The silence is worse than permission.",
    reprimand:
      "MAINTENANCE REPRIMAND: The broom has been worn out on company business. Maintenance has charged the company for a replacement and submitted a report on your hands.",
  },
  {
    id: "stamp",
    n: "Auditor's lucky stamp",
    icon: "🔖",
    dept: "Accounts",
    y: "*",
    r: 0.04,
    u: 1,
    rank: 0,
    cost: 0,
    d: "Your next choice has −4% danger, then it is used up.",
    approval:
      "You remove the Auditor's lucky stamp from the desk during the lunch bell. The Auditor returns to find the drawer open and the paperwork suspiciously tidy.",
    reprimand:
      "ACCOUNTS REPRIMAND: The stamp has been used and the pad ruined. Accounts has charged the replacement to the company and opened a file titled 'Theft, with paperwork'.",
  },
  {
    id: "wick",
    n: "Maintenance emergency wick",
    icon: "🕯️",
    dept: "Maintenance",
    y: "o",
    r: 0,
    u: 1,
    rank: 0,
    cost: 0,
    d: "On your next descent, restores 0.5 oil, then burns out.",
    approval:
      "You take a length of emergency wick from Maintenance's cupboard. The cupboard was locked. The lock was old. The distinction is being investigated.",
    reprimand:
      "MAINTENANCE REPRIMAND: The emergency wick has burned away. Maintenance has billed the company for the missing stock, despite the wick having performed its stated function.",
  },
  {
    id: "sack",
    n: "Stores Department sample sack",
    icon: "🎒",
    dept: "Stores",
    y: "c",
    r: 0,
    u: 1,
    rank: 0,
    cost: 0,
    d: "Adds +1 crate to your next successful encounter, then is used up.",
    approval:
      "You take a Stores sample sack from the display. The SAMPLE label is still attached, which Stores considers proof that you knew exactly what you were doing.",
    reprimand:
      "STORES REPRIMAND: The sample sack has carried actual goods and is now considered contaminated by use. Stores has charged the company for a replacement and kept the old sack as evidence.",
  },
  {
    id: "exemption",
    n: "Clerk's provisional exemption",
    icon: "📜",
    dept: "Registry",
    y: "*x",
    r: 0.12,
    u: 1,
    rank: 2,
    cost: 0,
    d: "Your next choice has −12% danger, but adds +1 stress to everyone. Then it is used up.",
    approval:
      "You remove a provisional exemption from the Registry tray. It has not been signed out, but it has been stamped twice, which should make it difficult to challenge.",
    reprimand:
      "REGISTRY REPRIMAND: The exemption has been used and is now void. Registry has charged the company for the missing form and filed a complaint against the consequences for occurring without prior authorisation.",
  },
];
const TAGN = { f: "fight", t: "talk", s: "sneak" };
const sneakQualified = () =>
  party().some(w => w.k === "nimble") || S.items.some(x => x.n === "Janitor's good broom");
const LEGACY_ITEMS = {
  "Rusty sword": "Security's confiscated baton",
  "Silver tongue medal": "Agatha's hand mirror",
  "Skeleton key set": "Janitor's good broom",
  "Lucky coin": "Auditor's lucky stamp",
  "Oil-soaked wick": "Maintenance emergency wick",
  "Gilded sack": "Stores Department sample sack",
  "Cursed ring": "Clerk's provisional exemption",
};
const itd = n => ITEMS.find(i => i.n == (LEGACY_ITEMS[n] || n)),
  itm = c =>
    S.items
      .filter(x => {
        const d = itd(x.n);
        return d && (d.y == c.y || d.y[0] == "*");
      })
      .sort((a, b) => itd(b.n).r - itd(a.n).r)
      .slice(0, 1);
const sat = () =>
  S.items.length
    ? `<h2>Staff favours</h2><div class="box"><p class="tag">Unissued property, technically. Once used, it is gone, damaged, or very difficult to explain.</p>${S.items.map(x => `<p><b>${esc(itd(x.n).n)}</b> (single use): ${esc(itd(x.n).d)}</p>`).join("")}</div>`
    : "";
function favourShop() {
  const own = S.items.map(x => itd(x.n)).filter(Boolean),
    held = own.some(x => ITEMS.some(d => d.n === x.n));
  return `<div class="box"><div class="note">Choose one "Staff favour" before departure. It is carried into the next expedition and automatically helps at the first eligible opportunity. If no suitable opportunity comes up, it stays ready for your next departure. Only one may be held at a time.</div><div class="row">${ITEMS.map(
    d => {
      const taken = own.some(x => x.n === d.n),
        locked = (S.pres || 0) < d.rank;
      const status = locked
        ? `Available at rank ${d.rank}`
        : taken
          ? "Already taken"
          : held
            ? "One favour at a time"
            : "Ready to take";
      return `<button class="b shop-option" data-action="request-favor" data-value="${d.id}" ${taken || locked || held ? "disabled" : ""}><b>${esc(d.n)} · "Staff favour"</b><small>${esc(d.d)}</small><small>${esc(status)}</small></button>`;
    },
  ).join(
    "",
  )}</div><p class="tag">No charge at the door. Once used, the item is gone and the department will notice.</p></div>`;
}
const RECRUIT_GRADE = [
  "General applicant",
  "Qualified specialist",
  "Senior specialist",
  "Exceptional specialist",
];
const recruitCost = r => 35 + 20 * (RN[r] || 0);
function refreshRecruitment() {
  const maxTier = Math.min(3, S.pres || 0),
    pool = Object.keys(ROLES).filter(r => (RN[r] || 0) <= maxTier),
    chosen = [];
  const addFrom = t => {
    const options = pool.filter(r => (RN[r] || 0) === t && !chosen.some(x => x.role === r));
    if (!options.length) return;
    const role = pick(options),
      w = mk(role, true);
    chosen.push(w);
  };
  if (maxTier > 0) addFrom(maxTier);
  if (maxTier > 1) addFrom(maxTier - 1);
  while (chosen.length < 3) {
    const options = pool.filter(r => !chosen.some(x => x.role === r));
    if (!options.length) break;
    const role = pick(options),
      w = mk(role, true);
    chosen.push(w);
  }
  S.recruitOffers = chosen;
  S.recruitDay = S.day;
}
function toggleRecruitment() {
  S.deptWin = null;
  S.recruitShop = !S.recruitShop;
  if (S.recruitShop) {
    S.favourShop = false;
    if (!Array.isArray(S.recruitOffers) || S.recruitDay !== S.day) refreshRecruitment();
  }
  sfx(S.recruitShop ? "panelOpen" : "panelClose");
  render();
}
function recruitmentShop() {
  const offers = S.recruitOffers || [];
  const maxCrew = 8 + (S.projects && S.projects.hq ? 1 : 0);
  return `<div class="box"><div class="note">The Bank maintains a list of people who have expressed an interest in employment. Some have qualifications. Others have references. A few have both, which has made them difficult to place.</div><p class="tag">Current applicants · Day ${S.day} · Hiring limit: ${Math.max(0, maxCrew - S.crew.length)} place${Math.max(0, maxCrew - S.crew.length) === 1 ? "" : "s"}</p>${
    offers.length
      ? `<div class="recruit-grid">${offers
          .map(w => {
            const tier = RN[w.role] || 0,
              cost = recruitCost(w.role),
              blocked = S.crew.length >= maxCrew || S.gold < cost;
            return `<div class="recruit-card"><div class="recruit-tier">${RECRUIT_GRADE[tier]} · ${RANKS[tier]}</div>${card(w, "", null)}<button class="b shop-option" data-action="hire-candidate" data-id="${w.id}" ${blocked ? "disabled" : ""}><b>Hire ${esc(w.name)}</b><small>${esc(ROLES[w.role].d)}</small><small>${cost}g · ${blocked ? (S.crew.length >= maxCrew ? "Company roster full" : "Insufficient funds") : "Available immediately"}</small></button></div>`;
          })
          .join("")}</div>`
      : `<p>No applicants remain on today's list. Recruitment is a slow process, particularly when conducted by the Bank.</p>`
  }<p class="tag">New applicants arrive tomorrow. The present ones have already been disappointed.</p></div>`;
}
function hireCandidate(id) {
  const maxCrew = 8 + (S.projects && S.projects.hq ? 1 : 0);
  const i = (S.recruitOffers || []).findIndex(w => w.id === id);
  if (i < 0 || S.trip || S.crew.length >= maxCrew) return;
  const w = S.recruitOffers[i],
    cost = recruitCost(w.role);
  if (S.gold < cost) return;
  S.gold -= cost;
  S.spent = 1;
  S.sp = (S.sp || 0) + cost;
  S.crew.push(w);
  if (w.cand) {
    w.cand = 0;
    w.max += S.dorm || 0;
    w.hp += S.dorm || 0;
  }
  S.recruitOffers.splice(i, 1);
  A("hire");
  S.msg = `${esc(w.name)} has joined the company as ${esc(w.role)}. Their references have been accepted provisionally.`;
  sfx("stamp");
  render();
}

const LN = ["Bright", "Dim", "Dark", "Pitch black"],
  LD = [
    "Safer, but the loot is thin.",
    "Balanced.",
    "Richer loot, but riskier and more stressful.",
    "Richest loot, very dangerous. Head home.",
  ],
  light = T => {
    const f = T.oil / (8 + 2 * S.lamp);
    return f >= 0.6 ? 0 : f > 0.25 ? 1 : f > 0 ? 2 : 3;
  };
const EN =
  /\brat\b|gargoyle|goblin|\beel\b|\bmoths?\b|bailiff|inspector|golem|sprite|spider|\btroll\b|bogeyman|watchman|\bbats?\b|cultist|skeleton|dragon|mimic|mannequin|choir|agent|ghost|clerk|undertaker|foreman|grandmother|taxidermist|debt collector|bell ringer|cave leech|hollow miner|foreman.s dog|filing cabinet|unfinished man|first receiver|stamping press|representatives/i;
function flash() {
  sfx("hurt");
  const f = $("#fx");
  f.classList.remove("on");
  void f.offsetWidth;
  f.classList.add("on");
}
const LI = `<svg viewBox="0 0 20 28" width="13" height="19" aria-hidden="true" style="vertical-align:-3px"><path d="M5 7q5-8 10 0" stroke="currentColor" fill="none" stroke-width="2"/><rect x="4" y="7" width="12" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="10" cy="16" rx="3" ry="5" fill="#ffb43a"/></svg>`;

const foe = (n, x) => {
  let g;
  if (/\brat\b/i.test(n))
    g = `<g transform="scale(-1,1)"><path d="M-19 39l-5-7 8-2 5-9 12-4 12 5 5 10-7 8-15 3z" fill="#65564d" stroke="#211d1a" stroke-width="2" stroke-linejoin="miter"/><path d="M-8 22l-5-13 12 6 4 5M7 21l8-12 2 15" fill="#65564d" stroke="#211d1a" stroke-width="2" stroke-linejoin="miter"/><path d="M8 28l17 3-10 7-11-3z" fill="#9b786b" stroke="#211d1a" stroke-width="1.5"/><path d="M12 34l5 1-3 4z" fill="#eee1ce"/><circle cx="8" cy="25" r="2.1" fill="#d21f20"/><path d="M-17 39l-5 6m14-4-3 7m22-9 4 6" stroke="#211d1a" stroke-width="2.5"/><path d="M-18 37q-17 8-21-5" stroke="#786052" stroke-width="2.5" fill="none"/></g>`;
  else if (/skeleton|clerk|undertaker/i.test(n))
    g = `<circle cx="0" cy="18" r="9" fill="#e8e4d0"/><circle cx="-3.5" cy="17" r="2.4" fill="#222"/><circle cx="3.5" cy="17" r="2.4" fill="#222"/><path d="M-4 25h8M-3 25v3M0 25v3M3 25v3" stroke="#222"/><path d="M-6 29v16M6 29v16M-6 33h12M-6 38h12" stroke="#e8e4d0" stroke-width="2"/>`;
  else if (/cultist|agent|foreman|representatives/i.test(n))
    g = `<path d="M0 8L-12 46h24z" fill="#6a2a4a"/><circle cx="0" cy="22" r="6" fill="#1a1a1a"/><circle cx="-2" cy="22" r="1.2" fill="#ff4040"/><circle cx="2" cy="22" r="1.2" fill="#ff4040"/>`;
  else if (/dragon/i.test(n))
    g = `<path d="M-14 44q4-20 14-24l14 10-6 4z" fill="#4f7a5a"/><path d="M-4 20l-4-10 8 6zM4 22l2-10 5 8z" fill="#c9b27a"/><circle cx="4" cy="27" r="2" fill="#ffd36b"/><path d="M12 30l8 3" stroke="#ff7a3a" stroke-width="2"/>`;
  else if (/mimic|mannequin/i.test(n))
    g = `<rect x="-14" y="26" width="28" height="18" rx="3" fill="#8a6a3b"/><path d="M-14 34h28" stroke="#3a2a14" stroke-width="2"/><path d="M-12 34l3 5 3-5 3 5 3-5 3 5 3-5 3 5" fill="#eee" stroke="#eee"/>`;
  else if (/leech/i.test(n))
    g = `<path d="M-20 34q-3-15 8-19t18 7q8 11-2 20t-18 1q-5-3-6-9z" fill="#7d3e42" stroke="#3b2425" stroke-width="2"/><path d="M-14 25l5 4m3-8 5 5m4-1 5 4M-12 39l4-3m7 6 3-4" stroke="#c27b68" stroke-width="2"/><circle cx="11" cy="29" r="2" fill="#f2d18a"/>`;
  else if (/dog/i.test(n))
    g = `<path d="M-18 27l-7-8 2-9 10 7 11-3 10 5 8-7 3 12-5 8-1 15h-6l-3-12h-9l-3 12h-6l1-15z" fill="#8a6a3b" stroke="#49351f" stroke-width="1.5"/><circle cx="-5" cy="22" r="1.5" fill="#171717"/><circle cx="8" cy="22" r="1.5" fill="#171717"/><path d="M-1 28q5 4 10 0" stroke="#2b1717" fill="none"/>`;
  else if (/taxidermist|debt collector|first receiver|deputy/i.test(n))
    g = `<path d="M-15 14l15-9 15 9-5 8 7 24h-34l7-24z" fill="#4a5550" stroke="#222a27" stroke-width="2"/><path d="M-8 16l8 8 8-8-4 18H-4z" fill="#d5c6a8"/><circle cx="0" cy="13" r="8" fill="#d2b995"/><path d="M-9 10h18l-3-7h-12z" fill="#292d2a"/><circle cx="-3" cy="14" r="1.2" fill="#a8403a"/><circle cx="3" cy="14" r="1.2" fill="#a8403a"/>`;
  else if (/bell ringer/i.test(n))
    g = `<path d="M-15 37q0-5 4-8l2-14q9-12 18 0l2 14q4 3 4 8z" fill="#b58a3d" stroke="#5d4723" stroke-width="2"/><path d="M-7 14q7-8 14 0M-3 38v5q3 5 6 0v-5" fill="none" stroke="#4b3920" stroke-width="2.5"/><circle cx="0" cy="44" r="3" fill="#6b4d22"/>`;
  else if (/filing cabinet/i.test(n))
    g = `<rect x="-16" y="7" width="32" height="42" rx="2" fill="#64716a" stroke="#28332d" stroke-width="2"/><path d="M-13 12h26v10h-26zM-13 26h26v10h-26zM-13 40h26v6h-26z" fill="#a7a28d" stroke="#39453e"/><path d="M-3 16h6m-6 14h6m-6 13h6" stroke="#303a34" stroke-width="2"/><circle cx="-7" cy="17" r="1.2" fill="#a8403a"/>`;
  else if (/hollow miner|unfinished man/i.test(n))
    g = `<circle cx="0" cy="16" r="10" fill="#c8c0aa"/><path d="M-12 13q12-14 24 0l-3-8h-18z" fill="#6a5435" stroke="#322a20" stroke-width="1.5"/><circle cx="-4" cy="17" r="2.5" fill="#1d2321"/><circle cx="4" cy="17" r="2.5" fill="#1d2321"/><path d="M-5 25l-8 21h26l-8-21z" fill="#59645c"/><path d="M-4 31h8M0 27v18" stroke="#a7a28d" stroke-width="2"/>`;
  else
    g = `<path d="M-10 46V20a10 10 0 0120 0v26l-5-4-5 4-5-4z" fill="#cfd8e0" opacity=".85"/><circle cx="-3.5" cy="22" r="2" fill="#222"/><circle cx="3.5" cy="22" r="2" fill="#222"/><ellipse cx="0" cy="30" rx="2.5" ry="3" fill="#222"/>`;
  return `<g transform="translate(${x},4)">${g}</g>`;
};

const ACH = {
  first: ["First Day on the Job", "Complete your first expedition."],
  hire: ["Welcome Aboard", "Hire your first recruit."],
  paid: ["Good Standing", "Pay off a debt instalment."],
  d10: ["Going Deeper", "Reach depth 10."],
  d20: ["There Is No Bottom", "Reach depth 20."],
  dark: ["Lights Out", "Continue exploring in pitch darkness."],
  empty: ["Property Damage", "Return with an empty lantern."],
  full: ["Hoarding Disorder", "Return with maximum crate capacity."],
  one: ["Not Worth the Risk", "Return with only one crate."],
  solo: ["Short-Staffed", "Return with only one adventurer."],
  team: ["Team Building", "Return with three different roles."],
  lost: ["Workplace Accident", "Lose your first adventurer."],
  wipe: ["The Entire Department", "Lose an entire expedition party."],
  form27: ["Form 27B", "Cancel an enemy action through paperwork."],
  review: ["Quarterly Performance Review", "Make an enemy lose attack through boredom."],
  union: ["Union Break", "Make an enemy refuse to fight."],
  ext: ["One More Extension", "Extend your deadline for the first time."],
  def: ["Notice of Default", "Default on a debt."],
  final: ["The Bank Remembers", "Reach the final debt tier."],
  free: ["Debt-Free?", "Pay off the entire debt."],
  fin: ["Financially Responsible", "Finish a campaign without defaulting."],
  noturn: ["No Turning Back", "Reach a depth milestone with almost no oil."],
  lastday: ["Eight Days Later", "Return from an expedition on the final day."],
  found: ["We Found Something", "Recover your first piece of mislaid departmental equipment."],
  vet10: ["Employee of the Month", "Have an adventurer survive 10 expeditions."],
  vet25: ["A Long Service Record", "Have an adventurer survive 25 expeditions."],
  visit: ["No Hard Feelings", "Visit the Records page after losing a crew member."],
  penny: ["Penny Pincher", "Complete an expedition without buying supplies."],
  upgr: ["Money Well Spent", "Purchase every available upgrade."],
  liquid: ["Liquid Assets", "Spend all your gold on oil."],
  nightmare: [
    "The Accountant\u2019s Nightmare",
    "Spend more gold than you earn during a campaign.",
  ],
  admin: ["Administrative Error", "Strip an enemy\u2019s special ability with a filing error."],
  hold: ["Please Hold", "Delay an enemy through negotiation."],
  hse: ["Health and Safety Violation", "Lose an adventurer to an environmental hazard."],
  usual: ["The Usual Suspects", "Complete 10 expeditions with the same three adventurers.", 1],
  flawless: ["Excellent Work, Everyone", "Complete an expedition where nothing goes wrong.", 1],
  lastthing: ["The Last Thing We Need", "Have a breakdown while carrying maximum loot.", 1],
  email: ["This Could Have Been an Email", "Resolve an enemy encounter without fighting."],
  tech: ["Read the Fine Print", "Survive a killing blow on a technicality."],
  fine: ["It\u2019s Probably Fine", "Return with every adventurer at 1 HP.", 1],
  ratfriend: ["Footwear Approved", "Earn high favour with the Rat Council."],
  subcontractor: ["Subcontractor", "Accept a Debtor Contract from the Collection Agent."],
};
function A(id) {
  if (!ACH[id] || LIFE[id]) return;
  LIFE[id] = S ? S.day : 1;
  try {
    localStorage.setItem("rel_ach", JSON.stringify(LIFE));
  } catch (e) {}
  const t = $("#toast");
  if (!t) return;
  t.innerHTML = '<i class="seal"></i>Record filed: ' + esc(ACH[id][0]);
  t.classList.remove("on");
  void t.offsetWidth;
  t.classList.add("on");
  sfx("achievement");
}

const REP_META = [
  {
    k: "ratFavour",
    n: "Rat Council Favour",
    d: "Shapes rat tolls, safe passages, and council aid.",
  },
  {
    k: "bankStanding",
    n: "Bank Standing",
    d: "Influences collection agents, fees, and contracts.",
  },
  {
    k: "underRep",
    n: "Underground Reputation",
    d: "How workers, ghosts, and inhabitants treat your crew.",
  },
  {
    k: "rivalRel",
    n: "Rival Company Relations",
    d: "Whether rival crews trade, cooperate, or sabotage.",
  },
  {
    k: "guildStanding",
    n: "The Guild",
    d: "Unlocks specialized contracts and reflects completed runs.",
  },
  {
    k: "settlements",
    n: "Local Settlements",
    d: "Reflects recovered supplies and civic goodwill.",
  },
];
