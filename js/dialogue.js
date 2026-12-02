/* Negotiation tactics: every response is a kind of approach, and crew, traits and the other side's temperament all weigh in */
const TACT = {
  persuade: "Persuasion",
  intimidate: "Intimidation",
  deceive: "Deception",
  insight: "Reading intentions",
  physical: "Physical force",
  financial: "Financial",
  legal: "Legal",
  procedural: "Procedure",
};
const TACT_ROLES = {
  persuade: ["negotiator", "union"],
  intimidate: ["brawler", "headsman", "occultist"],
  deceive: ["cutpurse", "bureaucrat"],
  insight: ["scout", "auditor"],
  physical: ["brawler", "smith", "hauler", "headsman"],
  financial: ["accountant", "auditor"],
  legal: ["lawyer", "bureaucrat"],
  procedural: ["bureaucrat", "clerk"],
};
const TACT_TRAIT = {
  intimidate: ["tough"],
  physical: ["tough"],
  insight: ["sharp"],
  deceive: ["nimble"],
};
const TACT_OF = {
  rat_council: { A: "financial", B: "persuade", C: "intimidate" },
  foreman_ghost: { A: "procedural", B: "legal", C: "deceive" },
  collection_agent: { A: "financial", B: "legal", C: "financial" },
  bank_disaster: { A: "deceive", B: "financial", C: "intimidate" },
  rival_expedition: { A: "persuade", B: "financial" },
  shift_supervisor: { A: "deceive", B: "procedural", C: "persuade" },
  debt_assessor: { A: "financial", B: "financial", C: "insight" },
  canteen_ghost: { A: "persuade", B: "intimidate", C: "insight" },
  rival_foreman: { A: "persuade", B: "intimidate", C: "financial" },
  hr_representative: { A: "persuade", B: "legal", C: "deceive" },
};
const NPC_TEMPER = {
  rat_council: {
    like: ["financial", "persuade"],
    dislike: ["intimidate", "deceive"],
    read: "The council prizes procedure and recognition. Threats and flimflam make the whiskers bristle.",
  },
  foreman_ghost: {
    like: ["procedural", "legal"],
    dislike: ["physical", "intimidate"],
    read: "He is a creature of forms. Force passes straight through him; paperwork does not.",
  },
  collection_agent: {
    like: ["financial", "legal"],
    dislike: ["deceive", "intimidate"],
    read: "Tallies, not feelings. He notices a lie the way other people notice a draught.",
  },
  bank_disaster: {
    like: ["persuade", "legal"],
    dislike: ["intimidate"],
    read: "Something polite is still in there somewhere. Aggression only makes it more correct.",
  },
  rival_expedition: {
    like: ["persuade", "financial"],
    dislike: ["deceive"],
    read: "Tired, armed and practical. They respect a fair offer and remember being lied to.",
  },
  shift_supervisor: {
    like: ["procedural", "legal"],
    dislike: ["deceive"],
    read: "He is covering for someone. A bluff makes him dig in; a clean form lets him relax.",
  },
  debt_assessor: {
    like: ["financial", "procedural"],
    dislike: ["intimidate"],
    read: "He wants a number he can defend. Anything else is a problem he will have to write up.",
  },
  canteen_ghost: {
    like: ["persuade", "insight"],
    dislike: ["intimidate"],
    read: "Lonely, proud and fond of being remembered. Bullying her is how you lose the biscuits.",
  },
  rival_foreman: {
    like: ["intimidate", "persuade"],
    dislike: ["deceive"],
    read: "He respects strength and a straight deal. He takes a trick personally.",
  },
  hr_representative: {
    like: ["procedural", "legal"],
    dislike: ["deceive", "physical"],
    read: "Every sentence is being drafted into a file. Threats become evidence; clauses become cover.",
  },
};
Object.entries(TACT_OF).forEach(([id, m]) =>
  NEGOTIATIONS[id].options.forEach(o => {
    o.tactic = m[o.key] || o.tactic;
    o.nid = id;
  }),
);
function addTactic(id, key, t, label, desc, risk, rk, txt) {
  const R = v => ({ [rk]: v });
  const pk = {
    intimidate: {
      ok: { crates: 2, rep: R(-1), pass: true },
      part: { crates: 1, stress: 1, rep: R(-1) },
      fail: { hp: 2, stress: 1, rep: R(-1), clash: true },
    },
    deceive: {
      ok: { crates: 1, pass: true },
      part: { stress: 1 },
      fail: { hp: 1, stress: 1, rep: R(-1) },
    },
    physical: {
      ok: { crates: 2, pass: true },
      part: { hp: 1, stress: 1 },
      fail: { hp: 2, stress: 1, clash: true },
    },
    insight: { ok: { crates: 1, intel: 1, pass: true }, part: { intel: 1 }, fail: { stress: 1 } },
    persuade: {
      ok: { crates: 1, rep: R(1), pass: true },
      part: { rep: R(1), stress: 1 },
      fail: { stress: 1, rep: R(-1) },
    },
  }[t];
  const d = NEGOTIATIONS[id],
    bump = d.disaster ? 0.08 : 0;
  d.options.push({
    key,
    label,
    tactic: t,
    nid: id,
    approach: TACT[t],
    desc,
    baseRisk: risk + bump,
    roles: TACT_ROLES[t],
    repKey: rk,
    ok: Object.assign({ text: txt[0] }, pk.ok),
    part: Object.assign({ text: txt[1] }, pk.part),
    fail: Object.assign({ text: txt[2] }, pk.fail),
  });
}
addTactic(
  "rat_council",
  "D",
  "insight",
  "Study the Speaker’s whiskers for tells",
  "Work out what the council really wants before you commit.",
  0.18,
  "ratFavour",
  [
    "The left whisker twitches whenever ‘footwear’ is mentioned. It is a code for tribute. You offer the right thing before they ask, and a back passage opens.",
    "You catch half the code. The council seems amused rather than offended.",
    "You stare too long. The Speaker declares the staring a formal grievance.",
  ],
);
addTactic(
  "rat_council",
  "E",
  "deceive",
  "Claim to be inspectors from the Rodent Standards Board",
  "A bold bluff. They may not check.",
  0.42,
  "ratFavour",
  [
    "Nobody has verified the Rodent Standards Board in forty years. They hide the bad crates, then hand over the good ones to prove compliance.",
    "A junior councillor asks for identification. You flash a laundry ticket and leave quickly.",
    "The Rodent Standards Board, it turns out, is in the room. It is a rat.",
  ],
);
addTactic(
  "foreman_ghost",
  "D",
  "insight",
  "Read his clipboard for what he is really chasing",
  "Find the one line he actually cares about.",
  0.18,
  "underRep",
  [
    "The clipboard has only one unsigned line: a missing initial from 1911. You supply a convincing squiggle and he drifts off, content.",
    "You work out that he is stalling, but not why.",
    "You read upside down. He takes offence at both the staring and the penmanship.",
  ],
);
addTactic(
  "foreman_ghost",
  "E",
  "intimidate",
  "Threaten to report his unfinished shift to Head Office",
  "Ghosts fear very specific things.",
  0.5,
  "underRep",
  [
    "‘Head Office’ is the one phrase he cannot bear. He signs everything at once and flickers away.",
    "He signs, shaking, and files a counter-grievance on the way out.",
    "He goes cold. Quite literally. The air turns into a clipboard-shaped weight.",
  ],
);
addTactic(
  "collection_agent",
  "D",
  "intimidate",
  "Hint that accidents happen in the cellars",
  "Not a threat, merely an observation.",
  0.55,
  "bankStanding",
  [
    "He glances at the dark behind you, then at his own ledger, and decides the audit can wait.",
    "He leaves, but notes the remark in a file titled ‘Threats (Mild)’.",
    "Threatening the Bank’s agent in the Bank’s cellar is not, it turns out, a clever idea.",
  ],
);
addTactic(
  "collection_agent",
  "E",
  "insight",
  "Watch what he keeps checking in his ledger",
  "Find the line he is nervous about.",
  0.2,
  "bankStanding",
  [
    "He keeps glancing at one entry. You steer around it and find he wants a quiet outcome as much as you do.",
    "You notice the entry, not its meaning. He closes the ledger.",
    "He catches you reading. He underlines something.",
  ],
);
addTactic(
  "bank_disaster",
  "D",
  "insight",
  "Study how they move. Something is off",
  "Look for the pattern before they find yours.",
  0.22,
  "underRep",
  [
    "They move in perfect step and pause at the same moments. You time your retreat to the pause.",
    "You spot the pattern, but not the cue.",
    "The pattern is you. They are copying you.",
  ],
);
addTactic(
  "bank_disaster",
  "E",
  "persuade",
  "Appeal to what is left of their professional courtesy",
  "Be very polite. Be very, very polite.",
  0.38,
  "underRep",
  [
    "A flicker of a smile, then a polite cough. ‘Of course. Mind the door.’",
    "They acknowledge you warmly and keep walking toward you.",
    "‘Courtesy has been discontinued.’",
  ],
);
addTactic(
  "rival_expedition",
  "C",
  "intimidate",
  "Make it clear you would win a brawl",
  "They can count crowbars as well as you can.",
  0.5,
  "rivalRel",
  [
    "They count your crowbars, then their own, and suddenly remember an appointment.",
    "They let you pass, grumbling, and scratch a rude mark on your map.",
    "They had the same idea about counting crowbars.",
  ],
);
addTactic(
  "rival_expedition",
  "D",
  "deceive",
  "Bluff: claim the corridor ahead is flooded",
  "Send them back the way they came.",
  0.4,
  "rivalRel",
  [
    "They nod gravely and turn back. Your route is clear. You feel faintly bad.",
    "They send a scout ahead to check. You hurry.",
    "They find the corridor perfectly dry. And you.",
  ],
);
addTactic(
  "rival_expedition",
  "E",
  "physical",
  "Shoulder through the gap before they close it",
  "Quick, crude and entirely deniable.",
  0.55,
  "rivalRel",
  [
    "A short, crude, effective scrum. You are through, and so is a crate.",
    "You get through with a bruise and a rival crowbar-print on your coat.",
    "The gap was a trap. So was the second gap.",
  ],
);
addTactic(
  "shift_supervisor",
  "D",
  "intimidate",
  "Threaten to report his clocking-in irregularities",
  "Everyone has a timesheet they would rather not see audited.",
  0.5,
  "underRep",
  [
    "He pales and forgets he saw you.",
    "He lets you go, writes your names down, and underlines them.",
    "He reports you first. He has more forms.",
  ],
);
addTactic(
  "shift_supervisor",
  "E",
  "insight",
  "Check his sheet for who he is protecting",
  "The names he crosses out matter.",
  0.2,
  "underRep",
  [
    "Three names are crossed out in someone else’s ink. You mention none of them, and he lets you pass out of gratitude.",
    "You see the crossings, not the reason.",
    "You spot a name in the wrong column. It is yours.",
  ],
);
addTactic(
  "debt_assessor",
  "D",
  "intimidate",
  "Imply that notes can be lost in the dark",
  "Gently. He has a family. Possibly.",
  0.55,
  "bankStanding",
  [
    "He checks the shadows, checks his notes, and quietly rounds the valuation down.",
    "He pauses the audit, but writes ‘hostile’ in the margin.",
    "He finishes the audit in a very small, very angry handwriting.",
  ],
);
addTactic(
  "debt_assessor",
  "E",
  "deceive",
  "Present creatively adjusted depreciation notes",
  "Numbers can be coaxed into saying nice things.",
  0.42,
  "bankStanding",
  [
    "He finds the figures flattering. He says so twice.",
    "He accepts them but asks to see the originals, eventually.",
    "The ink is still wet. So is his temper.",
  ],
);
addTactic(
  "canteen_ghost",
  "D",
  "deceive",
  "Pretend to remember the canteen’s golden age",
  "Invent a custard. Commit to it.",
  0.4,
  "underRep",
  [
    "‘The Thursday custard!’ you say. She weeps with joy and slides a crate of 1950s rations across the counter.",
    "You guess wrong about custard. She is merely disappointed.",
    "There was no custard. You have insulted a memory.",
  ],
);
addTactic(
  "canteen_ghost",
  "E",
  "intimidate",
  "Demand the biscuits, hand on the lamp",
  "Risky when the other party is already dead.",
  0.5,
  "underRep",
  [
    "She has seen worse. She nonetheless slides a tin across the counter, quietly.",
    "She hands over one biscuit with immense dignity and no warmth.",
    "She is a ghost and a mother. Do not.",
  ],
);
addTactic(
  "rival_foreman",
  "D",
  "deceive",
  "Swap the corridor markers when he is not looking",
  "The oldest trick in the cellars.",
  0.42,
  "rivalRel",
  [
    "He follows your markers into a collapsed wing. The corridor is yours.",
    "He catches on halfway and splits the difference.",
    "He catches on at the start. He remembers faces.",
  ],
);
addTactic(
  "rival_foreman",
  "E",
  "physical",
  "Offer an arm-wrestle for the corridor",
  "Strength, but with rules.",
  0.5,
  "rivalRel",
  [
    "Your best arm wins by an ankle’s width. He shakes your hand and means it.",
    "A draw, which he calls a split decision.",
    "He wins. He wins very thoroughly.",
  ],
);
addTactic(
  "rival_foreman",
  "F",
  "insight",
  "Study how his crew looks at him",
  "Loyalty or fatigue? The difference is a crate.",
  0.2,
  "rivalRel",
  [
    "They are tired of him. You offer them an excuse to leave, and they take it.",
    "They are tired of him, but not of working.",
    "You mistook loyalty for fatigue.",
  ],
);
addTactic(
  "hr_representative",
  "D",
  "intimidate",
  "Mention what the cellars do to people who sign things",
  "Say it like a policy.",
  0.55,
  "underRep",
  [
    "She sets down the pen very slowly.",
    "She dates a form two weeks in advance and leaves.",
    "‘Is that a threat? I need that in writing.’",
  ],
);
addTactic(
  "hr_representative",
  "E",
  "persuade",
  "Appeal to her wish to go home on time",
  "Everyone has somewhere they would rather be.",
  0.35,
  "underRep",
  [
    "She checks the clock. You are both lying about knowing nothing. She waves you off.",
    "She gives you ten minutes of grace, formally.",
    "Overtime is her love language.",
  ],
);
const dlgTactics = id => {
  const d = NEGOTIATIONS[id];
  return d
    ? [...new Set(d.options.map(o => o.tactic).filter(Boolean))]
        .map(t => TACT[t].toLowerCase())
        .join(", ")
    : "";
};

NEGOTIATIONS.guild_inspector = {
  id: "guild_inspector",
  npc: "guildInspector",
  title: "Guild Safety Inspector",
  tag: "Negotiation encounter · Safety Checkpoint",
  opening: () => {
    const g = gS();
    return g >= 2
      ? "The Inspector glances at your lantern, then at your stamps, and almost smiles. “Registered crew. Let us keep this brief.”"
      : g <= -2
        ? "The Inspector turns to a page headed with your company name. “Ah. Censured. How convenient for my morning.”"
        : "A figure in a hard hat blocks the corridor with a clipboard. “Guild safety inspection. Oil, injuries, Form R-19. Whichever you are missing.”";
  },
  speakerHint: P =>
    pickSpeaker(P, ["bureaucrat", "clerk", "lawyer", "union", "accountant", "negotiator"]),
  options: [
    {
      key: "A",
      label: "Present clean papers and a Form R-19",
      approach: "Compliance · Low risk",
      desc: "Best with a Form R-19 on hand. Standing +1 and a 10g hazard rebate.",
      baseRisk: 0.24,
      roles: ["bureaucrat", "clerk", "accountant"],
      forms: 1,
      repKey: "guildStanding",
      ok: {
        text: "Every box is ticked. The Inspector stamps a commendation and files your rebate before you can ask.",
        gold: 10,
        forms: 1,
        rep: { guildStanding: 1 },
        pass: true,
      },
      part: {
        text: "Two boxes are missing, but he lets you carry on and makes a note.",
        stress: 1,
        pass: true,
      },
      fail: {
        text: "“Incomplete.” He fines the crew on the spot and marks you down.",
        stress: 2,
        rep: { guildStanding: -1 },
      },
    },
    {
      key: "B",
      label: "Bribe the Inspector",
      approach: "Transactional · Spend 8g",
      desc: "Quick passage. If he is the honest kind, standing drops.",
      costGold: () => 8,
      baseRisk: 0.3,
      roles: ["negotiator", "scout"],
      ok: {
        text: "A coin vanishes into the clipboard. “Passage granted. Mind the damp.”",
        pass: true,
      },
      part: {
        text: "He pockets the coin and waves you through, glaring at the paperwork you did not show him.",
        stress: 1,
        pass: true,
      },
      fail: {
        text: "“Is this a bribe?” He is delighted. A fine, a note on your file and a lecture.",
        stress: 2,
        rep: { guildStanding: -1 },
      },
    },
    {
      key: "C",
      label: "Argue a technicality",
      approach: "Procedural · Lawyer / Union Rep / Bureaucrat",
      desc: "Turn his checklist against him. Standing +1 and a crate of confiscated rival gear.",
      baseRisk: 0.5,
      roles: ["lawyer", "union", "bureaucrat"],
      repKey: "guildStanding",
      ok: {
        text: "You cite his own checklist back at him. He issues a safety commendation and hands over a crate of confiscated rival gear.",
        crates: 1,
        rep: { guildStanding: 1 },
        pass: true,
      },
      part: {
        text: "He concedes one point, leaves in a sulk and is sure to be back.",
        stress: 1,
        pass: true,
      },
      fail: {
        text: "He cites the same clause, slower. You are written up.",
        stress: 2,
        rep: { guildStanding: -1 },
      },
    },
  ],
};
EV.push(
  {
    n: "Guild Safety Inspector",
    min: 2,
    dlgId: "guild_inspector",
    weight: 1.1,
    c: [
      { t: "Present yourselves for inspection", y: "t", dlg: "guild_inspector" },
      {
        t: "Slip past the clipboard",
        y: "s",
        p: 0.3,
        g: 1,
        h: 1,
        s: 1,
        ok: "You duck behind a pipe and re-emerge beyond his jurisdiction.",
        no: "He was standing behind the pipe, with a form for that too.",
      },
    ],
  },
  {
    n: "The Rat Council",
    min: 1,
    dlgId: "rat_council",
    weight: 1.4,
    c: [
      { t: "Open negotiations with the council", y: "t", dlg: "rat_council" },
      {
        t: "Scatter them with boots and clubs",
        y: "f",
        p: 0.35,
        g: 2,
        h: 3,
        s: 1,
        ok: "Democracy dies. Loot does not.",
        no: "Quorum achieved. Teeth, too.",
      },
      {
        t: "Tip-toe around the chamber",
        y: "s",
        p: 0.25,
        g: 1,
        h: 1,
        s: 1,
        ok: "You pass unnoticed past their tiny benches.",
        no: "A floorboard squeaks. Forty pairs of eyes turn.",
      },
    ],
  },
  {
    n: "The Foreman Ghost",
    min: 2,
    dlgId: "foreman_ghost",
    weight: 1.4,
    c: [
      { t: "Step up to the shift desk and talk", y: "t", dlg: "foreman_ghost" },
      {
        t: "Tear down the checkpoint gate",
        y: "f",
        p: 0.42,
        g: 3,
        h: 3,
        s: 2,
        ok: "The spectral barrier shatters. You grab the petty cash.",
        no: "You cannot punch a grievance procedure.",
      },
      {
        t: "Slip past while he inspects his clipboard",
        y: "s",
        p: 0.3,
        g: 2,
        h: 2,
        s: 1,
        ok: "Quiet boots carry you past the desk.",
        no: "“No running in the corridor!”",
      },
    ],
  },
  {
    n: "The Collection Agent",
    min: 2,
    dlgId: "collection_agent",
    weight: 1.35,
    c: [
      { t: "Enter negotiations with the agent", y: "t", dlg: "collection_agent" },
      {
        t: "Refuse payment and fight off seizure",
        y: "f",
        p: 0.45,
        g: 4,
        h: 4,
        s: 2,
        ok: "He drops his collection satchel and retreats.",
        no: "His brass-shod ledger hits like an anvil.",
      },
      {
        t: "Duck into a side maintenance duct",
        y: "s",
        p: 0.32,
        g: 2,
        h: 2,
        s: 2,
        ok: "You bypass the field audit entirely.",
        no: "He hears your coins jingling in the pipe.",
      },
    ],
  },
  {
    n: "Authorised Representatives of the Bank",
    min: 3,
    dlgId: "bank_disaster",
    weight: 1.15,
    c: [
      { t: "Attempt to salvage the conversation", y: "t", dlg: "bank_disaster" },
      {
        t: "Strike first before they close in",
        y: "f",
        p: 0.48,
        g: 4,
        h: 4,
        s: 3,
        ok: "A desperate brawl clears the exit.",
        no: "They were already hungry.",
      },
      {
        t: "Back away slowly without eye contact",
        y: "s",
        p: 0.36,
        g: 1,
        h: 3,
        s: 3,
        ok: "You slip into the shadows while they argue over portions.",
        no: "Something blocks the passage behind you.",
      },
    ],
  },
  {
    n: "A rival expedition blocks the gallery",
    min: 2,
    dlgId: "rival_expedition",
    weight: 1.25,
    c: [
      { t: "Parley with their foreman", y: "t", dlg: "rival_expedition" },
      {
        t: "Fight for the right of way",
        y: "f",
        p: 0.42,
        g: 4,
        h: 4,
        s: 2,
        ok: "They abandon a crate in the retreat.",
        no: "They came prepared for a turf war.",
      },
      {
        t: "Wait out their lantern patrol",
        y: "s",
        p: 0.28,
        g: 2,
        h: 2,
        s: 1,
        ok: "You take the route behind them and find dropped wages.",
        no: "Their rear lookout spots your light.",
      },
    ],
  },
  {
    n: "The Shift Supervisor",
    min: 1,
    dlgId: "shift_supervisor",
    weight: 1.3,
    c: [
      { t: "Report to the attendance desk", y: "t", dlg: "shift_supervisor" },
      {
        t: "Knock over the briefing stand",
        y: "f",
        p: 0.4,
        g: 3,
        h: 3,
        s: 2,
        ok: "The stand topples and spills old pay tokens.",
        no: "He swings his pickaxe with forty-seven years of practice.",
      },
      {
        t: "Slip behind the roster board",
        y: "s",
        p: 0.28,
        g: 2,
        h: 2,
        s: 1,
        ok: "You cross while he hunts for his red pen.",
        no: "Your boot squeaks against the iron rail.",
      },
    ],
  },
  {
    n: "The Debt Assessor",
    min: 2,
    zone: 3,
    dlgId: "debt_assessor",
    weight: 1.3,
    c: [
      { t: "Submit to a verbal valuation", y: "t", dlg: "debt_assessor" },
      {
        t: "Refuse the valuation by force",
        y: "f",
        p: 0.44,
        g: 4,
        h: 4,
        s: 2,
        ok: "He drops his valuation ledger and backs off.",
        no: "His calipers have sharp edges.",
      },
      {
        t: "Step behind the archive partition",
        y: "s",
        p: 0.3,
        g: 2,
        h: 2,
        s: 1,
        ok: "You slip past while he checks his watch.",
        no: "He spots your shadow under the partition.",
      },
    ],
  },
  {
    n: "The Canteen Ghost",
    min: 1,
    zone: 1,
    dlgId: "canteen_ghost",
    weight: 1.3,
    c: [
      { t: "Step up to the mess counter", y: "t", dlg: "canteen_ghost" },
      {
        t: "Clear the counter in a rush",
        y: "f",
        p: 0.38,
        g: 3,
        h: 3,
        s: 2,
        ok: "Tins and coins rattle across the boards.",
        no: "The soup ladle hits harder than expected.",
      },
      {
        t: "Slide past the serving hatch",
        y: "s",
        p: 0.26,
        g: 2,
        h: 1,
        s: 1,
        ok: "You clear the counter without drawing a glance.",
        no: "A teacup clatters and draws its attention.",
      },
    ],
  },
  {
    n: "The Rival Foreman",
    min: 2,
    zone: 5,
    dlgId: "rival_foreman",
    weight: 1.3,
    c: [
      { t: "Discuss the claim stakes", y: "t", dlg: "rival_foreman" },
      {
        t: "Pull up their claim stakes",
        y: "f",
        p: 0.42,
        g: 4,
        h: 4,
        s: 2,
        ok: "They pull back rather than bleed over a stake.",
        no: "They defend their markers with iron bars.",
      },
      {
        t: "Circle around outside their line",
        y: "s",
        p: 0.28,
        g: 2,
        h: 2,
        s: 1,
        ok: "You bypass the stakes and claim a quiet seam.",
        no: "Their scout catches movement in the dust.",
      },
    ],
  },
  {
    n: "The HR Representative",
    min: 2,
    dlgId: "hr_representative",
    weight: 1.2,
    c: [
      { t: "Speak with the HR Representative", y: "t", dlg: "hr_representative" },
      {
        t: "Flip the personnel desk",
        y: "f",
        p: 0.42,
        g: 3,
        h: 4,
        s: 2,
        ok: "Forms scatter and a cash box comes loose.",
        no: "She files an immediate incident report with teeth.",
      },
      {
        t: "Duck under the filing racks",
        y: "s",
        p: 0.3,
        g: 2,
        h: 2,
        s: 2,
        ok: "You slip past while she sorts incident slips.",
        no: "A drawer slides out and blocks your path.",
      },
    ],
  },
);
