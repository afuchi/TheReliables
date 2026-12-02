/**
 * Start an expedition ("deploy"). Called by the "deploy" and "oil-depart-confirm" actions.
 *
 * 1. Removes crew who cannot go: in the clinic, at 10/10 stress (they refuse), or kept apart by a
 *    personnel separation order.
 * 2. Picks the selected contract. In Charter mode its rewards/risks are scaled by tier + directive.
 * 3. If starting oil would be under 3, stops and asks the player to confirm first.
 * 4. Builds S.trip (the live expedition: depth, crates, oil, party...) and switches to the "trip"
 *    screen.
 *
 * Every early `return` below calls render() first, so the player sees why nothing happened
 * (usually via S.msg).
 */
function go() {
  ensureRep();
  computeStanding();
  S.sel = S.sel.filter(id => S.crew.some(w => w.id == id && !clinicHas(id)));
  {
    const mx = S.sel.map(id => S.crew.find(w => w.id == id)).filter(w => w && w.st >= 10);
    if (mx.length) {
      S.sel = S.sel.filter(id => !mx.some(w => w.id == id));
      S.msg = `<span class="stamp">MAX STRESS</span> ${mx.map(w => esc(w.name)).join(", ")} refuse${mx.length == 1 ? "s" : ""} to deploy at 10/10 stress.`;
    }
  }
  if (!S.sel.length) {
    render();
    return;
  }
  {
    const picked = S.sel.map(id => S.crew.find(w => w.id === id)).filter(Boolean);
    for (let i = 0; i < picked.length; i++)
      for (let j = i + 1; j < picked.length; j++) {
        const key = pdEventPairKey(picked[i].id, picked[j].id);
        if (S.pdSeparations?.includes(key)) {
          S.msg =
            '<span class="stamp">CREW SEPARATION</span> ' +
            esc(picked[i].name) +
            " and " +
            esc(picked[j].name) +
            " have been kept on separate crews. Choose one of them for this expedition.";
          render();
          return;
        }
      }
  }

  let ct =
    EXP_CONTRACTS.find(
      x => x.id === S.selectedContract && (!x.charter || S.charter) && !offLock(x),
    ) || EXP_CONTRACTS[0];
  if (S.charter) {
    ensureCharter();
    const m = ensureCharterMod(),
      tr = S.charterTier || 0;
    ct = Object.assign({}, ct, {
      name:
        ct.name +
        (tr ? " [" + ["", "Elevated", "Severe", "Absurd"][tr] + "]" : "") +
        " · " +
        m.name,
      rewardMult: (ct.rewardMult || 1) * m.rewardMult * (1 + 0.2 * tr),
      riskMod: (ct.riskMod || 0) + m.riskMod + 0.03 * tr + (prestigeHas("p_rail") ? -0.03 : 0),
      bonusGold: (ct.bonusGold || 0) + m.bonusGold + 8 * tr,
      oilMod:
        (ct.oilMod || 0) +
        m.oilMod +
        (tr >= 2 ? -0.5 : 0) +
        (tr >= 3 ? -0.5 : 0) +
        (prestigeHas("p_bureau") ? 1 : 0),
    });
  }
  const depotOil = S.projects && S.projects.depot ? 1 : 0;
  const startOil = oil1(
    Math.max(2, S.oil - (S.contract === "Fuel Rationing" ? 1 : 0) + (ct.oilMod || 0) + depotOil),
  );
  if (startOil < 3 && S.oilDepartureAck !== `${S.day}:${S.oil}:${startOil}`) {
    S.oilDepartureAmount = startOil;
    S.oilDeparturePrompt = true;
    render();
    return;
  }
  S.oilDeparturePrompt = false;
  S.trip = {
    depth: 1,
    crates: 0,
    oil: startOil,
    rescueLead: S.sel.find(id => S.crew.find(w => w.id === id)?.rescueLead) || null,
    hit: [],
    party: [...S.sel],
    departed: S.sel.length,
    insured: !!S.insured,
    bounty: S.bounty || null,
    gv: Object.assign({}, S.gearV || {}),
    deadStart: (S.dead || []).length,
    injuryStart: S.sel.reduce((o, id) => {
      const w = S.crew.find(x => x.id === id);
      if (w) o[id] = w.inj || 0;
      return o;
    }, {}),
    ev: null,
    dlg: null,
    res: "",
    lockedModes: {},
    lockedAbility: {},
    slipRisk: 0,
    contained: 0,
    contract: ct,
  };
  // Remember who went out. (Currently written but not read anywhere; kept so saves stay identical.)
  S.lastParty = [...S.trip.party];
  S.insured = 0;
  S.bounty = null;
  S.gearV = null;
  S.screen = "trip";
  S.msg = "";
  ev();
  ensureEncounter();
  const initSlip = checkStressSlips("go");
  if (initSlip) S.trip.res = initSlip.trim();
  sfx("descend");
  render();
}

EV.push(
  {
    n: "The First Receiver's Empty Chair",
    min: 2,
    zoneMin: 3,
    once: true,
    storyFlag: "receiver_met",
    weight: 2.5,
    c: [
      {
        t: "Sign the visitors' book",
        y: "t",
        p: 0.2,
        g: 2,
        h: 1,
        s: 1,
        ok: "The chair is warm. A grey hand has already signed your company name above the line, in ink that is still wet. Someone has been expecting the Reliables for a long time.",
        no: "The pen is chained to a desk that was not there a moment ago. The book closes on your sleeve.",
      },
      {
        t: "Search the desk drawers",
        y: "s",
        p: 0.32,
        g: 3,
        h: 2,
        s: 2,
        ok: "A stamped receipt in your company's name, dated before the company existed. The First Receiver has filed you under 'Acknowledged'.",
        no: "The drawers are full of other people's receipts. They want them back.",
      },
      {
        t: "Wait for it to return",
        y: "f",
        p: 0.42,
        g: 2,
        h: 3,
        s: 3,
        ok: "Nobody arrives, but a stamp lands on your paperwork by itself. The First Receiver has noticed you.",
        no: "Something sits down in the chair. It is not interested in your paperwork.",
      },
    ],
  },
  {
    n: "Mr Gripe's Office, door marked “Out”",
    min: 3,
    zoneMin: 4,
    requires: "receiver_met",
    once: true,
    storyFlag: "gripe_office",
    weight: 2.5,
    c: [
      {
        t: "Knock and wait",
        y: "t",
        p: 0.25,
        g: 2,
        h: 2,
        s: 2,
        ok: "The door opens on a desk, a cold pen holder and the original deed to the cellars. The deed does not name the Bank. You copy it before the draught takes the page.",
        no: "The knock is answered with a second knock, from inside the wood.",
      },
      {
        t: "Pick the lock",
        y: "s",
        p: 0.34,
        g: 3,
        h: 2,
        s: 2,
        ok: "Click. A dusty office, a single framed IOU and the original deed in a drawer marked 'Do Not Pay'. You take notes, not the deed.",
        no: "The lock picks you back and files a complaint.",
      },
      {
        t: "Break the door down",
        y: "f",
        p: 0.45,
        g: 3,
        h: 4,
        s: 3,
        ok: "The door goes. So does a century of dust. The original deed is under the desk, exactly where nobody looked.",
        no: "Mr Gripe's door is not as dead as Mr Gripe. It hits back.",
      },
    ],
  },
  {
    n: "The Master Ledger, final entry blank",
    min: 4,
    zoneMin: 5,
    requires: "gripe_office",
    once: true,
    storyFlag: "final_account",
    weight: 3,
    c: [
      {
        t: "Read the first entry aloud",
        y: "t",
        p: 0.3,
        g: 3,
        h: 2,
        s: 3,
        ok: "The first entry predates the Bank. The ledger listens, turns its own page, and leaves the last line waiting for a signature that is not yours yet.",
        no: "The ledger reads you instead. It is not impressed.",
      },
      {
        t: "Copy the entries quickly",
        y: "s",
        p: 0.38,
        g: 4,
        h: 3,
        s: 2,
        ok: "You copy the final account in a hurry, ink flying. The last line is blank, and it wants to be signed. You leave before it learns your handwriting.",
        no: "The ledger notices the copying. The ink runs backwards across your sleeve.",
      },
      {
        t: "Sign the final entry",
        y: "f",
        p: 0.5,
        g: 5,
        h: 5,
        s: 4,
        ok: "The pen is cold and the line is already warm. When you lift it, the First Account is closed in your company's favour, and something below applauds.",
        no: "The pen writes its own name. The ledger tightens.",
      },
    ],
  },
);

function ensureEncounter() {
  const T = S.trip;
  if (!T || T.cb || T.dlg) return;
  if (T.ev && Array.isArray(T.ev.c) && T.ev.c.length) return;
  T.ev = {
    n: "A passage choked with rubble",
    c: [
      {
        t: "Clear a narrow route",
        y: "f",
        p: 0.25,
        g: 1,
        h: 1,
        s: 1,
        ok: "The crew shifts the fallen stone and opens a workable passage.",
        no: "A loose slab shifts underfoot and the crew scrambles clear.",
      },
      {
        t: "Search for a service gap",
        y: "s",
        p: 0.35,
        g: 1,
        h: 1,
        s: 1,
        ok: "A forgotten maintenance gap leads around the blockage.",
        no: "The gap narrows to nothing. The crew loses time finding its way back.",
      },
      {
        t: "Read the old work markings",
        y: "t",
        p: 0.3,
        g: 1,
        h: 1,
        s: 1,
        ok: "The faded markings reveal a safe route through the old works.",
        no: "The markings are too worn to trust. The crew takes a wrong turn.",
      },
    ],
  };
}
function ev() {
  const T = S.trip;
  S.rec = S.rec || [];
  S.story = S.story || {};
  S.storySeen = S.storySeen || [];
  T.lockedModes = {};
  if (
    T.depth >= 3 &&
    !T.strangerSeen &&
    S.crew.length < 8 + (S.projects && S.projects.hq ? 1 : 0) &&
    Math.random() < 0.12
  ) {
    let offers =
      S.recruitOffers && S.recruitDay === S.day && S.recruitOffers.length ? S.recruitOffers : null;
    if (!offers) {
      refreshRecruitment();
      offers = S.recruitOffers || [];
    }
    if (offers.length) {
      const stranger = offers.splice(rnd(offers.length), 1)[0];
      T.strangerSeen = 1;
      T.ev = { n: "A worker from " + pick(RIVAL_OUTFITS), special: "stranger", stranger };
      S.rec.push(T.ev.n);
      if (S.rec.length > 18) S.rec.shift();
      return;
    }
  }
  const eligible = e =>
    e.min <= T.depth &&
    (!e.zone || e.zone === S.round) &&
    (!e.zoneMin || S.round >= e.zoneMin) &&
    (!e.requires || !!S.story[e.requires]) &&
    (!e.once || !S.storySeen.includes(e.n));
  let p = EV.filter(e => eligible(e) && !S.rec.includes(e.n));
  if (!p.length) p = EV.filter(e => eligible(e));
  // Story and zone restrictions can eventually exhaust the event pool. Always
  // give the player a real encounter instead of silently leaving the cellar empty.
  if (!p.length) {
    T.ev = {
      n: "A passage choked with rubble",
      c: [
        {
          t: "Clear a narrow route",
          y: "f",
          p: 0.25,
          g: 1,
          h: 1,
          s: 1,
          ok: "The crew shifts the fallen stone and opens a workable passage.",
          no: "A loose slab shifts underfoot and the crew scrambles clear.",
        },
        {
          t: "Search for a service gap",
          y: "s",
          p: 0.35,
          g: 1,
          h: 1,
          s: 1,
          ok: "A forgotten maintenance gap leads around the blockage.",
          no: "The gap narrows to nothing. The crew loses time finding its way back.",
        },
        {
          t: "Read the old work markings",
          y: "t",
          p: 0.3,
          g: 1,
          h: 1,
          s: 1,
          ok: "The faded markings reveal a safe route through the old works.",
          no: "The markings are too worn to trust. The crew takes a wrong turn.",
        },
      ],
    };
    return;
  }
  const total = p.reduce((a, e) => a + (e.weight || 1), 0);
  let r = Math.random() * total,
    e = p[p.length - 1];
  for (const q of p) {
    r -= q.weight || 1;
    if (r <= 0) {
      e = q;
      break;
    }
  }
  T.ev = e;
  S.rec.push(e.n);
  if (S.rec.length > 18) S.rec.shift();
}

function strangerChance(kind, T) {
  const P = party(),
    talk = P.some(w =>
      ["negotiator", "lawyer", "union", "accountant", "bureaucrat", "auditor", "clerk"].includes(
        w.role,
      ),
    );
  const morale = P.length
    ? P.reduce((n, w) => n + (w.morale == null ? 70 : w.morale), 0) / P.length
    : 60;
  let chance = kind === "share" ? 0.62 : kind === "truth" ? 0.42 : 0.55;
  if (talk) chance += kind === "truth" ? 0.2 : 0.12;
  if (morale >= 75) chance += 0.07;
  if (morale < 40) chance -= 0.08;
  if (kind === "protection" && P.some(w => ["medic", "physician", "brawler"].includes(w.role)))
    chance += 0.12;
  if (kind === "truth" && (S.rep.bankStanding || 0) >= 1) chance += 0.08;
  return Math.max(0.15, Math.min(0.92, chance));
}
function strangerChoice(kind) {
  const T = S.trip,
    e = T && T.ev;
  if (!e || e.special !== "stranger" || !e.stranger) return;
  if (kind === "leave") {
    T.ev = null;
    T.res =
      "The stranger watches the crew disappear into the dark, then turns back towards the rival company territory.";
    render();
    return;
  }
  if (!["share", "truth", "protection"].includes(kind)) return;
  const cost = kind === "share" ? 8 : 0;
  if (S.gold < cost) return;
  if (cost) {
    S.gold -= cost;
    S.sp = (S.sp || 0) + cost;
    S.spent = 1;
  }
  const chance = strangerChance(kind, T),
    w = e.stranger;
  if (Math.random() < chance) {
    w.cand = 0;
    w.max += S.dorm || 0;
    w.hp += S.dorm || 0;
    w.morale = 70;
    w.st = Math.min(4, w.st || 0);
    pushBio(
      w,
      "Found alone underground after becoming separated from a rival company expedition. Joined The Reliables after a successful negotiation.",
    );
    S.crew.push(w);
    T.res =
      w.name +
      " accepts the offer and joins The Reliables. The rival company will notice the vacancy.";
    sfx("stamp");
  } else {
    const v = pick(party());
    if (v) v.st = Math.min(10, v.st + 1);
    T.res =
      kind === "share"
        ? "The stranger takes the money, but refuses to trust the company. The crew loses time negotiating."
        : kind === "truth"
          ? "The stranger has heard enough about the Bank to know better. They disappear into a side passage."
          : "The stranger does not believe the promise. Someone mutters that this is why nobody trusts management.";
    sfx("paperClick");
  }
  T.ev = null;
  render();
}
function expeditionFieldText(T) {
  const regions = [
    ["The Leaky Cellar", "The brickwork sweats. Old shelving leans into the passage, and the air carries the smell of wet rope and something left too long in a cupboard."],
    ["The Gut Mines", "The walls have been cut by tools much larger than the crew's. Rusted rails vanish beneath the rubble, and the stone keeps a low, hollow echo."],
    ["The Bank’s Basement", "Bank fittings appear where no building should fit: numbered doors, brass labels and a service bell with no wire attached."],
    ["The Original Works", "The masonry gives way to older stone. The marks here are not Bank issue, and several have been carefully chiselled out."],
    ["The Unpaid City", "A street continues beyond the lantern's reach. Doorways stand open, windows glow faintly, and nobody seems to have paid the rent."],
    ["The First Account", "The dark feels arranged rather than empty. Dust lies undisturbed except for a narrow path leading further in."],
  ];
  const region = regions[Math.max(0, Math.min(regions.length - 1, (S.round || 1) - 1))];
  let detail = region[1];
  if (T.depth >= 12) detail = "The dark seems to listen between each footstep. Familiar sounds return from the wrong direction.";
  else if (T.depth >= 8) detail = "Water covers the floor and reflects the lantern in broken strips. Something moves beneath the surface, keeping pace.";
  else if (T.depth >= 5) detail = "The ceiling presses low. The crew has to duck beneath old supports, and the lantern throws long, cramped shadows.";
  return { name: region[0], detail };
}
function setExpeditionRemark(T, P) {
  T.fieldRemark = "";
  if (!P.length || Math.random() > 0.32) return;
  const w = pick(P);
  const lines = {
    scout: ["Those marks are newer than the dust. Someone's been through here.", "There's a second passage. I'm not saying where it goes."],
    hauler: ["If the ceiling comes down, I'm billing the company for the shovel.", "This place was built by someone who hated carrying things."],
    lamplighter: ["Keep the lamp clear. The shadows are getting ideas.", "Oil's burning clean. The air isn't."],
    medic: ["Nobody touch the water. I don't care how thirsty you are.", "If that noise starts following us, tell me before it gets close."],
    accountant: ["The stonework predates the Bank. The Bank will dispute the invoice.", "I found a date on the wall. It is not a date the Bank recognises."],
  };
  const pool = lines[w.role] || ["I don't like how quiet it gets between the drips.", "Keep moving. Standing still makes this place feel smaller."];
  T.fieldRemark = { name: w.name, text: pick(pool) };
}
function deeperStep() {
  const T = S.trip;
  if (T.depth >= maxD() || T.stopWorkDepth === T.depth) return;
  T.depth++;
  S.deep = Math.max(S.deep, T.depth);
  setExpeditionRemark(T, party());
  if (T.depth >= 10) A("d10");
  if (T.depth >= 10 && T.oil <= 1) A("noturn");
  if (T.depth >= 20) A("d20");
  const P = party(),
    saving = Math.min(0.5, P.filter(w => w.k == "frugal").length * 0.25);
  T.oil -= Math.max(0.25, 1 - (P.some(w => w.role == "lamplighter") ? 0.5 : 0) - saving);
  const wk = S.items.find(x => x.n == "Maintenance emergency wick");
  if (wk) {
    T.oil += 0.5;
    S.items = S.items.filter(i => i !== wk);
    T.pre = (T.pre || "") + " " + esc(wk.n) + " has burned out. " + esc(itd(wk.n).reprimand);
  }
  T.oil = oil1(T.oil);
  T.hit = [];
  T.res = "";
  T.resKind = null;
  T.feedback = null;
  T.dlg = null;
  {
    const zq = QUIRK[(T.contract || {}).id] || {};
    let zn = "";
    if (T.depth === 5) {
      T.oil = oil1(T.oil - 0.25);
      zn =
        "The Narrows: the ceiling drops and the lantern burns hard (−0.25 oil). Danger +3% from here down.";
    } else if (T.depth === 8) {
      zn =
        "The Flooded Galleries: danger +6%. Heavy crates slow you down, so ambush chance now climbs with every crate carried.";
    } else if (T.depth === 12) {
      party().forEach(w => stUp(w));
      zn = "The Listening Dark: danger +10%. Something learns your names (+1 stress for everyone).";
    }
    if (T.depth === 8 || T.depth === 12)
      party()
        .filter(w => w.hardened)
        .forEach(w => {
          w.st = Math.max(0, w.st - 1);
        });
    if (T.rescueLead && T.depth === 8) {
      const lead = S.crew.find(w => w.id === T.rescueLead);
      if (lead && party().some(w => w.id !== lead.id)) {
        party()
          .filter(w => w.id !== lead.id)
          .forEach(w => {
            w.st = Math.max(0, w.st - 1);
          });
        T.rescueUsed = 1;
        T.rescueLead = null;
        S.crew.find(w => w.id === lead.id).rescueLead = 0;
        T.rescueNote = lead.name + " kept the crew steady in the Flooded Galleries.";
      }
    }

    if (zq.deepStress && T.depth > 4) {
      party().forEach(w => stUp(w, zq.deepStress));
      zn += (zn ? " " : "") + "Contract clause: +1 stress for everyone.";
    }
    if ((S.rep.bankStanding || 0) <= -2 && T.depth >= 4 && !T.bailiff && Math.random() < 0.3) {
      T.bailiff = 1;
      zn +=
        (zn ? " " : "") +
        "A Bank bailiff has fallen in behind the party. He will take 15% of the haul when you reach the surface.";
    }
    if ((S.rep.guildStanding || 0) <= -1 && T.depth === 6) {
      const paper = party().some(w =>
        ["accountant", "bureaucrat", "clerk", "lawyer", "auditor"].includes(w.role),
      );
      if (paper)
        zn +=
          (zn ? " " : "") +
          "A Guild compliance audit stops the party at depth 6, but your paperwork people talk it down.";
      else if (T.crates > 0) {
        T.crates--;
        zn +=
          (zn ? " " : "") +
          "A Guild compliance audit stops the party at depth 6. Without anyone who can handle forms, one crate is impounded.";
      } else
        zn +=
          (zn ? " " : "") +
          "A Guild compliance audit stops the party at depth 6. You have nothing to impound, which they find suspicious.";
    }
    T._zn = zn;
  }
  sfx("descend");
  if (T._zn) T.res = T._zn;
  if (T.oil <= 0) {
    T.dark = true;
    party().forEach(w => stUp(w));
    T.res = "The lantern gutters. Something in the dark has noticed you. +1 stress for everyone.";
    sfx("oilOut");
  }
  if (S.round === 6 && T.depth % 3 === 0) {
    party().forEach(w => (w.st = Math.min(10, w.st + 1)));
    T.auditNotice = "The Bank's audit catches up with you. +1 stress for everyone.";
  }
  ev();
  ensureEncounter();
  const slipMsg = checkStressSlips("deeper");
  if (slipMsg) T.res = (T.res ? T.res + " " : "") + slipMsg.trim();
  render();
}

function deeper() {
  try {
    return deeperStep();
  } catch (error) {
    console.error("The Reliables descent error:", error);
    const T = S && S.trip;
    if (T)
      T.res =
        "DESCENT ERROR: " +
        (error && error.message ? error.message : String(error)) +
        ". The descent was interrupted. Please report this message.";
    if (S) S.msg = "";
    try {
      render();
    } catch (renderError) {
      console.error("Descent error display failed:", renderError);
    }
  }
}
function steady() {
  const T = S.trip;
  if (!T || T.cb || T.ev || T.dlg) return;
  T.steady = T.steady || {};
  const P = party();
  if (T.steady[T.depth] || T.oil < 0.5) return;
  const need = P.filter(w => w.st >= 4);
  if (!need.length) {
    T.res = "Nobody is rattled enough to warrant a team talk.";
    render();
    return;
  }
  const calm = P.some(w => w.role === "medic" || w.role === "physician" || w.k === "steady")
    ? 3
    : 2;
  need.forEach(w => {
    w.st = Math.max(0, w.st - calm);
  });
  T.oil = oil1(T.oil - 0.5);
  T.steady[T.depth] = 1;
  T.res =
    "You call a halt, share the lamp and read the safety manual aloud. " +
    need.length +
    " crew member" +
    (need.length > 1 ? "s" : "") +
    " steadied (−" +
    calm +
    " stress, −0.5 oil). Once per depth.";
  sfx("paperClick");
  render();
}
const ABD = {
  hauler: "3 damage, blocks the next hits (-2) and breaks wind-ups",
  scout: "next hit +3, then every hit +1",
  brawler: "5 to 7 damage, cancels its wind-up",
  medic: "+3 HP, -1 stress, no new injuries this round",
  accountant: "2 damage, weakens its attacks and freezes its special moves",
  clerk: "enemy skips its next action",
  union: "enemy skips its next action",
  lawyer: "survive the next killing blow at 1 HP",
  cutpurse: "2 damage and +1 crate",
  lamplighter: "+1 oil",
  debtor: "1 to 6 damage",
  physician: "+3 HP, \u22122 stress for the most hurt",
  huntsman: "6 to 8 damage, 3 arrows per trip",
  smith: "3 damage",
  negotiator: "enemy skips 2 rounds",
  bureaucrat: "it skips a turn, then loses special moves for 3 rounds",
  auditor: "next hit +4 and +1 crate",
  headsman: "7 to 10 damage",
  occultist: "5 damage (9 in the dark), +2 stress",
  alchemist: "+2 HP to everyone",
};

function riskOf(c) {
  const T = S.trip,
    P = party(),
    ct = T.contract || EXP_CONTRACTS[0];
  const morale = P.length
    ? P.reduce((n, w) => n + (w.morale == null ? 70 : w.morale), 0) / P.length
    : 70;
  let r =
    c.p +
    (morale >= 80 ? -0.03 : morale < 35 ? 0.04 : 0) +
    (P.some(w => (w.morale == null ? 70 : w.morale) < 15) ? 0.025 : 0) +
    0.04 +
    0.05 * (T.depth - 1) +
    0.04 * (S.round - 1) +
    (S.round === 6 ? 0.06 : 0) +
    (S.contract === "Compliance Inspection" ? 0.05 : 0) +
    (ct.riskMod || 0) -
    0.04 * S.lamp -
    0.05 * P.filter(w => w.k == "lucky").length -
    (P.some(w => w.role == "scout") ? 0.08 : 0) -
    0.07 * P.filter(w => w.k == "silver" && c.y == "t").length -
    0.07 * P.filter(w => w.k == "nimble" && c.y == "s").length;
  if (P.some(w => hasSpec(w, "keen_eye") || hasSpec(w, "deep_acumen"))) r -= 0.06;
  if ((S.retired || []).some(r2 => r2.role === "scout")) r -= 0.06;
  if (T.intel) r -= 0.1;
  if (S.charter) r -= 0.04 * charterPerk("charter_authority") + 0;
  r += [-0.06, 0, 0.06, 0.12][light(T)];
  r -= itm(c).reduce((a, x) => a + itd(x.n).r, 0);
  if (c.y === "s" && !itm(c).some(x => itd(x.n).r > 0)) r += 0.3;
  r += depthHazard(T.depth) + quirkRisk(ct, c);
  return Math.max(0.05, Math.min(0.9, r));
}

const stk = c => {
  if (c.p == null) return "";
  const T = S.trip,
    r = riskOf(c),
    g = Math.max(
      1,
      Math.round((c.g || 1) * (1 + 0.1 * (T.depth - 1)) * [0.8, 1, 1.25, 1.5][light(T)]),
    );
  return `<span class="risk-mark">🗡️</span> ${Math.round(r * 100)}% risk · Win: +${g} <span class="res-crate" aria-label="crates">📦</span>. Fail: up to ${(c.h || 1) + ((T.depth / 4) | 0)} damage, +${c.s || 0} stress.`;
};

function choose(i, win) {
  const T = S.trip,
    c = T.ev.c[i];
  if (!c) return;
  T.feedback = null;
  if (T.lockedModes && T.lockedModes[c.y]) return;
  if (c.dlg) {
    startDialogue(c.dlg);
    return;
  }
  if (!win && c.y == "f" && EN.test(T.ev.n)) {
    startClash(i);
    return;
  }
  if (c.cost && !win) {
    if (S.gold < c.cost) return;
    S.gold -= c.cost;
    S.sp = (S.sp || 0) + c.cost;
    S.spent = 1;
  }
  let P = party(),
    r = riskOf(c) + (T.slipRisk || 0);
  T.slipRisk = 0;
  if (T.intel && !win) T.intel--;
  const lv = light(T);
  if (lv == 3) A("dark");
  const used = itm(c);
  r = Math.max(0.05, Math.min(0.9, r));
  let out;
  let grudge = false;
  if (!win && c.p != null && EN.test(T.ev.n) && T.ev.c.length > 1) {
    T.lastPick = T.lastPick || {};
    const rs = T.ev.c.filter(x => x.p != null).map(x => riskOf(x)),
      safest = riskOf(c) <= Math.min(...rs) + 1e-9;
    const repeatPick = (S.lastChoice || {})[T.ev.n] === i;
    if (
      safest &&
      Math.random() < Math.min(0.35, 0.1 + (repeatPick ? 0.2 : 0) + (T.depth >= 4 ? 0.04 : 0))
    ) {
      grudge = true;
    }
  }
  S.lastChoice = S.lastChoice || {};
  S.lastChoice[T.ev.n] = i;
  if (!grudge && (win || Math.random() >= r)) {
    if (c.story) S.story[c.story] = 1;
    if (T.ev.storyFlag) {
      S.story[T.ev.storyFlag] = 1;
      S.clues = S.clues || [];
      S.clues.push({ n: T.ev.n, detail: c.ok, day: S.day, zone: ZONES[S.round - 1] });
      if (S.clues.length > 30) S.clues.shift();
    }
    if (T.ev.once && !S.storySeen.includes(T.ev.n)) S.storySeen.push(T.ev.n);
    sfx("crate");
    if (!win && c.y != "f" && EN.test(T.ev.n)) A("email");
    if (c.y == "f" && EN.test(T.ev.n)) flash();
    const extraHauler = P.reduce(
      (a, w) => a + (hasSpec(w, "extra_capacity") && T.depth >= 2 ? 1 : 0),
      0,
    );
    const g =
      Math.round(c.g * (1 + 0.1 * (T.depth - 1)) * [0.8, 1, 1.25, 1.5][lv]) +
      (T.depth >= 3 && P.some(w => w.k == "dark") ? 1 : 0) +
      (c.y == "s" && P.some(w => w.k == "sharp") ? 1 : 0) +
      (c.y == "f" && P.some(w => w.k == "opportunist") ? 1 : 0) +
      (c.y == "f" && used.some(x => x.n == "Security's confiscated baton") ? 1 : 0) +
      (P.some(w => w.role == "cutpurse") && Math.random() < 0.4 ? 1 : 0) +
      (S.items.some(x => x.n == "Stores Department sample sack") ? 1 : 0) +
      extraHauler;
    const got = Math.min(g, cap() - T.crates);
    T.crates += got;
    P.forEach(w => {
      w.clutch = (w.clutch || 0) + 1;
      pushBio(w, `Succeeded at “${T.ev.n}” (${c.t}).`);
    });
    pdChoiceReaction(P, c, true);
    out = `${esc(c.ok)} +${got} crate${got == 1 ? "" : "s"}${got < g ? " (the rest will not fit)" : ""}.`;
    const bondMoment = pdBondSupport(P, T);
    if (bondMoment) out += " " + bondMoment;
    if (c.oil) {
      const add = Math.min(c.oil, 8 + 2 * S.lamp - T.oil);
      T.oil += Math.max(0, add);
      if (add > 0) {
        out += ` Machinery salvage: +${add} oil.`;
        sfx("oilRefill");
      }
    }
    if (S.round === 4 && T.depth % 3 === 0 && !T.worksSalvaged) {
      const add = Math.min(1, 8 + 2 * S.lamp - T.oil);
      T.oil += Math.max(0, add);
      T.worksSalvaged = 1;
      if (add > 0) {
        out += " The old works cough up a usable flask. +1 oil.";
        sfx("oilRefill");
      }
    }
    if (S.round === 5 && c.y == "t") {
      T.cityFavors = (T.cityFavors || 0) + 1;
      if (T.cityFavors % 2 === 0 && T.crates < cap()) {
        T.crates++;
        out += " A city contact settles a small account in your favour. +1 crate.";
      }
    }
    if (S.contract === "Overtime Clause" && T.depth >= 5 && T.crates < cap()) {
      T.crates++;
      out += " Overtime approved. +1 crate.";
    }
  } else {
    const v = pick(P);
    let d = 1 + rnd(c.h) + ((T.depth / 4) | 0);
    if (P.some(w => w.role == "brawler" && w !== v)) d = Math.max(1, d - 1);
    if (v.k == "tough" || hasSpec(v, "thick_skull")) d = Math.max(1, d - 1);
    v.hp -= d;
    pdChoiceReaction(P, c, false);
    P.forEach(w => {
      const backRelief = hasSpec(w, "iron_back") && T.crates >= 5 ? 1 : 0;
      const trapRelief = c.y == "s" && hasSpec(w, "trap_sense") ? 1 : 0;
      const delta = Math.max(
        0,
        c.s -
          1 +
          (w.k == "panic" ? 1 : 0) -
          (w.k == "steady" ? 1 : 0) +
          ((T.depth / 5) | 0) -
          backRelief -
          trapRelief,
      );
      w.st = Math.max(0, Math.min(10, w.st + delta));
    });
    let outSupport = "";
    T.hit = [v.id];
    v.hurt = d;
    T.bad = 1;
    sfx("hurt");
    const support = P.filter(w => w.id !== v.id)
      .map(w => ({ w, v: pdBond(w.id, v.id) }))
      .sort((a, b) => b.v - a.v)[0];
    if (support && support.v >= 4 && d > 1) {
      d--;
      v.hp++;
      v.hurt = d;
      support.w.st = Math.min(10, support.w.st + 1);
      pushBio(support.w, "Covered " + v.name + " during a setback.");
      outSupport =
        " " +
        support.w.name +
        " pulls " +
        v.name +
        " clear of the worst of it (1 damage prevented, helper +1 stress).";
    } else outSupport = "";
    if (EN.test(T.ev.n)) flash();
    pushBio(v, `Hit by setback during “${T.ev.n}” (−${d} HP).`);
    out =
      `${grudge ? "It had been waiting for the cautious option and takes offence at being predictable. " : ""}${esc(c.no)} ${esc(v.name)} loses ${d} HP.` +
      inj(v, d) +
      (outSupport || "");
    if (v.hp <= 0) out += " " + kill(v);
  }
  if (
    / \+\d+ crate/.test(out) &&
    Math.random() < 0.1 + 0.05 * (S.pres || 0) &&
    S.items.length < 6
  ) {
    const d = pick(ITEMS.filter(q => q.rank <= (S.pres || 0)));
    if (
      S.items.some(x => {
        const q = itd(x.n);
        return x.n == d.n || (q && (q.y == d.y || (q.y[0] === "*" && d.y[0] === "*")));
      })
    ) {
      S.gold += 8;
      out +=
        " You find a spare departmental issue, already have one, and sell it to Stores for scrap. +8g.";
    } else {
      S.items.push({ n: d.n, u: d.u });
      A("found");
      out +=
        " You also find a mislaid departmental issue: " +
        esc(d.n) +
        ". Its return date was last Tuesday.";
    }
  }
  if (/ \+\d+ crate/.test(out) && Math.random() < 0.12) {
    T.oil = Math.min(8 + 2 * S.lamp, T.oil + 2);
    out += " You find a flask of lamp oil. " + buttonResources("+2 oil") + ".";
    sfx("oilRefill");
  }
  if (c.y == "f" && !win) T.oil -= 0.5;
  if (T.oil <= 0 && !T.dark) {
    T.dark = true;
    party().forEach(w => stUp(w));
    out += " The lantern gutters out. +1 stress for everyone.";
    sfx("oilOut");
  }
  T.oil = oil1(T.oil);
  if (T.oil > 0) T.dark = false;
  const gs = S.items.find(x => x.n == "Stores Department sample sack");
  if (gs && / \+\d+ crate/.test(out)) {
    S.items = S.items.filter(i => i !== gs);
    out += " " + esc(gs.n) + " has been used. " + esc(itd(gs.n).reprimand);
    const gi = used.indexOf(gs);
    if (gi >= 0) used.splice(gi, 1);
  }
  if (used.some(x => x.n == "Clerk's provisional exemption")) party().forEach(w => stUp(w));
  used.forEach(x => {
    S.items = S.items.filter(i => i !== x);
    const d = itd(x.n);
    out +=
      " " +
      esc(x.n) +
      " has been used once. " +
      esc((d && d.reprimand) || "The department has been informed.");
  });
  P = party();
  const m = P.find(w => w.role == "medic");
  if (m) {
    const h = P.filter(w => w.hp < w.max);
    if (h.length) {
      pick(h).hp++;
      S.healsCount = (S.healsCount || 0) + 1;
      out += " The medic patches someone up.";
    }
  }
  out += checkStressSlips("choice");
  party()
    .filter(w => w.st >= 10)
    .forEach(w => {
      out += triggerBreakdown(w);
    });
  if (T.auditNotice) {
    out = esc(T.auditNotice) + " " + out;
    T.auditNotice = "";
  }
  T.crates = Math.min(T.crates, cap());
  T.ev = null;
  T.res = out;
  if (!party().length) {
    A("wipe");
    S.msg =
      "No personnel returned. No cargo was recovered. The company has classified the expedition as “completed without deliverables”. The form has been signed by nobody, on behalf of everybody. " +
      pick(EPI);
    end(0);
    return;
  }
  if (T.forceAmbush) {
    T.forceAmbush = 0;
    T.pre = out + " ";
    home();
    return;
  }
  if (T.forceClash) {
    T.forceClash = 0;
    T.ev = {
      n: pick([
        "A rat council drawn by the noise",
        "Cultists investigating the racket",
        "A skeleton watch alerted by the pipes",
        "Mannequins that converged on the sound",
      ]),
      c: [],
    };
    startClash(0, 1);
    T.cb.log.unshift(out);
    return;
  }
  render();
}

function kill(v) {
  A("lost");
  if (S.trip && S.trip.ev && /chest|tunnel|bridge|lift|soup|mushroom/i.test(S.trip.ev.n)) A("hse");
  sfx("death");
  S.dead.push({
    n: v.name,
    r: v.role,
    d: Math.max(v.best || 0, S.trip ? S.trip.depth : 1),
    g: v.earn || 0,
    day: S.day,
    by: S.trip && S.trip.ev ? S.trip.ev.n : "an ambush on the way home",
  });
  S.crew = S.crew.filter(w => w !== v);
  if (S.trip) S.trip.party = S.trip.party.filter(id => id != v.id);
  S.sel = S.sel.filter(id => id != v.id);
  if (S.inspect === v.id) S.inspect = null;
  return `${esc(v.name)} is no longer with us. ${esc(pick(EPI))}`;
}

function home(pay) {
  const T = S.trip;
  let n = T.pre || "";
  if (!T.arr) {
    if (pay) {
      if (S.gold < xc(T)) return;
      S.gold -= xc(T);
      S.sp = (S.sp || 0) + xc(T);
      n = "Safe extraction paid (" + xc(T) + "g). ";
    } else if (Math.random() < amb(T) && party().length) {
      T.ev = {
        n: pick([
          "A rat council on the stairs",
          "Cultists waiting at the landing",
          "A skeleton guarding the exit",
          "Mannequins that were not there before",
        ]),
        c: [],
      };
      sfx("ambush");
      startClash(0);
      T.cb.home = 1;
      T.cb.log.unshift("Ambush on the way out!");
      return;
    }
  }
  ensureRep();
  const ct = T.contract || EXP_CONTRACTS[0];
  let docBonus = 0;
  if (S.docs.includes("Access Document")) {
    S.docs = S.docs.filter(d => d !== "Access Document");
    docBonus += 20;
    n += "Access Document redeemed (+20g). ";
  }
  if (S.docs.includes("Debtor Contract")) {
    S.docs = S.docs.filter(d => d !== "Debtor Contract");
    docBonus += 25;
    modRep("bankStanding", 1);
    n += "Debtor Contract settled (+25g). ";
  }
  const price = Math.round(
    (18 + mktB()) *
      (1 + 0.08 * (T.depth - 1)) *
      (S.pres >= 3 ? 1.1 : 1) *
      (S.contract === "Hazard Pay" ? 1.2 : 1) *
      (prestigeHas("p_statue") ? 1.1 : 1) *
      (ct.rewardMult || 1) *
      (pay ? 1.08 : 1) *
      (1 + 0.04 * Math.max(0, S.round - 3)),
  );
  if (!pay && !T.arr && T.depth >= 8 && T.crates > 0) {
    party().forEach(w => stUp(w));
    n += "Hurried walk-out from the deep: +1 stress for everyone. ";
  }
  if (pay) n += "Clean manifest: crates sell for 8% more. ";
  const archBonus = S.projects && S.projects.archive ? (S.clues || []).length * 2 : 0;
  const bg = Math.round((ct.bonusGold || 0) * (gS() >= 4 ? 1.15 : 1));
  let earn = T.crates * price + docBonus + bg + archBonus;
  if (T.bailiff) {
    const cut = Math.round(earn * 0.15);
    earn -= cut;
    n += "The Bank's bailiff waited at the stairs and took a 15% cut (" + cut + "g). ";
  }
  S.gold += earn;
  S.total += earn;
  const objMet = T.crates >= (ct.quota || 1);
  if (objMet) {
    S.deepQuota = Math.max(S.deepQuota || 0, T.depth);
    S.quotaRuns = (S.quotaRuns || 0) + 1;
    S.contractsDone = S.contractsDone || {};
    S.contractsDone[ct.id] = 1;
    if (S.dead.length - (T.deadStart == null ? S.dead.length : T.deadStart) === 0)
      S.cleanRuns = (S.cleanRuns || 0) + 1;
  }
  let charterNote = "";
  if (S.charter) {
    ensureCharter();
    S.legacy.charterRuns++;
    const deptRebate = prestigeHas("p_dept") ? 4 : 0;
    if (deptRebate) {
      S.gold += deptRebate;
      S.total += deptRebate;
    }
    seasonPoints((objMet ? 2 : 1) + Math.floor(T.depth / 4) + (S.charterTier || 0));
    if (objMet && ct.charter) addLegacy(1, "Completed " + ct.name + " (depth " + T.depth + ").");
    charterNote = charterDiscovery(T, party());
  }
  if (ct.reputation) for (const [rk, rv] of Object.entries(ct.reputation)) modRep(rk, rv);
  const P = party();
  P.forEach(w => {
    w.morale = Math.min(100, (w.morale == null ? 70 : w.morale) + 2);
    w.st = Math.max(0, w.st - (S.provisions || 0));
  });
  for (let i = 0; i < P.length; i++)
    for (let k = i + 1; k < P.length; k++)
      pdBondAdjust(
        P[i],
        P[k],
        pdReturnBondDelta(P[i], P[k]),
        "Returned together from " + ct.name + " at depth " + T.depth + ".",
      );
  const dep = T.departed || P.length,
    alive = P.length,
    xpMult = alive >= dep ? 1 : alive === dep - 1 ? 0.65 : 0.35,
    xpRows = [];
  const infHeal = S.projects && S.projects.infirmary ? 1 : 0;
  const retHeal = (S.retired || []).some(r => r.role === "medic") ? 1 : 0;
  if (P.some(w => w.role == "medic"))
    P.forEach(w => (w.hp = Math.min(w.max, w.hp + 1 + infHeal + retHeal)));
  if (P.length) {
    const trainMult = S.projects && S.projects.training ? 1.25 : 1;
    const allAlive = P.every(w => w.hp > 0);
    const topEarn = Math.max(...P.map(w => w.earn || 0));
    const share = Math.round(earn / P.length);
    P.forEach(w => {
      w.earn = (w.earn || 0) + share;
      w.trips = (w.trips || 0) + 1;
      w.best = Math.max(w.best || 0, T.depth);
      w.history = w.history || [];
      w.history.push({ day: S.day, depth: T.depth, crates: T.crates, earned: share });
      if (w.trips >= 10) A("vet10");
      if (w.trips >= 25) A("vet25");
      let xpGain =
        10 +
        (allAlive ? 3 : 0) +
        (objMet ? 3 : 0) +
        ((w.clutch || 0) > 0 || (w.earn || 0) >= topEarn ? 2 : 0) +
        (hasSpec(w, "deep_acumen") ? 1 : 0) +
        (w.deepVeteran ? 1 : 0);
      w.clutch = 0;
      if (S.charter && hasSpec(w, "inst_memory")) {
        xpGain += 3;
        S.gold += 4;
        S.total += 4;
      }
      xpGain = Math.round(xpGain * trainMult * xpMult);
      const pl = w.level || levelFromXp(w.xp || 0),
        ps = (w.pendingSpecs || []).length;
      grantXp(
        w,
        xpGain,
        `Completed ${ct.name} at depth ${T.depth} with ${T.crates} crate${T.crates === 1 ? "" : "s"}`,
      );
      xpRows.push({
        n: w.name,
        r: w.role,
        xp: xpGain,
        tot: w.xp,
        lv: w.level,
        up: w.level > pl,
        spec: (w.pendingSpecs || []).length > ps,
      });
      if (hasSpec(w, "contingency_fund")) {
        S.gold += 6;
        S.total += 6;
      }
      if (hasSpec(w, "form_27_b") || w.role === "bureaucrat") S.r19Forms = (S.r19Forms || 0) + 1;
    });
  }
  if (P.length == 3 && P.every(w => (w.trips || 0) >= 10)) A("usual");
  // Crew left at headquarters do not recover automatically. Medical recovery must be purchased.
  if ((S.r19Forms || 0) < 3 && S.day % 2 === 0) S.r19Forms = (S.r19Forms || 0) + 1;
  if (S.day % 2 === 0 || computeStanding().rank >= 3) generateRivalReport();
  computeStanding();
  A("first");
  if (!T.bad) A("flawless");
  if (P.length && P.every(w => w.hp == 1)) A("fine");
  if (T.crates >= cap()) A("full");
  if (T.crates == 1) A("one");
  if (P.length == 1) A("solo");
  if (new Set(P.map(w => w.role)).size >= 3) A("team");
  if (T.dark) A("dark");
  if (T.oil <= 0) A("empty");
  if (!S.spent) A("penny");
  if (S.day + 1 == S.due) A("lastday");
  S.oil = oil1(T.oil);
  if (gS() <= -2) P.forEach(w => (w.st = Math.min(10, (w.st || 0) + 1)));
  S.extractReport = {
    day: S.day,
    depth: T.depth,
    ct: ct.name,
    quota: ct.quota || 1,
    met: objMet,
    crates: T.crates,
    cap: cap(),
    price,
    docBonus,
    bonus: bg,
    arch: archBonus,
    earn,
    oil: oil1(T.oil),
    dep,
    alive,
    mult: xpMult,
    dead: S.dead.slice(T.deadStart == null ? S.dead.length : T.deadStart),
    xp: xpRows,
    done: 0,
  };
  if (T.insured && S.extractReport.dead.length) {
    const r = 20 * S.extractReport.dead.length;
    S.gold += r;
    S.extractReport.ins = r;
  }
  if (T.bounty && BOUNTIES[T.bounty]) {
    const bo = BOUNTIES[T.bounty],
      dn = !!bo.test(T, alive, dep);
    S.extractReport.bounty = { n: bo.n, done: dn, forms: bo.forms };
    if (dn) {
      modRep("guildStanding", 1);
      S.r19Forms = (S.r19Forms || 0) + bo.forms;
    }
  }
  S.msg = `${esc(n)}Returned from depth ${T.depth} (${esc(ct.name)}) with 📦 ${T.crates} crate${T.crates == 1 ? "" : "s"}, earning <b class="g">${earn}g</b>${objMet ? " (quota met)" : ""}.${charterNote}`;
  sfx("coin");
  end(1);
}

/**
 * Finish an expedition and advance the calendar by one day.
 *   ok = true  -> normal return.
 *   ok = false -> failed run: writes a failure report, gives every crew member 2 consolation XP, and
 *                 pays 20g per death if the trip was insured.
 *
 * Order: record crew memories (pdExpeditionDebrief) -> clear S.trip -> pay daily maintenance ->
 * S.day++ -> tick clinic + project construction -> Charter obligations -> recompute faction
 * standing -> go to the "bank" screen if S.day >= S.due, otherwise back to "base".
 */
function end(ok) {
  const T0 = S.trip;
  if (T0) pdExpeditionDebrief(T0, !!ok);
  if (!ok && T0 && !(S.extractReport && !S.extractReport.done)) {
    const al = S.crew.filter(w => (T0.party || []).includes(w.id)).length;
    S.extractReport = {
      day: S.day,
      wipe: !al,
      failed: 1,
      depth: T0.depth,
      ct: (T0.contract || {}).name || "",
      dep: T0.departed || 0,
      alive: al,
      earn: 0,
      dead: S.dead.slice(T0.deadStart == null ? S.dead.length : T0.deadStart),
      xp: [],
      done: 0,
    };
    if (T0.insured && S.extractReport.dead.length) {
      const r = 20 * S.extractReport.dead.length;
      S.gold += r;
      S.extractReport.ins = r;
    }
  }
  S.trip = null;
  if (!ok && S.crew && S.crew.length) {
    S.crew.forEach(w => grantXp(w, 2, "Survived a failed expedition day"));
  }
  const maint = dailyMaintenanceCost();
  S.gold = Math.max(0, S.gold - maint);
  S.sp = (S.sp || 0) + maint;
  if (S.extractReport && !S.extractReport.done)
    Object.assign(S.extractReport, { maint, gold: S.gold, debt: S.debt, done: 1 });
  S.day++;
  S.spent = 0;
  clinicDailyTick();
  tickProjectConstruction();
  if (gS() >= 2 && S.day % 3 === 0) S.r19Forms = (S.r19Forms || 0) + 1;
  if (S.charter) {
    let extra = "";
    if (S.season && S.day >= S.season.end) extra += resolveSeason();
    if (S.day % 5 === 0) {
      const d = pick(ABSURD_DUTIES);
      if (d.g < 0) {
        const l = Math.min(S.gold, -d.g);
        S.gold -= l;
      } else {
        S.gold += d.g;
        S.total += d.g;
      }
      if (d.p) addLegacy(d.p);
      extra += " <i>Charter obligation: " + esc(d.t) + " (" + (d.g > 0 ? "+" : "") + d.g + "g)</i>";
    }
    if (extra) S.msg = (S.msg || "") + " " + extra;
  }
  computeStanding();
  S.screen = S.day >= S.due ? "bank" : "base";
  if (S.screen === "bank") sfx("bankWarn");
  render();
}

(function () {
  try {
    const saved = localStorage.getItem("rel_theme");
    if (saved === "light" || saved === "dark")
      document.documentElement.setAttribute("data-theme", saved);
  } catch (e) {}
})();
boot();
