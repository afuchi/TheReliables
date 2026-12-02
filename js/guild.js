const OFFICIAL = ["recovery", "gov_sponsored", "ch_commission"];
const offLock = c => {
  if (gS() > -2) S.reinstated = 0;
  return rivalLocked(c) || (OFFICIAL.includes(c.id) && gS() <= -2 && !S.reinstated);
};
const gS = () => {
  const n = Number(S.rep && S.rep.guildStanding);
  return Number.isFinite(n) ? Math.max(-5, Math.min(5, n)) : 0;
};
const gTier = n =>
  n >= 4
    ? "Board Fellow"
    : n >= 3
      ? "Accredited"
      : n >= 2
        ? "In Good Standing"
        : n >= 1
          ? "Registered"
          : n >= 0
            ? "Unregistered"
            : n >= -1
              ? "Warned"
              : "Censured";
const gMed = () => (gS() >= 2 ? 0.85 : 1),
  cSur = () => Math.round(45 * gMed()),
  duesCost = () => 20 + 10 * Math.max(0, Math.min(5, gS()));
function guildAdvance(how) {
  ensureRep();
  if (S.guildDay === S.day || gS() >= 5) return;
  if (how === "gold") {
    const standing = Number.isFinite(Number(S.rep.guildStanding))
      ? Math.max(-5, Math.min(5, Number(S.rep.guildStanding)))
      : 0;
    const balance = Number(S.gold),
      cost = 20 + 10 * Math.max(0, standing),
      remaining = balance - cost;
    if (
      !Number.isSafeInteger(balance) ||
      !Number.isSafeInteger(cost) ||
      cost < 20 ||
      cost > 70 ||
      !Number.isSafeInteger(remaining) ||
      remaining < 0
    )
      return;
    S.gold = remaining;
    S.sp = (Number.isFinite(Number(S.sp)) ? Number(S.sp) : 0) + cost;
  } else {
    if (!Number.isFinite(Number(S.r19Forms)) || Number(S.r19Forms) < 2) return;
    S.r19Forms = Number(S.r19Forms) - 2;
  }
  S.guildDay = S.day;
  modRep("guildStanding", 1);
  sfx("stamp");
  S.msg =
    '<span class="stamp">GUILD</span> ' +
    (how === "gold" ? "Dues paid" : "Two copies of Form R-19 filed") +
    ". Standing is now " +
    (gS() > 0 ? "+" : "") +
    gS() +
    " (" +
    gTier(gS()) +
    ").";
  render();
}
const BOUNTIES = {
  clean: {
    n: "Zero casualties",
    d: "Everyone you send comes home. Reward: standing +1, 1 Form R-19.",
    forms: 1,
    test: (T, al, dp) => al >= dp,
  },
  deep: {
    n: "Reach depth 5",
    d: "Shallow walks earn no Guild credit. Reward: standing +1, 2 Form R-19.",
    forms: 2,
    test: T => T.depth >= 5,
  },
  clear: {
    n: "Win a fight at depth 4+",
    d: "Clear a hostile at depth 4 or deeper. Reward: standing +1, 1 Form R-19.",
    forms: 1,
    test: T => !!T.bFight,
  },
};
function setBounty(k) {
  if (S.trip) return;
  S.bounty = S.bounty === k ? null : k;
  sfx("paperClick");
  render();
}
function buyGear(k) {
  const c = k === "lamp" ? 20 : 25;
  S.gearV = S.gearV || {};
  if (S.trip || gS() < 1 || S.gearV[k] || S.gold < c) return;
  S.gold -= c;
  S.sp = (S.sp || 0) + c;
  S.gearV[k] = 1;
  sfx("stamp");
  render();
}
function guildReferral() {
  if (S.trip || gS() < 2 || S.gold < 30 || S.refDay === S.day) return;
  S.gold -= 30;
  S.sp = (S.sp || 0) + 30;
  S.refDay = S.day;
  refreshRecruitment();
  const spec = ["accountant", "lawyer", "union", "auditor", "medic"].filter(r => ROLES[r]);
  if (spec.length && !S.recruitOffers.some(w => spec.includes(w.role))) {
    S.recruitOffers[S.recruitOffers.length - 1] = mk(pick(spec), true);
  }
  S.recruitDay = S.day;
  sfx("stamp");
  S.msg =
    '<span class="stamp">GUILD</span> A certified specialist referral has been added to the Recruitment office.';
  render();
}
function guildReinstate(how) {
  if (gS() > -2 || S.reinstated) return;
  if (how === "gold") {
    if (S.gold < 40) return;
    S.gold -= 40;
    S.sp = (S.sp || 0) + 40;
  } else {
    if ((S.r19Forms || 0) < 3) return;
    S.r19Forms -= 3;
  }
  S.reinstated = 1;
  sfx("stamp");
  S.msg =
    '<span class="stamp">GUILD</span> Reinstatement filed. Official contracts are open again while your standing recovers.';
  render();
}
function guildExtras() {
  const g = gS(),
    b = S.bounty,
    gv = S.gearV || {},
    H = t => `<h3 class="s" style="margin-top:12px">${t}</h3>`;
  const bt = Object.keys(BOUNTIES)
    .map(k =>
      stBtn(
        "",
        (b === k ? "✓ " : "") + "Bounty: " + BOUNTIES[k].n,
        BOUNTIES[k].d,
        false,
        "setBounty('" + k + "')",
      ),
    )
    .join("");
  return (
    H("Guild bounties") +
    `<p class="tag">Optional for your next expedition. Pays Guild backing instead of gold.</p><div class="row">${bt}</div>` +
    H("Certified gear") +
    `<div class="row">${stBtn("", gv.lamp ? "Stamped lantern ready" : "Guild-stamped lantern · 20g", g < 1 ? "Requires standing +1." : "−5% ambush chance on your next extraction.", gv.lamp || g < 1 || S.gold < 20, "buyGear('lamp')")}${stBtn("", gv.rope ? "Rope rig ready" : "Certified rope rig · 25g", g < 1 ? "Requires standing +1." : "Your next retreat leaves your crates intact.", gv.rope || g < 1 || S.gold < 25, "buyGear('rope')")}</div>` +
    H("Specialist referral") +
    `<div class="row">${stBtn("", "Certified specialist referral · 30g", g < 2 ? "Requires standing +2." : S.refDay === S.day ? "One referral per day." : "Adds an Accountant, Lawyer, Union Rep, Auditor or Medic to the applicants.", g < 2 || S.gold < 30 || S.refDay === S.day, "guildReferral()")}</div>` +
    (g <= -2 && !S.reinstated
      ? H("Reinstatement") +
        `<p class="tag">Official contracts are locked while you are censured.</p><div class="row">${stBtn("", "Pay reinstatement fine · 40g", "Reopens official contracts.", S.gold < 40, "guildReinstate('gold')")}${stBtn("", "File 3 Form R-19", "Reopens official contracts.", (S.r19Forms || 0) < 3, "guildReinstate('forms')")}</div>`
      : "")
  );
}
function toggleInsurance() {
  if (S.trip || (gS() < 1 && !S.insured)) return;
  if (S.insured) {
    S.insured = 0;
    S.gold += 15;
    S.sp = Math.max(0, (S.sp || 0) - 15);
  } else {
    if (S.gold < 15) return;
    S.gold -= 15;
    S.sp = (S.sp || 0) + 15;
    S.insured = 1;
  }
  sfx("paperClick");
  render();
}
function guildPanel() {
  ensureRep();
  const g = gS(),
    used = S.guildDay === S.day,
    max = g >= 5;
  const perks = [
    [1, "Registered", "Hazard insurance and Official Recovery contracts."],
    [2, "In Good Standing", "Clinic and surgery cost 15% less; +1 Form R-19 every 3 days."],
    [3, "Accredited", "Safe extraction costs 20% less; required for the Permanent Charter."],
    [4, "Board Fellow", "Guild commissions pay +15% bonus gold."],
  ];
  const pk =
    `<div class="perk-grid">` +
    perks
      .map(
        x =>
          `<div class="perk${g >= x[0] ? " on" : " locked"}"><b>${x[1]}</b><small>${x[2]}</small><small class="meta">${g >= x[0] ? "Unlocked" : "Requires standing +" + x[0]}</small></div>`,
      )
      .join("") +
    `</div>`;
  const bad =
    g <= -2
      ? `<div class="perk-grid"><div class="perk bad"><b>Censured</b><small>Surprise audits add +1 stress on return and safe extraction costs 25% more. Pay dues or file Form R-19 to recover.</small><small class="meta">Standing ${g}</small></div></div>`
      : "";
  return `<div class="box"><div class="note">Safety, certification and dues. The Bank wants crates; the Guild wants paperwork.</div><div class="tag">Standing ${g > 0 ? "+" : ""}${g} · ${gTier(g)} · Form R-19s held: ${S.r19Forms || 0}</div>${bad}${pk}<div class="row"><button class="b up" data-action="guild-dues" ${max || used || S.gold < duesCost() ? "disabled" : ""}><b>Pay Guild dues · ${duesCost()}g</b><small>${buttonResources(max ? "Standing is already at maximum." : used ? "One advance per day." : "Advance standing by 1.")}</small></button>${stBtn("", "File 2 Form R-19", max ? "Standing is already at maximum." : used ? "One advance per day." : "Turn in two signed copies to advance standing by 1.", max || used || (S.r19Forms || 0) < 2, "guildAdvance('forms')")}${stBtn("", S.insured ? "Hazard policy active · cancel (refund 15g)" : "Hazard insurance · 15g", S.insured ? "Covers your next expedition." : g < 1 ? "Requires standing +1." : "Single run. If anyone dies, the Guild repays 20g per casualty.", !S.insured && (g < 1 || S.gold < 15), "toggleInsurance()")}</div>${guildExtras()}</div>`;
}
function deptShell(title, body, closeAction, label, mark = "") {
  const seal = mark
    ? `<span class="department-identity-mark" aria-hidden="true">${officeGlyph(mark)}</span>`
    : "";
  const closeBtn = label
    ? `<button class="b dept-close" aria-label="${esc(label)}" title="${esc(label)}" data-action="dept-close" data-close-action="${closeAction}">×</button>`
    : "";
  return `<div class="department-overlay" role="dialog" aria-modal="true" aria-label="${esc(title)}" data-action="dept-overlay-close" data-close-action="${closeAction}"><section class="department-window ${mark ? "has-department-mark" : ""}"><header class="department-header"><h2>${esc(title)}</h2>${seal}${closeBtn}</header><div class="department-scroll">${body}</div></section></div>`;
}
function personnelWindowMarkup() {
  if (!S || S.screen !== "base" || S.trip || S.inspect == null) return "";
  const w = S.crew.find(x => x.id === S.inspect);
  if (!w) return "";
  return deptShell("Personnel file: " + w.name, `${personnel()}`, "personnel-close", "Close file");
}
function openDeptWin(w) {
  S.deptWin = w;
  S.favourShop = false;
  S.recruitShop = false;
  sfx("panelOpen");
  render();
}
function closeDeptWin() {
  S.deptWin = null;
  sfx("panelClose");
  render();
}
function departmentWindowMarkup() {
  if (
    S &&
    S.deptWin &&
    !S.trip &&
    (S.screen === "base" || (S.screen === "journal" && S.deptWin === "charter"))
  ) {
    const ch = S.deptWin === "charter";
    if (S.deptWin === "guild")
      return deptShell("Guild Hall", guildPanel(), "dept-close", "Close Guild Hall", "guild");
    return deptShell(
      ch ? "The Permanent Charter" : "Major company projects",
      ch ? charterPanel() : `${projectsPanel()}`,
      "dept-close",
      ch ? "Close charter" : "Close projects",
    );
  }
  if (!S || S.screen !== "base" || S.trip || (!S.favourShop && !S.recruitShop)) return "";
  const recruitment = !!S.recruitShop;
  return deptShell(
    recruitment ? "Recruitment office" : "Staff favours · single-use issue",
    recruitment ? recruitmentShop() : favourShop(),
    recruitment ? "recruitment-close" : "favours-close",
    recruitment ? "Close recruitment" : "Close requests",
    recruitment ? "hr" : "stamp",
  );
}

function hdr() {
  const T = S.trip,
    exp = !!T,
    st = computeStanding(),
    maint = dailyMaintenanceCost();
  const depth = exp ? `<span class="substat">Depth ${T.depth}/${maxD()}</span>` : "";
  const crates = exp
    ? `<span class="top-stat crates"><label data-s="Crates">Crates · ${Math.round((18 + mktB()) * (1 + 0.08 * (T.depth - 1)))}g each</label><strong>${T.crates}/${cap()}</strong></span>`
    : "";
  const oil = exp
    ? `<span class="top-stat oil"><label data-s="Oil">Oil</label><strong>${OIL} ${oil1(T.oil)}/${8 + 2 * S.lamp}</strong><span class="substat">${LN[light(T)]} · ${LD[light(T)]}</span></span>`
    : `<span class="top-stat oil"><label data-s="Oil">Oil</label><strong>${OIL} ${oil1(S.oil)}/${8 + 2 * S.lamp}</strong></span>`;
  return `<div id="top"><span class="top-stat level"><label>Current location · Rank ${st.rank}</label><strong>${esc(ZONES[S.round - 1])}</strong><span class="substat">${esc(st.title)}${depth ? " · " + depth.replace(/<[^>]+>/g, "") : ""}</span></span><span class="top-stat"><label>Company rank</label><strong>${RANKS[Math.min(S.pres || 0, 5)]}</strong></span><span class="top-stat"><label>Day</label><strong>${S.day} <small style="font:400 .72em Alegreya,Georgia,serif">of ${S.due - 1}</small></strong></span><span class="top-stat"><label data-s="Funds">Company funds</label><strong class="g">${S.gold}g</strong></span>${crates}<span class="top-oil-tools">${oil}<button class="b top-action settings-cog" aria-label="Settings" title="Company settings" data-action="settings-toggle">⚙</button></span><span class="top-stat debt"><label data-s="Debt · day ${S.due}">Outstanding debt · due day ${S.due}</label><strong class="d">${S.debt}g <small style="font:400 .68em Alegreya,Georgia,serif">· ${Math.max(0, S.debt - S.gold)}g still needed · ${S.due - S.day} days left</small></strong><i class="m"><u style="width:${Math.min(100, (S.gold / S.debt) * 100)}%"></u></i></span>${S.trip || S.screen == "bank" ? "" : `<button class="b top-action" data-action="records-toggle">Records</button>`}</div>`;
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  try {
    localStorage.setItem("rel_theme", next);
  } catch (e) {}
  sfx("paperClick");
  render();
}
function settingsMarkup() {
  const lightMode = document.documentElement.getAttribute("data-theme") === "light";
  return `<div id="settings-panel" data-action="settings-overlay-close"><section class="settings-sheet"><header class="settings-heading"><div><span class="settings-kicker">Company office · preferences</span><h2>Settings</h2></div><button class="b filebtn settings-close" data-action="settings-close">Close</button></header><section class="settings-group settings-audio"><div class="settings-group-head"><span>01</span><div><b>Sound &amp; ambience</b><p>Control the game audio and interface feedback.</p></div></div><div class="settings-audio-controls"><div class="settings-row"><div><b>Sound</b><p>Enable or silence game audio</p></div><button class="b settings-choice" data-action="mute-toggle">${mute ? "Muted" : "Enabled"}</button></div></div></section><section class="settings-group settings-admin"><div class="settings-group-head"><span>02</span><div><b>Company administration</b><p>Close the current company and begin again. Existing progress will be lost.</p></div></div><div class="settings-actions">${resetConfirm ? `<button class="b settings-danger" data-action="new-company-confirm">Confirm: start a new company</button><button class="b" data-action="reset-cancel">Cancel</button>` : `<button class="b settings-danger" data-action="reset-start">Start a new company</button>`}</div></section><footer class="settings-version">The Reliables · Company settings</footer></section></div>`;
}
