const NAMES = [
  "Gary",
  "Brenda",
  "Mortimer",
  "Dolores",
  "Ned",
  "Philippa",
  "Stan",
  "Ottoline",
  "Cuthbert",
  "Wilma",
];
const QUIRKS = [
  "Afraid of the dark. Has requested a transfer to the night shift.",
  "Insists the rats know him. They have asked that he stop saying this.",
  "Calls every wound “a scratch”, including the one that required a new arm.",
  "Has written his own epitaph. Management has returned it for formatting.",
  "Keeps a spare leg “just in case”. No department accepts responsibility for it.",
  "Hums during ambushes",
  "Sues things. Has lost three cases against doors.",
  "Was promised a pension. The promise has been entered as an asset.",
  "Refuses to descend without a signed travel voucher. The voucher is currently underground.",
  "Insists the ghosts are in the wrong department. The ghosts have filed a jurisdictional objection.",
];
const EPI = [
  "The company extends its condolences. The estate will receive an itemised invoice.",
  "Their boots are returned to Stores. The question of the feet is referred to another department.",
  "A moment of silence is observed, subject to the usual timekeeping rules. Work resumes.",
  "Their desk is reassigned before lunch. The vacancy is considered successfully resolved.",
];
const BRK = [
  "eats the map",
  "apologises to a wall",
  "starts a union of one",
  "adopts a rock",
  "recites the safety manual backwards",
];

function logIncident(w, title, detail) {
  S.clues = S.clues || [];
  S.clues.push({
    n: `[Incident] ${title}`,
    detail: `${w.name} (${w.role}): ${detail}`,
    day: S.day,
    zone: ZONES[S.round - 1],
  });
  if (S.clues.length > 40) S.clues.shift();
}

function checkStressSlips(phase) {
  const T = S.trip;
  if (!T) return "";
  const P = party().filter(w => w.st >= 7 && w.st < 10);
  if (!P.length) return "";
  const notes = [];
  for (const w of P) {
    const temperament = pdProfile(w).id,
      slipChance =
        temperament === "steady"
          ? 0.18
          : temperament === "proud"
            ? 0.34
            : temperament === "adaptable"
              ? 0.22
              : 0.28;
    if (Math.random() >= slipChance) continue;
    let txt = "";
    if ((w.role === "lamplighter" || w.role === "occultist") && T.oil > 0.5) {
      T.oil = Math.max(0, T.oil - 0.5);
      txt = "fiddles nervously with the wick to keep the dark back (−0.5 oil).";
    } else if (w.role === "accountant" || w.role === "bureaucrat") {
      T.slipRisk = (T.slipRisk || 0) + 0.08;
      const other = P.find(x => x.id !== w.id) || party().find(x => x.id !== w.id);
      if (other) {
        other.st = Math.min(10, other.st + 1);
        pdGrudge(
          other,
          w,
          "Resented " + w.name + " stopping to audit the crates during a dangerous moment.",
        );
      }
      txt = `pauses mid-tunnel to audit the crates (+8% next danger${other ? ", +1 stress to " + other.name : ""}).`;
    } else if (w.role === "scout" || w.role === "cutpurse") {
      if (phase === "deeper") {
        T.slipRisk = (T.slipRisk || 0) + 0.06;
        txt =
          "advances rapidly without checking the ceiling. This is recorded as initiative (+6% danger).";
      } else {
        w.st = Math.min(10, w.st + 1);
        txt = "flinches at a shadow and bolts ahead, rattling their own nerves (+1 stress).";
      }
    } else if ((w.role === "brawler" || w.role === "headsman") && T.ev && !T.dlg) {
      T.lockedModes = T.lockedModes || {};
      T.lockedModes.t = 1;
      T.lockedModes.s = 1;
      txt =
        "attacks a noise in the dark. The opportunity to negotiate or sneak is hereby closed, pending investigation.";
    } else if ((w.role === "medic" || w.role === "physician") && S.items.length) {
      const it = pick(S.items);
      S.items = S.items.filter(x => x !== it);
      txt = `over-prescribes supplies to prevent a collapse (uses up ${it.n}).`;
    } else if (w.role === "union" || w.role === "lawyer") {
      T.lockedAbility = T.lockedAbility || {};
      T.lockedAbility[w.id] = 1;
      txt =
        "calls an unauthorised recess. Their combat duties are suspended until the next incident has been properly minuted.";
    } else {
      txt = `loses composure and ${pick(BRK)}.`;
    }
    w.incidents = (w.incidents || 0) + 1;
    if (P.filter(x => x.st >= 8).length >= 2) {
      const others = party().filter(x => x.id !== w.id && x.st < 10);
      if (others.length) {
        others.forEach(x => stUp(x));
        txt += " Panic spreads through the party (+1 stress for everyone else).";
      }
    }
    pushBio(w, `Had a stress slip: ${txt}`);
    logIncident(w, "Out-of-Element Slip", txt);
    notes.push(`${esc(w.name)} (${esc(w.role)}) ${esc(txt)}`);
  }
  if (notes.length) sfx("stressSlip");
  return notes.length ? " " + notes.join(" ") : "";
}

/**
 * A worker hits 10/10 stress mid-expedition and snaps.
 * First chance: if no breakdown has been contained yet this trip and a steady or calming crewmate
 * (steady temperament, brawler, medic, physician, union rep) is present, they step in. The
 * worker is reset to 6 stress and nothing is lost.
 * Otherwise: the worker drops to 5 stress, gets a sabotage mark, and one weighted random mishap
 * from `pool` below is applied (dumped crates, spilled oil, ...). Returns text for the log.
 */
function triggerBreakdown(w) {
  const T = S.trip;
  if (!T) return "";
  w.incidents = (w.incidents || 0) + 1;
  if (!T.contained) {
    const rescuer = party().find(
      x =>
        x.id !== w.id &&
        (x.k === "steady" || ["brawler", "medic", "physician", "union"].includes(x.role)),
    );
    if (rescuer) {
      T.contained = 1;
      w.st = 6;
      rescuer.st = Math.min(10, rescuer.st + 1);
      const msg = `${w.name} nears a full meltdown, but ${rescuer.name} intervenes and restrains them (${w.name} set to 6 stress, ${rescuer.name} +1 stress).`;
      pushBio(rescuer, `Intervened when ${w.name} neared a breakdown.`);
      logIncident(w, "Sabotage Intercepted", msg);
      sfx("stressSlip");
      return " " + esc(msg);
    }
  }
  w.st = 5;
  w.sabotages = (w.sabotages || 0) + 1;
  pushBio(w, ` suffered a breakdown (sabotage #${w.sabotages}).`);
  if (T.crates >= cap()) A("lastthing");

  const pool = [
    {
      w: 3,
      fn: () => {
        const lost = Math.min(T.crates, 1 + rnd(2));
        T.crates -= lost;
        return `dumps ${lost || "imaginary"} crate${lost === 1 ? "" : "s"} down a shaft to lighten the load.`;
      },
    },
    {
      w: 3,
      fn: () => {
        const spill = Math.min(T.oil, 1 + rnd(2) * 0.5);
        T.oil = Math.max(0, T.oil - spill);
        return `smashes the reserve flask, spilling ${spill.toFixed(1)} oil.`;
      },
    },
    {
      w: 3,
      fn: () => {
        const peers = party().filter(x => x.id !== w.id);
        peers.forEach(x => {
          x.st = Math.min(10, x.st + 2);
          pdGrudge(x, w, "Blamed " + w.name + " for a panic that spread through the crew.");
        });
        return `screams into the dark until the echoes answer (+2 stress to teammates).`;
      },
    },
    {
      w: 2,
      fn: () => {
        T.forceAmbush = 1;
        return `pulls the emergency cord, triggering an immediate extraction ambush!`;
      },
    },
    {
      w: 2,
      fn: () => {
        T.forceClash = 1;
        return `bangs a shovel against the iron pipes, drawing a hardened hostile patrol!`;
      },
    },
    {
      w: 2,
      fn: () => {
        const peers = party().filter(x => x.id !== w.id);
        const target = peers.length ? pick(peers) : w;
        const dmg = 2 + rnd(2);
        target.hp -= dmg;
        target.hurt = dmg;
        T.hit = [target.id];
        pdGrudge(target, w, "Was struck by " + w.name + " during a stress breakdown.");
        let extra = target.hp <= 0 ? " " + kill(target) : "";
        return `swings wildly in the dark, hitting ${target.name} for ${dmg} HP.${extra}`;
      },
    },
    {
      w: 2,
      fn: () => {
        if (S.docs && S.docs.length) {
          const d = S.docs.pop();
          return `tears up the company's ${d} and scatters the pieces.`;
        }
        if (S.items.length) {
          const it = S.items.pop();
          return `hurls the ${it.n} into a flooded sump, destroying it.`;
        }
        const lost = Math.min(T.crates, 1);
        T.crates -= lost;
        return `rips up the expedition map and tosses ${lost} crate into the dark.`;
      },
    },
    {
      w: 2,
      fn: () => {
        const take = Math.min(S.gold, 10 + rnd(6));
        if (take > 0) {
          S.gold -= take;
          return `demands immediate hazard pay at knifepoint, extorting ${take}g from the company purse.`;
        }
        const lost = Math.min(T.crates, 2);
        T.crates -= lost;
        return `demands hazard pay; finding the purse empty, kicks ${lost} crate${lost === 1 ? "" : "s"} into a crevice.`;
      },
    },
  ];

  if (w.role === "bureaucrat" || w.role === "clerk") {
    pool.push({
      w: 4,
      fn: () => {
        T.stopWorkDepth = T.depth;
        return `files an official Stop-Work Order, locking further descent at Depth ${T.depth}.`;
      },
    });
  }
  if (w.role === "accountant" || w.role === "auditor") {
    pool.push({
      w: 4,
      fn: () => {
        const dump = Math.max(1, Math.floor(T.crates / 2));
        const actual = Math.min(T.crates, dump);
        T.crates -= actual;
        return `liquidates company assets to balance the risk ledger (−${actual} crate${actual === 1 ? "" : "s"}).`;
      },
    });
  }
  if (w.role === "lamplighter") {
    pool.push({
      w: 4,
      fn: () => {
        T.oil = 0;
        T.dark = true;
        return `douses the lantern completely (“If we can’t see it, it can’t bill us” — 0 oil).`;
      },
    });
  }
  if (w.role === "negotiator" || w.role === "lawyer") {
    pool.push({
      w: 4,
      fn: () => {
        modRep("underRep", -1);
        T.slipRisk = (T.slipRisk || 0) + 0.12;
        return `drafts a unilateral concession to the underground (−1 Underground Reputation, +12% next danger).`;
      },
    });
  }

  const totalW = pool.reduce((a, x) => a + x.w, 0);
  let r = Math.random() * totalW,
    chosen = pool[0];
  for (const item of pool) {
    r -= item.w;
    if (r <= 0) {
      chosen = item;
      break;
    }
  }
  const detail = chosen.fn();
  logIncident(w, "Breakdown & Sabotage", detail);
  sfx("breakdown");
  return ` ${esc(w.name)} snaps and ${esc(detail)}`;
}
