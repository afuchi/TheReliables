/**
 * The player picks option `idx` in a negotiation (T.dlg). Steps:
 *   1. Look up the option and the speaker, and work out its cost and risk (evalDlgOption).
 *   2. Pay any gold/oil cost.
 *   3. Roll against the option's risk: at or above it = success ("ok"); from 52% of the risk up
 *      to the risk = partial ("part", if the option has one); anything lower = failure.
 *   4. Anti-exploit twist: the safest option can be "seen coming" and turned into a failure, more
 *      often if the player repeats it or the NPC remembers it.
 *   5. Apply the outcome pack: crates, gold, reputation, damage, stress, or combat.
 */
function resolveDialogue(idx) {
  const T = S.trip;
  if (!T || !T.dlg) return;
  const def = NEGOTIATIONS[T.dlg.id];
  const opt = def.options[idx];
  if (!opt) return;
  const P = party();
  const sp = P.find(w => w.id === T.dlg.speakerId) || P[0];
  const evInfo = evalDlgOption(opt, P, sp);
  if (T.intel > 0) T.intel--;
  if (!evInfo.affordable) return;

  if (evInfo.gCost) {
    S.gold -= evInfo.gCost;
    S.sp = (S.sp || 0) + evInfo.gCost;
    S.spent = 1;
  }
  if (evInfo.oCost) {
    T.oil = Math.max(0, T.oil - evInfo.oCost);
  }

  const roll = Math.random();
  let tier = "fail",
    pack = opt.fail;
  if (roll >= evInfo.risk) {
    tier = "ok";
    pack = opt.ok;
    sfx("talkOk");
  } else if (roll >= evInfo.risk * 0.52 && opt.part) {
    tier = "part";
    pack = opt.part;
    sfx("talkPart");
  } else {
    tier = "fail";
    pack = opt.fail;
    sfx(pack.clash ? "talkClash" : "talkFail");
  }

  {
    S.dlgLast = S.dlgLast || {};
    const risks = def.options.map(o => evalDlgOption(o, P, sp).risk),
      minR = Math.min(...risks),
      safest = evInfo.risk <= minR + 1e-9 && def.options.length > 1;
    const repeat = S.dlgLast[def.id] === opt.key,
      mem = def.npc && S.npcMem[def.npc] && S.npcMem[def.npc].lastOption === opt.key;
    const chance = safest
      ? Math.min(0.55, 0.22 + (repeat || mem ? 0.18 : 0) + (T.depth >= 4 ? 0.08 : 0))
      : 0;
    S.dlgLast[def.id] = opt.key;
    if (tier !== "fail" && Math.random() < chance) {
      tier = "fail";
      pack = Object.assign({}, opt.fail);
      pack.text =
        "They were braced for exactly that approach and take offence at being handled by the book. " +
        pack.text;
      pack.hp = Math.max(pack.hp || 0, 1);
      if (!pack.clash && Math.random() < 0.5) pack.clash = true;
      sfx(pack.clash ? "talkClash" : "talkFail");
    }
  }
  const notes = [];
  if (pack.crates) {
    if (pack.crates > 0) {
      const got = Math.min(pack.crates, cap() - T.crates);
      T.crates += got;
      notes.push(`+${got} crate${got === 1 ? "" : "s"}`);
    } else {
      const lost = Math.min(T.crates, Math.abs(pack.crates));
      T.crates -= lost;
      if (lost > 0) notes.push(`−${lost} crate${lost === 1 ? "" : "s"}`);
    }
  }
  if (pack.forms) {
    S.r19Forms = Math.max(0, (S.r19Forms || 0) + pack.forms);
    notes.push((pack.forms > 0 ? "+" : "") + pack.forms + " Form R-19");
  }
  if (pack.gold) {
    S.gold += pack.gold;
    S.total += pack.gold;
    notes.push(`+${pack.gold}g`);
  }
  if (pack.debtDelta) {
    S.debt = Math.max(50, S.debt + pack.debtDelta);
    notes.push(`Debt ${pack.debtDelta > 0 ? "+" : ""}${pack.debtDelta}g`);
  }
  if (pack.doc && !S.docs.includes(pack.doc)) {
    S.docs.push(pack.doc);
    notes.push(`Gained ${pack.doc}`);
  }
  if (pack.rep) {
    for (const [rk, rv] of Object.entries(pack.rep)) {
      modRep(rk, rv);
      const rm = REP_META.find(m => m.k === rk);
      if (rm) notes.push(`${rm.n} ${rv > 0 ? "+" : ""}${rv}`);
    }
  }
  if (pack.hp) {
    const v = pick(P);
    let dm = pack.hp;
    if (v.k === "tough" || hasSpec(v, "thick_skull")) dm = Math.max(1, dm - 1);
    v.hp -= dm;
    v.hurt = dm;
    T.hit = [v.id];
    T.bad = 1;
    sfx("hurt");
    notes.push(`${v.name} −${dm} HP`);
    if (v.hp <= 0) notes.push(kill(v));
  }
  if (pack.stress) {
    const extraPanic = P.some(w => w.k === "panic") ? 1 : 0;
    const stDelta = pack.stress + extraPanic;
    P.forEach(w => (w.st = Math.max(0, Math.min(10, w.st + stDelta - (w.k === "steady" ? 1 : 0)))));
    T.bad = 1;
    notes.push(`+${stDelta} stress`);
  }
  if (pack.intel) {
    T.intel = (T.intel || 0) + pack.intel;
    notes.push("Intelligence gained");
  }
  if (pack.ach) A(pack.ach);
  if (pack.pass) A("email");
  if (def.npc && pack.mem) {
    S.npcMem[def.npc] = { status: pack.mem, day: S.day, lastOption: opt.key };
  }
  if (sp) {
    sp.clutch = (sp.clutch || 0) + 1;
    pushBio(
      sp,
      `${tier === "ok" ? "Successfully negotiated" : tier === "part" ? "Reached a partial deal with" : "Had a tense negotiation with"} ${def.title} (${opt.label}).`,
    );
  }

  const tierLabel = tier === "ok" ? "Success" : tier === "part" ? "Partial Success" : "Failure";
  const resultKind =
    tier === "ok"
      ? "success"
      : tier === "part"
        ? "partial"
        : pack.hp
          ? "damage"
          : pack.clash
            ? "fight"
            : "failed";
  T.feedback = {
    kind: tier === "ok" ? "success" : tier === "part" ? "partial" : "failure",
    title:
      tier === "ok"
        ? "Agreement reached"
        : tier === "part"
          ? "Partial agreement"
          : "Negotiation failed",
    text: pack.text,
    effects: notes.slice(),
  };
  T.resKind = resultKind;
  const resultLabel =
    tier === "ok"
      ? "NEGOTIATION SUCCEEDED"
      : tier === "part"
        ? "PARTIAL AGREEMENT"
        : pack.hp
          ? "NEGOTIATION FAILED · CREW HURT"
          : pack.clash
            ? "NEGOTIATION FAILED · FIGHT"
            : "NEGOTIATION FAILED";
  const summary = `[${resultLabel}] ${pack.text}${notes.length ? " (" + notes.join(", ") + ")" : ""}`;

  S.dialogueLog = S.dialogueLog || [];
  S.dialogueLog.unshift({
    day: S.day,
    zone: ZONES[S.round - 1],
    depth: T.depth,
    title: def.title,
    speaker: sp ? `${sp.name} (${sp.role})` : "Crew",
    choice: `${opt.key}. ${opt.label}`,
    tier: tierLabel,
    outcome: pack.text,
    effects: notes.join(" · ") || "No material change",
  });
  if (S.dialogueLog.length > 40) S.dialogueLog.pop();

  T.dlg = null;
  if (!party().length) {
    A("wipe");
    S.msg =
      "No personnel returned. No cargo was recovered. The company has classified the expedition as “completed without deliverables”. The form has been signed by nobody, on behalf of everybody. " +
      pick(EPI);
    end(0);
    return;
  }
  if (pack.clash) {
    T.res = summary;
    startClash(0);
    T.cb.log.unshift(`${resultLabel}: ${pack.text}`);
    return;
  }
  T.ev = null;
  T.res = summary;
  render();
}

const charterOffice = () =>
  `<div class="box"><h3 class="s">Office of the Permanent Charter</h3><p class="tag">The Records Office holds the Bank's final institutional paperwork.</p><div class="row store-shortcuts"><button class="b shop-trigger" data-action="open-department" data-value="charter"><b>The Permanent Charter</b><small>${S.charter ? "Granted · " + esc(legacyTitle()) : "Final institutional milestone"}</small></button></div></div>`;
