function startClash(i, tierBoost) {
  const T = S.trip,
    m = 3 + T.depth * 1.3;
  const tt = Math.min(5, 1 + ((T.depth / 3) | 0) + (tierBoost || 0)),
    mm = Math.max(5, Math.round(m * [1, 1.05, 1.15, 1.25, 1.4][tt - 1]));
  T.cb = {
    i,
    n: T.ev.n,
    t: tt,
    hp: mm,
    max: mm,
    weak: 0,
    skip: 0,
    shield: 0,
    next: 0,
    tele: 0,
    noSpecial: 0,
    cover: 0,
    expose: 0,
    noInj: 0,
    used: Object.assign({}, T.lockedAbility || {}),
    f: famOf(T.ev.n),
    r: 0,
    log: ["It notices you. " + (FD[famOf(T.ev.n)] || "Paperwork has been filed.")],
  };
  T.lockedAbility = {};
  flash();
  render();
}
function fightEvent() {
  startClash(-1);
}

/* Crew chatter: occasional remarks, never a constant ticker. */
const EXPEDITION_BARKS = [
  "You act so hard you should thank the Academy.",
  "If that thing gets any closer, I'm filing a boundary dispute.",
  "I was promised a staircase. This is just more cave.",
  "Keep walking. If we stop, someone will call it a meeting.",
  "I don't mind the dark. It's the things with opinions I dislike.",
  "That noise was either a monster or my pension plan collapsing.",
  "Anyone else smell wet paperwork?",
  "I'm starting to think the hole is poorly managed.",
  "I could do this all day. I would rather not, though.",
  "If we survive, I'm requesting an indoor posting.",
  "Nobody mention the smell in the incident report.",
  "Next time, let's explore somewhere with windows.",
];
function expeditionBark(T, P) {
  if (!P.length || Math.random() > 0.2) return "";
  const pool = P.filter(w => w.id !== T.lastBarkId),
    w = pick(pool.length ? pool : P);
  T.lastBarkId = w.id;
  return w.name + ": “" + pick(EXPEDITION_BARKS) + "”";
}

/* Retreat: preserves the crew, costs oil and cargo */
function retreatCost(T) {
  const keep = party().some(w => hasSpec(w, "quick_escape"));
  const oil = Math.min(1, T.oil);
  let crates = T.crates > 0 && !keep ? 1 : 0;
  if (T.oil <= 0 && T.crates > 1 && !keep) crates = 2;
  return { oil, crates };
}
function retreatText(T) {
  const c = retreatCost(T);
  const parts = [];
  parts.push(c.oil > 0 ? `Lose ${c.oil} oil` : "No oil to spend (you stumble out in the dark)");
  parts.push(
    c.crates > 0 ? `Abandon ${c.crates} crate${c.crates > 1 ? "s" : ""}` : "Keep your cargo",
  );
  return (
    parts.join(". ") +
    ". The crew remains safe. This outcome has been entered as the principal deliverable."
  );
}
function applyRetreat(T) {
  const c = Object.assign({}, retreatCost(T));
  if (T.gv && T.gv.rope && c.crates > 0) {
    c.crates = 0;
    T.gv.rope = 0;
  }
  T.oil = oil1(T.oil - c.oil);
  T.crates = Math.max(0, T.crates - c.crates);
  return `You back away in good order${c.oil ? `: −${c.oil} oil` : ""}${c.crates ? `, ${c.crates} crate${c.crates > 1 ? "s" : ""} abandoned` : ""}. The crew is unharmed. The company considers this a satisfactory return on investment. Finance has requested that the word “satisfactory” be defined.`;
}
function retreatEvent() {
  const T = S.trip;
  if (!T || !T.ev) return;
  T.res = applyRetreat(T);
  T.ev = null;
  sfx("flee");
  render();
}

/* Archetypes: not everything underground needs killing */
function archetypeOf(n) {
  if (/ghost|hollow miner|unfinished man|grandmother|skeleton/i.test(n)) return "lost";
  if (/rival/i.test(n)) return "rival";
  if (/clerk|inspector|filing cabinet|stamping press|representatives|first receiver/i.test(n))
    return "official";
  if (/bailiff|agent|debt collector|foreman|bell ringer|watchman|undertaker|cultist|choir/i.test(n))
    return "toll";
  if (/leech|spider|eel|taxidermist|dog|mimic|bogeyman|dragon|troll|moth|\bbats?\b/i.test(n))
    return "predator";
  return "territorial";
}
const ARCH = {
  toll: { label: "Toll collectors", note: "They only want payment for passage." },
  territorial: {
    label: "Territorial creature",
    note: "Attacks if approached, but can be bought off or distracted.",
  },
  rival: { label: "Rival contractors", note: "They can bargain, compete or fight." },
  lost: { label: "Lost expedition member", note: "Can be heard out, escorted to safety, or robbed." },
  official: {
    label: "Underground officials",
    note: "Want documents, fees and proof of authorisation.",
  },
  predator: {
    label: "Hostile predator",
    note: "Mostly interested in eating the crew. Bait helps.",
  },
};
function encounterDeal(T, arch) {
  const d = T.depth;
  if (arch === "toll")
    return {
      t: "Pay the toll",
      g: 6 + 3 * d,
      res: "The toll is paid, receipted, stamped, and stamped again to confirm the first stamp was applied with sufficient conviction. The collectors step aside.",
    };
  if (arch === "territorial") {
    return T.crates > 0
      ? {
          t: "Leave an offering",
          crates: 1,
          res: "You leave a crate at the threshold. It sniffs it, loses interest in you, and lets the crew pass.",
        }
      : {
          t: "Leave an offering",
          g: 5 + 2 * d,
          res: "You leave coins on the stone. It loses interest in you.",
        };
  }
  if (arch === "rival")
    return {
      t: "Cut a deal",
      g: 5 + 2 * d,
      intel: 1,
      rep: { rivalRel: 1 },
      res: "You split the find on paper and swap notes over the lantern. They leave you a map margin worth reading.",
    };
  if (arch === "lost")
    return {
      t: "Hear them out",
      oil: 1,
      intel: 1,
      crate: 0.4,
      rep: { settlements: 1 },
      clue: 1,
      res: "You spend an hour listening. They tell you where the old crews hid things, and thank you for being the first to ask.",
    };
  if (arch === "official")
    return (S.r19Forms || 0) > 0
      ? {
          t: "Present your papers",
          forms: 1,
          res: "Form R-19 is presented. It is inspected, countersigned, and stamped three times, once for each department that will deny having seen it. Passage is granted.",
        }
      : {
          t: "Pay the filing fee",
          g: 8 + 3 * d,
          res: "You have no Form R-19, so a fee is assessed. Passage is granted.",
        };
  return {
    t: "Throw bait",
    crates: 1,
    stress: 1,
    res: "You offer it a crate. It consumes the crate, including the nails, and appears satisfied. The crew records the loss as a negotiated passage fee.",
  };
}
function dealParts(dl) {
  const c = [];
  if (dl.g) c.push(dl.g + "g");
  if (dl.crates) c.push(dl.crates + " crate" + (dl.crates > 1 ? "s" : ""));
  if (dl.oil) c.push(dl.oil + " oil");
  if (dl.forms) c.push(dl.forms + " Form R-19");
  if (dl.stress) c.push("+" + dl.stress + " stress to the crew");
  const g = [];
  if (dl.intel) g.push("intelligence on what lies ahead");
  if (dl.crate) g.push("a " + Math.round(dl.crate * 100) + "% chance of a crate");
  if (dl.rep) g.push("better relations");
  return { cost: c.join(", ") || "nothing", gain: g };
}
function dealAffordable(dl, T) {
  return (
    (!dl.g || S.gold >= dl.g) &&
    (!dl.crates || T.crates >= dl.crates) &&
    (!dl.oil || T.oil >= dl.oil) &&
    (!dl.forms || (S.r19Forms || 0) >= dl.forms)
  );
}
function takeDeal() {
  const T = S.trip;
  if (!T || !T.ev) return;
  const dl = encounterDeal(T, archetypeOf(T.ev.n));
  if (!dealAffordable(dl, T)) return;
  if (dl.g) {
    S.gold -= dl.g;
    S.sp = (S.sp || 0) + dl.g;
    S.spent = 1;
  }
  if (dl.crates) T.crates -= dl.crates;
  if (dl.oil) T.oil = oil1(T.oil - dl.oil);
  if (dl.forms) S.r19Forms -= dl.forms;
  if (dl.stress) party().forEach(w => (w.st = Math.min(10, w.st + dl.stress)));
  let out = dl.res;
  if (dl.intel) {
    T.intel = (T.intel || 0) + 1;
    out += " Intelligence gained: the next choice is 10% less dangerous.";
  }
  if (dl.crate && Math.random() < dl.crate && T.crates < cap()) {
    T.crates++;
    out += " They also hand over a crate.";
  }
  if (dl.rep) for (const [k, v] of Object.entries(dl.rep)) modRep(k, v);
  if (dl.clue) {
    S.clues.push({
      n: "[Field Record] " + T.ev.n,
      detail: dl.res,
      day: S.day,
      zone: ZONES[S.round - 1],
    });
    if (S.clues.length > 40) S.clues.shift();
  }
  T.ev = null;
  T.res = out;
  sfx("paperwork");
  render();
}
function lostMemberChoice(kind) {
  const T = S.trip;
  if (!T || !T.ev || archetypeOf(T.ev.n) !== "lost") return;
  const P = party();
  let out = "";
  if (kind === "rescue") {
    if (T.oil < 1) return;
    T.oil = oil1(T.oil - 1);
    modRep("settlements", 2);
    P.forEach(w => (w.st = Math.max(0, w.st - 1)));
    out = "You spend an extra measure of lamp oil guiding the lost worker back towards the upper passage. They make it out safely. Word of the rescue reaches the settlement; the crew returns a little less burdened.";
    sfx("stamp");
  } else if (kind === "rob") {
    let loot;
    if (T.crates < cap()) {
      T.crates++;
      loot = "You take their salvage and secure +1 crate.";
    } else {
      const g = 8 + T.depth * 2;
      S.gold += g;
      S.total += g;
      loot = "With no room for another crate, you take their coins instead: +" + g + "g.";
    }
    P.forEach(w => (w.st = Math.min(10, w.st + 1)));
    modRep("settlements", -2);
    out = loot + " The worker is left behind. The crew is quieter afterwards, though nobody suggests putting that in the report.";
    sfx("paperClick");
  } else {
    return;
  }
  S.clues.push({
    n: "[Field Record] " + T.ev.n,
    detail: out,
    day: S.day,
    zone: ZONES[S.round - 1],
  });
  if (S.clues.length > 40) S.clues.shift();
  T.ev = null;
  T.res = out;
  render();
}
const choiceBtn = (c, i) => {
  const T = S.trip,
    lk = T.lockedModes && T.lockedModes[c.y],
    sneakLocked = false,
    ico = c.dlg ? "🗣️" : c.y === "f" ? "🗡️" : c.y === "s" ? "👣" : c.y === "t" ? "🗨️" : "⚠️",
    risk = c.p == null ? "" : `<span class="risk-mark">🗡️</span> ${Math.round(riskOf(c) * 100)}%`;
  return `<button class="b ch" data-action="encounter-choice" data-index="${i}" ${(c.cost && S.gold < c.cost) || lk || sneakLocked ? "disabled" : ""}><span>${ico} ${esc(c.t)} ${risk}</span><small>(${sneakLocked ? "" : lk ? "ruined by stressed crew" : c.dlg ? `negotiate · ${NEGOTIATIONS[c.dlg] ? NEGOTIATIONS[c.dlg].options.length : 3} responses: ${dlgTactics(c.dlg)}` : TAGN[c.y] || "gamble"}${c.cost ? `; ${coinMark(c.cost)}` : ""}${c.y == "f" && !c.dlg ? ", costs " + OIL + " ½" : ""}${
    itm(c).length
      ? "; using " +
        itm(c)
          .map(x => x.n)
          .join(", ")
      : ""
  })</small><small>${c.dlg ? `Opens a negotiation: you pick one of ${NEGOTIATIONS[c.dlg] ? NEGOTIATIONS[c.dlg].options.length : 3} responses.` : stk(c)}</small></button>`;
};
function strangerEncounterPanel(T) {
  const w = T.ev.stranger,
    choices = [
      ["share", "Offer a fair cut · 8g"],
      ["truth", "Tell them what the Bank is really like"],
      ["protection", "Promise them a place and protection"],
    ];
  let h =
    '<div class="box stranger-encounter"><h2>' +
    esc(T.ev.n) +
    '</h2><p class="tag">A lone worker, separated from their crew and short on supplies, is sheltering beside a collapsed passage. Their company has already moved on. They are wary, exhausted, and not especially impressed by the sight of another employer.</p><div class="stranger-card"><b>' +
    esc(w.name) +
    "</b><small>" +
    esc(w.role) +
    " · Level " +
    (w.level || levelFromXp(w.xp || 0)) +
    '</small><small>They could join the company if the crew earns their trust.</small></div><div class="row expedition-actions">';
  h += choices
    .map(
      ([id, label]) =>
        '<button class="b" data-action="stranger-choice" data-value="' +
        id +
        '" ' +
        (id === "share" && S.gold < 8 ? "disabled" : "") +
        "><span>" +
        label +
        "</span><small>Estimated chance: " +
        Math.round(strangerChance(id, T) * 100) +
        "%</small></button>",
    )
    .join("");
  h +=
    '<button class="b" data-action="stranger-choice" data-value="leave"><span>Leave them behind</span><small>No risk. No new employee.</small></button></div></div>';
  return h;
}
function encounterPanel(T, P) {
  const ev = T.ev;
  if (ev.special === "stranger") return strangerEncounterPanel(T);
  const arch = archetypeOf(ev.n),
    A = ARCH[arch];
  const fi = ev.c.findIndex(c => c.y === "f"),
    di = ev.c.findIndex(c => c.dlg);
  const lock = m => T.lockedModes && T.lockedModes[m];
  const tt = Math.min(5, 1 + ((T.depth / 3) | 0)),
    danger = ["Low", "Moderate", "Moderate", "High", "Severe"][tt - 1];
  const dl = encounterDeal(T, arch),
    dp = dealParts(dl),
    aff = dealAffordable(dl, T);
  const nOpts =
    di >= 0 && NEGOTIATIONS[ev.c[di].dlg] ? NEGOTIATIONS[ev.c[di].dlg].options.length : 3;
  const neg =
    di >= 0
      ? `<button class="b" data-action="encounter-choice" data-index="${di}" ${lock("t") ? "disabled" : ""}><span>🗣️ Negotiate</span><small>Opens a negotiation with ${nOpts} responses: ${esc(dlgTactics(ev.c[di].dlg))}. Aim: avoid injury, gain passage or information.</small></button>`
      : `<button class="b" data-action="take-deal" ${aff ? "" : "disabled"}><span>📜 ${esc(dl.t)}</span><small>Cost: ${buttonResources(dp.cost)}. Guaranteed passage, no combat.${dp.gain.length ? " Also: " + esc(dp.gain.join(", ")) + "." : ""}${aff ? "" : " You cannot afford this."}</small></button>`;
  const fight = `<button class="b" data-action="${fi >= 0 ? "encounter-choice" : "fight-event"}" ${fi >= 0 ? `data-index="${fi}"` : ""} ${lock("f") ? "disabled" : ""}><span>🗡️ Fight</span><small>${danger} danger. Usually 2 to 4 rounds. Cost: HP, stress, possible injury. Possible reward: salvage, supplies, intelligence, reputation.</small></button>`;
  const ret = `<button class="b" data-action="retreat-event"><span>↩️ Retreat</span><small>${esc(retreatText(T))}</small></button>`;
  const lostActions = arch === "lost" ? `<button class="b" data-action="lost-member-choice" data-value="rescue" ${T.oil >= 1 ? "" : "disabled"}><span>🕯️ Escort them to safety</span><small>Costs 1 oil. +2 settlement standing and −1 stress for the crew.${T.oil >= 1 ? "" : " Not enough oil."}</small></button><button class="b" data-action="lost-member-choice" data-value="rob"><span>🪙 Rob them</span><small>Take +1 crate, or ${8 + T.depth * 2}g if cargo is full. −2 settlement standing and +1 crew stress.</small></button>` : "";
  const others = ev.c.map((c, i) => ({ c, i })).filter(x => x.i !== fi && x.i !== di);
  return `<div class="box"><h2>${esc(ev.n)}</h2><p class="tag"><b>${esc(A.label)}.</b> ${esc(A.note)}</p><div class="row expedition-actions">${neg}${lostActions}${fight}${ret}</div>${others.length ? `<p class="tag">Other approaches</p>${others.map(x => choiceBtn(x.c, x.i)).join("")}` : ""}</div>`;
}

/* Combat rewards: an opportunity, not a loot dispenser */
function combatRewards(T, B) {
  const notes = [],
    quick = B.r <= 3,
    r = () => Math.random();
  if (r() < (quick ? 0.55 : 0.4)) {
    if (T.crates < cap()) {
      T.crates++;
      notes.push("Salvage: +1 crate from the wreckage.");
    } else {
      const g = 4 + T.depth * 2;
      S.gold += g;
      S.total += g;
      notes.push(`Salvage: sold on the spot for 🪙 ${g}g.`);
    }
  }
  if (r() < 0.25) {
    if (r() < 0.5) {
      const add = Math.min(1, 8 + 2 * S.lamp - T.oil);
      if (add > 0) {
        T.oil = oil1(T.oil + add);
        notes.push("Supplies: a flask of lamp oil. " + buttonResources("+1 oil") + ".");
      }
    } else {
      const h = party()
        .filter(w => w.hp < w.max)
        .sort((a, b) => a.hp - b.hp)[0];
      if (h) {
        h.hp = Math.min(h.max, h.hp + 2);
        S.healsCount = (S.healsCount || 0) + 1;
        notes.push(`Supplies: a medical kit. ${h.name} recovers 2 HP.`);
      }
    }
  }
  if (r() < 0.2) {
    T.intel = (T.intel || 0) + 1;
    notes.push(
      "Intelligence: a shortcut sketched on its belongings. The next choice is 10% less dangerous.",
    );
  }
  if (r() < 0.3) {
    const m = {
      swarm: ["settlements", 1],
      cult: ["settlements", 1],
      hollow: ["settlements", 1],
      guard: ["underRep", 1],
      thief: ["underRep", 1],
    }[B.f] || ["settlements", 1];
    modRep(m[0], m[1]);
    const meta = REP_META.find(x => x.k === m[0]);
    notes.push(`Reputation: ${meta ? meta.n : m[0]} +1.`);
  }
  return notes.join(" ");
}
function winClash(T, B, L) {
  L.push("It falls.");
  B.log.push(...L);
  if (T.depth >= 4) T.bFight = 1;
  T.cb = null;
  sfx("victory");
  if (B.home) return fin();
  const hadChoice = !!(T.ev && T.ev.c[B.i]);
  if (hadChoice) choose(B.i, true);
  else {
    T.ev = null;
    T.res = "The opposition withdraws. The crew proceeds, pending a review of the incident.";
  }
  if (S.trip === T && !T.cb && !T.ev && T.res != null && party().length) {
    const extra =
      combatRewards(T, B) +
      (B.r <= 3 ? " A short, decisive fight: nobody is much the worse for it." : "");
    if (extra.trim()) {
      T.res = (T.res || "") + " " + extra;
      T.crates = Math.min(T.crates, cap());
    }
  }
  if (!hadChoice || S.trip === T) render();
}

function enemyTurn(T, B, L) {
  let P = party();
  if (!P.length) return;
  const tierFam = { 1: "swarm", 3: "cult", 4: "hollow", 5: "guard" }[B.t] || "";
  const fam = B.noSpecial > 0 ? "" : B.f || tierFam;
  const pat = B.tele
    ? "heavy"
    : B.noSpecial > 0
      ? "strike"
      : ["strike", "wind", "special"][(B.r - 1) % 3];
  if (B.noSpecial > 0) B.noSpecial--;
  let base = 1 + rnd(2 + ((T.depth / 5) | 0)) + (T.oil <= 0 ? 1 : 0) - (B.weak > 0 ? 1 : 0);
  B.weak = Math.max(0, B.weak - 1);
  if (B.hp <= B.max * 0.4) base -= 1;
  base = Math.max(1, base);
  let dm = base,
    verb = "hits";
  if (pat === "wind") {
    dm = 1;
    B.tele = 1;
    verb = "grazes";
    L.push("It rears back for a heavy blow!");
  } else if (pat === "heavy") {
    dm = base + 2;
    B.tele = 0;
    verb = "slams";
  } else if (pat === "special") {
    if (fam === "swarm") {
      const o = P.filter(x => true);
      const x = pick(o);
      x.hp -= 1;
      x.hurt = 1;
      L.push("The rest of the swarm bites " + x.name + " for 1.");
      if (x.hp <= 0) L.push(kill(x));
      P = party();
      if (!P.length) return;
    } else if (fam === "cult") {
      P.forEach(w => stUp(w));
      L.push("The chanting gets in your heads. +1 stress for everyone.");
    } else if (fam === "hollow") {
      if (light(T) >= 2) {
        P.forEach(w => stUp(w));
        L.push("It feeds on the dark. +1 stress for everyone.");
      } else {
        stUp(pick(P));
        L.push("It stares at someone for too long. +1 stress.");
      }
    } else if (fam === "guard") {
      dm = base + 2;
      verb = "strikes hard at";
    } else if (fam === "thief") {
      if (T.crates > 0 && Math.random() < 0.5) {
        T.crates--;
        T.cb = null;
        T.ev = null;
        T.res = "It snatches a crate and bolts. Professional.";
        sfx("flee");
        render();
        return "fled";
      }
      dm = base + 1;
      verb = "lunges at";
    } else {
      dm = base + 1;
      verb = "lunges at";
    }
  }
  let v = pick(P);
  const br = P.find(x => x.role === "brawler");
  if (br && v !== br && dm > 1 && Math.random() < 0.5) {
    v = br;
    dm = Math.max(1, dm - 1);
    L.push("The blow is intercepted by " + br.name + ", who steps in front.");
  }
  if (v.role === "scout" && Math.random() < 0.4) {
    L.push("The attack fails to locate " + v.name + ", who is somewhere else.");
    sfx("flee");
    return;
  }
  if (B.cover > 0) {
    dm = Math.max(0, dm - 2);
    B.cover--;
    L.push("The crew's defensive formation absorbs part of the blow. Damage reduced by 2.");
    sfx("parry");
    if (dm <= 0) return;
  }
  if (B.shield && v.hp - dm <= 0) {
    B.shield = 0;
    v.hp = 1;
    A("tech");
    sfx("parry");
    L.push(
      "The attempted fatality of " +
        v.name +
        " is disputed on a technicality. The employee remains provisionally alive at 1 HP.",
    );
  } else {
    if (dm >= 3) {
      T.oil = Math.max(0, T.oil - 0.5);
      L.push(
        "The lamp sloshes. Half an oil is lost. The incident is attributed to unsuitable handling conditions.",
      );
      sfx("oilSlosh");
    }
    v.hp -= dm;
    stUp(v);
    v.hurt = dm;
    if (B.fx) {
      B.fx.e = 1;
      B.fx.ed = dm;
      B.fx.t = v.id;
    }
    T.hit = [v.id];
    T.bad = 1;
    flash();
    L.push("It " + verb + " " + v.name + " for " + dm + ".");
    if (!B.noInj) {
      const ij = inj(v, dm, (B.r <= 3 ? 0.6 : 1) * (P.some(w => w.role === "medic") ? 0.75 : 1));
      if (ij) L.push(ij);
    } else if (dm >= 3)
      L.push(
        "The medic's quick work prevents a lasting injury. The relevant form is completed while running.",
      );
    if (v.hp <= 0) L.push(kill(v));
  }
}
function enemyIntent(B) {
  if (B.tele)
    return {
      kind: "HEAVY BLOW",
      detail:
        "The enemy is winding up for a stronger direct hit. Brace to reduce the damage, or use a control ability to interrupt it.",
    };
  if (B.noSpecial > 0)
    return {
      kind: "BASIC ATTACK",
      detail:
        "A direct attack is coming. Its special moves are currently suppressed. Bracing reduces the hit by 2.",
    };
  const k = ["strike", "wind", "special"][B.r % 3];
  if (k === "strike")
    return {
      kind: "BASIC ATTACK",
      detail: "A direct hit against one crew member. Bracing reduces the damage by 2.",
    };
  if (k === "wind")
    return {
      kind: "WINDING UP",
      detail:
        "The enemy is preparing a heavy direct hit for its following action. Brace now or interrupt it with a control ability.",
    };
  const details = {
    swarm: "It will bite an additional crew member, alongside its ordinary attack.",
    cult: "Its chanting will add stress to everyone, then it will make an ordinary attack.",
    hollow:
      "It will cause stress, then make an ordinary attack. Darkness makes the stress effect worse.",
    guard: "A powerful direct strike is coming. Bracing reduces its damage by 2.",
    thief: "It may steal a crate and flee. Otherwise it will make a stronger direct attack.",
  };
  return {
    kind: "SPECIAL: " + (B.f || "UNKNOWN").toUpperCase(),
    detail: details[B.f] || FD[B.f] || "Its special move is difficult to predict.",
  };
}

function clash(a) {
  const T = S.trip,
    B = T.cb;
  let P = party(),
    dmg = 0;
  const L = [];
  if (a == "v") {
    if (T.oil <= 0) return;
    S.gold = Math.max(0, S.gold - 15);
    T.oil = 0;
    P.forEach(w => stUp(w));
    sfx("oilOut");
    const q =
      "'Uh-uh. Not on company time.' The lamp goes into its face and you vanish into the dark. HR logs a 15g reprimand and replacement fee. The lantern is gone: pitch black. ";
    T.cb = null;
    if (B.home) {
      T.pre = q;
      return fin();
    }
    T.ev = null;
    T.res = q;
    return render();
  }
  if (a == "run" && B.home) {
    T.cb = null;
    sfx("flee");
    const retCut = P.some(w => hasSpec(w, "quick_escape")) ? 0.075 : 0.15;
    T.crates = Math.max(0, T.crates - Math.ceil(T.crates * retCut));
    T.pre =
      "You withdrew under the emergency provisions, leaving a portion of the haul behind. The crew is unharmed. The company considers this a satisfactory return on investment. Finance has requested that the word “satisfactory” be defined. Stores will be informed that the missing crates were never really ours. ";
    return fin();
  }
  if (a == "run" && T.oil <= 0) {
    const c = 8 * T.depth;
    if (S.gold >= c) {
      S.gold -= c;
      T.res = "You bribe your way out in the dark: -" + c + "g.";
      sfx("coin");
    } else {
      const l = Math.ceil(T.crates * 0.5);
      T.crates -= l;
      T.res = "Out of cash, you drop " + l + " crates to scramble out.";
      sfx("flee");
    }
    T.cb = null;
    T.ev = null;
    return render();
  }
  if (a == "run") {
    T.cb = null;
    T.ev = null;
    sfx("flee");
    T.res = applyRetreat(T);
    return render();
  }
  if (a == "g") {
    B.cover = Math.max(B.cover || 0, 1);
    sfx("parry");
    L.push("The crew braces and closes ranks. The next direct hit is reduced by 2 damage.");
  } else if (a[0] == "a") {
    const retBrawler = (S.retired || []).some(r => r.role == "brawler") ? 1 : 0;
    const lowHpClutch = P.some(
      w => hasSpec(w, "last_one_standing") && (P.length === 1 || w.hp <= w.max / 2),
    )
      ? 3
      : 0;
    const knuck = P.some(w => hasSpec(w, "hard_knuckles")) ? 2 : 0;
    dmg =
      3 +
      rnd(3) +
      (P.length >= 3 ? 1 : 0) +
      B.next +
      (P.some(x => x.role == "brawler") ? 1 : 0) +
      (itm({ y: "f" }).length ? 2 : 0) +
      retBrawler +
      lowHpClutch +
      knuck;
    B.next = 0;
    L.push("The crew hits it for " + dmg + ".");
    sfx("hit");
  } else {
    const w = P.find(x => x.id == a.slice(2));
    if (!w) return;
    const r = w.role,
      lvl = w.level || levelFromXp(w.xp || 0);
    const tierBonus = (lvl >= 9 ? 3 : lvl >= 5 ? 1 : 0) + (hasSpec(w, "field_tactics") ? 2 : 0);
    B.used[w.id] = 1;
    B.abl = ABL[r][0];
    w.clutch = (w.clutch || 0) + 1;
    if (r == "hauler") {
      dmg = 3 + tierBonus;
      B.tele = 0;
      B.cover = 1 + (lvl >= 5 ? 1 : 0);
      sfx("parry");
      L.push(
        w.name +
          " swings the sack for " +
          dmg +
          " and braces the line. The next " +
          B.cover +
          " hit" +
          (B.cover > 1 ? "s" : "") +
          " on the crew are reduced by 2, and any wind-up is broken.",
      );
    }
    if (r == "scout") {
      B.next += 3 + tierBonus;
      B.expose = 1;
      sfx("hit");
      L.push(
        w.name +
          " finds its weak spot. The next hit gets +" +
          (3 + tierBonus) +
          " and every hit after gets +1.",
      );
    }
    if (r == "brawler") {
      dmg = 5 + rnd(3) + tierBonus + (hasSpec(w, "hard_knuckles") ? 2 : 0);
      B.tele = 0;
      sfx("heavyHit");
      L.push(
        w.name + " lands a heavy blow for " + dmg + ", staggering it. Any wind-up is cancelled.",
      );
    }
    if (r == "medic") {
      const h = P.slice().sort((x, y) => x.hp - y.hp)[0];
      const healAmt = 3 + tierBonus + (hasSpec(w, "field_surgery") ? 2 : 0);
      h.hp = Math.min(h.max, h.hp + healAmt);
      h.st = Math.max(0, h.st - 1 - (hasSpec(w, "field_surgery") ? 1 : 0));
      B.noInj = 1;
      S.healsCount = (S.healsCount || 0) + 1;
      sfx("heal");
      L.push(
        w.name +
          " patches " +
          h.name +
          " up. +" +
          healAmt +
          " HP, -1 stress, and no lasting injuries this round.",
      );
    }
    if (r == "accountant") {
      B.weak = 2 + (lvl >= 5 ? 1 : 0);
      B.noSpecial = 2;
      dmg = 2;
      A("review");
      sfx("paperwork");
      if (hasSpec(w, "creative_accounting")) {
        T.crates = Math.min(cap(), T.crates + 1);
        L.push(
          w.name +
            " audits its last attack as an unauthorised expenditure: a 2 damage penalty, its attacks weaken, its special moves are frozen, and +1 crate is recovered.",
        );
      } else {
        L.push(
          w.name +
            " audits its last attack as an unauthorised expenditure: a 2 damage penalty. Its attacks weaken for " +
            B.weak +
            " rounds and its special moves are frozen for 2.",
        );
      }
    }
    if (r == "clerk") {
      B.skip = 1;
      B.tele = 0;
      if (lvl >= 9) B.weak = Math.max(B.weak, 2);
      if (hasSpec(w, "procedural_delay")) B.weak = Math.max(B.weak, 1);
      A("form27");
      sfx("paperwork");
      L.push(
        w.name +
          " cites Form 27B. Its next action lacks authorisation. The creature has been asked to submit Form 27B before proceeding.",
      );
    }
    if (r == "union") {
      B.skip = 1 + (lvl >= 9 ? 1 : 0);
      B.tele = 0;
      A("union");
      sfx("paperwork");
      L.push(
        w.name +
          " calls a work stoppage. The creature's next attack is suspended pending collective bargaining.",
      );
    }
    if (ABX[r]) {
      dmg =
        ABX[r](w, B, T, L, P) +
        (r === "debtor" ||
        r === "huntsman" ||
        r === "smith" ||
        r === "headsman" ||
        r === "occultist"
          ? tierBonus
          : 0);
      sfx(
        r === "headsman"
          ? "heavyHit"
          : r === "huntsman"
            ? "bow"
            : r === "occultist"
              ? "darkPact"
              : r === "physician" || r === "alchemist"
                ? "heal"
                : r === "debtor"
                  ? "coin"
                  : r === "smith"
                    ? "hit"
                    : "paperwork",
      );
    }
    if (r == "cutpurse") {
      dmg = 2 + tierBonus;
      T.crates = Math.min(cap(), T.crates + 1);
      sfx("coin");
      L.push(
        w.name + " lifts a purse off it for " + dmg + " damage and a crate\u2019s worth of coin.",
      );
    }
    if (r == "lamplighter") {
      const oilGain = 1 + (lvl >= 5 ? 0.5 : 0);
      T.oil = oil1(T.oil + oilGain);
      sfx("oilRefill");
      L.push(w.name + " trims the wick. +" + oilGain + " oil.");
    }
    if (r == "lawyer") {
      B.shield = 1 + (lvl >= 9 ? 1 : 0);
      sfx("parry");
      L.push(
        w.name +
          " raises a technicality. The next killing blow will be disputed, delayed, and referred to a higher authority.",
      );
    }
  }
  {
    const P2 = party();
    B.r++;
    if (T.oil <= 0) {
      P2.forEach(w => stUp(w));
      if (dmg > 0 && Math.random() < 0.3) {
        dmg = 0;
        L.push(
          "Swung blindly in zero visibility; clipped " + pick(P2).name + "\u2019s shin instead.",
        );
      } else
        L.push(
          "There is no illumination. Stress rises. The incident report will be completed when visibility permits, which may be never.",
        );
    }
    if (B.expose && dmg > 0) dmg += 1;
  }
  B.hp -= dmg;
  B.fx = { p: 1, pd: dmg, ab: a[0] == "b" ? B.abl : "Attack" };
  if (B.hp <= 0) {
    return winClash(T, B, L);
  }
  if (B.skip > 0) {
    B.skip--;
    B.tele = 0;
    L.push("It does nothing. Procedure has prevailed over instinct, briefly.");
  } else if (party().length) {
    if (enemyTurn(T, B, L) === "fled") return;
  }
  B.noInj = 0;
  const bark = expeditionBark(T, party());
  if (bark) L.push(bark);
  B.lastAction = L.slice(-4);
  B.log.push(...L);
  if (!party().length) {
    A("wipe");
    S.msg =
      "No personnel returned. No cargo was recovered. The company has classified the expedition as “completed without deliverables”. The form has been signed by nobody, on behalf of everybody. " +
      pick(EPI);
    T.cb = null;
    end(0);
    return;
  }
  render();
}

const famOf = n =>
    /\brat\b|cave leech|foreman.s dog/i.test(n)
      ? "swarm"
      : /cultist|agent|foreman|choir|bell ringer|representatives/i.test(n)
        ? "cult"
        : /mimic|mannequin/i.test(n)
          ? "thief"
          : /dragon|taxidermist|debt collector|bailiff|inspector|golem|filing cabinet|first receiver|stamping press/i.test(
                n,
              )
            ? "guard"
            : /skeleton|clerk|undertaker|ghost|grandmother|hollow miner|unfinished man/i.test(n)
              ? "hollow"
              : "",
  FD = {
    swarm: "A swarm: it bites someone extra every round.",
    cult: "A cult: its chanting adds stress every round.",
    thief: "A thief: it may steal a crate and flee.",
    guard: "A guardian: every third round it strikes hard.",
    hollow: "Hollow: it feeds on darkness, adding stress when the light is low.",
  };
const maxD = () => 10 + 2 * (S.round - 1);

const THIRD = {
  "A chest labelled “DO NOT OPEN. Management. This Means You.”": [
    "Read the warning aloud",
    "The chest is embarrassed and opens. A crate of petty cash.",
    "The warning was a legally binding instruction.",
  ],
  "A patch of glowing mushrooms hums the company anthem. Nobody remembers approving one.": [
    "Cover your ears and harvest the quiet ones",
    "The quiet patch is full of sellable caps.",
    "The quiet ones were keeping the others calm.",
  ],
  "A cave-in has occupied the corridor. The Foreman insists the rubble is technically unassigned floor.":
    [
      "Apologise to the tunnel",
      "It accepts the apology and opens a narrow route.",
      "It requests a written apology, in triplicate.",
    ],
  "Three cultists are conducting a procurement ritual around a vending machine.": [
    "Insert an offering",
    "The machine dispenses coins and a stale blessing.",
    "The machine keeps the offering. The cultists keep you.",
  ],
  "A skeleton asks whether the company dental plan covers employees who are already dead.": [
    "Give it directions to the surface",
    "It leaves you a purse and a very old appointment card.",
    "It says the dentist is waiting just behind you.",
  ],
  "A vault door bears a plaque: “FREE SAMPLES. ONE PER CUSTOMER. CUSTOMERS MUST BE ALIVE.”": [
    "Read the terms and conditions",
    "A loophole grants access to the sample cupboard.",
    "The terms are written on the inside of the door.",
  ],
  "A grandmother appears. She is deceased, unfamiliar, and carrying a casserole with your name on it.":
    [
      "Ask for the family discount",
      "She gives you a brooch and a warning about the Bank.",
      "She asks which side of the family you stole it from.",
    ],
  "A mimic has disclosed its nature in writing and is awaiting the standard inspection.": [
    "Ask it to hold your valuables",
    "It returns them with interest. A crate of interest.",
    "It interprets 'hold' as 'digest'.",
  ],
  "A river of warm soup crosses the passage. Nobody has submitted the required environmental assessment.":
    [
      "Ask the soup for directions",
      "A spoon points to a dry crossing and a lost purse.",
      "The soup answers in a language of bubbles.",
    ],
  "A choir of drowned miners needs a fourth for their quartet": [
    "Ask for the sheet music",
    "The notes reveal a hidden cache beneath the conductor.",
    "They sing your name in the missing bar.",
  ],
  "The hole itself leans in and asks how you are": [
    "Ask what it wants",
    "It asks for the Master Ledger by name, then withdraws.",
    "It says it wants you to stay.",
  ],
};
EV.forEach(e => {
  if (e.c.length < 3) {
    const q = THIRD[e.n];
    if (q) {
      e.c.push({ t: q[0], y: "s", p: 0.25, g: 2, h: 2, s: 2, ok: q[1], no: q[2] });
    }
  }
});
