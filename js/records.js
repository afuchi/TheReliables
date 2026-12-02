const JSEC = [
  ["overview", "Overview"],
  ["field", "Field reports"],
  ["people", "People"],
  ["legacy", "Legacy"],
];
const JGROUP = {overview:["all"],field:["clues","dlg","rivals"],people:["rep","retired"],legacy:["legacy","ach"]};
const JSUB = {clues:"Story records",dlg:"Negotiations",rivals:"Rival reports",rep:"Relationships",retired:"Retired staff",legacy:"Company history",ach:"Commendations"};
const JDEFAULT = {overview:"all",field:"clues",people:"rep",legacy:"legacy"};
const clueType = n => {
  const m = /^\[([^\]]+)\]/.exec(n || "");
  return m ? m[1].replace(/ Record$/, "").replace(/^Rival Company Report$/, "Rival") : "Story";
};
function jSet(sec, v) {
  S.jc = S.jc || {};
  S.jp = S.jp || {};
  S.jc[sec] = v;
  S.jp[sec] = 0;
  sfx("paperClick");
  render();
}
function jGo(sec, n) {
  S.jp = S.jp || {};
  S.jp[sec] = Math.max(0, n);
  sfx("paperClick");
  render();
}
function jTab(k) {
  S.jFilter = k;
  sfx("paperClick");
  render();
}
function jPaged(sec, items, per, draw, chipOf) {
  S.jc = S.jc || {};
  S.jp = S.jp || {};
  const counts = {};
  items.forEach(x => {
    const c = chipOf(x);
    counts[c] = (counts[c] || 0) + 1;
  });
  const cur = S.jc[sec] || "All";
  const list = cur === "All" ? items : items.filter(x => chipOf(x) === cur);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const pg = Math.min(S.jp[sec] || 0, pages - 1);
  const chips =
    Object.keys(counts).length > 1
      ? `<div class="jchips">${["All", ...Object.keys(counts)].map(c => `<button class="b filebtn ${cur === c ? "on" : ""}" data-action="journal-filter" data-section="${esc(sec)}" data-value="${esc(c)}">${esc(c)} (${c === "All" ? items.length : counts[c]})</button>`).join("")}</div>`
      : "";
  const pager =
    pages > 1
      ? `<div class="jpager"><button class="b filebtn" data-action="journal-page" data-section="${esc(sec)}" data-page="${pg - 1}" ${pg <= 0 ? "disabled" : ""}>‹ Newer</button><small>Page ${pg + 1} of ${pages} · entries ${pg * per + 1}–${Math.min(list.length, pg * per + per)} of ${list.length}</small><button class="b filebtn" data-action="journal-page" data-section="${esc(sec)}" data-page="${pg + 1}" ${pg >= pages - 1 ? "disabled" : ""}>Older ›</button></div>`
      : "";
  return (
    chips +
    pager +
    list
      .slice(pg * per, pg * per + per)
      .map(draw)
      .join("") +
    (list.length > per ? pager : "")
  );
}
const storyEntry = x =>
  `<details class="jent"><summary><b>${esc(x.n)}</b> <small>· Day ${x.day} · ${esc(x.zone || "")}</small></summary><div class="jbody"><p style="margin:4px 0">${esc(x.detail)}</p></div></details>`;
const dlgEntry = d =>
  `<details class="jent"><summary><b>${esc(d.title)}</b> <span class="pill ${d.tier === "Success" ? "adv" : d.tier === "Failure" ? "risk" : "gold"}">${esc(d.tier)}</span> <small>· Day ${d.day}</small></summary><div class="jbody"><small>${esc(d.zone)} (Depth ${d.depth}) · Lead: ${esc(d.speaker)}</small><p style="margin:4px 0"><b>Response ${esc(d.choice)}:</b> ${esc(d.outcome)}</p><small><i>Outcome: ${esc(d.effects)}</i></small></div></details>`;
const dispatchPanel = () => {
  const dlgs = S.dialogueLog || [],
    rivals = S.rivalReports || [];
  if (!dlgs.length && !rivals.length) return "";
  const jump = k => `S.screen='journal';S.jFilter='${k}';sfx('paperClick');render()`;
  return `<section class="dispatch-panel"><div class="dispatch-head"><h3 class="s">Field correspondence</h3><span class="tag">Recent dispatches</span></div><div class="dispatch-grid"><div class="dispatch-column"><h4>Dialogue &amp; negotiation</h4>${dlgs.length ? dlgs.slice(0, 2).map(dlgEntry).join("") : `<p class="tag">No negotiation minutes filed.</p>`}<button class="b filebtn" data-action="journal-jump" data-value="dlg">All negotiation minutes · ${dlgs.length} ›</button></div><div class="dispatch-column"><h4>Rival company reports</h4>${
    rivals.length
      ? rivals
          .slice(0, 2)
          .map(
            r =>
              `<div class="rival-note"><b>${esc(r.outfit)}</b> <small>· Day ${r.day} · ${esc(r.zone)}</small><p>${esc(r.text)}</p></div>`,
          )
          .join("")
      : `<p class="tag">No rival dispatches received.</p>`
  }<button class="b filebtn" data-action="journal-jump" data-value="rivals">All rival reports · ${rivals.length} ›</button></div></div></section>`;
};
const journal = () => {
  ensureRep();
  const st = computeStanding();
  let f = S.jFilter || "overview";
  const groupOf = key => JSEC.some(([group]) => group === key) ? key : Object.keys(JGROUP).find(group => JGROUP[group].includes(key)) || "overview";
  const group = groupOf(f);
  const view = JGROUP[group].includes(f) ? f : JDEFAULT[group];
  const clues = (S.clues || []).slice().reverse();
  const dlgs = S.dialogueLog || [];
  const rivals = S.rivalReports || [];
  const retired = S.retired || [];
  const counts = {all:"",clues:clues.length,dlg:dlgs.length,rep:"",rivals:rivals.length,retired:retired.length,legacy:S.charter ? "" : "locked",ach:Object.keys(ACH).filter(k => LIFE[k]).length + "/" + Object.keys(ACH).length};
  const tabs = `<div class="jtabs">${JSEC.map(([k,n]) => `<button class="b filebtn ${group === k ? "on" : ""}" data-action="journal-tab" data-value="${k}">${n}</button>`).join("")}</div>`;
  const subTabs = group === "overview" ? "" : `<div class="archive-subtabs">${JGROUP[group].map(k => `<button class="b filebtn ${view === k ? "on" : ""}" data-action="journal-tab" data-value="${k}">${JSUB[k]}${counts[k] !== "" && counts[k] !== undefined ? " · " + counts[k] : ""}</button>`).join("")}</div>`;
  let body = "";
  if (view === "all") {
    const tile = (k, n, sub) =>
      `<button data-action="journal-tab" data-value="${k}"><small>${n}</small><b>${sub}</b></button>`;
    body =
      `<div class="jstat">${tile("clues", "Story Records", clues.length)}${tile("dlg", "Negotiation Minutes", dlgs.length)}${tile("rep", "Relations", REP_META.filter(m => (S.rep[m.k] || 0) !== 0).length + " active")}${tile("rivals", "Rival Reports", rivals.length)}${tile("retired", "Retired Staff", retired.length)}${tile("ach", "Commendations", counts.ach)}</div>` +
      `<h3 class="s">Latest story records</h3>${clues.length ? clues.slice(0, 3).map(storyEntry).join("") + (clues.length > 3 ? `<p style="text-align:center"><button class="b filebtn" data-action="journal-tab" data-value="clues">All ${clues.length} story records ›</button></p>` : "") : `<p>No story records recovered yet. The hole is keeping its own minutes.</p>`}` +
      `<h3 class="s">Latest negotiations</h3>${dlgs.length ? dlgs.slice(0, 3).map(dlgEntry).join("") + (dlgs.length > 3 ? `<p style="text-align:center"><button class="b filebtn" data-action="journal-tab" data-value="dlg">All ${dlgs.length} negotiation minutes ›</button></p>` : "") : `<p>No negotiations logged yet. Use Talk during an encounter to open dialogue.</p>`}`;
  } else if (view === "clues") {
    body = `<div class="box" style="text-align:left"><h3>Recovered Story Records</h3>${clues.length ? jPaged("clues", clues, 8, storyEntry, x => clueType(x.n)) : `<p>No story records recovered yet. The hole is keeping its own minutes.</p>`}</div>`;
  } else if (view === "dlg") {
    body = `<div class="box" style="text-align:left"><h3>Dialogue &amp; Negotiation Minutes</h3>${dlgs.length ? jPaged("dlg", dlgs, 6, dlgEntry, d => d.tier || "Other") : `<p>No negotiations logged yet. Use Talk during an encounter to open dialogue.</p>`}</div>`;
  } else if (view === "rep") {
    body = repBlock();
  } else if (view === "rivals") {
    body = `<div class="box" style="text-align:left"><h3>Rival Company Reports</h3>${rivals.length ? rivals.map(r => `<div class="rival-note"><b>${esc(r.outfit)}</b> <small>(Day ${r.day} · ${esc(r.zone)})</small><p style="margin:4px 0">${esc(r.text)}</p></div>`).join("") : `<p>No rival company dispatches filed yet. Rival outfits appear as expeditions and standing progress.</p>`}</div>`;
  } else if (view === "retired") {
    body = `<div class="box" style="text-align:left"><h3>Retired Headquarters Staff</h3>${retired.length ? retired.map((r, idx) => `<div class="note"><b>${esc(r.name)}</b> — ${esc(r.role)} (Lv.${r.level}, ${r.trips} trips)<br><small>${esc(r.benefitText)}</small><div style="margin-top:6px"><button class="b filebtn" data-action="claim-retired-favour" data-index="${idx}" ${r.favourUsedDay === S.day ? "disabled" : ""}>${r.favourUsedDay === S.day ? "Favour claimed today" : "Request HQ favour"}</button></div></div>`).join("") : `<p>No crew members have retired to Headquarters yet. Level 5+ veterans may retire with 12g and 3 signed Form R-19 copies.</p>`}</div>`;
  } else if (view === "legacy") {
    body = legacyBlock();
  } else if (view === "ach") {
    body = `<div class="box" style="text-align:left"><h3>Company commendations &amp; filed achievements</h3>${Object.keys(
      ACH,
    )
      .map(k => {
        const a = ACH[k],
          u = LIFE[k];
        return `<p style="opacity:${u ? 1 : 0.65}">${u ? '<i class="seal"></i>' : "☐ "}${u ? "<b>" + esc(a[0]) + "</b>, filed day " + u + ": " + esc(a[1]) : a[2] ? "<b>???</b> Classified." : "<b>" + esc(a[0]) + "</b>: " + esc(a[1])}</p>`;
      })
      .join("")}</div>`;
  }
  return `<div class="archive-display journal"><h2>Department of Records &amp; Correspondence</h2>
 <p class="tag">Company Standing: <b>Rank ${st.rank} — ${esc(st.title)}</b> (${esc(st.pressure)}) · Form R-19s: <b class="g">${S.r19Forms || 0}</b> · Daily Upkeep: <b class="d">${dailyMaintenanceCost()}g/day</b></p>
 ${tabs}${subTabs}${body}
 </div>`;
};
const recs = () => journal();

const ABL = {
  hauler: ["Swing the sack"],
  scout: ["Find weakness"],
  brawler: ["Heavy blow"],
  medic: ["Patch up"],
  accountant: ["Quarterly Review"],
  clerk: ["Form 27B"],
  union: ["Work Stoppage"],
  lawyer: ["Technicality"],
  cutpurse: ["Pick pocket"],
  lamplighter: ["Trim the wick"],
  debtor: ["Roll the dice"],
  physician: ["Treat wounds"],
  huntsman: ["Take the shot"],
  smith: ["Hammer and repair"],
  negotiator: ["Budget Meeting"],
  bureaucrat: ["Filing Error"],
  auditor: ["Surprise Inspection"],
  headsman: ["Executioner\u2019s swing"],
  occultist: ["Dark pact"],
  alchemist: ["Brew tonic"],
};
