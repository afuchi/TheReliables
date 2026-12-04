const PD_PERSONALITIES = [
  {
    id: "steady",
    name: "Steady",
    desc: "Keeps a cool head. Recovers stress more easily on leave.",
  },
  {
    id: "ambitious",
    name: "Ambitious",
    desc: "Thrives on success. Gains extra morale from a successful preferred approach.",
    success: 2,
  },
  {
    id: "gregarious",
    name: "Gregarious",
    desc: "Builds trust quickly with colleagues who share their working style.",
    bond: 1,
  },
  {
    id: "reserved",
    name: "Reserved",
    desc: "Prefers familiar routines. Gains less morale from unfamiliar approaches.",
    avoid: 1,
  },
  {
    id: "proud",
    name: "Proud",
    desc: "Takes failure personally. Holds a stronger grudge after being harmed.",
  },
  { id: "adaptable", name: "Adaptable", desc: "Adjusts readily. Dislikes no particular approach." },
];
const PD_MODES = [
  ["f", "Direct action"],
  ["t", "Negotiation"],
  ["s", "Stealth"],
];
const PD_DUTIES = {
  clinic: ["Clinic attendant", "Adds 2 HP on leave and +1 HP/day to Village Clinic patients."],
  quartermaster: ["Quartermaster", "Reduces daily maintenance by 1g."],
  trainer: ["Training officer", "Awards 2 XP to the lowest-level available worker on leave."],
  morale: ["Welfare officer", "Adds 1 stress recovery and 2 morale to everyone on leave."],
  archivist: ["Records clerk", "Files one extra Form R-19 every third day."],
};
function pdNewProfile() {
  const p = pick(PD_PERSONALITIES),
    like = pick(PD_MODES)[0],
    avoid = pick(PD_MODES.filter(x => x[0] !== like))[0];
  return {
    type: p.id,
    likes: like,
    avoids: p.id === "adaptable" ? "" : avoid[0],
    duty: pick(Object.keys(PD_DUTIES)),
  };
}
function pdProfile(w) {
  return PD_PERSONALITIES.find(p => p.id === (w.personality || {}).type) || PD_PERSONALITIES[0];
}
function pdProfileShort(w) {
  const pr = w.personality || {},
    like = PD_MODES.find(x => x[0] === pr.likes),
    avoid = PD_MODES.find(x => x[0] === pr.avoids),
    duty = PD_DUTIES[pr.duty];
  return (
    pdProfile(w).name +
    (like ? " · likes " + like[1] : "") +
    (avoid ? " · avoids " + avoid[1] : "") +
    (duty ? " · favours " + duty[0].toLowerCase() : "")
  );
}
function pdProfileText(w) {
  const p = pdProfile(w),
    pr = w.personality || {},
    like = PD_MODES.find(x => x[0] === pr.likes),
    avoid = PD_MODES.find(x => x[0] === pr.avoids),
    duty = PD_DUTIES[pr.duty];
  return (
    p.name +
    " · " +
    p.desc +
    " · prefers " +
    (like ? like[1] : "any approach") +
    (avoid ? " · dislikes " + avoid[1] : "") +
    " · " +
    (duty ? "would favour " + duty[0].toLowerCase() : "no HQ preference")
  );
}
function pdEnsure() {
  S.bonds = S.bonds || {};
  S.crew.forEach(w => {
    if (w.morale == null) w.morale = 70;
    if (w.assignment === undefined) w.assignment = "";
    if (!w.personality) w.personality = pdNewProfile();
  });
  S.pdEvents = S.pdEvents || { pending: [], history: [] };
  S.pdEvents.pending = S.pdEvents.pending || [];
  S.pdEvents.history = S.pdEvents.history || [];
  S.pdSeparations = S.pdSeparations || [];
  S.clinic = S.clinic || { level: 1, patients: [] };
  S.clinic.level = Math.max(1, Math.min(4, S.clinic.level || 1));
  S.clinic.patients = [
    ...new Set((S.clinic.patients || []).filter(id => S.crew.some(w => w.id === id))),
  ];
}

const clinicCapacity = () => S.clinic.level;
const clinicRate = () =>
  2 +
  (S.clinic.level >= 3 ? 1 : 0) +
  (S.clinic.level >= 4 ? 1 : 0) +
  (S.projects && S.projects.infirmary ? 1 : 0);
const clinicHas = id => (S.clinic?.patients || []).includes(id);
function clinicInfo() {
  pdEnsure();
  return S.clinic.patients.length + "/" + clinicCapacity() + " beds · " + clinicRate() + " HP/day";
}
function clinicAdmit(id) {
  pdEnsure();
  const w = S.crew.find(x => x.id === id),
    c = S.clinic;
  if (
    !w ||
    S.trip ||
    clinicHas(id) ||
    w.assignment ||
    w.hp >= w.max ||
    c.patients.length >= clinicCapacity()
  )
    return;
  c.patients.push(id);
  S.sel = (S.sel || []).filter(x => x !== id);
  pushBio(w, "Admitted to the Village Clinic for recovery.");
  S.msg = esc(w.name) + " admitted to the Village Clinic.";
  sfx("heal");
  render();
}
function clinicRelease(id) {
  pdEnsure();
  if (S.trip || !clinicHas(id)) return;
  S.clinic.patients = S.clinic.patients.filter(x => x !== id);
  const w = S.crew.find(x => x.id === id);
  if (w) pushBio(w, "Discharged from the Village Clinic before full recovery.");
  S.msg = (w ? esc(w.name) : "Patient") + " released from the Village Clinic.";
  sfx("paperClick");
  render();
}
function clinicDailyTick() {
  pdEnsure();
  const c = S.clinic,
    rate = clinicRate() + (S.crew.some(w => w.assignment === "clinic") ? 1 : 0),
    kept = [];
  c.patients.forEach(id => {
    const w = S.crew.find(x => x.id === id);
    if (!w || w.hp >= w.max) return;
    w.hp = Math.min(w.max, w.hp + rate);
    if (w.hp >= w.max) {
      pushBio(w, "Recovered at the Village Clinic and discharged.");
      S.msg = (S.msg ? S.msg + " " : "") + esc(w.name) + " has recovered and left the clinic.";
    } else kept.push(id);
  });
  c.patients = kept;
}
function clinicReleaseRecovered() {
  pdEnsure();
  const done = S.clinic.patients.filter(id => {
    const w = S.crew.find(x => x.id === id);
    return !w || w.hp >= w.max;
  });
  done.forEach(id => {
    const w = S.crew.find(x => x.id === id);
    if (w) pushBio(w, "Recovered during company leave and discharged from the Village Clinic.");
  });
  S.clinic.patients = S.clinic.patients.filter(id => !done.includes(id));
}
function clinicTreatmentPanel() {
  const crew = S.crew;
  return (
    '<h3>Clinic treatment</h3><p class="pd-intro">Individual treatment is available here for employees who are not admitted to a recovery bed. Basic care costs 6g and restores 4 HP plus 2 stress. Lasting injury treatment costs 14g, removes one injury and adds 1 maximum HP. Each employee may receive one individual treatment per day.</p><div class="pd-list">' +
    crew
      .map(
        w =>
          '<section class="pd-card"><div class="pd-worker"><div class="pd-face">' +
          faceOf(w) +
          "</div><div><b>" +
          esc(w.name) +
          "</b><small>" +
          esc(w.role) +
          " · HP " +
          w.hp +
          "/" +
          w.max +
          " · " +
          (w.inj || 0) +
          " lasting injuries</small></div></div>" +
          (pdCareDraft && pdCareDraft.id === w.id
            ? '<div class="pd-confirm"><b>Confirm ' +
              (pdCareDraft.kind === "injury" ? "injury treatment" : "basic treatment") +
              "?</b><small>This will spend " +
              (pdCareDraft.kind === "injury" ? 14 : 6) +
              "g on " +
              esc(w.name) +
              '.</small><div class="pd-actions"><button class="b pd-action" data-action="personnel-recover-confirm">Confirm treatment</button><button class="b pd-action" data-action="personnel-recover-cancel">Cancel</button></div></div>'
            : '<div class="pd-actions"><button class="b pd-action" data-action="personnel-recover" data-id="' +
              w.id +
              '" data-value="basic" ' +
              (S.gold < 6 ||
              clinicHas(w.id) ||
              w.clinicTreatmentDay === S.day ||
              (w.hp >= w.max && w.st <= 0)
                ? "disabled"
                : "") +
              '>Treatment · 6g <small>+4 HP, −2 stress</small></button><button class="b pd-action" data-action="personnel-recover" data-id="' +
              w.id +
              '" data-value="injury" ' +
              (S.gold < 14 || clinicHas(w.id) || w.clinicTreatmentDay === S.day || !(w.inj > 0)
                ? "disabled"
                : "") +
              ">Treat injury · 14g <small>Remove 1 injury, +1 max HP</small></button></div>") +
          (clinicHas(w.id)
            ? "<small>Admitted to the Village Clinic. Recovery is automatic.</small>"
            : w.clinicTreatmentDay === S.day
              ? "<small>Treated today. Further individual treatment is available tomorrow.</small>"
              : "") +
          "</section>",
      )
      .join("") +
    "</div>"
  );
}
function clinicPanel() {
  pdEnsure();
  const c = S.clinic,
    lv = c.level,
    rate = clinicRate() + (S.crew.some(w => w.assignment === "clinic") ? 1 : 0),
    patients = c.patients.map(id => S.crew.find(w => w.id === id)).filter(Boolean),
    available = S.crew.filter(w => !clinicHas(w.id) && !w.assignment && w.hp < w.max),
    capacity = clinicCapacity(),
    occupied = patients.length;
  const beds = Array.from({ length: 4 }, (_, i) => {
    const w = patients[i],
      locked = i >= capacity;
    if (locked)
      return '<div class="clinic-bed locked"><span class="clinic-bed-no">BED ' + (i + 1) + '</span><div class="clinic-bed-frame"><i></i><b></b></div><small>Not yet fitted</small></div>';
    if (!w)
      return '<div class="clinic-bed vacant"><span class="clinic-bed-no">BED ' + (i + 1) + '</span><div class="clinic-bed-frame"><i></i><b></b></div><small>Ready for a patient</small></div>';
    const hp = Math.max(0, Math.min(100, (w.hp / w.max) * 100)),
      days = Math.ceil((w.max - w.hp) / Math.max(1, rate));
    return '<div class="clinic-bed occupied"><span class="clinic-bed-no">BED ' + (i + 1) + '</span><div class="clinic-bed-frame"><i></i><b></b><span class="clinic-patient-mark">✚</span></div><div class="clinic-bed-patient"><div class="clinic-bed-face">' + faceOf(w) + '</div><div><b>' + esc(w.name) + '</b><small>' + esc(w.role) + '</small></div></div><div class="clinic-vital"><span>CONDITION</span><b>' + w.hp + ' / ' + w.max + '</b></div><div class="clinic-vital-bar"><i style="width:' + hp + '%"></i></div><small class="clinic-recovery">Estimated recovery · ' + days + ' expedition day' + (days === 1 ? '' : 's') + '</small><button class="b pd-action" data-action="clinic-release" data-id="' + w.id + '">Release to roster</button></div>';
  }).join("");
  const patientsMarkup = patients.length
    ? patients.map(w => '<span class="clinic-patient-chip">' + esc(w.name) + '</span>').join("")
    : '<span class="clinic-empty-note">No one currently under care</span>';
  let h =
    '<section class="clinic-room" aria-label="Village infirmary">' +
      '<div class="clinic-room-header"><div><span class="clinic-kicker">VILLAGE INFIRMARY · DAY ' + S.day + '</span><h3>The treatment ward</h3><p>Clean sheets are in short supply. The doctor is not.</p></div><div class="clinic-lamp" aria-hidden="true"><i></i></div></div>' +
      '<div class="clinic-room-scene"><div class="clinic-wall-shelf"><span>APOTHECARY</span><b>⚗</b><b>✚</b><b>⚱</b><b>✚</b><small>HERBS · LINIMENT · DRESSINGS</small></div><div class="clinic-room-details"><div class="clinic-cabinet"><span>SUPPLIES</span><b>▤</b><small>Bandages &amp; bottles</small></div><div class="clinic-stove"><i></i><b></b><small>STOVE</small></div><div class="clinic-ledger"><span>WARD REGISTER</span><b>' + occupied + ' / ' + capacity + '</b><small>Occupied beds</small></div></div></div>' +
      '<div class="clinic-ward-footer"><span>RECOVERY RATE</span><b>' + rate + ' HP / expedition day</b><span class="clinic-attendant">' + (S.crew.some(w => w.assignment === "clinic") ? 'ATTENDANT ON DUTY' : 'NO ATTENDANT ASSIGNED') + '</span></div>' +
    '</section>' +
    '<section class="clinic-operations"><div class="clinic-section-heading"><div><span class="clinic-kicker">PATIENT REGISTER</span><h3>Recovery beds</h3></div><b>' + occupied + ' / ' + capacity + ' occupied</b></div><div class="clinic-bed-grid">' + beds + '</div></section>' +
    '<section class="clinic-capacity-note"><b>Clinic · Level ' + lv + '</b><span>' +
    [
      "",
      "One narrow bed, a clean sheet and a doctor who accepts payment in advance.",
      "A second bed has been fitted beside the stove.",
      "A proper treatment room and better supplies improve recovery.",
      "The clinic now has four beds and a respectable medical staff."
    ][lv] +
    '</span><small>' + (lv < 4 ? 'Further bed and treatment upgrades are commissioned through Workshop → Projects.' : 'Clinic fully upgraded.') + '</small></section>' +
    '<section class="clinic-operations"><div class="clinic-section-heading"><div><span class="clinic-kicker">ADMISSIONS</span><h3>Waiting for a bed</h3></div><b>' + available.length + ' require' + (available.length === 1 ? 's' : '') + ' care</b></div><div class="pd-list">' +
    (available.length && patients.length < capacity
      ? available.map(w => {
          const hp = Math.max(0, Math.min(100, (w.hp / w.max) * 100));
          return '<section class="pd-card clinic-admit-card"><div class="pd-worker"><div class="pd-face">' + faceOf(w) + '</div><div><b>' + esc(w.name) + '</b><small>' + esc(w.role) + ' · ' + (w.inj || 0) + ' lasting injuries</small></div></div><div class="clinic-admit-vitals"><span>HP ' + w.hp + ' / ' + w.max + '</span><i><em style="width:' + hp + '%"></em></i></div><button class="b pd-action" data-action="clinic-admit" data-id="' + w.id + '">Admit to clinic</button></section>';
        }).join("")
      : '<p class="clinic-empty-note">' + (patients.length >= capacity ? 'All beds are occupied. The doctor suggests a waiting list, but has misplaced the book.' : 'No available crew members need HP recovery.') + '</p>') +
    '</div></section>';
  return h + clinicTreatmentPanel();
}
function pdChoiceReaction(P, c, success) {
  if (!P || !c) return;
  P.forEach(w => {
    const p = pdProfile(w),
      pr = w.personality || {},
      like = pr.likes === c.y,
      avoid = pr.avoids === c.y;
    let morale = 0,
      stress = 0;
    if (success) {
      if (like) {
        morale += 2 + (p.success || 0);
        stress -= 1;
      } else if (avoid) {
        morale -= 2 + (p.avoid || 0);
        stress += 1;
      }
    } else {
      morale += p.id === "proud" ? -2 : 0;
      if (p.id === "steady") stress -= 1;
    }
    if (p.id === "adaptable" && avoid) morale += 2;
    w.morale = Math.max(0, Math.min(100, (w.morale == null ? 70 : w.morale) + morale));
    w.st = Math.max(0, Math.min(10, w.st + stress));
    if (morale || stress)
      pushBio(
        w,
        (success ? "Reacted to a preferred approach. " : "Reacted to an unwanted approach. ") +
          (morale ? "Morale " + (morale > 0 ? "+" : "") + morale + ". " : "") +
          (stress ? "Stress " + (stress > 0 ? "+" : "") + stress + "." : ""),
      );
  });
}
function pdReturnBondDelta(a, b) {
  const same = a.personality?.likes && a.personality.likes === b.personality?.likes;
  return 1 + (same ? 1 : 0) + (pdProfile(a).bond && pdProfile(b).bond ? 1 : 0);
}
function pdMood(w) {
  const m = w.morale == null ? 70 : w.morale;
  return m >= 80
    ? "Content"
    : m >= 60
      ? "Settled"
      : m >= 40
        ? "Restless"
        : m >= 20
          ? "Disgruntled"
          : "At breaking point";
}
function pdManagement(w) {
  if (!w.managementMemory)
    w.managementMemory = {
      resentment: 0,
      resentmentUntil: 0,
      confidence: 0,
      confidenceUntil: 0,
      backbone: 0,
      last: null,
    };
  return w.managementMemory;
}
function pdManagementDecision(w, kind, note, days) {
  if (!w) return;
  const m = pdManagement(w);
  m.last = { day: S.day, kind, note };
  if (kind === "resentment") {
    m.resentment = Math.min(3, (m.resentment || 0) + 1);
    m.resentmentUntil = Math.max(m.resentmentUntil || 0, S.day + (days || 7));
    m.confidence = 0;
    m.confidenceUntil = 0;
  } else {
    m.confidence = Math.min(3, (m.confidence || 0) + 1);
    m.confidenceUntil = Math.max(m.confidenceUntil || 0, S.day + (days || 5));
    m.resentment = 0;
    m.resentmentUntil = 0;
  }
  if (kind === "backbone") m.backbone = 1;
  pushBio(w, note);
}
function pdManagementStatus(w) {
  const m = pdManagement(w);
  if (m.resentment && S.day <= (m.resentmentUntil || 0))
    return "Resentful · " + Math.max(1, m.resentmentUntil - S.day + 1) + " days";
  if (m.backbone) return "Company backbone";
  if (m.confidence && S.day <= (m.confidenceUntil || 0))
    return "Management confidence · " + Math.max(1, m.confidenceUntil - S.day + 1) + " days";
  return "No outstanding management matter";
}
function pdBond(a, b) {
  return Number((S.bonds || {})[[a, b].sort((x, y) => x - y).join("_")] || 0);
}
function pdBondAdjust(a, b, delta, reason) {
  if (!a || !b || a.id === b.id) return 0;
  S.bonds = S.bonds || {};
  S.bondEvents = S.bondEvents || [];
  const key = [a.id, b.id].sort((x, y) => x - y).join("_"),
    before = pdBond(a.id, b.id);
  const after = Math.max(-3, Math.min(5, before + delta));
  S.bonds[key] = after;
  if (after !== before) {
    const ev = { day: S.day, a: a.id, b: b.id, delta: after - before, reason };
    S.bondEvents.push(ev);
    if (S.bondEvents.length > 40) S.bondEvents.shift();
    if (after < before || [1, 3, 5].includes(after)) {
      pushBio(a, reason);
      pushBio(b, reason);
    }
  }
  return after;
}
function pdGrudge(hurt, source, reason) {
  if (!hurt || !source || hurt.id === source.id) return "";
  const before = pdBond(hurt.id, source.id),
    after = pdBondAdjust(hurt, source, pdProfile(hurt).id === "proud" ? -2 : -1, reason);
  if (after < before)
    return `${hurt.name} holds ${source.name} responsible. Their relationship sours.`;
  return "";
}
function pdBondSupport(P, T) {
  if (!P || P.length < 2 || T.bondLift) return "";
  let best = null;
  for (let i = 0; i < P.length; i++)
    for (let j = i + 1; j < P.length; j++) {
      const v = pdBond(P[i].id, P[j].id);
      if (v >= 4 && (!best || v > best.v)) best = { a: P[i], b: P[j], v };
    }
  if (!best) return "";
  T.bondLift = 1;
  const calm = w => (w.st = Math.max(0, w.st - 1));
  calm(best.a);
  calm(best.b);
  pushBio(best.a, "Steadied by " + best.b.name + " during a difficult moment.");
  pushBio(best.b, "Helped " + best.a.name + " keep their nerve.");
  return `${best.a.name} and ${best.b.name} fall into step. Familiar teamwork steadies them both (−1 stress).`;
}
let pdAssignDraft = null;
function pdAssign(id, duty) {
  pdEnsure();
  const w = S.crew.find(x => x.id === id);
  if (!w || S.trip || clinicHas(id) || (duty && !PD_DUTIES[duty])) return;
  if (duty && S.crew.some(x => x.id !== id && x.assignment === duty)) {
    S.msg = "That post is occupied. Release its current holder first.";
    render();
    return;
  }
  pdAssignDraft = { id, duty: duty || "" };
  sfx("paperClick");
  render();
}
function pdAssignConfirm() {
  const draft = pdAssignDraft;
  pdAssignDraft = null;
  if (!draft || S.trip) return;
  const w = S.crew.find(x => x.id === draft.id);
  if (!w || clinicHas(w.id)) return;
  const duty = draft.duty,
    other = duty && S.crew.find(x => x.id !== w.id && x.assignment === duty);
  if (other) {
    S.msg = "That post has since been filled. No assignments were changed.";
    render();
    return;
  }
  const old = w.assignment || "";
  if (old === duty) {
    render();
    return;
  }
  w.assignment = duty;
  S.sel = (S.sel || []).filter(x => x !== w.id);
  const from = PD_DUTIES[old]?.[0] || "field roster",
    to = PD_DUTIES[duty]?.[0] || "field roster";
  pushBio(w, duty ? "Assigned to Headquarters: " + to + "." : "Released from Headquarters duty.");
  S.msg =
    esc(w.name) +
    (duty
      ? " appointed " + to + (old ? " (transferred from " + from + ")" : "") + "."
      : " released for field duty.");
  sfx("paperClick");
  render();
}
function pdAssignCancel() {
  pdAssignDraft = null;
  sfx("paperClick");
  render();
}
let pdCareDraft = null;
function pdRecover(id, kind) {
  const w = S.crew.find(x => x.id === id),
    cost = kind === "injury" ? 14 : 6;
  if (
    !w ||
    S.trip ||
    clinicHas(id) ||
    w.clinicTreatmentDay === S.day ||
    S.gold < cost ||
    (kind === "injury" && !(w.inj > 0)) ||
    (kind === "basic" && w.hp >= w.max && w.st <= 0)
  )
    return;
  pdCareDraft = { id, kind };
  sfx("paperClick");
  render();
}
function pdRecoverConfirm() {
  const d = pdCareDraft;
  pdCareDraft = null;
  if (!d || S.trip) return;
  const w = S.crew.find(x => x.id === d.id),
    cost = d.kind === "injury" ? 14 : 6;
  if (
    !w ||
    clinicHas(d.id) ||
    w.clinicTreatmentDay === S.day ||
    S.gold < cost ||
    (d.kind === "injury" && !(w.inj > 0)) ||
    (d.kind === "basic" && w.hp >= w.max && w.st <= 0)
  ) {
    S.msg = "Treatment is no longer available. No gold was spent.";
    render();
    return;
  }
  S.gold -= cost;
  S.sp = (S.sp || 0) + cost;
  w.clinicTreatmentDay = S.day;
  if (d.kind === "injury") {
    w.inj = Math.max(0, w.inj - 1);
    w.max++;
    w.hp = Math.min(w.max, w.hp + 2);
    pushBio(w, "One lasting injury treated at the company clinic.");
    S.msg = esc(w.name) + " received injury treatment.";
  } else {
    w.hp = Math.min(w.max, w.hp + 4);
    w.st = Math.max(0, w.st - 2);
    pushBio(w, "Received individual clinic treatment.");
    S.msg = esc(w.name) + " received individual treatment.";
  }
  sfx("heal");
  render();
}
function pdRecoverCancel() {
  pdCareDraft = null;
  sfx("paperClick");
  render();
}
function pdRestWorker(id) {
  pdEnsure();
  const w = S.crew.find(x => x.id === id);
  if (!w || S.trip || w.assignment || clinicHas(id) || w.restDay === S.day || w.st <= 0) return;
  const bonus = S.crew.some(x => x.assignment === "morale") ? 1 : 0,
    relief = 5 + bonus;
  w.st = Math.max(0, w.st - relief);
  w.restDay = S.day;
  S.sel = (S.sel || []).filter(x => x !== id);
  pushBio(w, "Given a day off from field duty. Stress −" + relief + ".");
  S.msg = esc(w.name) + " is off duty today. Stress reduced by " + relief + ".";
  sfx("heal");
  render();
}
function pdTrain(id) {
  const w = S.crew.find(x => x.id === id);
  if (
    !w ||
    S.trip ||
    S.trainingDay === S.day ||
    clinicHas(id) ||
    (w.level || levelFromXp(w.xp || 0)) >= 10 ||
    S.gold < 8
  )
    return;
  S.trainingDay = S.day;
  S.gold -= 8;
  S.sp = (S.sp || 0) + 8;
  grantXp(w, 10, "Completed the company training session");
  w.morale = Math.min(100, (w.morale || 70) + 2);
  S.msg =
    esc(w.name) +
    " completed the company training session (+10 XP). No further paid session is available today.";
  sfx("promotion");
  render();
}
function pdMentor(i, id) {
  const r = (S.retired || [])[i],
    w = S.crew.find(x => x.id === id);
  if (
    !r ||
    !w ||
    S.trip ||
    clinicHas(id) ||
    r.mentorDay === S.day ||
    (w.level || levelFromXp(w.xp || 0)) >= 10 ||
    S.gold < 5
  )
    return;
  S.gold -= 5;
  S.sp = (S.sp || 0) + 5;
  r.mentorDay = S.day;
  grantXp(w, 6, "Mentored by retired " + r.role + " " + r.name);
  w.morale = Math.min(100, (w.morale || 70) + 3);
  S.msg = esc(r.name) + " mentored " + esc(w.name) + " (+6 XP).";
  sfx("promotion");
  render();
}
function pdEventPairKey(a, b) {
  return [a, b].sort((x, y) => x - y).join("_");
}
function pdEventRecord(ev, result) {
  S.pdEvents.history.push({ day: S.day, title: ev.title, result });
  if (S.pdEvents.history.length > 30) S.pdEvents.history.shift();
}
function pdEventTick() {
  pdEnsure();
  const box = S.pdEvents;
  if (
    S.trip ||
    box.pending.length ||
    S.day - (S.pdEventLastDay || 0) < 2 ||
    S.crew.length < 1 ||
    Math.random() > 0.62
  )
    return;
  const crew = S.crew,
    candidates = [];
  crew.forEach(w => {
    if (S.day - (w.pdEventDay || -99) < 5) return;
    const level = w.level || levelFromXp(w.xp || 0),
      duty = w.personality?.duty;
    const em = pdExpeditionMemory(w);
    if (
      (w.hardened || w.deepVeteran) &&
      em.losses > 0 &&
      !w.rescueLead &&
      !w.rescueAsked &&
      S.day - (w.pdEventDay || -99) >= 5
    )
      candidates.push({ type: "rescue", w });

    if (duty && w.assignment !== duty && !crew.some(x => x.assignment === duty) && w.morale < 68)
      candidates.push({ type: "transfer", w });
    if (
      level >= 3 &&
      level < 10 &&
      w.morale >= 65 &&
      !w.promoted &&
      S.day - (w.promotionDay || -99) >= 10
    )
      candidates.push({ type: "promotion", w });
    if (
      (w.trips || 0) >= 4 &&
      w.morale >= 75 &&
      !w.loyalty &&
      S.day - (w.loyaltyAskedDay || -99) >= 20
    )
      candidates.push({ type: "loyalty", w });
  });
  for (let i = 0; i < crew.length; i++)
    for (let j = i + 1; j < crew.length; j++) {
      const a = crew[i],
        b = crew[j];
      if (clinicHas(a.id) || clinicHas(b.id)) continue;
      const key = pdEventPairKey(a.id, b.id),
        bond = pdBond(a.id, b.id);
      const sharedLoss = (pdExpeditionMemory(a).memories || []).some(
        x =>
          x.kind === "loss" &&
          (pdExpeditionMemory(b).memories || []).some(y => y.kind === "loss" && y.text === x.text),
      );
      if (
        sharedLoss &&
        !S.pdSeparations.includes(key) &&
        S.day - (S.pdPairEventDay?.[key] || -99) >= 8
      )
        candidates.push({ type: "trauma", a, b, key });
      if (
        bond <= -1 &&
        !S.pdSeparations.includes(key) &&
        S.day - (S.pdPairEventDay?.[key] || -99) >= 8
      )
        candidates.push({ type: "conflict", a, b, key });
      if (bond >= 2 && bond < 5 && S.day - (S.pdPairEventDay?.[key] || -99) >= 8)
        candidates.push({ type: "friendship", a, b, key });
    }
  if (!candidates.length) return;
  const e = pick(candidates);
  S.pdEventSeq = (S.pdEventSeq || 0) + 1;
  const ev = {
    id: S.pdEventSeq,
    day: S.day,
    type: e.type,
    ids: e.w ? [e.w.id] : [e.a.id, e.b.id],
    key: e.key,
  };
  if (e.type === "rescue") {
    const w = e.w;
    ev.title = "A volunteer for the next descent";
    ev.body =
      w.name +
      " has lost colleagues underground. Hardened by experience, they ask to take point on the next expedition. They believe they can keep the others steady.";
    ev.choices = [
      { id: "approve", label: "Let them lead" },
      { id: "deny", label: "Keep them off point" },
    ];
  } else if (e.type === "trauma") {
    ev.title = "The same names, the same night";
    ev.body =
      e.a.name +
      " and " +
      e.b.name +
      " both remember losing colleagues on the same descent. They have begun avoiding each other, each blaming the other's decisions.";
    ev.choices = [
      { id: "mediate", label: "Arrange a private debrief · 6g" },
      { id: "separate", label: "Keep them on separate crews" },
    ];
  } else if (e.type === "transfer") {
    const w = e.w,
      duty = w.personality.duty;
    ev.title = "A request for reassignment";
    ev.body =
      w.name +
      " has asked to move to " +
      PD_DUTIES[duty][0] +
      ". They feel the current arrangement is a poor fit.";
    ev.target = duty;
    ev.choices = [
      { id: "approve", label: "Approve transfer" },
      { id: "deny", label: "Decline request" },
    ];
  } else if (e.type === "promotion") {
    const w = e.w;
    ev.title = "A promotion request";
    ev.body =
      w.name +
      " believes their service record justifies a senior appointment. They are Level " +
      (w.level || levelFromXp(w.xp || 0)) +
      " with " +
      (w.trips || 0) +
      " expeditions behind them.";
    ev.choices = [
      { id: "approve", label: "Approve · 12g" },
      { id: "deny", label: "Not yet" },
    ];
  } else if (e.type === "loyalty") {
    const w = e.w;
    ev.title = "A sign of commitment";
    ev.body =
      w.name +
      " has become attached to the company and asks for formal recognition of their service.";
    ev.choices = [
      { id: "approve", label: "Recognise service · 10g" },
      { id: "deny", label: "Keep things informal" },
    ];
  } else if (e.type === "conflict") {
    ev.title = "Refusal to work together";
    ev.body =
      e.a.name +
      " refuses to share another expedition with " +
      e.b.name +
      ". Their unresolved dispute is affecting the crew.";
    ev.choices = [
      { id: "mediate", label: "Arrange mediation · 8g" },
      { id: "separate", label: "Keep them on separate crews" },
    ];
  } else {
    ev.title = "A friendship taking root";
    ev.body =
      e.a.name + " and " + e.b.name + " have grown close and ask for time together away from work.";
    ev.choices = [
      { id: "support", label: "Approve time off · 4g" },
      { id: "decline", label: "Leave them to it" },
    ];
  }
  box.pending.push(ev);
  S.pdEventLastDay = S.day;
  if (e.w) {
    e.w.pdEventDay = S.day;
    if (e.type === "loyalty") e.w.loyaltyAskedDay = S.day;
    if (e.type === "rescue") e.w.rescueAsked = 1;
  }
  if (e.key) {
    S.pdPairEventDay = S.pdPairEventDay || {};
    S.pdPairEventDay[e.key] = S.day;
  }
}
function pdEventResolve(id, choice) {
  const box = S.pdEvents || { pending: [], history: [] },
    ix = box.pending.findIndex(e => e.id === id),
    ev = box.pending[ix];
  if (!ev || S.trip) return;
  const a = S.crew.find(w => w.id === ev.ids[0]),
    b = S.crew.find(w => w.id === ev.ids[1]);
  let result = "";
  const costs = { promotion: 12, loyalty: 10, conflict: 8, friendship: 4 },
    needed = costs[ev.type] || 0;
  if (["approve", "mediate", "support"].includes(choice) && S.gold < needed) {
    S.msg = "Not enough gold. The request remains open.";
    render();
    return;
  }
  if (ev.type === "rescue") {
    if (choice === "approve" && a) {
      a.rescueLead = 1;
      a.morale = Math.min(100, (a.morale == null ? 70 : a.morale) + 8);
      pdMemoryAdd(
        a,
        "resolve",
        "Volunteered to lead the next descent after losing colleagues underground.",
        0,
      );
      result = a.name + " will take point on the next descent.";
    } else if (a) {
      a.morale = Math.max(0, (a.morale == null ? 70 : a.morale) - 2);
      result = a.name + " accepted management's decision to stay off point.";
    }
  } else if (ev.type === "trauma") {
    if (a && b && choice === "mediate" && S.gold >= 6) {
      S.gold -= 6;
      S.sp = (S.sp || 0) + 6;
      pdBondAdjust(a, b, 1, "Shared a private debrief after a common expedition loss.");
      [a, b].forEach(w => {
        w.st = Math.max(0, w.st - 1);
        w.morale = Math.min(100, (w.morale == null ? 70 : w.morale) + 4);
        pdMemoryAdd(w, "recovery", "Took part in a private debrief about their shared loss.", 0);
      });
      result = a.name + " and " + b.name + " began to speak about what happened.";
    } else if (a && b) {
      S.pdSeparations.push(ev.key);
      result = a.name + " and " + b.name + " will be kept on separate crews.";
    }
  } else if (ev.type === "transfer") {
    if (choice === "approve" && a) {
      const target = ev.target;
      if (target && S.crew.some(w => w.id !== a.id && w.assignment === target)) {
        S.msg = "That post has since been filled. The request remains open.";
        render();
        return;
      }
      const old = a.assignment;
      a.assignment = target || "";
      S.sel = (S.sel || []).filter(x => x !== a.id);
      a.morale = Math.min(100, a.morale + 8);
      pdManagementDecision(
        a,
        "confidence",
        "Management approved their requested transfer from " +
          (PD_DUTIES[old]?.[0] || "field roster") +
          " to " +
          (PD_DUTIES[target]?.[0] || "field roster") +
          ".",
        5,
      );
      result = a.name + " received the requested transfer.";
    } else if (a) {
      a.morale = Math.max(0, a.morale - 8);
      pdManagementDecision(
        a,
        "resentment",
        "Management declined their request for reassignment.",
        6,
      );
      result = a.name + " remains dissatisfied.";
    }
  } else if (ev.type === "promotion") {
    if (choice === "approve" && a && S.gold >= 12) {
      S.gold -= 12;
      S.sp = (S.sp || 0) + 12;
      grantXp(a, 8, "Promotion approved by management");
      a.promoted = 1;
      a.morale = Math.min(100, a.morale + 10);
      pdManagementDecision(
        a,
        "confidence",
        "Management approved their promotion request and gave them a senior appointment.",
        8,
      );
      result = a.name + " received a senior appointment (+8 XP).";
    } else if (a) {
      a.morale = Math.max(0, a.morale - 7);
      a.promotionDay = S.day;
      pdManagementDecision(a, "resentment", "Management deferred their promotion request.", 8);
      result = a.name + " promotion request was deferred.";
    }
  } else if (ev.type === "loyalty") {
    if (choice === "approve" && a && S.gold >= 10) {
      S.gold -= 10;
      S.sp = (S.sp || 0) + 10;
      a.loyalty = 1;
      a.morale = Math.min(100, a.morale + 15);
      pdManagementDecision(
        a,
        "backbone",
        "Management formally recognised their long service. They are now considered part of the company backbone.",
        10,
      );
      result = a.name + " received formal recognition.";
    } else if (a) {
      a.morale = Math.max(0, a.morale - 4);
      pdManagementDecision(
        a,
        "resentment",
        "Management declined their request for formal recognition.",
        8,
      );
      result = a.name + " was disappointed by the lack of recognition.";
    }
  } else if (ev.type === "conflict") {
    if (a && b && choice === "mediate" && S.gold >= 8) {
      S.gold -= 8;
      S.sp = (S.sp || 0) + 8;
      pdBondAdjust(a, b, 2, "Mediation resolved a workplace dispute.");
      a.morale = Math.min(100, a.morale + 5);
      b.morale = Math.min(100, b.morale + 5);
      pdManagementDecision(
        a,
        "confidence",
        "Management paid for mediation rather than allowing the dispute to fester.",
        5,
      );
      pdManagementDecision(
        b,
        "confidence",
        "Management paid for mediation rather than allowing the dispute to fester.",
        5,
      );
      result = "Mediation helped " + a.name + " and " + b.name + " reach an understanding.";
    } else if (a && b) {
      S.pdSeparations.push(ev.key);
      result = a.name + " and " + b.name + " will not be deployed together.";
    }
  } else if (ev.type === "friendship") {
    if (a && b && choice === "support" && S.gold >= 4) {
      S.gold -= 4;
      S.sp = (S.sp || 0) + 4;
      pdBondAdjust(a, b, 1, "Management supported their growing friendship.");
      a.morale = Math.min(100, a.morale + 4);
      b.morale = Math.min(100, b.morale + 4);
      pdManagementDecision(
        a,
        "confidence",
        "Management supported their friendship with approved time off.",
        4,
      );
      pdManagementDecision(
        b,
        "confidence",
        "Management supported their friendship with approved time off.",
        4,
      );
      result = a.name + " and " + b.name + " enjoyed approved time off. Their bond strengthened.";
    } else if (a && b) {
      result = "The request was declined. They will find their own time.";
    }
  }
  box.pending.splice(ix, 1);
  pdEventRecord(ev, result);
  S.msg = esc(result);
  sfx("paperClick");
  render();
}

function pdExpeditionMemory(w) {
  if (!w.expeditionMemory)
    w.expeditionMemory = {
      returns: 0,
      failed: 0,
      deepReturns: 0,
      closeCalls: 0,
      injuries: 0,
      losses: 0,
      memories: [],
    };
  const m = w.expeditionMemory;
  m.memories = m.memories || [];
  return m;
}
function pdMemoryAdd(w, kind, text, depth) {
  const m = pdExpeditionMemory(w),
    entry = { day: S.day, depth: depth || 1, kind, text };
  m.memories.push(entry);
  if (m.memories.length > 12) m.memories.shift();
  pushBio(w, text);
}
function pdExpeditionDebrief(T, returned) {
  if (!T || T.memoryDebriefed) return;
  T.memoryDebriefed = 1;
  const P = (T.party || []).map(id => S.crew.find(w => w.id === id)).filter(Boolean);
  if (!P.length) return;
  const deaths = (S.dead || []).slice(T.deadStart == null ? S.dead.length : T.deadStart);
  P.forEach(w => {
    const m = pdExpeditionMemory(w);
    if (returned) {
      m.returns++;
      if (T.depth >= 6) {
        m.deepReturns++;
        if (m.deepReturns === 1)
          pdMemoryAdd(w, "milestone", "Made their first return from the deep galleries.", T.depth);
      }
      if (T.depth >= 12 && !w.listeningDark) {
        w.listeningDark = 1;
        pdMemoryAdd(
          w,
          "milestone",
          "Reached the Listening Dark and returned to tell the tale.",
          T.depth,
        );
      }
    } else {
      m.failed++;
      pdMemoryAdd(
        w,
        "setback",
        "Survived an expedition that ended without a successful return.",
        T.depth,
      );
      w.morale = Math.max(0, (w.morale == null ? 70 : w.morale) - 3);
    }
    const startingInj = (T.injuryStart || {})[w.id] || 0;
    if ((w.inj || 0) > startingInj) {
      m.injuries += (w.inj || 0) - startingInj;
      pdMemoryAdd(w, "injury", "Returned with a new lasting injury from the descent.", T.depth);
      w.morale = Math.max(0, (w.morale == null ? 70 : w.morale) - 2);
    }
    const closeCall = w.hp <= Math.max(1, w.max * 0.35) || w.st >= 9;
    if (closeCall) {
      m.closeCalls++;
      pdMemoryAdd(
        w,
        "close-call",
        "Came back from depth " + T.depth + " in a close call. The experience has not left them.",
        T.depth,
      );
      w.st = Math.min(10, w.st + 1);
      w.morale = Math.max(0, (w.morale == null ? 70 : w.morale) - 3);
      if (m.closeCalls >= 2 && !w.hardened) {
        w.hardened = 1;
        pdMemoryAdd(
          w,
          "trait",
          "Hardened by repeated close calls. Deep descents no longer shake them as easily.",
          T.depth,
        );
      }
    }
    if (returned && T.depth >= 6 && m.deepReturns >= 3 && !w.deepVeteran) {
      w.deepVeteran = 1;
      pdMemoryAdd(
        w,
        "trait",
        "Became a Deep Veteran after three successful returns from depth six or deeper.",
        T.depth,
      );
    }
  });
  if (deaths.length) {
    const names = deaths.map(d => d.n).join(", ");
    P.forEach(w => {
      const m = pdExpeditionMemory(w);
      m.losses += deaths.length;
      pdMemoryAdd(
        w,
        "loss",
        "Lost " + names + " during the same expedition. The crew remembers.",
        T.depth,
      );
      w.st = Math.min(10, w.st + 1);
      w.morale = Math.max(0, (w.morale == null ? 70 : w.morale) - 6);
    });
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++)
        pdBondAdjust(P[i], P[j], 1, "Shared the loss of " + names + " at depth " + T.depth + ".");
  }
}
function personnelDailyTick() {
  pdEnsure();
  const moraleOfficer = S.crew.some(w => w.assignment === "morale");
  S.crew.forEach(w => {
    const p = pdProfile(w),
      mm = pdManagement(w),
      d =
        (mm.resentment && S.day <= (mm.resentmentUntil || 0) ? -Math.min(2, mm.resentment) : 0) +
        (mm.confidence && S.day <= (mm.confidenceUntil || 0) ? 1 : 0) +
        (w.st <= 3 && w.hp >= w.max * 0.75 ? 3 : w.st >= 7 || w.hp < w.max * 0.5 ? -3 : 0) +
        (moraleOfficer ? 2 : 0) +
        (w.assignment && w.personality?.duty === w.assignment ? 2 : 0) -
        (w.assignment && w.personality?.duty !== w.assignment ? 1 : 0) +
        (w.loyalty ? 1 : 0);
    w.morale = Math.max(0, Math.min(100, (w.morale == null ? 70 : w.morale) + d));
    if (p.id === "steady") w.st = Math.max(0, w.st - 1);
    if (mm.backbone) w.st = Math.max(0, w.st - 1);
  });
  const tr = S.crew.find(w => w.assignment === "trainer");
  if (tr) {
    const w = S.crew
      .filter(x => !x.assignment && (x.level || levelFromXp(x.xp || 0)) < 10)
      .sort((a, b) => (a.level || levelFromXp(a.xp || 0)) - (b.level || levelFromXp(b.xp || 0)))[0];
    if (w) grantXp(w, 2, "Headquarters training");
  }
  const ar = S.crew.find(w => w.assignment === "archivist");
  if (ar && S.day % 3 === 0) S.r19Forms = (S.r19Forms || 0) + 1;
}
function pdEventsPanel() {
  const pending = S.pdEvents.pending,
    history = S.pdEvents.history;
  let h =
    '<p class="pd-intro">Requests and incidents from the people who keep this company running. Decisions are recorded in personnel history.</p>';
  if (pending.length)
    h +=
      '<div class="pd-list">' +
      pending
        .map(
          ev =>
            '<section class="pd-card"><small>DAY ' +
            ev.day +
            " · PERSONNEL MATTER</small><h3>" +
            esc(ev.title) +
            "</h3><p>" +
            esc(ev.body) +
            '</p><div class="pd-actions">' +
            ev.choices
              .map(
                ch =>
                  '<button class="b pd-action" data-action="personnel-event" data-id="' +
                  ev.id +
                  '" data-value="' +
                  ch.id +
                  '">' +
                  esc(ch.label) +
                  "</button>",
              )
              .join("") +
            "</div></section>",
        )
        .join("") +
      "</div>";
  else h += "<p>No outstanding personnel matters. The office is suspiciously quiet.</p>";
  if (history.length)
    h +=
      '<h3>Resolved matters</h3><div class="pd-list">' +
      history
        .slice(-8)
        .reverse()
        .map(
          x =>
            '<section class="pd-card"><small>DAY ' +
            x.day +
            "</small><b>" +
            esc(x.title) +
            "</b><small>" +
            esc(x.result) +
            "</small></section>",
        )
        .join("") +
      "</div>";
  return h;
}
function personnelDepartmentPanel(tab) {
  pdEnsure();
  const crew = S.crew,
    ret = S.retired || [];
  const worker = w =>
    '<div class="pd-worker"><div class="pd-face">' +
    faceOf(w) +
    "</div><div><b>" +
    esc(w.name) +
    "</b><small>" +
    esc(w.role) +
    " · Lv." +
    (w.level || levelFromXp(w.xp || 0)) +
    '</small><small class="pd-mood">' +
    pdMood(w) +
    " · " +
    w.morale +
    "/100</small><small>" +
    esc(pdProfileShort(w)) +
    "</small>" +
    (w.assignment
      ? "<small>HQ post: " + esc(PD_DUTIES[w.assignment]?.[0] || w.assignment) + "</small>"
      : "") +
    "</div></div>";
  const care = () =>
    '<p class="pd-intro">Treatment is purchased per employee. Basic care costs 6g and restores 4 HP plus 2 stress. Lasting injury treatment costs 14g, removes one injury and adds 1 maximum HP. The Village Clinic instead heals admitted crew during expedition days.</p><div class="pd-list">' +
    crew
      .map(
        w =>
          '<section class="pd-card">' +
          worker(w) +
          '<p class="pd-stats">HP ' +
          w.hp +
          "/" +
          w.max +
          " · Stress " +
          w.st +
          "/10 · Injuries " +
          (w.inj || 0) +
          "</p>" +
          (pdCareDraft && pdCareDraft.id === w.id
            ? '<div class="pd-confirm"><b>Confirm ' +
              (pdCareDraft.kind === "injury" ? "injury treatment" : "basic treatment") +
              "?</b><small>This will spend " +
              (pdCareDraft.kind === "injury" ? 14 : 6) +
              "g on " +
              esc(w.name) +
              '.</small><div class="pd-actions"><button class="b pd-action" data-action="personnel-recover-confirm">Confirm treatment</button><button class="b pd-action" data-action="personnel-recover-cancel">Cancel</button></div></div>'
            : '<div class="pd-actions"><button class="b pd-action" data-action="personnel-recover" data-id="' +
              w.id +
              '" data-value="basic" ' +
              (S.gold < 6 || clinicHas(w.id) || (w.hp >= w.max && w.st <= 0) ? "disabled" : "") +
              '>Treatment · 6g <small>+4 HP, −2 stress</small></button><button class="b pd-action" data-action="personnel-recover" data-id="' +
              w.id +
              '" data-value="injury" ' +
              (S.gold < 14 || clinicHas(w.id) || !(w.inj > 0) ? "disabled" : "") +
              ">Treat injury · 14g <small>Remove 1 injury, +1 max HP</small></button></div>") +
          "" +
          (clinicHas(w.id) ? "<small>Currently admitted to the Village Clinic.</small>" : "") +
          "</section>",
      )
      .join("") +
    "</div>";
  const bonds = () => {
    const pairs = [];
    for (let i = 0; i < crew.length; i++)
      for (let j = i + 1; j < crew.length; j++)
        pairs.push({ a: crew[i], b: crew[j], v: pdBond(crew[i].id, crew[j].id) });
    pairs.sort((a, b) => b.v - a.v);
    return (
      '<h3>Working relationships</h3><p class="pd-intro">Shared expeditions build trust. Stress slips and breakdowns can create lasting grudges.</p><div class="pd-list">' +
      (pairs.length
        ? pairs
            .map(x => {
              const label =
                x.v <= -2
                  ? "Grudge"
                  : x.v < 0
                    ? "Bad blood"
                    : x.v >= 5
                      ? "Trusted companions"
                      : x.v >= 3
                        ? "Familiar faces"
                        : x.v >= 1
                          ? "Recognise one another"
                          : "Barely acquainted";
              const last = (S.bondEvents || [])
                .filter(
                  e => (e.a === x.a.id && e.b === x.b.id) || (e.a === x.b.id && e.b === x.a.id),
                )
                .slice(-1)[0];
              return (
                '<section class="pd-card pd-pair"><b>' +
                esc(x.a.name) +
                " + " +
                esc(x.b.name) +
                "</b><small>" +
                label +
                " · " +
                x.v +
                '/5</small><div class="pd-bond"><i style="width:' +
                Math.max(0, x.v) * 20 +
                '%"></i></div>' +
                (last ? "<small>Day " + last.day + " · " + esc(last.reason) + "</small>" : "") +
                "</section>"
              );
            })
            .join("")
        : "<p>Not enough employees to establish relationships.</p>") +
      "</div>"
    );
  };
  const training = () => {
    const train = crew.filter(
      w => !w.assignment && !clinicHas(w.id) && (w.level || levelFromXp(w.xp || 0)) < 10,
    );
    let h =
      '<h3>Training</h3><p class="pd-intro">The company may purchase one training session per day: 8g for 10 XP, assigned to one employee. Retired veterans can still mentor one employee each per day for 5g and 6 XP. This is separate from the Training Officer post, which gives 2 XP to the lowest-level available employee each day while the company is on leave. Specialities unlock at Levels 3 and 7.</p><div class="pd-list">' +
      train
        .map(
          w =>
            '<section class="pd-card">' +
            worker(w) +
            '<button class="b pd-action" data-action="personnel-train" data-id="' +
            w.id +
            '" ' +
            (S.gold < 8 || S.trainingDay === S.day ? "disabled" : "") +
            ">" +
            (S.trainingDay === S.day ? "Session used today · 8g" : "Training session · 8g") +
            " <small>" +
            (S.trainingDay === S.day ? "Available tomorrow" : "+10 XP · one per day") +
            "</small></button></section>",
        )
        .join("") +
      "</div>";
    if (ret.length)
      h +=
        '<h3>Veteran mentors</h3><div class="pd-list">' +
        ret
          .map(
            (r, i) =>
              '<section class="pd-card"><b>' +
              esc(r.name) +
              "</b><small>Retired " +
              esc(r.role) +
              " · Lv." +
              r.level +
              '</small><div class="pd-actions">' +
              train
                .map(
                  w =>
                    '<button class="b pd-action" data-action="personnel-mentor" data-id="' +
                    w.id +
                    '" data-index="' +
                    i +
                    '" ' +
                    (S.gold < 5 || r.mentorDay === S.day ? "disabled" : "") +
                    ">Mentor " +
                    esc(w.name) +
                    " · 5g <small>+6 XP</small></button>",
                )
                .join("") +
              "</div></section>",
          )
          .join("") +
        "</div>";
    return h;
  };
  if (tab === "assign" || tab === "work") {
    const posts = Object.keys(PD_DUTIES)
      .map(k => {
        const holder = crew.find(w => w.assignment === k),
          pending =
            pdAssignDraft && pdAssignDraft.duty === k
              ? crew.find(w => w.id === pdAssignDraft.id)
              : null;
        let actions = "";
        if (pending) {
          const old = PD_DUTIES[pending.assignment]?.[0] || "field roster";
          actions =
            '<div class="pd-confirm"><b>Confirm appointment?</b><small>' +
            esc(pending.name) +
            " · " +
            (pending.assignment && pending.assignment !== k
              ? "Move from " + esc(old) + " to "
              : "Appoint as ") +
            esc(PD_DUTIES[k][0]) +
            '</small><div class="pd-actions"><button class="b pd-action" data-action="personnel-assign-confirm">Confirm appointment</button><button class="b pd-action" data-action="personnel-assign-cancel">Cancel</button></div></div>';
        } else if (holder) {
          const releasing = pdAssignDraft && pdAssignDraft.id === holder.id && !pdAssignDraft.duty;
          if (releasing)
            actions =
              '<div class="pd-confirm"><b>Release ' +
              esc(holder.name) +
              '?</b><div class="pd-actions"><button class="b pd-action" data-action="personnel-assign-confirm">Confirm release</button><button class="b pd-action" data-action="personnel-assign-cancel">Cancel</button></div></div>';
          else
            actions =
              '<button class="b pd-action" data-action="personnel-assign" data-id="' +
              holder.id +
              '" data-value="">Release to field roster</button>';
        } else if (pdAssignDraft && pdAssignDraft.duty !== k)
          actions = "<small>Finish or cancel the pending appointment first.</small>";
        else
          actions =
            '<div class="pd-actions">' +
            crew
              .filter(w => !clinicHas(w.id))
              .map(
                w =>
                  '<button class="b pd-action" data-action="personnel-assign" data-id="' +
                  w.id +
                  '" data-value="' +
                  k +
                  '">' +
                  (w.assignment ? "Move " + esc(w.name) : "Appoint " + esc(w.name)) +
                  "</button>",
              )
              .join("") +
            "</div>";
        return (
          '<section class="pd-card pd-post"><div><b>' +
          PD_DUTIES[k][0] +
          "</b><small>" +
          PD_DUTIES[k][1] +
          '</small></div><p class="pd-stats">' +
          (holder ? "Current holder: <b>" + esc(holder.name) + "</b>" : "Vacant post") +
          "</p>" +
          actions +
          "</section>"
        );
      })
      .join("");
    return (
      '<p class="pd-intro">Posts are permanent Headquarters jobs, not training sessions. Each post has one holder. For example, one employee can remain Quartermaster while another becomes Training Officer. Choose an employee, review the appointment shown on that post, then confirm it. Existing holders of other posts stay in place. Post-holders leave the expedition roster until released.</p><h3>Headquarters posts</h3><div class="pd-list">' +
      posts +
      "</div>" +
      training()
    );
  }
  if (tab === "relationships") {
    const recovery =
      '<h3>Recovery &amp; time off</h3><p class="pd-intro">Give an employee the day off. They recover 5 stress immediately and are unavailable for expeditions until tomorrow. A Welfare Officer improves this to 6 stress. No fee, no paperwork, just one day away from the cellar.</p><div class="pd-list">' +
      crew
        .map(
          w =>
            '<section class="pd-card pd-rest-card">' +
            worker(w) +
            '<p class="pd-stats">Stress ' +
            w.st +
            "/10" +
            (w.restDay === S.day ? " · Off duty today" : "") +
            '</p><button class="b pd-action" data-action="personnel-rest" data-id="' +
            w.id +
            '" ' +
            (S.trip || w.assignment || clinicHas(w.id) || w.restDay === S.day || w.st <= 0
              ? "disabled"
              : "") +
            ">" +
            (w.restDay === S.day
              ? "Day off taken"
              : w.st <= 0
                ? "No stress to recover"
                : "Give day off · Recover " +
                  (S.crew.some(x => x.assignment === "morale") ? 6 : 5) +
                  " stress") +
            "</button></section>",
        )
        .join("") +
      "</div>";
    return bonds() + recovery;
  }
  if (tab === "welfare")
    return '<p class="pd-intro">Employee treatment and injury care are handled by the Village Clinic.</p>';
  if (tab === "records")
    return (
      pdEventsPanel() +
      '<h3>Employment history</h3><p class="pd-intro">Service records, notable incidents, injuries and retirement status.</p><div class="pd-list">' +
      crew
        .map(
          w =>
            '<section class="pd-card">' +
            worker(w) +
            '<p class="pd-stats">' +
            (w.trips || 0) +
            " expeditions · " +
            (w.earn || 0) +
            "g · deepest " +
            (w.best || 0) +
            " · " +
            (w.injuries || 0) +
            " injuries</p>" +
            (w.bio || [])
              .slice(-4)
              .reverse()
              .map(x => '<small class="pd-history">' + esc(x) + "</small>")
              .join("") +
            (w.history || [])
              .slice(-3)
              .reverse()
              .map(
                x =>
                  "<small>Day " +
                  x.day +
                  " · depth " +
                  x.depth +
                  " · " +
                  x.crates +
                  " crates · +" +
                  x.earned +
                  "g</small>",
              )
              .join("") +
            "</section>",
        )
        .join("") +
      "</div>" +
      (ret.length
        ? '<h3>Retired staff</h3><div class="pd-list">' +
          ret
            .map(
              r =>
                '<section class="pd-card"><b>' +
                esc(r.name) +
                "</b><small>Retired " +
                esc(r.role) +
                " · Lv." +
                r.level +
                " · " +
                (r.trips || 0) +
                " expeditions</small><p>" +
                esc(r.benefitText || "Headquarters staff") +
                "</p></section>",
            )
            .join("") +
          "</div>"
        : "<p>No retired employees yet. Retirement is available from Level 5 in their personnel file.")
    );
  return "";
}
