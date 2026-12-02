function pickSpeaker(P, prefRoles) {
  if (!P || !P.length) return null;
  for (const r of prefRoles) {
    const f = P.find(w => w.role === r);
    if (f) return f;
  }
  const sil = P.find(w => w.k === "silver");
  if (sil) return sil;
  return P[0];
}

function startDialogue(id) {
  ensureRep();
  const def = NEGOTIATIONS[id];
  if (!def) return;
  const P = party();
  const sp = def.speakerHint(P);
  S.trip.dlg = { id, speakerId: sp ? sp.id : null };
  sfx("talkOpen");
  render();
}

function evalDlgOption(opt, P, sp) {
  ensureRep();
  let risk = opt.baseRisk;
  const tags = [];
  if (S.trip && S.trip.intel) {
    risk -= 0.1;
    tags.push({ t: "Intelligence: −10% risk", cls: "adv" });
  }
  const matchedRoles = P.filter(w => opt.roles && opt.roles.includes(w.role));
  if (matchedRoles.length) {
    const best = matchedRoles[0];
    const info = ROLE_DLG[best.role] || { label: best.role, bonus: 0.12 };
    risk -= info.bonus;
  }
  if (
    P.some(w => w.k === "silver") &&
    ((opt.traits && opt.traits.includes("silver")) || opt.key !== "C")
  ) {
    risk -= 0.07;
    tags.push({ t: "Silver Tongue: −7% risk", cls: "adv" });
  }
  if (P.some(w => hasSpec(w, "mandatory_reconsideration"))) {
    risk -= 0.1;
    tags.push({ t: "Mandatory Reconsideration: −10% risk", cls: "adv" });
  }
  if (P.some(w => hasSpec(w, "field_tactics")) || P.some(w => hasSpec(w, "trap_sense"))) {
    risk -= 0.05;
    tags.push({ t: "Speciality poise: −5% risk", cls: "adv" });
  }
  if ((S.retired || []).some(r => r.role === "bureaucrat")) {
    risk -= 0.06;
    tags.push({ t: "Retired Bureaucrat: −6% risk", cls: "adv" });
  }
  if (P.some(w => w.k === "panic") && opt.baseRisk >= 0.3) {
    risk += 0.06;
    tags.push({ t: "Nervy crew: +6% pressure", cls: "risk" });
  }
  if (P.some(w => w.k === "lucky")) {
    risk -= 0.04;
    tags.push({ t: "Fortunate: −4% risk", cls: "adv" });
  }
  if (S.items.some(x => x.n === "Agatha's hand mirror")) {
    risk -= 0.1;
    tags.push({ t: "Agatha's mirror: −10% risk", cls: "adv" });
  }
  if (opt.id === "B" && S.docs.includes("Access Document")) {
    risk -= 0.1;
    tags.push({ t: "Access Document: −10% risk", cls: "adv" });
  }
  if (opt.repKey) {
    const rv = S.rep[opt.repKey] || 0;
    if (rv !== 0) {
      risk -= rv * 0.03;
      const lbl = REP_META.find(m => m.k === opt.repKey).n;
      tags.push({
        t: `${lbl} (${rv > 0 ? "+" : ""}${rv}): ${rv > 0 ? "−" : "+"}${Math.abs(rv * 3)}% risk`,
        cls: rv > 0 ? "adv" : "risk",
      });
    }
  }
  const insightful = P.some(w => w.role === "scout" || w.role === "auditor" || w.k === "sharp");
  const tac = opt.tactic;
  if (tac) {
    const tm = P.find(w => (TACT_ROLES[tac] || []).includes(w.role) && !matchedRoles.includes(w));
    if (tm) {
      risk -= 0.07;
      tags.push({
        t: `${tm.name} (${tm.role}) suits ${TACT[tac].toLowerCase()}: −7% risk`,
        cls: "adv",
        show: 1,
      });
    }
    const tw = P.find(w => (TACT_TRAIT[tac] || []).includes(w.k));
    if (tw) {
      risk -= 0.04;
      tags.push({ t: `${TRAITS[tw.k].n}: −4% risk`, cls: "adv", show: 1 });
    }
    if (sp && sp.st >= 6 && ["persuade", "deceive", "insight"].includes(tac)) {
      risk += 0.05;
      tags.push({ t: "Frayed speaker: +5% risk", cls: "risk", show: 1 });
    }
    if (["intimidate", "physical"].includes(tac)) {
      const av = P.reduce((a, w) => a + w.hp / w.max, 0) / Math.max(1, P.length);
      if (av <= 0.45) {
        risk += 0.06;
        tags.push({ t: "Battered crew: +6% risk", cls: "risk", show: 1 });
      }
    }
    const nt = opt.nid && NPC_TEMPER[opt.nid];
    if (nt) {
      if (nt.like.includes(tac)) {
        risk -= 0.06;
        tags.push({ t: "They are receptive to this: −6% risk", cls: "adv", hid: 1 });
      }
      if (nt.dislike.includes(tac)) {
        const pen = insightful ? 0.03 : 0.06;
        risk += pen;
        tags.push({
          t: `They resent this approach: +${Math.round(pen * 100)}% risk`,
          cls: "risk",
          hid: 1,
        });
      }
    }
  }
  if (opt.forms && (S.r19Forms || 0) >= 1) {
    risk -= 0.12;
    tags.push({ t: "Form R-19 on hand: −12% risk", cls: "adv" });
  }
  {
    const did = S.trip && S.trip.dlg && S.trip.dlg.id;
    if (gS() >= 4 && (did === "rival_expedition" || did === "rival_foreman")) {
      risk -= 0.1;
      tags.push({ t: "Board Fellow: rivals hesitate (−10% risk)", cls: "adv" });
    }
  }
  const gCost = opt.costGold ? opt.costGold() : 0;
  const oCost = opt.costOil || 0;
  if (gCost > 0) tags.push({ t: `Costs 🪙 ${gCost}g`, cls: "gold" });
  if (oCost > 0) tags.push({ t: `Costs ${oCost} oil`, cls: "gold" });
  risk = Math.max(0.15, Math.min(0.92, risk + 0.1));
  const affordable = (!gCost || S.gold >= gCost) && (!oCost || S.trip.oil >= oCost);
  return { risk, tags, gCost, oCost, affordable, matchedRoles, insightful };
}
