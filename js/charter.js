/* ===== Charter functions ===== */
function ensureCharter() {
  if (!S) return;
  S.legacy = S.legacy || {
    pts: 0,
    discoveries: [],
    seasonsWon: 0,
    seasonsLost: 0,
    charterRuns: 0,
    log: [],
    prestige: 0,
  };
  S.legacy.log = S.legacy.log || [];
  S.legacy.discoveries = S.legacy.discoveries || [];
  S.charterTier = S.charterTier || 0;
}
function legacyTitle() {
  let t = LEGACY_TITLES[0][1];
  const p = (S && S.legacy && S.legacy.pts) || 0;
  LEGACY_TITLES.forEach(x => {
    if (p >= x[0]) t = x[1];
  });
  return t;
}
function addLegacy(pts, text) {
  ensureCharter();
  S.legacy.pts += pts || 0;
  if (text) {
    S.legacy.log.unshift({ day: S.day, text, pts: pts || 0 });
    if (S.legacy.log.length > 40) S.legacy.log.pop();
  }
}
function canCharter() {
  return !S.charter && !S.trip && CHARTER_REQ.every(r => r.ok());
}
function grantCharter() {
  if (!canCharter()) return;
  S.gold -= CHARTER_FEE;
  S.sp = (S.sp || 0) + CHARTER_FEE;
  S.spent = 1;
  S.charter = { day: S.day, rank: 7 };
  ensureCharter();
  S.season = { n: 1, end: S.day + 8, pts: 0, rivals: {} };
  RIVAL_OUTFITS.forEach(o => (S.season.rivals[o] = 0));
  addLegacy(
    5,
    "The Permanent Charter was signed on Day " +
      S.day +
      ". The Bank, the Guild and the government all pretended this had been the plan.",
  );
  S.clues.push({
    n: "[Founding Record] The Permanent Charter",
    detail: "The company can no longer be dissolved. Legal advises against asking why.",
    day: S.day,
    zone: ZONES[S.round - 1],
  });
  S.crew.forEach(w => queueCharterSpec(w));
  modRep("bankStanding", 1);
  modRep("guildStanding", 1);
  modRep("settlements", 1);
  ensureCharterMod(true);
  S.msg =
    '<span class="stamp">PERMANENT CHARTER</span> The company has become too important to dissolve. The Bank can no longer close it, the Guild cannot operate without it, and the government depends on its services. Postgame unlocked: charter contracts, rotating directives, historic discoveries, advanced specialities, rival seasons and prestige projects.';
  sfx("charter");
  render();
}
function ensureCharterMod(force) {
  if (!S || !S.charter) return null;
  if (force || !S.charterMod || S.day >= (S.charterModUntil || 0)) {
    const prev = S.charterMod && S.charterMod.id;
    const pool = CHARTER_MODS.filter(m => m.id !== prev);
    S.charterMod = pick(pool);
    S.charterModUntil = S.day + 4;
  }
  return S.charterMod;
}
function buildPrestige(id) {
  const p = PRESTIGE_PROJECTS.find(x => x.id === id);
  if (!p || S.trip || !S.charter || S.projects[id] || S.gold < p.goldCost) return;
  S.gold -= p.goldCost;
  S.sp = (S.sp || 0) + p.goldCost;
  S.spent = 1;
  S.projects[id] = true;
  if (id === "p_atrium") modRep("guildStanding", 1);
  if (id === "p_statue") modRep("settlements", 1);
  addLegacy(p.pts, "Prestige project completed: " + p.name + ".");
  S.msg =
    '<span class="stamp">PRESTIGE PROJECT</span> Completed <b>' +
    esc(p.name) +
    "</b>. " +
    esc(p.desc);
  sfx("charter");
  render();
}
function setCharterTier(n) {
  S.charterTier = Math.max(0, Math.min(3, n));
  sfx("paperClick");
  render();
}
function prestigeHas(id) {
  return !!(S && S.projects && S.projects[id]);
}
function charterPerk(id) {
  return (S.crew || []).filter(w => hasSpec(w, id)).length;
}
function seasonPoints(n) {
  if (S.charter && S.season) S.season.pts += n;
}
function rivalSeasonTick(outfit, n) {
  if (S.charter && S.season) {
    S.season.rivals[outfit] = (S.season.rivals[outfit] || 0) + n;
  }
}
function resolveSeason() {
  const se = S.season;
  if (!se) return "";
  const rv = Object.entries(se.rivals || {}).sort((a, b) => b[1] - a[1]);
  const top = rv[0] || ["The Unfortunate Associates", 0];
  let out;
  if (se.pts > top[1]) {
    const g = 30 + 5 * se.n;
    S.gold += g;
    S.total += g;
    S.legacy.seasonsWon++;
    modRep("guildStanding", 1);
    modRep("rivalRel", -1);
    addLegacy(2, `Charter Season ${se.n} won against ${top[0]} (${se.pts} to ${top[1]}).`);
    out = `<span class="stamp">SEASON WON</span> Charter Season ${se.n}: the company outscored ${esc(top[0])} (${se.pts}–${top[1]}) and receives a ${g}g commendation. `;
  } else {
    const loss = Math.min(S.gold, 12 + 3 * se.n);
    S.gold -= loss;
    S.legacy.seasonsLost++;
    modRep("rivalRel", 1);
    addLegacy(
      0,
      `Charter Season ${se.n} lost to ${top[0]} (${se.pts} to ${top[1]}). They kept the commemorative mug.`,
    );
    out = `<span class="stamp">SEASON LOST</span> Charter Season ${se.n}: ${esc(top[0])} out-filed the company (${top[1]}–${se.pts}). ${loss}g paid in 'participation fees'. `;
  }
  const nextN = se.n + 1;
  S.season = { n: nextN, end: S.day + 8, pts: 0, rivals: {} };
  RIVAL_OUTFITS.forEach(
    o => (S.season.rivals[o] = Math.max(0, Math.floor(((se.rivals || {})[o] || 0) * 0.25) + nextN)),
  );
  return out;
}
function charterDiscovery(T, P) {
  if (!S.charter) return "";
  const mod = S.charterMod || {};
  const chance = Math.min(
    0.7,
    0.08 +
      0.03 * T.depth +
      (mod.disc || 0) +
      (charterPerk("historian") ? 0.15 : 0) +
      (prestigeHas("p_bureau") ? 0.1 : 0) +
      (T.contract && T.contract.id === "ch_survey" ? 0.12 : 0) +
      0.03 * (S.charterTier || 0),
  );
  if (Math.random() >= chance) return "";
  const unseen = HIST_FINDS.filter(h => !S.legacy.discoveries.includes(h.n));
  const h = unseen.length ? pick(unseen) : null;
  if (!h) {
    const g = 15 + (charterPerk("historian") ? 15 : 0);
    S.gold += g;
    S.total += g;
    return ` A duplicate heirloom sells to a collector for ${g}g.`;
  }
  const bonus = charterPerk("historian") ? 15 : 0,
    g = h.gold + bonus;
  S.gold += g;
  S.total += g;
  S.legacy.discoveries.push(h.n);
  S.clues.push({
    n: "[Historic Discovery] " + h.n,
    detail: h.detail,
    day: S.day,
    zone: ZONES[S.round - 1],
  });
  if (S.clues.length > 40) S.clues.shift();
  addLegacy(h.pts, "Historic discovery: " + h.n + ".");
  return ` <b>Historic discovery: ${esc(h.n)}.</b> ${esc(h.detail)} (+${g}g, +${h.pts} legacy).`;
}
function charterOverhead() {
  if (!S || !S.charter) return 0;
  let o = 2 + Math.floor((S.day - S.charter.day) / 10) * 2;
  return Math.min(o, 40);
}
function charterPanel() {
  ensureCharter();
  const reqs = `<div class="charter-req-list">${CHARTER_REQ.map(r => {
    const ok = r.ok();
    return `<p style="margin:3px 0">${ok ? "☑" : "☐"} ${esc(r.t)}${r.p && !ok ? ` <small style="opacity:.75">(${esc(r.p())})</small>` : ""}</p>`;
  }).join("")}</div>`;
  if (!S.charter) {
    return `<div class="box" style="text-align:left"><p>The final institutional milestone. Once granted, the Bank can no longer close the company, and the postgame opens: endless contracts with rotating directives, riskier expeditions, rare historic discoveries, advanced crew specialities, rival seasons, prestige projects and a legacy record.</p>${reqs}<button class="b filebtn" style="margin-top:6px" data-action="grant-charter" ${canCharter() ? "" : "disabled"}><b>${canCharter() ? "Sign the Permanent Charter" : "Requirements not met"}</b><small>${canCharter() ? "Fee: " + CHARTER_FEE + "g. The Bank can no longer close the company." : "Complete every item on the list above."}</small></button></div>`;
  }
  const mod = ensureCharterMod();
  const se = S.season || { n: 1, end: S.day, pts: 0, rivals: {} };
  const rv = Object.entries(se.rivals || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const tiers = ["Standard", "Elevated", "Severe", "Absurd"];
  const pr = PRESTIGE_PROJECTS.map(p => {
    const done = prestigeHas(p.id);
    return `<div class="proj-card"><div class="proj-head"><div><b>${esc(p.name)}</b> — <span class="g">${p.goldCost}g</span> <small>(+${p.pts} legacy)</small><br><small>${esc(p.desc)}</small></div><button class="b filebtn" data-action="build-prestige" data-value="${p.id}" ${done || S.gold < p.goldCost ? "disabled" : ""}>${done ? "Built" : "Commission"}</button></div></div>`;
  }).join("");
  return `<div class="box" style="text-align:left"><p><b>Chartered Day ${S.charter.day}.</b> Legacy points: <b class="g">${S.legacy.pts}</b> · Institutional overhead: <b class="d">+${charterOverhead()}g/day</b></p><p><b>Current directive:</b> ${esc(mod.name)} — <small>${esc(mod.desc)}</small> <small>(until Day ${S.charterModUntil})</small></p><p><b>Charter Season ${se.n}</b> (ends Day ${se.end}): company <b>${se.pts}</b> pts vs ${rv.map(r => esc(r[0]) + " " + r[1]).join(" · ")}</p><p><b>Expedition hazard tier:</b> ${tiers.map((t, i) => `<button class="b filebtn ${(S.charterTier || 0) === i ? "on" : ""}" data-action="set-charter-tier" data-value="${i}">${t}</button>`).join(" ")}<br><small>Each tier: +3% danger, +20% crate value, +8g bonus; Severe and Absurd cost oil. Also improves historic-find odds.</small></p></div><h3 class="s">Prestige projects</h3><div class="box" style="text-align:left">${pr}</div>`;
}
function legacyBlock() {
  ensureCharter();
  if (!S.charter)
    return `<div class="box" style="text-align:left"><h3>Company Legacy Records</h3><p>The Permanent Charter has not been granted. Legacy is only recorded once the company becomes permanent.</p></div>`;
  const L = S.legacy,
    found = L.discoveries;
  const trips =
    (S.crew || []).reduce((a, w) => a + (w.trips || 0), 0) +
    (S.retired || []).reduce((a, r) => a + (r.trips || 0), 0);
  return `<div class="box" style="text-align:left"><h3>Company Legacy Records</h3><p><b>${esc(legacyTitle())}</b> · ${L.pts} legacy points · Chartered Day ${S.charter.day}</p><table><tr><td>Charter-era expeditions</td><td>${L.charterRuns}</td></tr><tr><td>Lifetime expeditions (staff)</td><td>${trips}</td></tr><tr><td>Lifetime gold earned</td><td>${S.total}g</td></tr><tr><td>Crew lost</td><td>${S.dead.length}</td></tr><tr><td>Retired staff</td><td>${S.retired.length}</td></tr><tr><td>Historic discoveries</td><td>${found.length}/${HIST_FINDS.length}</td></tr><tr><td>Seasons won / lost</td><td>${L.seasonsWon} / ${L.seasonsLost}</td></tr><tr><td>Prestige projects</td><td>${PRESTIGE_PROJECTS.filter(p => prestigeHas(p.id)).length}/${PRESTIGE_PROJECTS.length}</td></tr></table><h3>Chronicle</h3>${L.log.length ? L.log.map(e => `<div class="note"><small>Day ${e.day}${e.pts ? " · +" + e.pts + " legacy" : ""}</small><p style="margin:3px 0">${esc(e.text)}</p></div>`).join("") : "<p>No entries yet.</p>"}</div>`;
}

function generateRivalReport() {
  ensureRep();
  const outfit = pick(RIVAL_OUTFITS);
  const outcomes = [
    {
      text: `${outfit} have recovered the missing shipment. Their expedition sustained three casualties, two disciplinary proceedings and a regrettable incident involving a municipal fountain.`,
      rep: { rivalRel: -1, guildStanding: 1 },
      gold: 0,
    },
    {
      text: `${outfit} misread a subterranean ledger and were evicted by local inhabitants, leaving behind half their crates and one slightly singed clerk.`,
      rep: { rivalRel: 1, underRep: 1 },
      gold: 4,
    },
    {
      text: `${outfit} secured a rival department commission ahead of schedule, prompting the Guild to take closer notice of your own operations.`,
      rep: { rivalRel: -1, guildStanding: 1 },
      gold: 0,
    },
  ];
  const pickOut = pick(outcomes);
  for (const [k, v] of Object.entries(pickOut.rep)) modRep(k, v);
  if (pickOut.gold) {
    S.gold += pickOut.gold;
    S.total += pickOut.gold;
  }
  S.rivalReports.unshift({ day: S.day, zone: ZONES[S.round - 1], outfit, text: pickOut.text });
  if (S.charter) {
    const rp = 1 + rnd(3);
    rivalSeasonTick(outfit, rp);
    pickOut.text += ` (+${rp} season points to ${outfit}.)`;
    S.rivalReports[0].text = pickOut.text;
  }
  if (S.rivalReports.length > 12) S.rivalReports.pop();
  if (Math.random() < 0.35) {
    const bid = pick(["recovery", "rival_comm", "high_stakes", "property"]),
      bc = EXP_CONTRACTS.find(x => x.id === bid);
    if (bc) {
      S.rivalBlock = { id: bid, until: S.day + 3, outfit };
      const add = ` ${outfit} also grabbed the "${bc.name}" contract; it is off the board until Day ${S.day + 3} unless you contest it.`;
      pickOut.text += add;
      S.rivalReports[0].text = pickOut.text;
      if (S.selectedContract === bid) S.selectedContract = "salvage";
    }
  }
  S.clues.push({
    n: `[Rival Company Report] ${outfit}`,
    detail: pickOut.text,
    day: S.day,
    zone: ZONES[S.round - 1],
  });
  if (S.clues.length > 40) S.clues.shift();
}
