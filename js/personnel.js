const SKIN = ["#e2c9a0", "#d4a87c", "#b98760", "#8f6444", "#f0d9b8"],
  HAIR = ["#3a2c22", "#6b4a2f", "#a8793a", "#2a2a2e", "#8a8a86", "#7a3b2a"];
const FIGARCH = {
  hauler: "heavy",
  brawler: "heavy",
  headsman: "heavy",
  smith: "heavy",
  accountant: "office",
  clerk: "office",
  lawyer: "office",
  bureaucrat: "office",
  auditor: "office",
  negotiator: "office",
  scout: "field",
  cutpurse: "field",
  lamplighter: "field",
  huntsman: "field",
  occultist: "field",
  medic: "support",
  physician: "support",
  alchemist: "support",
  union: "support",
};
const COAT = { heavy: "#6d6a5c", office: "#4a525c", field: "#586048", support: "#8b8f80" };
const TRAITPIN = {
  dark: "#4a4f8a",
  panic: "#d8c24a",
  tough: "#9a9a9a",
  steady: "#5a9ac8",
  lucky: "#4fb06a",
  frugal: "#d9a22a",
  silver: "#d8d8e2",
  nimble: "#6ac8b8",
  sharp: "#e0703a",
  opportunist: "#b86aaa",
};
function fig(w) {
  const rc = ROLES[w.role].c,
    sc = w.st >= 7,
    id = w.id || 0,
    A = FIGARCH[w.role] || "plain",
    heavy = A === "heavy",
    ink = "#1c211e";
  const coat = COAT[A] || "#77796d",
    skin = SKIN[id % SKIN.length],
    hair = HAIR[(id * 3 + 1) % HAIR.length];
  const lvl = w.level || levelFromXp(w.xp || 0);
  const fr = w.hp / w.max,
    cl =
      (fr <= 0.3 ? "sl2 " : fr <= 0.6 ? "sl1 " : "") + (w.st >= 9 ? "sh2" : w.st >= 6 ? "sh1" : "");
  let h = `<svg class="${cl}" viewBox="0 0 40 56" aria-hidden="true"><g class="breath" style="animation-delay:-${((id * 0.73) % 2.8).toFixed(2)}s">`;
  h += `<ellipse cx="20" cy="54.6" rx="${heavy ? 13 : 11}" ry="2.1" fill="#000" opacity=".28"/>`;
  if (A === "field")
    h += `<path d="M10 25l-3 25 6-3 7 4 7-4 6 3-3-25z" fill="#33382a" stroke="${ink}" stroke-width=".8"/>`;
  if (A === "office")
    h += `<path d="M11 38l-2 15h22l-2-15z" fill="#3b424b" stroke="${ink}" stroke-width=".8"/><path d="M20 40v13" stroke="${ink}" stroke-width=".6"/>`;
  const lx = heavy ? [13.5, 26.5] : [14, 26],
    lw = heavy ? 5.2 : 4;
  h += `<path d="M${lx[0]} 44v7M${lx[1]} 44v7" stroke="#2b2f2c" stroke-width="${lw}"/><path d="M${lx[0] - 3} 52.4q0-2 2.4-2h${lw + 0.2}q2.4 0 2.4 2v1.4h-${lw + 5}zM${lx[1] - 3} 52.4q0-2 2.4-2h${lw + 0.2}q2.4 0 2.4 2v1.4h-${lw + 5}z" fill="#3a2a1e" stroke="${ink}" stroke-width=".7"/>`;
  if (heavy)
    h += `<path d="M4 27l5-3 22 0 5 3-3 13-4 1-1-6v10H11V35l-1 6-4-1z" fill="${coat}" stroke="${ink}" stroke-width=".9" stroke-linejoin="round"/><circle cx="5" cy="40.5" r="2.6" fill="${skin}" stroke="${ink}" stroke-width=".7"/><circle cx="35" cy="40.5" r="2.6" fill="${skin}" stroke="${ink}" stroke-width=".7"/>`;
  else
    h += `<rect x="10" y="23" width="20" height="22" rx="3" fill="${coat}" stroke="${ink}" stroke-width=".9"/><path d="M10 27l-4 9 4 2M30 27l4 9-4 2" fill="${coat}" stroke="${ink}" stroke-width="1"/><circle cx="6.4" cy="36.6" r="1.8" fill="${skin}"/><circle cx="33.6" cy="36.6" r="1.8" fill="${skin}"/>`;
  h += `<path d="M${heavy ? 24 : 23} 24h5q3 0 3 3v${heavy ? 14 : 18}h-${heavy ? 8 : 6}z" fill="#000" opacity=".15"/><path d="M12 25.5h5" stroke="#fff" stroke-width="1" opacity=".22" stroke-linecap="round"/>`;
  h += `<rect x="17" y="21" width="6" height="4.5" fill="${skin}"/><path d="M17 21h6v1.6q-3 1.6-6 0z" fill="#000" opacity=".16"/>`;
  if (A !== "support")
    h += `<path d="M14.5 23.4l5.5 5.4 5.5-5.4" fill="none" stroke="${rc}" stroke-width="1.7" stroke-linejoin="round"/>`;
  if (heavy || A === "field")
    h += `<rect x="10" y="40" width="20" height="2.6" fill="#2a2f2c"/><rect x="18.4" y="39.8" width="3.2" height="3" rx=".5" fill="#c9a24a" stroke="${ink}" stroke-width=".4"/>`;
  h += `<circle cx="20" cy="15" r="9" fill="${skin}" stroke="${ink}" stroke-width=".8"/><circle cx="11.2" cy="15.5" r="1.7" fill="${skin}" stroke="${ink}" stroke-width=".5"/><circle cx="28.8" cy="15.5" r="1.7" fill="${skin}" stroke="${ink}" stroke-width=".5"/><path d="M25.5 7.6a9 9 0 0 1 0 14.2q4.5-6.6 0-14.2z" fill="#000" opacity=".14"/>`;
  h += `<path d="M11.2 12q1-8.6 8.8-8.6t8.8 8.6q-3-4.2-8.8-4.2t-8.8 4.2z" fill="${hair}" stroke="${ink}" stroke-width=".5"/>`;
  h += sc
    ? `<circle cx="16.5" cy="14" r="2.6" fill="#fff"/><circle cx="23.5" cy="14" r="2.6" fill="#fff"/><circle cx="16.5" cy="14" r="1" fill="#000"/><circle cx="23.5" cy="14" r="1" fill="#000"/><path d="M16 20q4-3 8 0" stroke="#000" fill="none"/>`
    : `<circle cx="17" cy="14" r="1.3" fill="#222"/><circle cx="23" cy="14" r="1.3" fill="#222"/><path d="M17 19h6" stroke="#222"/>`;
  for (let i = 0; i < (w.cand ? 0 : S.sacks); i++)
    h += `<circle cx="7" cy="${44 - i * 9}" r="5" fill="#a98a55" stroke="#6b4f26"/><path d="M5 ${40 - i * 9}h4" stroke="#6b4f26"/>`;

  if (w.role == "hauler")
    h += `<circle cx="32" cy="31" r="8" fill="#a98a55" stroke="#6b4f26" stroke-width=".9"/><path d="M28 24q4 3 8 0" fill="none" stroke="#6b4f26"/><path d="M11 8.5q9-7 18 0v2.6H11z" fill="#6b4f26" stroke="${ink}" stroke-width=".7"/><path d="M12 9.5q8-4 16 0" stroke="#c9a56a" stroke-width=".9" fill="none" opacity=".7"/>`;
  if (w.role == "scout")
    h += `<path d="M10 17q-1.6-14 10-14t10 14q-3-7.4-10-7.4T10 17z" fill="#33382a" stroke="${ink}" stroke-width=".8"/><circle cx="16.5" cy="14" r="3" fill="none" stroke="#4b4b43" stroke-width="1.2"/><circle cx="23.5" cy="14" r="3" fill="none" stroke="#4b4b43" stroke-width="1.2"/><path d="M19.5 14h1" stroke="#4b4b43"/><path d="M31 25l6 15" stroke="#8a6a3b" stroke-width="1.6"/>`;
  if (w.role === "brawler")
    h += `<path d="M11 25q2-3 5-2l4 3 4-3q4-1 5 2l-2 17H13z" fill="#e6dfd0" stroke="#777064" stroke-width=".8"/><path d="M16 24l4 3 4-3M13 41h14" stroke="#a49b89" stroke-width="1" fill="none"/><path d="M10.4 9.4h19.2v2.8H10.4z" fill="${rc}" stroke="${ink}" stroke-width=".6"/>`;
  if (w.role === "headsman")
    h += `<path d="M9.6 17q-1.4-14.4 10.4-14.4T30.4 17q-3.4-7.6-10.4-7.6T9.6 17z" fill="#1d1d20" stroke="${ink}" stroke-width=".8"/><path d="M34 21l2 26" stroke="#5a4636" stroke-width="2"/><path d="M34 21q6 1 5.6 8l-5.6-1.6z" fill="#9aa2a6" stroke="${ink}" stroke-width=".8"/>`;
  if (w.role === "smith")
    h += `<path d="M12 26h16l-1.4 18H13.4z" fill="#6b4a2f" stroke="${ink}" stroke-width=".8"/><path d="M33 29v12" stroke="#5a4636" stroke-width="2"/><rect x="29.4" y="26" width="7.6" height="4.6" rx=".8" fill="#8a9094" stroke="${ink}" stroke-width=".8"/>`;
  if (w.role === "cutpurse")
    h += `<path d="M10.4 9.6q9.6-6.4 19.2 0l2 2.2H8.4z" fill="#2e3033" stroke="${ink}" stroke-width=".8"/><path d="M30 34h7v3h-2v5h-3v-5h-2z" fill="#343638" stroke="#17191a" stroke-width=".8"/><path d="M31 33h5v2h-5z" fill="#777"/>`;
  if (w.role === "lamplighter")
    h += `<rect x="13" y="1" width="14" height="7" rx="1" fill="#2b2f2c" stroke="${ink}" stroke-width=".7"/><rect x="9.6" y="7.6" width="20.8" height="2.4" rx="1" fill="#2b2f2c" stroke="${ink}" stroke-width=".7"/><path d="M13 6h14" stroke="${rc}" stroke-width="1.4"/><path d="M35 22v24" stroke="#5a4636" stroke-width="1.6"/><rect x="32.4" y="19" width="5.2" height="6.4" rx="1" fill="#ffd36b" stroke="${ink}" stroke-width=".8"/>`;
  if (w.role === "huntsman")
    h += `<ellipse cx="20" cy="9.4" rx="14" ry="3" fill="#5a4a2f" stroke="${ink}" stroke-width=".8"/><path d="M12.4 9q7.6-9 15.2 0z" fill="#5a4a2f" stroke="${ink}" stroke-width=".8"/><path d="M26 6l5-4" stroke="#7a8a4a" stroke-width="1.6"/><path d="M33 22q6 14 0 28" fill="none" stroke="#6b4a2f" stroke-width="1.6"/><path d="M33 22v28" stroke="#d8d2be" stroke-width=".5"/>`;
  if (w.role === "occultist")
    h += `<path d="M9 18q-1.8-15.6 11-15.6T31 18l-4-4q-7-6-14 0z" fill="#3a2250" stroke="${ink}" stroke-width=".8"/><path d="M17 32l3-4 3 4-3 4z" fill="none" stroke="#b890e0" stroke-width="1.1"/><circle cx="20" cy="32" r=".9" fill="#b890e0"/>`;
  if (w.role === "alchemist")
    h += `<path d="M12 25h16l-1.6 19H13.6z" fill="#d8dcc8" stroke="#6f7566" stroke-width=".8"/><path d="M31 35h4l-1 3 3 5h-9l3-5z" fill="#3a8a5a" stroke="${ink}" stroke-width=".8"/><path d="M29 28q3-1 4 2" stroke="#d8dcc8" stroke-width="1.4" fill="none"/><path d="M11 12.5h18" stroke="#3a3a3a" stroke-width="1.4" opacity=".8"/>`;
  if (w.role === "union")
    h += `<path d="M10.6 9.6q9.4-8.4 18.8 0v2.4H10.6z" fill="#d9a82a" stroke="${ink}" stroke-width=".8"/><path d="M10 27l20 11" stroke="${rc}" stroke-width="3.4"/><path d="M10 27l20 11" stroke="#fff" stroke-width=".6" stroke-dasharray="2 2" opacity=".6"/>`;
  if (w.role === "medic" || w.role === "physician") {
    const clinical = w.role === "physician" || (w.id || 0) % 2 === 0;
    if (clinical)
      h += `<path d="M12 24l8 5 8-5 3 19H9z" fill="#e8e5d8" stroke="#77796d" stroke-width=".8"/><path d="M17 27l3 4 3-4M20 31v10M16 35h8" stroke="#a8403a" stroke-width="1.5" fill="none"/><path d="M13 25l-2 5 4 2M27 25l2 5-4 2" fill="#e8e5d8" stroke="#77796d" stroke-width=".7"/><path d="M12 10q8-7 16 0l-2 3H14z" fill="#e8e5d8" stroke="#77796d" stroke-width=".8"/><path d="M20 8v4M18 10h4" stroke="#a8403a" stroke-width="1.4"/>`;
    else h += `<path d="M20 28v8M16 32h8" stroke="#fff" stroke-width="3"/>`;
  }

  if (["accountant", "clerk", "lawyer", "negotiator", "bureaucrat", "auditor"].includes(w.role))
    h += `<path d="M14 24l6 7 6-7-3-2h-6z" fill="#e8e2d3" stroke="${ink}" stroke-width=".5"/><path d="M19 29h2l1 10-2 2-2-2z" fill="#8d3430"/><rect x="24" y="34" width="4" height="6" rx=".5" fill="#d7c89c" stroke="#6e624b" stroke-width=".5"/><path d="M13 24l7 9 7-9" fill="none" stroke="${rc}" stroke-width=".9"/>`;
  if (w.role === "lawyer")
    h += `<rect x="29" y="35" width="8" height="6.4" rx="1" fill="#4a3a2a" stroke="${ink}" stroke-width=".8"/><path d="M31.6 35v-1.6h2.8V35" fill="none" stroke="${ink}" stroke-width=".8"/>`;
  if (w.role === "auditor")
    h += `<circle cx="34" cy="33" r="3" fill="#cfe3e6" fill-opacity=".5" stroke="${ink}" stroke-width=".9"/><path d="M36.2 35.2l3 3.6" stroke="${ink}" stroke-width="1.3"/>`;
  if (w.name === "Gary")
    h += `<path d="M11 8q9-8 18 0v3H11z" fill="#6c4930" stroke="#35291f"/><path d="M24 10h13" stroke="#6c4930" stroke-width="2"/>`;
  if (w.name === "Brenda")
    h += `<circle cx="29" cy="8" r="4" fill="#6a4630"/><circle cx="17" cy="14" r="3" fill="none" stroke="#493a2d"/><circle cx="24" cy="14" r="3" fill="none" stroke="#493a2d"/><path d="M20 14h1" stroke="#493a2d"/>`;
  if (w.name === "Mortimer")
    h += `<circle cx="16.5" cy="14" r="3.2" fill="none" stroke="#51483d" stroke-width="1"/><circle cx="23.5" cy="14" r="3.2" fill="none" stroke="#51483d" stroke-width="1"/><path d="M19.7 14h.6M18 22l2 3 2-3" stroke="#51483d" fill="none"/>`;
  if (w.name === "Dolores")
    h += `<path d="M11 8q-5-6-7 0 4 5 7 0M11 8q5-6 7 0-4 5-7 0" fill="#a84e55" stroke="#6c2934"/><circle cx="11" cy="8" r="1.5" fill="#e6c27a"/>`;
  if (w.name === "Ned")
    h += `<path d="M3 31l8-8 2 2-8 8 2 2-3 3-4-4z" fill="#92999a" stroke="#454b4d"/><path d="M3 31l-2-2 4-4 2 2" fill="none" stroke="#454b4d"/>`;
  if (w.name === "Philippa")
    h += `<path d="M12 25q8 5 16 0l-2 7q-6 3-12 0z" fill="#7b566e" stroke="#493447"/><path d="M18 29l3 2 3-2" stroke="#d7b6c8" fill="none"/>`;
  if (w.name === "Stan")
    h += `<path d="M10 10q10-8 20 0l2 3H9z" fill="#5a5145" stroke="#302c26"/><path d="M9 13h23" stroke="#302c26" stroke-width="1.5"/>`;
  if (w.name === "Ottoline")
    h += `<circle cx="16.5" cy="14" r="3.2" fill="none" stroke="#6e777c" stroke-width="1.2"/><circle cx="23.5" cy="14" r="3.2" fill="none" stroke="#6e777c" stroke-width="1.2"/><path d="M19.7 14h.6M30 29h8v12h-8z" fill="#a58b5c" stroke="#5d4c32"/><path d="M32 33h4M32 36h4" stroke="#5d4c32"/>`;
  if (w.name === "Cuthbert")
    h += `<rect x="30" y="34" width="8" height="7" rx="1" fill="#e8dfcb" stroke="#665b4b"/><path d="M38 35q4 0 2 4h-2M32 32q-2-3 0-5M35 32q-1-3 1-5" fill="none" stroke="#8d8170" stroke-width="1"/>`;
  if (w.name === "Wilma")
    h += `<rect x="1" y="31" width="8" height="13" rx="2" fill="#718b79" stroke="#344b3b"/><path d="M3 31v-3h4v3M3 35h4M3 39h4" stroke="#344b3b" fill="none"/>`;

  for (let k = 0; k < Math.min(3, Math.floor(lvl / 3)); k++)
    h += `<path d="M11.8 ${38.4 - k * 2.5}l2.4 1.7 2.4-1.7" stroke="#e0b84a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  if (lvl >= 10)
    h += `<rect x="8.6" y="24" width="5.4" height="2.2" rx=".6" fill="#e0b84a" stroke="${ink}" stroke-width=".4"/><rect x="26" y="24" width="5.4" height="2.2" rx=".6" fill="#e0b84a" stroke="${ink}" stroke-width=".4"/><path d="M15 31.4l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#e0b84a" stroke="${ink}" stroke-width=".3"/>`;
  if (w.k && TRAITPIN[w.k])
    h += `<circle cx="26.2" cy="29.6" r="1.8" fill="${TRAITPIN[w.k]}" stroke="${ink}" stroke-width=".6"/><circle cx="25.6" cy="29" r=".5" fill="#fff" opacity=".7"/>`;
  if (w.inj > 0)
    h += `<path d="M10 26l15 12" stroke="#e8e0cc" stroke-width="3.2"/><path d="M10 26l15 12" stroke="#a8403a" stroke-width=".6" stroke-dasharray="1.5 2.5"/>`;
  const f = w.hp / w.max;
  if (f <= 0.3) h += `<circle cx="20" cy="15" r="9" fill="#7a9a7a" opacity=".3"/>`;
  if (w.st >= 4)
    h += `<path d="M14.5 17.5q2.5 1.6 5 0M20.5 17.5q2.5 1.6 5 0" stroke="#5a3a5a" stroke-width="1.3" fill="none" opacity=".75"/>`;
  if (w.st >= 7)
    h += `<path d="M31 9q2 3 0 5M9 10q-2 3 0 5" stroke="#8fc4e8" stroke-width="1.8" fill="none"/>`;
  if (w.st >= 9)
    h += `<path d="M12 9l3 3 3-5 3 5 3-5 3 5 2-3" stroke="#222" stroke-width="1.5" fill="none"/>`;
  if (f <= 0.7)
    h += `<path d="M22 8l3 6" stroke="#9b1c1c" stroke-width="2.2"/><circle cx="24.5" cy="20" r="1.4" fill="#9b1c1c"/>`;
  if (f <= 0.5)
    h += `<path d="M11 24l4 3-2 3M25 31l3 5" stroke="#8b1515" stroke-width="2.4" fill="none"/><path d="M14 6.5h12v4H14z" fill="#e8e0cc"/><path d="M18 6.5l1 4M23 6.5l-1 4" stroke="#9b1c1c" stroke-width="1.3"/>`;
  if (f <= 0.3)
    h += `<circle cx="16.5" cy="14" r="3.4" fill="#5a2a5a" opacity=".6"/><path d="M15 41l3 3-1 4M23 37l2 6M27 21q1 5-1 7" stroke="#8b1515" stroke-width="2.4" fill="none"/>`;
  return h + "</g></svg>";
}

function slipForecast(w) {
  const r = w.role;
  if (r === "lamplighter" || r === "occultist")
    return "Likely to burn extra oil fiddling with the wick.";
  if (r === "accountant" || r === "bureaucrat")
    return "Likely to stop and audit the crates, raising danger and spreading stress.";
  if (r === "scout" || r === "cutpurse")
    return "Likely to bolt ahead without checking the ceiling.";
  if (r === "brawler" || r === "headsman")
    return "Likely to ruin a talk or sneak attempt by swinging at shadows.";
  if (r === "medic" || r === "physician") return "Likely to over-prescribe and burn supplies.";
  if (r === "union" || r === "lawyer")
    return "Likely to declare a recess and lock out their combat ability.";
  return "Likely to lose composure at a bad moment.";
}
const panicState = w =>
  w.st >= 10
    ? "Breaking point"
    : w.st >= 7
      ? "Slip risk"
      : w.st >= 5
        ? "Uneasy"
        : w.st >= 3
          ? "Mildly concerned"
          : "Composed";
function specNames(w) {
  return (w.specs || []).map(id => {
    const l = ROLE_SPECIALITIES[w.role] || [];
    const f = l.find(x => x.id === id);
    return f ? f.name : id;
  });
}
function dossier(w) {
  const cap = (ROLES[w.role].cap || 0) + (S.sacks || 0) + (hasSpec(w, "pack_mule") ? 2 : 0);
  const sp = specNames(w);
  const note = performance(w)[0];
  return `<small class="dos"><b>Personality:</b> ${esc(pdProfileText(w))}</small><small class="dos"><b>Morale:</b> ${pdMood(w)} · ${w.morale == null ? 70 : w.morale}/100</small>${w.promoted ? '<small class="dos"><b>Appointment:</b> Senior staff</small>' : ""}${w.loyalty ? '<small class="dos"><b>Standing:</b> Company loyalist</small>' : ""}<small class="dos"><b>State:</b> ${panicState(w)} (stress ${w.st}/10)</small><small class="dos"><b>Loadout:</b> carries ${cap} crate${cap === 1 ? "" : "s"}${sp.length ? " · " + esc(sp.join(", ")) : " · no specialities yet"}</small><small class="dos"><b>Record:</b> ${w.trips || 0} trip${(w.trips || 0) === 1 ? "" : "s"} · ${w.earn || 0}g earned · deepest ${w.best || 0}</small><small class="dos"><i>Clerk's note: ${esc(note)}</i></small>`;
}
function statusTag(w, sel) {
  if (clinicHas(w.id)) return "Recovering at Village Clinic";
  if (w.st >= 10) return "Refuses stairs";
  if (w.st >= 7) return "Filing grievances";
  if (w.hp / w.max <= 0.34) return "Provisionally alive";
  if (w.inj) return "Liability, duly filed";
  if (w.st >= 5) return "Over-caffeinated";
  if (w.pendingSpecs && w.pendingSpecs.length) return "Awaiting promotion paperwork";
  if (sel) return "Cleared for descent";
  return "Adequately employed";
}
const isAvail = w => w.st < 10 && !w.assignment && w.restDay !== S.day;
const faceOf = w => fig(w).replace('viewBox="0 0 40 56"', 'viewBox="9 1 22 23"');
function opsCard(w) {
  const sel = S.sel.includes(w.id),
    av = isAvail(w),
    lvl = w.level || levelFromXp(w.xp || 0),
    rc = ROLES[w.role].c;
  const ico = `${w.pendingSpecs && w.pendingSpecs.length ? '<span title="Speciality ready" style="color:var(--gold)">★</span>' : ""}${w.inj ? '<span title="Permanent injury" style="color:var(--blood)">✚</span>' : ""}${w.st >= 7 ? '<span title="Slip risk" style="color:var(--blood)">⚠</span>' : ""}`;
  return `<div class="opc crew-record-link ${sel ? "sel" : ""} ${av ? "" : "off"}" style="--rc:${rc}" data-action="inspect-crew" data-id="${w.id}" role="button" tabindex="0" aria-label="Open personnel file for ${esc(w.name)}">
  <div class="opc-top"><div class="opc-face">${faceOf(w)}</div><div class="opc-id"><b>${esc(w.name)} <span class="opc-i">${ico}</span></b><small>${esc(w.role)} · Lv.${lvl}</small><div class="opc-t">${esc(statusTag(w, sel))}</div></div></div>
  <div class="opc-meters">
   <div class="opc-meter"><span><b>${w.hp}/${w.max}</b><small>Condition</small></span><div class="bar"><i style="width:${(Math.max(0, w.hp) / w.max) * 100}%;background:var(--blood)"></i></div></div>
   <div class="opc-meter"><span><b>${w.st}/10</b><small>Stress</small></span><div class="bar"><i style="width:${Math.min(100, w.st * 10)}%;background:#8a6ab8"></i></div></div>
  </div>
 </div>`;
}
function card(w, cls, fn, full) {
  const rDlg = ROLE_DLG[w.role];
  const lvl = w.level || levelFromXp(w.xp || 0);
  const nextXp = nextLevelXp(lvl);
  const pend =
    w.pendingSpecs && w.pendingSpecs.length
      ? `<span class="stamp" style="color:var(--gold);border-color:var(--gold)">SPEC READY</span>`
      : "";
  const rc = ROLES[w.role].c;
  const body = `${w.hurt ? `<span class="fl">−${w.hurt}</span>` : ""}<div class="pbd" style="--rc:${rc}">${fig(w)}</div><b>${esc(w.name)}</b><small class="rl"><span style="color:${rc};font-weight:700">${esc(w.role)}</span> · <span style="color:var(--gold)">Lv.${lvl}${lvl >= 10 ? " Vet" : ""}</span></small><div class="stamps">${pend}${w.hp / w.max <= 0.34 ? '<span class="stamp">PROVISIONALLY ALIVE</span>' : ""}${cls.includes("sel") ? '<span class="stamp" style="color:var(--gold);border-color:var(--gold)">ASSIGNED</span>' : ""}${w.inj ? '<span class="stamp">LIABILITY</span>' : ""}${w.st >= 10 && !S.trip ? '<span class="stamp">MAX STRESS · WON\'T DEPLOY</span>' : ""}</div><div class="bar" title="HP"><i style="width:${(w.hp / w.max) * 100}%;background:var(--blood)"></i></div><div class="bar" title="Stress"><i style="width:${Math.min(100, w.st * 10)}%;background:#8a6ab8"></i></div><small>${w.hp}/${w.max} · stress ${w.st}/10${w.inj ? " · injured x" + w.inj : ""}</small><div class="meta"><small>${esc(ROLES[w.role].d)}</small><small>XP ${w.xp || 0}${lvl < 10 ? "/" + nextXp : " (MAX)"}</small>${rDlg ? `<small style="color:var(--moss)">Talk: ${esc(rDlg.domain)}</small>` : ""}${w.k && TRAITS[w.k] ? `<small>Trait: <span class="trait-name">${esc(TRAITS[w.k].n)}</span> · ${esc(KD[w.k])}</small>` : ""}<small>Personality: ${esc(pdProfileShort(w))}</small><small class="qk"><i>${esc(w.q)}</i></small>${full ? dossier(w) : ""}</div>`;
  return fn
    ? `<div class="person"><button class="w ${cls}" style="border-top:5px solid ${ROLES[w.role].c}" data-action="crew-toggle" data-id="${w.id}">${body}</button><button class="b filebtn" data-action="inspect-crew" data-id="${w.id}">Personnel file</button></div>`
    : `<button class="w ${cls}" style="border-top:5px solid ${ROLES[w.role].c}">${body}</button>`;
}

function performance(w) {
  const trips = w.trips || 0,
    earned = w.earn || 0,
    deep = w.best || 0,
    inj = w.injuries || 0,
    sab = w.sabotages || 0,
    inc = w.incidents || 0;
  const notes = [];
  if (trips >= 10)
    notes.push(
      "Long-serving employee. Has repeatedly returned from the hole, a habit the company has elected not to discourage.",
    );
  else if (trips >= 3)
    notes.push("Established field experience. Knows which end of the lantern is dangerous.");
  else if (trips === 0)
    notes.push(
      "No completed expeditions on record. Performance review pending, despite the absence of performance to review.",
    );
  if (earned >= 150) notes.push("Strong revenue contribution. Finance has taken an interest.");
  if (deep >= 10) notes.push("Demonstrated willingness to work at considerable depth.");
  if (inj >= 3)
    notes.push(
      "Frequent workplace injuries. Safety has been informed and has opened a file. The file is considered progress.",
    );
  if (w.inj) notes.push("Currently carries a permanent injury record.");
  if (sab >= 1)
    notes.push(
      `Flagged for ${sab} expedition sabotage incident${sab > 1 ? "s" : ""}. Retained solely due to staffing shortages.`,
    );
  else if (inc >= 2)
    notes.push(
      "Exhibits stress-induced irregularities under pressure. HR describes these as “opportunities for personal development”.",
    );
  if (!notes.length)
    notes.push(
      "Insufficient data for a meaningful assessment. Management has issued one anyway, in accordance with the policy on visible management activity.",
    );
  return notes;
}

function inspect(id) {
  S.inspect = id;
  sfx("panelOpen");
  render();
}

function personnel() {
  const w = S.crew.find(x => x.id === S.inspect);
  if (!w) return "";
  const h = (w.history || []).slice(-5).reverse(),
    notes = performance(w),
    rDlg = ROLE_DLG[w.role];
  const lvl = w.level || levelFromXp(w.xp || 0),
    nextXp = nextLevelXp(lvl);
  const specs = w.specs || [],
    pending = w.pendingSpecs || [],
    bio = w.bio || [];
  const canRetire = lvl >= 5 && S.gold >= 12 && (S.r19Forms || 0) >= 3;
  const animFig = `<svg viewBox="0 0 40 56" role="img" aria-label="${esc(w.name)} portrait"><g class="pidle${w.st >= 6 ? " pj" : ""}"><g class="${w.hp / w.max <= 0.45 ? "slp" : ""}">${fig(w).replace(/<svg[^>]*>|<\/svg>/g, "")}</g></g></svg>`;
  const specHtml = specs.length
    ? specs
        .map(sid => {
          const so =
            specsForRole(w.role).find(x => x.id === sid) ||
            DEFAULT_SPECS.concat(ADV_SPECS).find(x => x.id === sid);
          return so
            ? `<p style="margin:3px 0"><b class="skill-name">${esc(so.name)}:</b> ${esc(so.desc)}</p>`
            : "";
        })
        .join("")
    : "<p>None chosen yet (unlocks at Level 3 and Level 7" +
      (S.charter ? "; Charter speciality at Level 10" : "") +
      ").</p>";
  const pendingHtml = pending
    .map(p => {
      const pool = p.slot === 3 ? ADV_SPECS : specsForRole(w.role);
      return `<div class="spec-box"><b>${p.slot === 3 ? "Select Charter Speciality (Veteran, Slot 3)" : "Select Level " + p.level + " Speciality (Slot " + p.slot + ")"}</b><div class="spec-choices">${pool.map(s => `<button class="b spec-btn" data-action="choose-speciality" data-id="${w.id}" data-slot="${p.slot}" data-value="${s.id}"><span class="skill-name">${esc(s.name)}</span><small>${esc(s.desc)}</small></button>`).join("")}</div></div>`;
    })
    .join("");
  return `<div class="personnel personnel-modal"><div class="personnel-top"><div class="personnel-portrait" style="border-top:5px solid ${ROLES[w.role].c}">${animFig}<b>${esc(w.name)}</b><small>Level ${lvl}${lvl >= 10 ? " · Veteran" : ""} · ${w.xp || 0}${lvl < 10 ? "/" + nextXp : " (Max)"} XP</small>${w.hp / w.max <= 0.34 ? '<span class="stamp">PROVISIONALLY ALIVE</span>' : ""}${S.sel.includes(w.id) ? '<span class="stamp" style="color:var(--gold);border-color:var(--gold)">ASSIGNED</span>' : ""}${w.inj ? '<span class="stamp">LIABILITY</span>' : ""}<div class="bar" title="HP"><i style="width:${(w.hp / w.max) * 100}%;background:var(--blood)"></i></div><div class="bar" title="Stress"><i style="width:${Math.min(100, w.st * 10)}%;background:#8a6ab8"></i></div><small>HP ${w.hp}/${w.max} · Stress ${w.st}/10</small></div><div class="personnel-summary"><p><b>${esc(w.role)}</b> · ${esc(ROLES[w.role].d)}${rDlg ? `<br><small>Negotiation specialty: ${esc(rDlg.domain)}</small>` : ""}</p><p><i>“${esc(w.q)}”</i>${w.k && TRAITS[w.k] ? `<br><small>Trait: <span class="trait-name">${esc(TRAITS[w.k].n)}</span> · ${esc(KD[w.k])}</small>` : ""}</p><p><b>Personality:</b> ${esc(pdProfileText(w))}</p><h3>Service record</h3><table><tr><td>Level / XP</td><td>Lv.${lvl} (${w.xp || 0} XP)</td></tr><tr><td>Expeditions completed</td><td>${w.trips || 0}</td></tr><tr><td>Company earnings credited</td><td>${w.earn || 0}g</td></tr><tr><td>Deepest descent</td><td>${w.best || 0}</td></tr><tr><td>Injuries sustained</td><td>${w.injuries || 0}</td></tr><tr><td>Permanent injuries</td><td>${w.inj || 0}</td></tr><tr><td>Stress slips / Sabotage incidents</td><td>${w.incidents || 0} / ${w.sabotages || 0}</td></tr><tr><td>Current condition</td><td>${w.hp}/${w.max} HP · ${w.st}/10 stress</td></tr><tr><td>Morale</td><td>${pdMood(w)} · ${w.morale == null ? 70 : w.morale}/100</td></tr><tr><td>Management standing</td><td>${esc(pdManagementStatus(w))}</td></tr><tr><td>Current assignment</td><td>${clinicHas(w.id) ? "Village Clinic" : S.sel.includes(w.id) ? "Selected for expedition" : w.assignment ? PD_DUTIES[w.assignment]?.[0] || w.assignment : "Available"}</td></tr></table></div></div>${pendingHtml}<h3>Specialities</h3><div class="box">${specHtml}</div><h3>Personal history</h3><div class="box">${bio.length ? bio.map(b => `<p style="margin:3px 0">• ${esc(b)}</p>`).join("") : "<p>No personal notes recorded yet.</p>"}</div><h3>Expedition scars &amp; memories</h3><div class="box">${(() => {
    const m = pdExpeditionMemory(w),
      labels = [];
    if (w.hardened) labels.push("Hardened");
    if (w.deepVeteran) labels.push("Deep Veteran");
    return (
      "<p><b>" +
      labels.join(" · ") +
      "</b></p><p>" +
      m.returns +
      " successful returns · " +
      m.failed +
      " failed descents · " +
      m.closeCalls +
      " close calls · " +
      m.injuries +
      " lasting injuries · " +
      m.losses +
      " colleagues lost</p>" +
      (m.memories.length
        ? m.memories
            .slice()
            .reverse()
            .map(
              x =>
                '<p class="pd-history"><b>Day ' +
                x.day +
                " · Depth " +
                x.depth +
                "</b> · " +
                esc(x.text) +
                "</p>",
            )
            .join("")
        : "<p>No lasting expedition memories yet.</p>")
    );
  })()}</div><h3>Recent expedition history</h3>${h.length ? `<table>${h.map(x => `<tr><td>Day ${x.day}: depth ${x.depth}, ${x.crates} crates</td><td>+${x.earned}g</td></tr>`).join("")}</table>` : "<p>No completed expeditions recorded.</p>"}<h3>Management assessment</h3>${notes.map(n => `<p class="assessment">${esc(n)}</p>`).join("")}${lvl >= 5 ? `<div class="row" style="justify-content:flex-start"><button class="b" data-action="retire-crew" data-id="${w.id}" ${canRetire ? "" : "disabled"}><b>Retire to Headquarters</b><small>12g + 3 Form R-19 (you have ${S.r19Forms || 0})</small></button></div>` : ""}</div>`;
}
