/** Write S (+ the crew id counter) to localStorage key "rel_save". Removed once the game is over. */
function save() {
  try {
    if (S && !S.over) localStorage.setItem("rel_save", JSON.stringify({ S, uid }));
    else localStorage.removeItem("rel_save");
  } catch (e) {}
}
/**
 * Runs once at page load (last line of journey.js). If a saved game exists, restores it and
 * back-fills any fields that older saves are missing; otherwise sets S = null so render() shows
 * the intro screen.
 */
function boot() {
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem("rel_save") || "null");
  } catch (e) {}
  if (d && d.S && d.S.crew && d.S.dead) {
    S = d.S;
    uid = d.uid || 100;
    S.items = S.items || [];
    S.items.forEach(x => {
      if (LEGACY_ITEMS[x.n]) x.n = LEGACY_ITEMS[x.n];
      x.u = 1;
    });
    S.recruitOffers = S.recruitOffers || [];
    S.recruitDay = S.recruitDay || 0;
    S.recruitShop = !!S.recruitShop;
    S.favourShop = !!S.favourShop;
    ensureRep();
    S.crew.forEach(w => {
      if (!w.k || !TRAITS[w.k]) w.k = KEY[(w.id || 0) % KEY.length];
      w.xp = w.xp || 0;
      w.level = levelFromXp(w.xp);
      w.specs = w.specs || [];
      w.pendingSpecs = w.pendingSpecs || [];
      w.bio = w.bio || [`Active as a ${w.role}.`];
    });
    pdEnsure();
    computeStanding();
    const used = S.crew
      .map(w => w.name)
      .concat(
        S.dead.map(x => x.n),
        S.recruitOffers.map(x => x.name),
        (S.retired || []).map(x => x.name),
      );
    NAMES.splice(
      0,
      NAMES.length,
      ...[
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
      ].filter(n => !used.includes(n)),
    );
    if (!S.trip) S.msg = "Your company ledger has been restored from your last visit.";
    render();
  } else {
    S = null;
    render();
  }
}

function continueCollections() {
  if (!S || !S.over || S.over.t !== "Debt paid") return;
  S.over = null;
  S.post = 1;
  S.round = 6;
  S.pres = 5;
  S.debt = Math.round((S.debt * 1.6) / 10) * 10;
  S.due += 8;
  S.ext = 0;
  S.contract = pick(POST_CONTRACTS).n;
  S.rec = [];
  S.storySeen = S.storySeen || [];
  S.msg = `<span class="stamp">CONTINUING OPERATIONS</span> Collections contract renewed. Current clause: <b>${esc(S.contract)}</b>. ${esc(POST_CONTRACTS.find(x => x.n === S.contract).d)}`;
  S.screen = "base";
  sfx("promotion");
  render();
}

const DEBT_MULT = [1.6, 1.55, 1.5, 1.45, 1.45];
function requestBankAdvance() {
  if (
    !S ||
    S.trip ||
    S.over ||
    S.advanceUsed ||
    S.gold >= 35 ||
    S.crew.length >= 8 + (S.projects && S.projects.hq ? 1 : 0) ||
    S.crew.some(w => w.st < 10 && !w.assignment && !clinicHas(w.id))
  )
    return;
  S.gold += 50;
  S.debt += 65;
  S.advanceUsed = 1;
  modRep("bankStanding", -1);
  computeStanding();
  S.msg =
    '<span class="stamp">EMERGENCY ADVANCE</span> The Bank has released 50g against the company account. A 15g arrangement fee has been added to the debt. Your standing has been reduced by one point. This facility may be used once per debt period.';
  sfx("paperwork");
  render();
}
function bank(k) {
  S._bankK = k;
  const D = S.debt;
  ensureRep();
  if (k == "pay") {
    if (S.gold < D) return;
    S.gold -= D;
    S.debtPaidOnce = 1;
    modRep("bankStanding", 1);
    sfx("promotion");
    if (S.charter && S.round >= 6) {
      S.debt = Math.round((D * 1.15) / 10) * 10;
      S.due += 8;
      S.ext = 0;
      S.gold += 60;
      S.total += 60;
      S.crew.forEach(w => {
        w.hp = w.max;
        w.st = 0;
      });
      addLegacy(
        1,
        "Annual Charter Levy of " +
          D +
          "g settled. The Bank sent a thank-you card it then billed for.",
      );
      S.msg = `<span class="stamp">LEVY SETTLED</span> The Bank accepts ${D}g and renews the Charter levy at a new, larger figure. Charter bonus: +60g and a fully rested crew.`;
    } else if (S.round >= 6) {
      S.over = {
        t: "Debt paid",
        m: `You settle the sixth account: ${D}g. The Bank acknowledges receipt, then asks whether you would like to continue handling its other accounts. ${S.crew.length} crew members survived to see it.`,
      };
    } else {
      S.round++;
      S.pres = Math.min(5, (S.pres || 0) + 1);
      S.gold += 50 * S.pres;
      S.crew.forEach(w => {
        w.hp = w.max;
        w.st = 0;
      });
      A("paid");
      if (S.round === 6) A("final");
      S.debt =
        Math.round((D * DEBT_MULT[Math.max(0, Math.min(DEBT_MULT.length - 1, S.round - 2))]) / 10) *
        10;
      S.due += 8;
      S.ext = 0;
      S.advanceUsed = 0;
      const circular = [MEMO[S.round - 1], bankStoryReply()].filter(Boolean).join(" ");
      S.clues = S.clues || [];
      S.clues.push({
        n: `[Bank Circular] Account ${S.round} · ${ZONES[S.round - 1]}`,
        detail: circular,
        day: S.day,
        zone: ZONES[S.round - 1],
      });
      if (S.clues.length > 40) S.clues.shift();
      S.msg = `<span class="stamp">PAID</span> Debt paid! You are promoted to ${RANKS[Math.min(S.pres, 5)]}. Promotion bonus: +${50 * S.pres}g, and the crew is rested and fully patched up. The bank lends you more. Welcome to ${ZONES[S.round - 1]}. ${circular}`;
    }
  }
  if (k == "ext" && !S.ext) {
    const f = Math.ceil(D * ((S.pres || 0) >= 5 ? 0.05 : (S.pres || 0) >= 2 ? 0.1 : 0.2));
    if (S.gold < f) return;
    S.gold -= f;
    S.ext = 1;
    S.due += 4;
    S.debt = Math.round(D * 1.1);
    A("ext");
    sfx("paperwork");
    S.msg =
      '<span class="stamp">EXTENDED</span> Extension granted. Fee ' +
      f +
      "g, and the balance grows 10%. The bank is understanding in a very specific way.";
  }
  if (k == "def") {
    S.defs = (S.defs || 0) + 1;
    S.pres = Math.max(0, (S.pres || 0) - 1);
    modRep("bankStanding", -2);
    A("def");
    sfx("default");
    if (S.defs > 2 && !S.charter)
      S.over = {
        t: "Repossessed",
        m: `Third default. You owed ${D}g and had ${S.gold}g. The bank takes the crew, the sacks, and the tavern. The lamp, it leaves, out of pity.`,
      };
    else {
      const z = Math.floor(S.gold * 0.6);
      S.gold -= z;
      S.debt = Math.round(D * 1.25);
      S.due += 6;
      S.ext = 0;
      S.advanceUsed = 0;
      S.msg = `<span class="stamp">DEFAULTED</span> ${S.charter ? "The Charter prevents repossession; the Bank files a strongly worded sigh. " : ""}Default recorded. The bank seizes ${z}g and restructures the debt to ${S.debt}g. You have 6 more days.`;
    }
  }
  computeStanding();
  S.screen = "base";
  render();
}

const TF = ["Drowned and Vermin", "Forgotten", "Cult", "Hollow", "Deep Things"];
const ABX = {
  debtor: (w, B, T, L) => {
    const d = 1 + rnd(6);
    L.push(w.name + " rolls the dice for " + d + ".");
    return d;
  },
  physician: (w, B, T, L, P) => {
    const h = P.slice().sort((a, b) => a.hp - b.hp)[0];
    const bonus = hasSpec(w, "field_surgery") ? 2 : 0;
    h.hp = Math.min(h.max, h.hp + 3 + bonus);
    h.st = Math.max(0, h.st - 2 - (hasSpec(w, "field_surgery") ? 1 : 0));
    S.healsCount = (S.healsCount || 0) + 1;
    L.push(w.name + " treats " + h.name + ": +" + (3 + bonus) + " HP, \u22122 stress.");
    return 0;
  },
  huntsman: (w, B, T, L) => {
    T.ammo = T.ammo == null ? 3 : T.ammo;
    if (T.ammo > 0) {
      T.ammo--;
      const d = 6 + rnd(3);
      L.push(w.name + " takes the shot for " + d + ". " + T.ammo + " arrows left.");
      return d;
    }
    L.push(w.name + " is out of arrows. A thrown insult for 1.");
    return 1;
  },
  smith: (w, B, T, L) => {
    L.push(w.name + " hammers out a 3-damage repair estimate. Nobody has authorised the work.");
    return 3;
  },
  negotiator: (w, B, T, L) => {
    B.skip = 2;
    A("hold");
    L.push(w.name + " calls a budget meeting. It overruns for 2 rounds.");
    return 0;
  },
  bureaucrat: (w, B, T, L) => {
    B.skip = Math.max(B.skip, 1);
    B.noSpecial = 3;
    B.tele = 0;
    B.weak = Math.max(B.weak, (w.level || 1) >= 5 ? 2 : 1);
    A("admin");
    L.push(
      w.name +
        " opens a dispute over jurisdiction. It loses its next action, then its special moves and heavy blows are struck from the record for 3 rounds.",
    );
    return 0;
  },
  auditor: (w, B, T, L) => {
    B.next += 4;
    T.crates = Math.min(cap(), T.crates + 1);
    L.push(w.name + " inspects it: weakness exposed (+4 next hit) and a hidden crate found.");
    return 0;
  },
  headsman: (w, B, T, L) => {
    const d = 7 + rnd(4);
    L.push(w.name + " swings for " + d + ".");
    return d;
  },
  occultist: (w, B, T, L) => {
    const d = 5 + (light(T) >= 2 ? 4 : 0);
    stUp(w, 2);
    L.push(w.name + " makes a pact for " + d + " damage. +2 stress.");
    return d;
  },
  alchemist: (w, B, T, L, P) => {
    P.forEach(x => (x.hp = Math.min(x.max, x.hp + 2)));
    S.healsCount = (S.healsCount || 0) + 1;
    L.push(w.name + " brews a round of tonic. +2 HP for everyone.");
    return 0;
  },
};

const amb = T => {
  const P = party();
  const quickBonus = P.some(w => hasSpec(w, "quick_escape")) ? 0.12 : 0;
  const scoutRet = (S.retired || []).some(r => r.role === "scout") ? 0.06 : 0;
  return Math.max(
    0.03,
    Math.min(
      0.6,
      0.06 * T.depth -
        0.03 * S.lamp -
        0.025 * (S.maps || 0) +
        (T.oil <= 0 ? 0.25 : 0) -
        quickBonus -
        scoutRet -
        (T.gv && T.gv.lamp ? 0.05 : 0) +
        ambExtra(T),
    ),
  );
};
const xc = T =>
  Math.round(
    (6 * T.depth + 2 * T.crates) *
      (gS() >= 3 ? 0.8 : gS() <= -2 ? 1.25 : 1) *
      ((QUIRK[(T.contract || {}).id] || {}).xc || 1),
  );

function rest() {
  ensureRep();
  const infBonus = S.projects && S.projects.infirmary ? 1 : 0;
  const retMedBonus = (S.retired || []).some(r => r.role === "medic") ? 1 : 0;
  const clinic = S.crew.some(w => w.assignment === "clinic") ? 2 : 0,
    welfare = S.crew.some(w => w.assignment === "morale") ? 1 : 0;
  S.crew.forEach(w => {
    w.hp = Math.min(w.max, w.hp + 2 + infBonus + retMedBonus + clinic + dormRestHP());
    w.st = Math.max(0, w.st - 4 - dormRestSt() - welfare);
  });
  personnelDailyTick();
  S.healsCount = (S.healsCount || 0) + 1;
  const maint = dailyMaintenanceCost();
  S.gold = Math.max(0, S.gold - maint);
  S.sp = (S.sp || 0) + maint;
  S.day++;
  clinicReleaseRecovered();
  pdEventTick();
  if (S.day % 2 === 0) generateRivalReport();
  computeStanding();
  S.msg = `The crew took a day of leave (paid ${maint}g daily upkeep).`;
  tickProjectConstruction();
  if (S.day >= S.due) S.screen = "bank";
  sfx(S.day >= S.due ? "bankWarn" : "paperClick");
  render();
}

const tabs = () =>
  `<div class="row">${[
    ["roster", "Roster"],
    ["ops", "Operations"],
    ["journal", "Records Office"],
  ]
    .map(
      t =>
        `<button class="b tab${(t[0] === "journal" ? S.screen === "journal" : S.screen === "base" && (S.tab || "roster") == t[0]) ? " on" : ""}" data-action="company-tab" data-value="${t[0]}">${t[1]}</button>`,
    )
    .join("")}</div>`;

function closeReport() {
  S.extractReport = null;
  sfx("panelClose");
  render();
}
function reportMarkup() {
  const R = S.extractReport;
  if (!R) return "";
  const p = t => `<p style="margin:4px 0;text-align:center">${t}</p>`,
    h = t => `<h3 class="s" style="margin:12px 0 2px;text-align:center">${t}</h3>`;
  const ok = !R.wipe && !R.failed,
    sm = R.wipe
      ? ["WRITTEN OFF", "Day " + R.day]
      : !ok
        ? ["FILED UNDER LOSSES", "Day " + R.day]
        : R.dead.length
          ? ["ACCEPTED WITH REGRET", "Day " + R.day]
          : R.met
            ? ["APPROVED", "Day " + R.day]
            : ["NOTED", "Day " + R.day];
  const stamp = `<div class="rstamp${R.wipe || R.dead.length || !ok ? " bad" : ""}"><b>${sm[0]}</b><small>${sm[1]} · Dept. of Recovered Property</small></div>`;
  const bon = [
    ["Documents", R.docBonus],
    ["Contract", R.bonus],
    ["Archive", R.arch],
  ]
    .filter(x => x[1] > 0)
    .map(x => x[0] + " +" + x[1] + "g")
    .join(" · ");
  let m = h("Haul &amp; finances");
  if (R.failed && !R.crates && !R.price)
    m += p(
      "No crates were recovered. The expedition nevertheless generated several pages of documentation.",
    );
  else
    m +=
      p(`📦 Crates ${R.crates}/${R.cap} × ${R.price}g = ${R.crates * R.price}g`) +
      (bon ? p(bon) : "") +
      p(`Total earned <b class="g">+${R.earn}g</b>`);
  if (R.bounty)
    m += p(
      R.bounty.done
        ? `Guild bounty “${esc(R.bounty.n)}” <b class="g">completed</b>: standing +1, +${R.bounty.forms} Form R-19`
        : `Guild bounty “${esc(R.bounty.n)}” not met.`,
    );
  if (R.ins) m += p(`Guild hazard policy repaid <b class="g">+${R.ins}g</b>`);
  m += p(
    `Upkeep −${R.maint || 0}g · Funds <b>${R.gold}g</b> vs debt <b class="d">${R.debt}g</b> (${Math.max(0, R.debt - R.gold)}g still needed)`,
  );
  m +=
    h("Depth &amp; risk") +
    p(
      `Deepest depth ${R.depth} · ${esc(R.ct)}` +
        (R.wipe || R.failed
          ? ""
          : ` · Oil left ${R.oil} · Quota ${R.met ? "met" : "not met"} (${R.quota} crate${R.quota == 1 ? "" : "s"})`),
    );
  m +=
    h("Casualties") +
    (R.dead.length
      ? R.dead
          .map(d => p(`<b>${esc(d.n)}</b> (${esc(d.r)}) lost at depth ${d.d} · ${esc(d.by)}`))
          .join("")
      : p("No casualties. This is a welcome change and will not be used as a precedent."));
  m += h("XP &amp; progression");
  if (R.wipe || !R.xp.length) m += p("No extraction XP: nobody came back.");
  else
    m +=
      (R.mult < 1 ? p(`Survival ${R.alive}/${R.dep}: extraction XP ×${R.mult}`) : "") +
      R.xp
        .map(x =>
          p(
            `<b>${esc(x.n)}</b> (${esc(x.r)}) +${x.xp} XP → Lv.${x.lv} (${x.tot} XP)${x.up ? ' <span class="stamp">LEVEL UP</span>' : ""}${x.spec ? ' <span class="stamp" style="color:var(--gold);border-color:var(--gold)">SPEC READY</span>' : ""}`,
          ),
        )
        .join("");
  return `<div class="department-overlay" id="extract-overlay"><section class="department-window" role="dialog" aria-label="Expedition report"><header style="justify-content:center;position:relative"><h2 style="text-align:center">${R.wipe ? "Expedition lost" : "Expedition report"}</h2></header><div class="department-scroll rpt">${m}${stamp}<div style="text-align:center;margin-top:8px"><button class="b" data-action="close-report" style="margin-left:auto;margin-right:auto;width:fit-content">Continue</button></div></div></section></div>`;
}
function logMsg(cur, trip) {
  if (!S) return;
  if (!cur) {
    S.mlast = "";
    return;
  }
  if (S.mlast === cur) return;
  S.mlast = cur;
  S.mlog = S.mlog || [];
  const entry = { d: S.day, k: trip ? "T" : "H", t: cur };
  S.mlog.push(entry);
  while (S.mlog.length > 40) S.mlog.shift();
}
function logMarkup() {
  const L = (S && S.mlog) || [];
  return `<section class="msglog-sheet" role="region" aria-label="Company log"><div id="msglog-list">${L.length ? L.map(e => `<p class="lg ${e.k === "T" ? "trp" : "crew"}"><b>${e.k === "T" ? "Trip" : "HQ"} · Day ${e.d}</b> ${e.t}</p>`).join("") : '<p class="tag">No notices have been received. This should not be interpreted as evidence that nothing happened.</p>'}</div></section>`;
}
function toggleLog() {
  logOpen = !logOpen;
  sfx(logOpen ? "panelOpen" : "panelClose");
  render();
}
function dock() {
  if (!S || S.screen == "intro" || S.over) return "";
  const T = S.trip;
  const shown = S.screen === "base" && S.msg ? S.msg : T && T.res ? T.res : "";
  logMsg(shown, !!T);
  const lastLog = (S.mlog || []).slice(-1)[0];
  const resultKind = T && T.resKind;
  const resultLabel = resultKind
    ? `<span class="dlg-result-label ${resultKind}">${resultKind === "success" ? "AGREED" : resultKind === "partial" ? "PARTIAL" : resultKind === "damage" ? "CREW HURT" : resultKind === "fight" ? "FIGHT" : "FAILED"}</span>`
    : "";
  const notice = `<button class="dock-message" title="${logOpen ? "Close" : "Open"} log" aria-expanded="${logOpen}" data-action="toggle-log"><b class="logtag">Log</b><span class="dock-last">${resultLabel}${lastLog ? `${esc(lastLog.t.replace(/<[^>]*>/g, ""))}` : "No notices yet. The company is enjoying a brief administrative silence."}</span></button>`;
  const deploy =
    !S.trip && S.screen === "base"
      ? `<button class="b dock-deploy" data-action="deploy" ${S.sel.length ? "" : "disabled"}>↧ DEPLOY · ${S.sel.length}</button>`
      : "";
  const st = computeStanding(),
    maint = dailyMaintenanceCost();
  const status = `<div class="dock-company-status"><span><b>Standing</b> · Rank ${st.rank} — ${esc(st.title)} <i>(${esc(st.pressure)})</i></span><span><b>Forms R-19</b> · ${S.r19Forms || 0}</span><span><b>Daily maintenance</b> · <strong class="d">${maint}g</strong></span></div>`;
  return `<div class="dock-topline">${notice}${deploy}</div>` + hdr() + status;
}

function stage(T) {
  const B = T.cb || null,
    P = party(),
    fx = (B && B.fx) || {};
  if (B) delete B.fx;
  const pf = P.map(
    (w, i) =>
      `<g transform="translate(${16 + i * 64},77) scale(1.3)"><g class="pidle${w.st >= 6 ? " pj" : ""}" style="animation-delay:-${i * 0.45}s"><g class="${fx.t == w.id ? "hf" : ""} ${w.hp / w.max <= 0.5 ? "slp" : ""}">${fig(w).replace(/<svg[^>]*>|<\/svg>/g, "")}</g></g></g>`,
  ).join("");
  const zoneIndex = Math.max(0, Math.min(5, (S.round || 1) - 1));
  const environments = [
    '<g opacity=".72" fill="none" stroke="#64705a" stroke-width="3"><path d="M28 52V127M28 57H105M28 83H105M28 109H105M105 52V127"/><path d="M38 67h18v13H38zM67 67h27v13H67zM39 93h25v13H39zM70 93h22v13H70z" fill="#303a2d"/><path d="M520 49q-8 9 0 16t0 16" stroke="#8ab0a0" stroke-width="2"/></g>',
    '<g opacity=".7" fill="none" stroke="#77725a" stroke-width="4"><path d="M35 32V132M35 39H145M145 39V132M35 61H145"/><path d="M0 151L210 130M0 160L210 139" stroke="#8a8061" stroke-width="2"/><path d="M78 112h48l-5 23H83z" fill="#353b31"/><circle cx="89" cy="139" r="5"/><circle cx="116" cy="139" r="5"/></g>',
    '<g opacity=".76" stroke="#8b7950" stroke-width="2" fill="#30372d"><rect x="28" y="52" width="72" height="82"/><path d="M28 78H100M28 105H100M40 65h46m-46 26h46m-46 26h46" stroke="#b09a66"/><rect x="485" y="49" width="82" height="88" fill="#202820"/><path d="M485 65H567M485 124H567" fill="none"/><circle cx="550" cy="94" r="4" fill="#c6a45e"/></g>',
    '<g opacity=".72" fill="none" stroke="#77745e" stroke-width="5"><path d="M35 145V82a58 58 0 0 1 116 0v63M49 145V83a44 44 0 0 1 88 0v62"/><path d="M360 125h95m-82-14v28m26-28v28m26-28v28" stroke-width="3"/><circle cx="407" cy="84" r="24"/><circle cx="407" cy="84" r="8"/></g>',
    '<g opacity=".72" stroke="#68705d" stroke-width="2" fill="#252e26"><path d="M18 132V72l32-19 32 19v60zM90 132V46l38-20 38 20v86zM470 132V61l34-18 34 18v71zM540 132V82l24-14 24 14v50z"/><path d="M34 83h10v13H34zM57 83h10v13H57zM108 58h12v14h-12zM108 86h12v14h-12zM487 74h10v12h-10zM516 74h10v12h-10z" fill="#b58a4b" stroke="none"/><path d="M215 145l85-30 85 30" fill="none"/></g>',
    '<g opacity=".78" stroke="#9a875e" stroke-width="3" fill="#252b23"><path d="M430 42h112v94H430zM486 42v94M444 56h30m-30 12h30m-30 12h30m-30 12h30m-30 12h30" fill="none" stroke="#b7a16d" stroke-width="2"/><path d="M65 132h95l-10-25H75zM83 107V83h58v24" fill="none"/></g>'
  ];
  const environment = environments[zoneIndex];
  const enemy = B
    ? `<g class="${fx.e ? "ll" : ""}"><g class="idle" style="animation-duration:${{ swarm: 0.6, thief: 0.9, guard: 3.2, hollow: 2.8 }[B.f] || 2.4}s"><g transform="translate(${500 + (B.hp <= B.max * 0.5 ? 4 : 0)},${36 + (B.hp <= B.max * 0.25 ? 14 : B.hp <= B.max * 0.5 ? 7 : 0)}) rotate(${B.hp <= B.max * 0.25 ? 14 : B.hp <= B.max * 0.5 ? 6 : 0},0,40) scale(${B.hp <= B.max * 0.25 ? 1.75 : B.hp <= B.max * 0.5 ? 2 : 2.2})" opacity="${B.hp <= B.max * 0.25 ? 0.7 : B.hp <= B.max * 0.5 ? 0.88 : 1}">${foe(B.n, 0)}</g></g></g><rect x="440" y="6" width="130" height="8" fill="var(--line)"/><rect x="440" y="6" width="${(130 * Math.max(0, B.hp)) / B.max}" height="8" fill="var(--blood)"/>${fx.p && fx.pd > 0 ? `<g transform="translate(455,86)"><path class="spark" d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4z" fill="#ffd36b"/></g><text class="fl2" x="470" y="70">−${fx.pd}</text>` : ""}${fx.e ? `<g transform="translate(70,90)"><path class="spark" d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4z" fill="#ff5a4a"/></g><text class="fl2" style="fill:var(--blood)" x="60" y="70">−${fx.ed}</text>` : ""}${fx.ab && fx.ab != "Attack" ? `<text class="fl2" x="40" y="40">${esc(fx.ab)}</text>` : ""}</g>`
    : "";
  return `<svg class="stage" viewBox="0 0 600 170" role="img" aria-label="${B ? "Combat in the dark cellar" : "Crew exploring the dark cellar"}"><defs><radialGradient id="cellarGlow"><stop offset="0" stop-color="#ffd477" stop-opacity=".48"/><stop offset=".34" stop-color="#e7a747" stop-opacity=".2"/><stop offset="1" stop-color="#e7a747" stop-opacity="0"/></radialGradient><linearGradient id="cellarWall" x2="0" y2="1"><stop stop-color="#27332d"/><stop offset="1" stop-color="#101713"/></linearGradient><linearGradient id="lampGlass" x2="0" y2="1"><stop stop-color="#fff3b1"/><stop offset=".55" stop-color="#f0b64f"/><stop offset="1" stop-color="#9b5929"/></linearGradient></defs><rect width="600" height="170" fill="#101713"/><path d="M0 0H600V35Q540 25 490 40T380 31T270 42T145 29T0 43Z" fill="url(#cellarWall)"/><path d="M0 0L25 0 37 35 48 0 65 0 78 47 93 0 111 0 124 31 137 0 154 0 169 39 184 0 202 0 218 31 235 0 255 0 270 42 287 0 310 0 324 32 341 0 359 0 374 40 390 0 410 0 424 28 441 0 460 0 477 39 492 0 512 0 527 32 543 0 562 0 576 42 589 0 600 0V58Q520 45 440 57T280 52T120 59T0 54Z" fill="#080e0b" opacity=".8"/><path d="M0 130Q80 120 150 132T300 128T450 131T600 124V170H0Z" fill="#202820"/><path d="M0 146H600V170H0Z" fill="#0b100d" opacity=".85"/><path d="M0 153L70 145 104 151 170 144 218 153 300 145 365 152 430 143 500 151 555 145 600 150" fill="none" stroke="#4a4937" stroke-width="2" opacity=".55"/>${environment}<ellipse cx="235" cy="111" rx="220" ry="92" fill="url(#cellarGlow)"/><ellipse cx="235" cy="145" rx="125" ry="12" fill="#f3b84d" opacity=".12"/><g fill="#394036" opacity=".65"><path d="M18 146l12-18 12 18zm72 0 18-12 15 12zm260 0 14-17 16 17zm180 0 18-14 15 14z"/></g><g class="cellar-lantern" transform="translate(235 102)"><ellipse cx="0" cy="43" rx="17" ry="4" fill="#000" opacity=".55"/><path d="M-9 5Q-9-13 0-13T9 5" fill="none" stroke="#9d8451" stroke-width="3"/><path d="M-12 4H12L10 34H-10Z" fill="#4a3926" stroke="#b18b4e" stroke-width="2"/><rect x="-8" y="8" width="16" height="20" rx="3" fill="url(#lampGlass)" stroke="#d4ae69" stroke-width="1.5"/><path d="M0 24Q-7 16 0 9Q7 17 0 24Z" fill="#fff4b1"/><path d="M-13 4H13M-10 34H10" stroke="#c09a5a" stroke-width="2"/><path d="M-5 36H5" stroke="#80633e" stroke-width="3"/></g><g class="${fx.p && fx.pd > 0 ? "lr" : ""}">${pf}</g>${enemy}<rect width="600" height="170" fill="none" stroke="#665b43" stroke-width="3"/><path d="M0 0H600V170H0Z" fill="none" stroke="#050907" stroke-width="16" opacity=".3"/></svg>`;
}

function fin() {
  const T = S.trip;
  T.arr = 1;
  T.pre = T.pre || "You secured an exit by means of sustained disagreement. ";
  home();
}
const disc = () => 1 - Math.min(0.6, 0.1 * S.dorm + (S.pres >= 4 ? 0.15 : 0)),
  cTav = () => (S.crew.some(w => w.st > 0) ? Math.max(1, Math.round(20 * disc())) : 0),
  cDoc = () =>
    Math.max(
      0,
      Math.round(S.crew.reduce((a, w) => a + Math.min(3, w.max - w.hp), 0) * 4 * disc() * gMed()),
    );
const rankBenefit = () =>
  S.pres >= 5
    ? "Managing Partner: loan extensions cost 5%."
    : S.pres >= 4
      ? "Partner: recovery services cost 15% less."
      : S.pres >= 3
        ? "Senior Associate: crates sell for 10% more."
        : S.pres >= 2
          ? "Associate: senior specialists and advanced equipment unlocked."
          : S.pres >= 1
            ? "Contractor: specialist recruitment and expedition equipment unlocked."
            : "Probationary: no privileges. The badge is temporary.";

function inj(v, d, mult) {
  v.injuries = (v.injuries || 0) + 1;
  const infMod = S.projects && S.projects.infirmary ? 0.15 : 0;
  const retMedMod = S.retired && S.retired.some(r => r.role === "medic") ? 0.15 : 0;
  const specMod = hasSpec(v, "steady_hands") ? 0.15 : 0;
  const chance = Math.max(
    0.04,
    ((party().some(w => w.role == "physician") ? 0.2 : 0.4) - infMod - retMedMod - specMod) *
      (mult || 1),
  );
  if (d >= 3 && v.hp > 0 && Math.random() < chance) {
    v.inj = (v.inj || 0) + 1;
    v.max = Math.max(3, v.max - 1);
    v.hp = Math.min(v.hp, v.max);
    pushBio(v, `Sustained a lasting injury (max HP now ${v.max}).`);
    sfx("injury");
    return " " + esc(v.name) + " is left with a lasting injury (max HP \u22121).";
  }
  return "";
}

const RN = {
    physician: 1,
    huntsman: 1,
    smith: 2,
    negotiator: 2,
    alchemist: 2,
    bureaucrat: 3,
    auditor: 3,
    headsman: 3,
    occultist: 3,
    clerk: 1,
    union: 1,
    cutpurse: 2,
    lamplighter: 2,
    lawyer: 3,
  },
  svL = () => {
    try {
      localStorage.setItem("rel_ach", JSON.stringify(LIFE));
    } catch (e) {}
  };
const PK = [
    ["seed", "Seed money: start with +30g", 3],
    ["rank", "Fast-tracked: start at Contractor rank", 5],
    ["kit", "Starter kit: start with a random item", 4],
  ],
  POST_CONTRACTS = [
    { n: "Fuel Rationing", d: "Expeditions begin with 1 less oil." },
    { n: "Hazard Pay", d: "Recovered crates sell for 20% more." },
    { n: "Compliance Inspection", d: "Choices are 5% more dangerous." },
    { n: "Overtime Clause", d: "Successful finds at depth 5+ gain an extra crate." },
  ];
function perks() {
  LIFE.pk = LIFE.pk || {};
  return `<p>Prestige points: <b class="g">${LIFE.pp || 0}</b>. Perks apply to every future company.</p><div class="row">${PK.map(p => `<button class="b" data-action="buy-perk" data-value="${p[0]}" ${LIFE.pk[p[0]] || (LIFE.pp || 0) < p[2] ? "disabled" : ""}><b>${esc(p[1])}${LIFE.pk[p[0]] ? " \u2713" : ""}</b><small>${p[2]} prestige pts${LIFE.pk[p[0]] ? " · owned" : ""}</small></button>`).join("")}</div>`;
}
function buyPk(k) {
  const p = PK.find(x => x[0] == k);
  LIFE.pk = LIFE.pk || {};
  if (LIFE.pk[k] || (LIFE.pp || 0) < p[2]) return;
  LIFE.pp -= p[2];
  LIFE.pk[k] = 1;
  svL();
  sfx("upgrade");
  render();
}
const RANKS = [
  "Probationary",
  "Contractor",
  "Associate",
  "Senior Associate",
  "Partner",
  "Managing Partner",
];
/** Start a brand-new company: wipes the save and builds the initial S (day 1, 350g debt, due day 9). */
function init() {
  uid = 0;
  S = null;
  try {
    localStorage.removeItem("rel_save");
  } catch (e) {}
  NAMES.splice(
    0,
    NAMES.length,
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
  );
  S = {
    oil: 8,
    items: [],
    dead: [],
    story: {},
    storySeen: [],
    clues: [],
    dialogueLog: [],
    docs: [],
    rep: {
      ratFavour: 0,
      bankStanding: 0,
      underRep: 0,
      rivalRel: 0,
      guildStanding: 0,
      settlements: 0,
    },
    npcMem: {},
    projects: {},
    retired: [],
    rivalReports: [],
    r19Forms: 1,
    selectedContract: "salvage",
    healsCount: 0,
    deep: 1,
    total: 0,
    round: 1,
    dorm: 0,
    mkt: 0,
    day: 1,
    gold: 50,
    debt: 350,
    due: 9,
    crew: ["hauler", "scout"].map(mk),
    sacks: 0,
    lamp: 0,
    sel: [],
    recruitOffers: [],
    recruitDay: 0,
    recruitShop: false,
    favourShop: false,
    screen: "base",
    msg: "Day one. The Bank of Mild Threats has advanced you 350g and issued one courteous instruction: descend beneath the basement and recover what is “owed”. It has declined to define “what”, “owed”, or the precise legal status of the hole.",
    trip: null,
    over: null,
  };
  const pk = LIFE.pk || {};
  S.pres = pk.rank ? 1 : 0;
  if (pk.seed) S.gold += 30;
  if (pk.kit) {
    const d = pick(ITEMS.filter(d => d.rank <= (S.pres || 0)));
    S.items.push({ n: d.n, u: d.u });
  }
  S.sel = S.crew.map(w => w.id);
  computeStanding();
  sfx("stamp");
  render();
}

const party = () => (S.trip ? S.crew.filter(w => S.trip.party.includes(w.id)) : []);
const cap = () =>
  party().reduce((a, w) => a + ROLES[w.role].cap + S.sacks + (hasSpec(w, "pack_mule") ? 2 : 0), 0) +
  (S.retired || []).filter(r => r.role === "hauler").length * 2 +
  (S.projects && S.projects.depot ? 1 : 0) +
  (S.charter ? charterPerk("chief_of_section") + (prestigeHas("p_rail") ? 1 : 0) : 0);
