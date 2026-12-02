function ensureRep() {
  if (!S) return;
  S.rep = Object.assign(
    { ratFavour: 0, bankStanding: 0, underRep: 0, rivalRel: 0, guildStanding: 0, settlements: 0 },
    S.rep || {},
  );
  const guildStanding = Number(S.rep.guildStanding);
  S.rep.guildStanding = Number.isFinite(guildStanding)
    ? Math.max(-5, Math.min(5, guildStanding))
    : 0;
  const companyGold = Number(S.gold);
  if (!Number.isFinite(companyGold) || companyGold < 0) S.gold = 0;
  else S.gold = companyGold;
  S.npcMem = S.npcMem || {};
  S.docs = S.docs || [];
  S.dialogueLog = S.dialogueLog || [];
  S.projects = S.projects || {};
  S.retired = S.retired || [];
  S.rivalReports = S.rivalReports || [];
  S.r19Forms = S.r19Forms != null ? S.r19Forms : 1;
  S.selectedContract = S.selectedContract || "salvage";
  S.healsCount = S.healsCount || 0;
  if (S.charter) ensureCharter();
}
const REP_WHY = {
  retireCrewMember: "Retired a veteran into headquarters staff",
  buildProject: "Built a major company project",
  completeProject: "Finished a major company project",
  grantCharter: "Signed the Permanent Charter",
  buildPrestige: "Funded a prestige project",
  resolveSeason: "Charter season result",
  generateRivalReport: "Rival company activity",
  triggerBreakdown: "Crew breakdown incident",
  resolveDialogue: "Negotiation outcome",
  takeDeal: "Took a deal",
  combatRewards: "Combat aftermath",
  guildAdvance: "Guild advancement",
  home: "Expedition return (contract terms)",
  takeObl: "Side obligation",
  contestRival: "Contested a rival claim",
};
const BANK_WHY = {
  pay: "Paid off the debt",
  def: "Defaulted on the loan",
  ext: "Took a loan extension",
};
function repWhy(k, delta, stack) {
  try {
    const fr = (stack || "").split("\n").slice(2);
    for (const l of fr) {
      const m = l.match(/at\s+(?:async\s+)?([A-Za-z_$][\w$]*)|^([A-Za-z_$][\w$]*)@/);
      const n = m && (m[1] || m[2]);
      if (!n || n === "modRep" || n === "repWhy" || n === "forEach" || n === "map" || n === "Array")
        continue;
      if (n === "bank" && S._bankK) return BANK_WHY[S._bankK] || "Bank dealings";
      if (n === "resolveDialogue") {
        const T = S.trip,
          t = T && (T.dlgTitle || (T.dlg && (T.dlg.title || (T.dlg.neg && T.dlg.neg.title))));
        return t ? "Negotiation: " + t : REP_WHY[n];
      }
      if (n === "choose" || n === "chooseOption") {
        const T = S.trip;
        return T && T.ev ? "Encounter: " + T.ev.n : "Expedition encounter";
      }
      if (REP_WHY[n]) return REP_WHY[n];
      if (n === "bank") return "Bank dealings";
    }
  } catch (e) {}
  if (S.trip && S.trip.ev && S.trip.ev.n) return "Encounter: " + S.trip.ev.n;
  return "Company business";
}
function modRep(k, delta, why) {
  ensureRep();
  const before = S.rep[k] || 0;
  S.rep[k] = Math.max(-5, Math.min(5, before + delta));
  {
    const real = S.rep[k] - before;
    if (real !== 0 || delta !== 0) {
      S.repLog = S.repLog || {};
      const L = (S.repLog[k] = S.repLog[k] || []);
      L.unshift({
        day: S.day,
        d: real,
        asked: delta,
        why: why || repWhy(k, delta, new Error().stack),
        now: S.rep[k],
      });
      if (L.length > 25) L.pop();
    }
  }
  if (k === "ratFavour" && S.rep[k] >= 3) A("ratfriend");
}
function repLabel(v) {
  if (v >= 4) return "Exalted";
  if (v >= 2) return "Favoured";
  if (v === 1) return "Cordial";
  if (v === 0) return "Neutral";
  if (v === -1) return "Wary";
  if (v >= -3) return "Hostile";
  return "Blacklisted";
}
function openRep(k) {
  S.repView = k;
  sfx("panelOpen");
  render();
}
function closeRep() {
  S.repView = null;
  sfx("panelClose");
  render();
}
function repTierInfo(v) {
  const cur = repLabel(v);
  let up = null,
    down = null;
  for (let x = v + 1; x <= 5; x++)
    if (repLabel(x) !== cur) {
      up = [x, repLabel(x)];
      break;
    }
  for (let x = v - 1; x >= -5; x--)
    if (repLabel(x) !== cur) {
      down = [x, repLabel(x)];
      break;
    }
  return { cur, up, down };
}
function repEffects(k) {
  const v = S.rep[k] || 0,
    E = [];
  const add = (t, on) => E.push({ t, on });
  if (k === "ratFavour") {
    add("Rat Council toll costs 8g, but only 4g once Favoured (+2).", v >= 2);
    add("At +3 the rats consider you friends (achievement).", v >= 3);
    add("Council negotiations open warmer or colder depending on how you have treated it.", true);
    add("The Permanent Charter needs +2.", v >= 2);
  } else if (k === "bankStanding") {
    add("Adds to your Company Standing score, which sets your rank.", true);
    add("At −2 or worse, daily upkeep rises by 3g.", v <= -2);
    add("Paying the debt gives +1. A default costs −2.", true);
    add("The Permanent Charter needs +4.", v >= 4);
  } else if (k === "guildStanding") {
    add("Adds to your Company Standing score, which sets your rank.", true);
    add("At +3, safe extraction costs 20% less.", v >= 3);
    add("At +4 (Board Fellow), contract bonus gold is 15% higher.", v >= 4);
    add(
      "At −2 or worse, safe extraction costs 25% more, each run adds +1 stress for the whole party and official contracts are locked.",
      v <= -2,
    );
    add("The Permanent Charter needs +4.", v >= 4);
  } else if (k === "underRep") {
    add("Shifts when you win or lose underground negotiations and guard or thief fights.", true);
    add(
      "Higher standing makes ghosts and workers easier to talk past; it has no flat number attached.",
      v >= 1,
    );
    add("The Permanent Charter needs +2.", v >= 2);
  } else if (k === "rivalRel") {
    add("At +2 or better, rival crews open with cooperation instead of suspicion.", v >= 2);
    add("Rival commissions and sold tips push this down; mapping and trading push it up.", true);
  } else if (k === "settlements") {
    add("Rises from combat aftermath (recovered supplies) and investigation contracts.", true);
    add("The Permanent Charter needs +2, or no faction below −1.", v >= 2);
  }
  return E;
}
const REP_DOCS = { bankStanding: ["Debtor Contract"], underRep: ["Access Document"] };
const REP_NPCS = {
  ratFavour: ["ratCouncil"],
  bankStanding: ["collectionAgent", "debtAssessor"],
  underRep: ["foremanGhost", "shiftSupervisor", "canteenGhost"],
};
function repWindowMarkup() {
  if (!S || !S.repView || S.trip) return "";
  ensureRep();
  const m = REP_META.find(x => x.k === S.repView);
  if (!m) return "";
  const k = m.k,
    v = S.rep[k] || 0,
    sgn = v > 0 ? "+" + v : String(v),
    ti = repTierInfo(v);
  const log = (S.repLog && S.repLog[k]) || [];
  let h = `<h3 class="s">${esc(m.n)}</h3><p style="text-align:center"><b>${sgn} (${esc(ti.cur)})</b><br><small>${esc(m.d)}</small></p>`;
  h += `<p style="text-align:center"><small>${ti.up ? "Next tier up: <b>" + esc(ti.up[1]) + "</b> at " + (ti.up[0] > 0 ? "+" : "") + ti.up[0] : "Top tier reached."} · ${ti.down ? "Falls to <b>" + esc(ti.down[1]) + "</b> at " + ti.down[0] : "Bottom tier."}</small></p>`;
  h +=
    '<h3 class="s">What this does</h3><div class="box" style="text-align:left">' +
    repEffects(k)
      .map(e => `<p style="margin:3px 0">${e.on ? "●" : "○"} ${esc(e.t)}</p>`)
      .join("") +
    "</div>";
  const cs = EXP_CONTRACTS.filter(
    c =>
      !c.charter &&
      ((c.reputation && c.reputation[k]) || (k === "guildStanding" && c.reqGuild > -5)),
  );
  if (cs.length)
    h +=
      '<h3 class="s">Contracts tied to it</h3><div class="box" style="text-align:left">' +
      cs
        .map(c => {
          const r = c.reputation && c.reputation[k];
          const gate =
            k === "guildStanding"
              ? ` · needs Guild ${c.reqGuild > 0 ? "+" : ""}${c.reqGuild}${(S.rep.guildStanding || 0) >= c.reqGuild ? " ✓" : ""}`
              : "";
          return `<p style="margin:3px 0"><b>${esc(c.name)}</b>${gate}${r ? " · moves it " + (r > 0 ? "+" : "") + r : ""}</p>`;
        })
        .join("") +
      "</div>";
  h += '<h3 class="s">Ledger (latest first)</h3>';
  h += log.length
    ? `<table class="replog" style="width:100%;border-collapse:collapse">${log.map(e => `<tr><td>Day ${e.day}</td><td><b class="${e.d > 0 ? "reppos" : e.d < 0 ? "repneg" : "repneu"}">${e.d > 0 ? "+" : ""}${e.d}</b>${e.d !== e.asked ? ` <small>(capped, wanted ${e.asked > 0 ? "+" : ""}${e.asked})</small>` : ""}</td><td>${esc(e.why)}</td><td>${e.now > 0 ? "+" : ""}${e.now}</td></tr>`).join("")}</table>`
    : '<div class="box"><small>No movements recorded yet. Changes made before this ledger existed are not shown.</small></div>';
  const docs = (S.docs || []).filter(d => (REP_DOCS[k] || []).includes(d));
  const npcs = (REP_NPCS[k] || []).filter(n => S.npcMem && S.npcMem[n]);
  if (docs.length || npcs.length) {
    h += '<h3 class="s">Papers &amp; memory</h3><div class="box" style="text-align:left">';
    h += docs
      .map(d => `<p style="margin:3px 0"><span class="pill gold">${esc(d)}</span> held</p>`)
      .join("");
    h +=
      npcs
        .map(n => {
          const o = S.npcMem[n];
          const st =
            typeof o === "object"
              ? Object.entries(o)
                  .filter(([a, b]) => typeof b !== "object")
                  .map(([a, b]) => a + ": " + b)
                  .join(", ")
              : String(o);
          return `<p style="margin:3px 0"><b>${esc(n)}</b>: ${esc(st)}</p>`;
        })
        .join("") + "</div>";
  }
  if (k === "rivalRel" && (S.rivalReports || []).length)
    h +=
      '<h3 class="s">Recent rival reports</h3><div class="box" style="text-align:left">' +
      S.rivalReports
        .slice(0, 5)
        .map(r => `<p style="margin:3px 0"><small>Day ${r.day}</small> ${esc(r.text)}</p>`)
        .join("") +
      "</div>";
  return deptShell(m.n + " ledger", h, "rep-close", "Close ledger");
}
function repBlock() {
  ensureRep();
  return `<section class="rep-section"><h2>Relations Department</h2><p class="tag">Company standing &amp; relations. All correspondence is considered binding unless the Bank says otherwise.</p><div class="repgrid">${REP_META.map(
    m => {
      const v = S.rep[m.k] || 0,
        cls = v > 0 ? "reppos" : v < 0 ? "repneg" : "repneu",
        sgn = v > 0 ? "+" + v : String(v);
      return `<button class="repcard" data-action="open-rep" data-value="${m.k}" aria-label="Inspect ${esc(m.n)} ledger"><b>${esc(m.n)}</b><span class="repval ${cls}">${sgn} (${repLabel(v)})</span><br><small style="opacity:.8">${esc(m.d)}</small><small class="repgo">Inspect ledger ›</small></button>`;
    },
  ).join(
    "",
  )}</div>${S.docs.length ? `<div class="note" style="text-align:left"><b>Active Company Papers &amp; Contracts:</b> ${S.docs.map(d => `<span class="pill gold">${esc(d)}</span>`).join(" ")}</div>` : ""}</section>`;
}
