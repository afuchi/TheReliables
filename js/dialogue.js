const NEGOTIATIONS={
 rat_council:{
  id:"rat_council",npc:"ratCouncil",title:"The Rat Council",tag:"Negotiation encounter · Sub-floor Chamber",
  opening:()=>{
   const m=S.npcMem.ratCouncil||{};
   if(m.status==="allied")return"The Rat Council squints at your papers. “You are on the list. Your boots are still ugly, but the dues are paid.”";
   if(m.status==="offended")return"The Speaker bangs a tiny hammer. “You wanted management. Here we are. And we are hungry.”";
   return"The rats block the way. Their leader points at your boots. “Those look like trouble. Got papers saying otherwise?”";
  },
  speakerHint:P=>pickSpeaker(P,["union","negotiator","scout","bureaucrat"]),
  options:[
   {key:"A",label:"Pay them off",approach:"Transactional · Low risk",desc:"Pay 8g (4g if they like you). Get through and find a stash.",costGold:()=>((S.rep.ratFavour||0)>=2?4:8),baseRisk:.16,roles:["accountant","negotiator","scout"],repKey:"ratFavour",
    ok:{text:"The treasurer bites each coin, nods solemnly, and stamps your boots ‘TEMPORARILY PERMITTED’. A side tunnel opens onto an unguarded stash.",crates:2,rep:{ratFavour:1},mem:"bribed",pass:true},
    part:{text:"They pocket the silver, mutter about inflation, and point you towards a half-empty locker. The Council has recorded this as a successful monetary policy.",crates:1,stress:1,mem:"bribed"},
    fail:{text:"They take the coins as an admission of guilt and levy an immediate footwear surcharge on your shins.",hp:2,stress:1,rep:{ratFavour:-1},mem:"fined"}},
   {key:"B",label:"Respect the rat union",approach:"Diplomatic · Long-term benefit",desc:"Tell them their union is the real boss.",baseRisk:.22,roles:["union","lawyer","bureaucrat","negotiator"],traits:["silver"],repKey:"ratFavour",
    ok:{text:"A tiny gavel falls in unison. You are entered into the minutes as Fraternal Observers. They gift a courtesy crate and promise future assistance.",crates:1,rep:{ratFavour:2,underRep:1},mem:"allied",pass:true},
    part:{text:"The council accepts provisional recognition pending a thirty-day inspection of your soles. Modest goodwill earned.",rep:{ratFavour:1},stress:1,mem:"allied"},
    fail:{text:"Your wording violates Clause 9 of the Whisker Accord. You are cited for unlicenced cobbling.",stress:2,rep:{ratFavour:-1},mem:"offended"}},
   {key:"C",label:"Ask for the boss",approach:"Confrontational · High risk",desc:"Pick a fight with the people in charge. High risk.",baseRisk:.62,roles:["brawler","lawyer"],repKey:"ratFavour",
    ok:{text:"Your sheer audacity convinces them you must be Senior Regional Rat Management. They scatter in panic, dropping two crates of tribute.",crates:2,rep:{ratFavour:-2,underRep:1},mem:"offended"},
    part:{text:"“We ARE management,” the Speaker hisses. You retreat hastily under a hail of gavel blows and insults.",hp:2,stress:2,crates:-1,rep:{ratFavour:-2},mem:"offended"},
    fail:{text:"The council adjourns into a teeth-first subcommittee. Quorum is achieved immediately.",stress:2,rep:{ratFavour:-2},mem:"offended",clash:true}}
  ]
 },
 foreman_ghost:{
  id:"foreman_ghost",npc:"foremanGhost",title:"The Foreman Ghost",tag:"Negotiation encounter · Shift Checkpoint",
  opening:()=>{
   const m=S.npcMem.foremanGhost||{};
   if(m.status==="paperwork")return"The Foreman Ghost hovers over a spectral clipboard. “Reliable filers. Excellent. The next batch of shift logs is ready for countersignature. The last batch is still awaiting its own countersignature.”";
   if(m.status==="tricked")return"The Foreman Ghost squints through his translucent spectacles. “Wait a minute. I never did finish auditing last century’s overtime…”";
   return"Nobody leaves until the shift report is complete. This includes people who have already left.";
  },
  speakerHint:P=>pickSpeaker(P,["bureaucrat","clerk","accountant","union","scout"]),
  options:[
   {key:"A",label:"Fill out the paperwork",approach:"Procedural · Spend oil for Access Document",desc:"Burn 1 oil while completing triplicate shift forms.",costOil:1,baseRisk:.15,roles:["bureaucrat","clerk","accountant"],repKey:"underRep",
    ok:{text:"Every box initialled in damp ink. The Foreman stamps an official Access Document and waves you through with a crate of unclaimed hazard pay.",crates:1,doc:"Access Document",rep:{underRep:1},mem:"paperwork",pass:true},
    part:{text:"Halfway through page four the wick sputters, but he accepts the draft and hands over a provisional Access Document.",doc:"Access Document",stress:1,mem:"paperwork",pass:true},
    fail:{text:"Wrong column on Form 19C. He confiscates your draft and lectures you until the oil is wasted.",stress:2,mem:"annoyed"}},
   {key:"B",label:"Explain that the company has changed ownership",approach:"Persuasion check · Bypass encounter",desc:"Tell him the Bank has a new owner now.",baseRisk:.32,roles:["lawyer","negotiator","accountant","bureaucrat"],traits:["silver"],repKey:"bankStanding",
    ok:{text:"He checks his charter, sighs like a leaky boiler, and concludes you belong to another department entirely. Clear passage granted.",crates:1,rep:{underRep:1},mem:"bypassed",pass:true},
    part:{text:"He disputes the merger date, yet grudgingly lets you pass while he drafts a query to Head Office.",stress:1,mem:"bypassed",pass:true},
    fail:{text:"“Then you owe back-dues under both regimes.” Cold spectral fingers seize your collars.",hp:2,stress:2,rep:{underRep:-1},clash:true}},
   {key:"C",label:"Ask whether he has completed his own timesheet",approach:"Misdirection · Slip past",desc:"Keep him busy with his own forms while you sneak past.",baseRisk:.26,roles:["scout","union","bureaucrat","cutpurse"],repKey:"underRep",
    ok:{text:"He freezes, muttering about unpaid twilight differentials in 1894. The dispute predates the current wage structure, the current calendar, and possibly the tunnel. Your crew slips past and pockets a petty-cash tin.",crates:2,mem:"tricked",pass:true},
    part:{text:"He begins arguing with himself about meal breaks. You slip past safely, though his muttering rattles everyone’s nerves.",stress:1,mem:"tricked",pass:true},
    fail:{text:"“I am salaried, you insolent casual!” He slams the spectral gate across the tunnel.",hp:1,stress:2,mem:"annoyed",clash:true}}
  ]
 },
 collection_agent:{
  id:"collection_agent",npc:"collectionAgent",title:"The Collection Agent",tag:"Negotiation encounter · Field Audit",
  opening:()=>{
   const m=S.npcMem.collectionAgent||{};
   if(m.status==="contract")return"The Collection Agent taps a brass pocket watch. “Have you recovered that delinquent account yet, or are we adding interest today?”";
   if(m.status==="disputed")return"The Collection Agent narrows his eyes at your briefcase. “Brought your legal department again, I see.”";
   return"The Bank’s Collection Agent blocks the gallery with a black ledger. “Field reconciliation. Settle something now, or we repossess on the spot.”";
  },
  speakerHint:P=>pickSpeaker(P,["accountant","lawyer","negotiator","brawler"]),
  options:[
   {key:"A",label:"Pay something towards the outstanding balance",approach:"Concession · Pay 12g off debt",desc:"Pay 12g directly off principal and improve Bank Standing.",costGold:()=>12,baseRisk:.10,roles:["accountant","negotiator"],repKey:"bankStanding",
    ok:{text:"He enters the 12g remittance in neat red ink, reduces your debt, and notes your cooperative attitude in the margin.",debtDelta:-12,rep:{bankStanding:2},mem:"paid",pass:true},
    part:{text:"He credits 12g to your account after deducting a 2g field-receipt fee. Standing slightly improved.",debtDelta:-10,rep:{bankStanding:1},stress:1,mem:"paid",pass:true},
    fail:{text:"He pockets the gold as ‘accrued stationary interest’ without touching the principal.",stress:2,rep:{bankStanding:0},mem:"paid"}},
   {key:"B",label:"Challenge the validity of the debt",approach:"Legal / Financial · Accountant/Lawyer bonus",desc:"Point out the missing signatures and dodgy fees.",baseRisk:.38,roles:["accountant","lawyer","auditor","bureaucrat"],traits:["silver"],repKey:"bankStanding",
    ok:{text:"Your citation of unratified sub-clauses forces him to write off 25g of phantom interest and surrender a seized crate. He requests the citations in triplicate, for future disputes.",debtDelta:-25,crates:1,rep:{bankStanding:1,underRep:1},mem:"disputed",pass:true},
    part:{text:"He concedes a clerical irregularity and trims 10g from your balance, though he promises a stricter audit next time.",debtDelta:-10,stress:1,rep:{bankStanding:-1},mem:"disputed",pass:true},
    fail:{text:"He produces your wet signature on page forty. The penalty fee is added immediately—and he reaches for his truncheon.",debtDelta:15,stress:2,rep:{bankStanding:-2},clash:true}},
   {key:"C",label:"Offer to collect another debtor",approach:"Opportunistic · Gain contract",desc:"Take a Debtor Contract for +15g advance and future heat.",baseRisk:.24,roles:["brawler","scout","negotiator","cutpurse"],repKey:"rivalRel",
    ok:{text:"He hands over a sealed Debtor Contract and a 15g advance. Underground locals will view you as Bank muscle.",gold:15,doc:"Debtor Contract",rep:{bankStanding:1,underRep:-1,rivalRel:-1},mem:"contract",pass:true,ach:"subcontractor"},
    part:{text:"He assigns you a messy delinquent file with no advance, promising payment upon recovery. Word spreads fast below.",doc:"Debtor Contract",stress:1,rep:{underRep:-1,rivalRel:-1},mem:"contract",pass:true,ach:"subcontractor"},
    fail:{text:"“You ARE the other debtor,” he replies calmly, calling in his bailiffs.",stress:2,rep:{bankStanding:-1},clash:true}}
  ]
 },
 bank_disaster:{
  id:"bank_disaster",npc:"eatenReps",title:"Authorised Representatives",tag:"Compromised negotiation · Already going poorly",disaster:true,
  opening:()=>"“We are authorised representatives of the Bank.”\nA long pause from the dark.\n“We know. We ate your last representatives.”",
  speakerHint:P=>pickSpeaker(P,["brawler","scout","lawyer","negotiator"]),
  options:[
   {key:"A",label:"Disavow the Bank entirely",approach:"Damage control · Sacrifice Bank Standing",desc:"Say you are just here for the junk, not the Bank.",baseRisk:.35,roles:["union","scout","negotiator"],traits:["silver"],repKey:"underRep",
    ok:{text:"They laugh—a wet, echoing sound—and toss you a half-eaten satchel of crates so long as you never mention banking again.",crates:2,rep:{bankStanding:-2,underRep:1},pass:true},
    part:{text:"They spare your throats on condition you leave immediately. Nerves are shredded, but everyone keeps their limbs.",stress:3,rep:{bankStanding:-2},pass:true},
    fail:{text:"“You’re wearing their lanyard.” They lunge before you can unclip it.",hp:2,stress:3,rep:{bankStanding:-1},clash:true}},
   {key:"B",label:"Offer a ‘field settlement’ of supplies",approach:"Appeasement · Spend 1 oil",desc:"Leave a crate and some oil, then get out.",costOil:1,baseRisk:.28,roles:["brawler","accountant"],
    ok:{text:"Distracted by the rummaging, they let your crew slip back into the corridor unbitten.",crates:-1,stress:1,pass:true},
    part:{text:"They take the offering and take a parting swipe at the rearguard as you scramble out.",crates:-1,hp:2,stress:2,pass:true},
    fail:{text:"The offering only whets their appetite. Combat is unavoidable.",crates:-1,hp:2,stress:3,clash:true}},
   {key:"C",label:"Cite the Bank’s anti-consumption liability clause",approach:"Absurd bravado · Extreme risk",desc:"Threaten to sue them after you are dead.",baseRisk:.76,roles:["lawyer","bureaucrat"],traits:["silver"],
    ok:{text:"A Lawyer’s sheer deadpan delivery triggers an acute bout of indigestion. They retreat, leaving behind the previous representatives’ briefcase.",crates:3,gold:10,rep:{bankStanding:2},pass:true},
    part:{text:"They pause just long enough to chew on the legal terminology, allowing a bruised withdrawal.",hp:3,stress:3},
    fail:{text:"“Delicious. Paperwork.” They attack immediately with full enthusiasm.",hp:3,stress:4,clash:true}}
  ]
 },
 rival_expedition:{
  id:"rival_expedition",npc:"rivalCrew",title:"Rival Company Patrol",tag:"Negotiation encounter · Disputed Gallery",
  opening:()=>{
   const r=(S.rep&&S.rep.rivalRel)||0;
   if(r>=2)return"A rival crew lowers their lanterns and nods. “The Reliables. Good to see someone else who knows what the Bank is really doing.”";
   if(r<=-2)return"A rival foreman spits on the flagstones. “Your company undercut our last claim. Give us one reason not to take your crates.”";
   return"A rival expedition blocks the junction, lamps raised and crowbars resting on their shoulders.";
  },
  speakerHint:P=>pickSpeaker(P,["negotiator","union","scout","brawler"]),
  options:[
   {key:"A",label:"Propose a route-sharing agreement",approach:"Cooperation · Improve Rival Relations",desc:"Split corridor markings and share hazard notes.",baseRisk:.24,roles:["negotiator","scout","union"],traits:["silver"],repKey:"rivalRel",
    ok:{text:"Maps are compared in the lantern light. They mark a safe cache and part on professional terms.",crates:2,rep:{rivalRel:2,underRep:1},pass:true},
    part:{text:"An uneasy truce is agreed. No loot shared, but nobody swings a crowbar either.",rep:{rivalRel:1},stress:1,pass:true},
    fail:{text:"They pretend to agree, then crowd your flank in the dark.",hp:2,stress:2,rep:{rivalRel:-1},clash:true}},
   {key:"B",label:"Trade Access Documents or field intel",approach:"Barter · Leverage papers",desc:"Exchange corridor intel for salvage.",baseRisk:.18,roles:["accountant","lawyer","cutpurse"],
    ok:{text:"Their foreman whistles appreciatively at your paperwork and trades two heavy crates for the tip.",crates:2,rep:{rivalRel:1},pass:true},
    part:{text:"You swap notes for a single crate and a warning about the lower shaft.",crates:1,stress:1,pass:true},
    fail:{text:"They call your papers forged and demand your whole pack.",stress:2,rep:{rivalRel:-1},clash:true}}
  ]
 },
 shift_supervisor:{
  id:"shift_supervisor",npc:"shiftSupervisor",title:"The Shift Supervisor",tag:"Negotiation encounter · Attendance Desk",
  opening:()=>{
   const m=S.npcMem.shiftSupervisor||{};
   if(m.status==="signed")return"The Shift Supervisor peers over a ledger already smudged with your name. “Night shift is active. Do not lose the tin.”";
   if(m.status==="exempt")return"The Shift Supervisor taps a bereavement stamp. “Clause 9 still stands, regrettably. Keep your voice down.”";
   if(m.status==="redundant")return"The Shift Supervisor stares at a stopped pocket watch. “Closure is a management rumour. Still, your boots are in the way.”";
   return"You are forty-seven years late for the morning briefing. This is not a disciplinary matter; the disciplinary matter is that you have not signed the sheet.";
  },
  speakerHint:P=>pickSpeaker(P,["clerk","bureaucrat","lawyer","union","negotiator","scout"]),
  options:[
   {key:"A",label:"Sign the sheet under a false name",approach:"Clerical · Unclaimed wages or dock",desc:"Write a fake name on the sheet.",baseRisk:.26,roles:["clerk","bureaucrat","scout","cutpurse"],traits:["silver"],repKey:"underRep",
    ok:{text:"He files your signature under Night Shift without looking up and slides over a rusted lunch tin full of old wages.",crates:2,rep:{underRep:1},mem:"signed",pass:true},
    part:{text:"The alias passes inspection, though he marks you down as late and adds a minor clerical surcharge.",crates:1,stress:1,mem:"signed",pass:true},
    fail:{text:"He recognises the handwriting from a previous fatal accident and docks you on the spot.",hp:2,stress:2,rep:{underRep:-1},mem:"hostile",clash:true}},
   {key:"B",label:"Request a retroactive bereavement exemption",approach:"Procedural · Clause 9 waiver",desc:"Say the dead crew count as bereavement leave.",baseRisk:.34,roles:["lawyer","accountant","bureaucrat"],traits:["silver"],repKey:"bankStanding",
    ok:{text:"Technically valid under Clause 9. He stamps your paperwork and waves you past with a crate of petty salvage.",crates:1,rep:{underRep:1},mem:"exempt",pass:true},
    part:{text:"He accepts the exemption in principle and lets you pass, though he insists the paperwork remains open.",stress:1,mem:"exempt",pass:true},
    fail:{text:"Exemptions require a death certificate. He offers to issue one immediately.",hp:2,stress:2,mem:"hostile",clash:true}},
   {key:"C",label:"Point out the mine closed decades ago",approach:"Direct · Redundancy dispute",desc:"Tell him the mine shut years ago.",baseRisk:.42,roles:["union","negotiator","auditor"],repKey:"underRep",
    ok:{text:"He stares at his pocket watch, accepts redundancy, and leaves his keys on the crate.",crates:2,rep:{underRep:1},mem:"redundant",pass:true},
    part:{text:"He mutters about unapproved restructuring and steps aside while drafting a formal protest.",stress:1,mem:"redundant",pass:true},
    fail:{text:"He insists closure is a management rumour and swings his pickaxe to prove operational readiness.",hp:2,stress:2,rep:{underRep:-1},mem:"hostile",clash:true}}
  ]
 },
 debt_assessor:{
  id:"debt_assessor",npc:"debtAssessor",title:"The Debt Assessor",tag:"Negotiation encounter · Field Valuation",
  opening:()=>{
   const m=S.npcMem.debtAssessor||{};
   if(m.status==="paid")return"The Debt Assessor flips to a prior goodwill entry. “Goodwill is temporary. Interest is not. Hold still.”";
   if(m.status==="disputed")return"The Debt Assessor adjusts his calipers. “Depreciation is being reviewed by Head Office. Meanwhile, you are here.”";
   return"Good news. Your company has been selected for a field valuation. Please remain still while we determine which parts of it are technically company property.";
  },
  speakerHint:P=>pickSpeaker(P,["accountant","auditor","bureaucrat","scout","lawyer"]),
  options:[
   {key:"A",label:"Offer a small down payment to pause the audit",approach:"Concession · Pay 10g",desc:"Hand over 10g to pause valuation.",costGold:()=>10,baseRisk:.18,roles:["accountant","negotiator"],repKey:"bankStanding",
    ok:{text:"The assessor logs a Goodwill Gesture, pockets the coin, and points toward an unguarded deposit box.",crates:2,rep:{bankStanding:1},mem:"paid",pass:true},
    part:{text:"He takes the 10g and halts the valuation for now, though your nerves do not improve.",stress:1,rep:{bankStanding:1},mem:"paid",pass:true},
    fail:{text:"Cash payments require a receipt book he left upstairs. He confiscates a crate as collateral instead.",crates:-1,stress:2,rep:{bankStanding:-1},mem:"hostile"}},
   {key:"B",label:"Dispute the depreciation rate on your crew",approach:"Accounting · Rebate or claim",desc:"Say the crew was already falling apart when you got them.",baseRisk:.34,roles:["accountant","auditor","lawyer"],traits:["silver"],repKey:"bankStanding",
    ok:{text:"You prove your workers were already broken on arrival. He adjusts the ledger in your favour and leaves a rebate.",gold:12,crates:1,rep:{bankStanding:1},mem:"disputed",pass:true},
    part:{text:"He trims a fraction off the valuation and lets you move on without further filing.",stress:1,mem:"disputed",pass:true},
    fail:{text:"He agrees, reclassifies the crew as Scrap, and attempts to collect them. The valuation is disputed on the grounds that several are still speaking.",hp:2,stress:2,rep:{bankStanding:-1},mem:"hostile",clash:true}},
   {key:"C",label:"Ask to see his Bank identification",approach:"Inspection · Check credentials",desc:"Ask to see his Bank badge.",baseRisk:.38,roles:["bureaucrat","scout","clerk"],repKey:"underRep",
    ok:{text:"His badge expired three receivers ago. Embarrassed, he drops his briefcase and retreats.",crates:2,rep:{underRep:1},mem:"disputed",pass:true},
    part:{text:"His credentials are barely legible, so he hurries along rather than argue the margin.",stress:1,pass:true},
    fail:{text:"His badge is a brass knuckle. He presents it at close range.",hp:2,stress:2,mem:"hostile",clash:true}}
  ]
 },
 canteen_ghost:{
  id:"canteen_ghost",npc:"canteenGhost",title:"The Canteen Ghost",tag:"Negotiation encounter · Mess Counter",
  opening:()=>{
   const m=S.npcMem.canteenGhost||{};
   if(m.status==="tab")return"The Canteen Ghost rattles a chipped saucer. “Mr Gripe’s tab is still open. Everybody else’s is too.”";
   if(m.status==="union")return"The Canteen Ghost leans across the counter. “Biscuit rules are under review by the pantry committee.”";
   return"Tea is mandatory. Biscuit allocation is one per surviving member, subject to availability, committee approval, and the continued existence of the biscuit.";
  },
  speakerHint:P=>pickSpeaker(P,["union","brawler","negotiator","scout"]),
  options:[
   {key:"A",label:"Drink the tea without asking what is in it",approach:"Compliance · Quiet acceptance",desc:"Take the mug as ordered.",baseRisk:.20,roles:["scout","medic","physician"],repKey:"underRep",
    ok:{text:"Warm, bitter, and surprisingly restorative. There is a tarnished coin at the bottom of the mug.",gold:10,crates:1,rep:{underRep:1},pass:true},
    part:{text:"The tea is lukewarm and thin, but you finish the shift without incident.",stress:1,pass:true},
    fail:{text:"The tea is cold bog water. The Canteen Ghost records a satisfactory serving temperature. Morale declines, but the form is complete.",stress:2,rep:{underRep:-1}}},
   {key:"B",label:"File a complaint about the biscuit shortage",approach:"Grievance · Union Rep/Brawler",desc:"Kick up a fuss about the one-biscuit rule.",baseRisk:.32,roles:["union","brawler"],repKey:"underRep",
    ok:{text:"The ghost respects industrial action and slides an unopened tin across the counter.",crates:2,rep:{underRep:1},mem:"union",pass:true},
    part:{text:"A single extra crumb is conceded after a lengthy lecture on pantry budgets.",stress:1,mem:"union",pass:true},
    fail:{text:"Complaints are handled behind the counter. The ladle comes out.",hp:2,stress:2,rep:{underRep:-1},clash:true}},
   {key:"C",label:"Ask who paid for the last round",approach:"Inquiry · Negotiator/Silver Tongue",desc:"Look at the tab behind the tea urn.",baseRisk:.28,roles:["negotiator","accountant","clerk"],traits:["silver"],repKey:"bankStanding",
    ok:{text:"It remembers an unpaid tab from Mr Gripe himself and hands over a sealed petty-cash envelope.",crates:2,gold:8,mem:"tab",pass:true},
    part:{text:"The slate is smudged, so you settle with a polite nod and slip past.",stress:1,mem:"tab",pass:true},
    fail:{text:"It checks the slate and discovers the tab belongs to you.",stress:2,crates:-1,rep:{bankStanding:-1}}}
  ]
 },
 rival_foreman:{
  id:"rival_foreman",npc:"rivalForeman",title:"The Rival Foreman",tag:"Negotiation encounter · Claim Marker",
  opening:()=>{
   const r=(S.rep&&S.rep.rivalRel)||0;
   if(r>=2)return"The Rival Foreman knocks ash from his pipe. “Split the seam clean and we don’t have to file a turf dispute.”";
   if(r<=-2)return"The Rival Foreman glares at your boots. “You again. Our stakes were driven before your company existed.”";
   return"Our claim stakes were here first. Your boots are trespassing on company assets.";
  },
  speakerHint:P=>pickSpeaker(P,["negotiator","union","lawyer","brawler","scout","bureaucrat"]),
  options:[
   {key:"A",label:"Propose a fifty-fifty split of the corridor",approach:"Bargain · Negotiator/Union Rep",desc:"Divide corridor salvage evenly.",baseRisk:.26,roles:["negotiator","union"],traits:["silver"],repKey:"rivalRel",
    ok:{text:"He spits, shakes hands, and points out a trap his own scout nearly walked into.",crates:2,rep:{rivalRel:1},pass:true},
    part:{text:"You share the passage quietly, taking only what fits without an argument.",crates:1,stress:1,rep:{rivalRel:1},pass:true},
    fail:{text:"He agrees to a fifty-fifty division, takes the upper half of your crates, and leaves you with the floor. The contract is technically fulfilled.",crates:-1,stress:2,rep:{rivalRel:-1}}},
   {key:"B",label:"Threaten to report their unlicensed dig to the Bank",approach:"Leverage · Lawyer/Brawler",desc:"Threaten to send the Bank after them.",baseRisk:.38,roles:["lawyer","brawler","auditor"],repKey:"rivalRel",
    ok:{text:"Nobody wants an audit. They back off quickly, leaving a heavy sack behind.",crates:2,rep:{rivalRel:-1},pass:true},
    part:{text:"They grumble and clear the passage, though nobody parts friendly.",stress:1,rep:{rivalRel:-1},pass:true},
    fail:{text:"They laugh—they already work for Collections—and move in to collect.",hp:2,stress:2,rep:{rivalRel:-2,bankStanding:1},clash:true}},
   {key:"C",label:"Trade local route notes for passage",approach:"Exchange · Scout/Bureaucrat",desc:"Trade your map notes for a clear way through.",baseRisk:.24,roles:["scout","bureaucrat","clerk"],repKey:"rivalRel",
    ok:{text:"A clean exchange. You get safe passage and a marked map of a side stash.",crates:2,rep:{rivalRel:1},pass:true},
    part:{text:"They accept your notes and let you through without further trouble.",stress:1,pass:true},
    fail:{text:"Their map leads straight into a collapsed shaft.",hp:2,stress:2,rep:{rivalRel:-1}}}
  ]
 },
 hr_representative:{
  id:"hr_representative",npc:"hrRep",title:"The HR Representative",tag:"Compromised negotiation · Personnel Desk",disaster:true,
  opening:()=>"Ah, the replacements. Do try to last until Friday; the paperwork for mid-week fatalities is dreadful.",
  speakerHint:P=>pickSpeaker(P,["lawyer","bureaucrat","clerk","scout","negotiator"]),
  options:[
   {key:"A",label:"Ask about the severance package",approach:"Blunt inquiry · Locker keys or fee",desc:"Ask about provisions before Friday.",baseRisk:.34,roles:["union","negotiator"],traits:["silver"],repKey:"underRep",
    ok:{text:"She is amused enough to toss you a key ring from the previous crew’s locker.",crates:2,rep:{underRep:1},pass:true},
    part:{text:"She hands over a policy pamphlet and lets you move along before filing anything.",stress:1,pass:true},
    fail:{text:"There is no severance, only a collection fee. She takes it out of your hide.",hp:2,stress:2,rep:{bankStanding:-1},clash:true}},
   {key:"B",label:"Claim you are external contractors",approach:"Jurisdiction · Lawyer/Bureaucrat",desc:"Argue outside internal HR policy.",baseRisk:.32,roles:["lawyer","bureaucrat","accountant"],repKey:"bankStanding",
    ok:{text:"External contractors are exempt from her jurisdiction. She sighs and lets you pass.",crates:1,pass:true},
    part:{text:"She notes your contractor status in pencil and waves you out of her sight.",stress:1,pass:true},
    fail:{text:"Contractors are billed double for breathing company air.",gold:8,stress:2,rep:{bankStanding:-1}}},
   {key:"C",label:"Hand her a blank Form 27B and walk briskly away",approach:"Distraction · Clerk/Scout",desc:"Slip down the tunnel while she checks it.",baseRisk:.30,roles:["clerk","scout","cutpurse"],repKey:"underRep",
    ok:{text:"She stops to inspect the margin width. You gain a clean head start while she determines whether the blank form is properly blank.",crates:2,pass:true},
    part:{text:"She mutters about missing stamps while you clear the doorway.",stress:1,pass:true},
    fail:{text:"She finishes checking it before you reach the corner. She has marked the form “suspiciously concise”.",hp:2,stress:2,clash:true}}
  ]
 }
};
/* Negotiation tactics: every response is a kind of approach, and crew, traits and the other side's temperament all weigh in */
const TACT={persuade:"Persuasion",intimidate:"Intimidation",deceive:"Deception",insight:"Reading intentions",physical:"Physical force",financial:"Financial",legal:"Legal",procedural:"Procedure"};
const TACT_ROLES={persuade:["negotiator","union"],intimidate:["brawler","headsman","occultist"],deceive:["cutpurse","bureaucrat"],insight:["scout","auditor"],physical:["brawler","smith","hauler","headsman"],financial:["accountant","auditor"],legal:["lawyer","bureaucrat"],procedural:["bureaucrat","clerk"]};
const TACT_TRAIT={intimidate:["tough"],physical:["tough"],insight:["sharp"],deceive:["nimble"]};
const TACT_OF={
 rat_council:{A:"financial",B:"persuade",C:"intimidate"},
 foreman_ghost:{A:"procedural",B:"legal",C:"deceive"},
 collection_agent:{A:"financial",B:"legal",C:"financial"},
 bank_disaster:{A:"deceive",B:"financial",C:"intimidate"},
 rival_expedition:{A:"persuade",B:"financial"},
 shift_supervisor:{A:"deceive",B:"procedural",C:"persuade"},
 debt_assessor:{A:"financial",B:"financial",C:"insight"},
 canteen_ghost:{A:"persuade",B:"intimidate",C:"insight"},
 rival_foreman:{A:"persuade",B:"intimidate",C:"financial"},
 hr_representative:{A:"persuade",B:"legal",C:"deceive"}
};
const NPC_TEMPER={
 rat_council:{like:["financial","persuade"],dislike:["intimidate","deceive"],read:"The council prizes procedure and recognition. Threats and flimflam make the whiskers bristle."},
 foreman_ghost:{like:["procedural","legal"],dislike:["physical","intimidate"],read:"He is a creature of forms. Force passes straight through him; paperwork does not."},
 collection_agent:{like:["financial","legal"],dislike:["deceive","intimidate"],read:"Tallies, not feelings. He notices a lie the way other people notice a draught."},
 bank_disaster:{like:["persuade","legal"],dislike:["intimidate"],read:"Something polite is still in there somewhere. Aggression only makes it more correct."},
 rival_expedition:{like:["persuade","financial"],dislike:["deceive"],read:"Tired, armed and practical. They respect a fair offer and remember being lied to."},
 shift_supervisor:{like:["procedural","legal"],dislike:["deceive"],read:"He is covering for someone. A bluff makes him dig in; a clean form lets him relax."},
 debt_assessor:{like:["financial","procedural"],dislike:["intimidate"],read:"He wants a number he can defend. Anything else is a problem he will have to write up."},
 canteen_ghost:{like:["persuade","insight"],dislike:["intimidate"],read:"Lonely, proud and fond of being remembered. Bullying her is how you lose the biscuits."},
 rival_foreman:{like:["intimidate","persuade"],dislike:["deceive"],read:"He respects strength and a straight deal. He takes a trick personally."},
 hr_representative:{like:["procedural","legal"],dislike:["deceive","physical"],read:"Every sentence is being drafted into a file. Threats become evidence; clauses become cover."}
};
Object.entries(TACT_OF).forEach(([id,m])=>NEGOTIATIONS[id].options.forEach(o=>{o.tactic=m[o.key]||o.tactic;o.nid=id}));
function addTactic(id,key,t,label,desc,risk,rk,txt){
 const R=v=>({[rk]:v});
 const pk={
  intimidate:{ok:{crates:2,rep:R(-1),pass:true},part:{crates:1,stress:1,rep:R(-1)},fail:{hp:2,stress:1,rep:R(-1),clash:true}},
  deceive:{ok:{crates:1,pass:true},part:{stress:1},fail:{hp:1,stress:1,rep:R(-1)}},
  physical:{ok:{crates:2,pass:true},part:{hp:1,stress:1},fail:{hp:2,stress:1,clash:true}},
  insight:{ok:{crates:1,intel:1,pass:true},part:{intel:1},fail:{stress:1}},
  persuade:{ok:{crates:1,rep:R(1),pass:true},part:{rep:R(1),stress:1},fail:{stress:1,rep:R(-1)}}
 }[t];
 const d=NEGOTIATIONS[id],bump=d.disaster?.08:0;
 d.options.push({key,label,tactic:t,nid:id,approach:TACT[t],desc,baseRisk:risk+bump,roles:TACT_ROLES[t],repKey:rk,
  ok:Object.assign({text:txt[0]},pk.ok),part:Object.assign({text:txt[1]},pk.part),fail:Object.assign({text:txt[2]},pk.fail)});
}
addTactic("rat_council","D","insight","Study the Speaker’s whiskers for tells","Work out what the council really wants before you commit.",.18,"ratFavour",["The left whisker twitches whenever ‘footwear’ is mentioned. It is a code for tribute. You offer the right thing before they ask, and a back passage opens.","You catch half the code. The council seems amused rather than offended.","You stare too long. The Speaker declares the staring a formal grievance."]);
addTactic("rat_council","E","deceive","Claim to be inspectors from the Rodent Standards Board","A bold bluff. They may not check.",.42,"ratFavour",["Nobody has verified the Rodent Standards Board in forty years. They hide the bad crates, then hand over the good ones to prove compliance.","A junior councillor asks for identification. You flash a laundry ticket and leave quickly.","The Rodent Standards Board, it turns out, is in the room. It is a rat."]);
addTactic("foreman_ghost","D","insight","Read his clipboard for what he is really chasing","Find the one line he actually cares about.",.18,"underRep",["The clipboard has only one unsigned line: a missing initial from 1911. You supply a convincing squiggle and he drifts off, content.","You work out that he is stalling, but not why.","You read upside down. He takes offence at both the staring and the penmanship."]);
addTactic("foreman_ghost","E","intimidate","Threaten to report his unfinished shift to Head Office","Ghosts fear very specific things.",.5,"underRep",["‘Head Office’ is the one phrase he cannot bear. He signs everything at once and flickers away.","He signs, shaking, and files a counter-grievance on the way out.","He goes cold. Quite literally. The air turns into a clipboard-shaped weight."]);
addTactic("collection_agent","D","intimidate","Hint that accidents happen in the cellars","Not a threat, merely an observation.",.55,"bankStanding",["He glances at the dark behind you, then at his own ledger, and decides the audit can wait.","He leaves, but notes the remark in a file titled ‘Threats (Mild)’.","Threatening the Bank’s agent in the Bank’s cellar is not, it turns out, a clever idea."]);
addTactic("collection_agent","E","insight","Watch what he keeps checking in his ledger","Find the line he is nervous about.",.2,"bankStanding",["He keeps glancing at one entry. You steer around it and find he wants a quiet outcome as much as you do.","You notice the entry, not its meaning. He closes the ledger.","He catches you reading. He underlines something."]);
addTactic("bank_disaster","D","insight","Study how they move. Something is off","Look for the pattern before they find yours.",.22,"underRep",["They move in perfect step and pause at the same moments. You time your retreat to the pause.","You spot the pattern, but not the cue.","The pattern is you. They are copying you."]);
addTactic("bank_disaster","E","persuade","Appeal to what is left of their professional courtesy","Be very polite. Be very, very polite.",.38,"underRep",["A flicker of a smile, then a polite cough. ‘Of course. Mind the door.’","They acknowledge you warmly and keep walking toward you.","‘Courtesy has been discontinued.’"]);
addTactic("rival_expedition","C","intimidate","Make it clear you would win a brawl","They can count crowbars as well as you can.",.5,"rivalRel",["They count your crowbars, then their own, and suddenly remember an appointment.","They let you pass, grumbling, and scratch a rude mark on your map.","They had the same idea about counting crowbars."]);
addTactic("rival_expedition","D","deceive","Bluff: claim the corridor ahead is flooded","Send them back the way they came.",.4,"rivalRel",["They nod gravely and turn back. Your route is clear. You feel faintly bad.","They send a scout ahead to check. You hurry.","They find the corridor perfectly dry. And you."]);
addTactic("rival_expedition","E","physical","Shoulder through the gap before they close it","Quick, crude and entirely deniable.",.55,"rivalRel",["A short, crude, effective scrum. You are through, and so is a crate.","You get through with a bruise and a rival crowbar-print on your coat.","The gap was a trap. So was the second gap."]);
addTactic("shift_supervisor","D","intimidate","Threaten to report his clocking-in irregularities","Everyone has a timesheet they would rather not see audited.",.5,"underRep",["He pales and forgets he saw you.","He lets you go, writes your names down, and underlines them.","He reports you first. He has more forms."]);
addTactic("shift_supervisor","E","insight","Check his sheet for who he is protecting","The names he crosses out matter.",.2,"underRep",["Three names are crossed out in someone else’s ink. You mention none of them, and he lets you pass out of gratitude.","You see the crossings, not the reason.","You spot a name in the wrong column. It is yours."]);
addTactic("debt_assessor","D","intimidate","Imply that notes can be lost in the dark","Gently. He has a family. Possibly.",.55,"bankStanding",["He checks the shadows, checks his notes, and quietly rounds the valuation down.","He pauses the audit, but writes ‘hostile’ in the margin.","He finishes the audit in a very small, very angry handwriting."]);
addTactic("debt_assessor","E","deceive","Present creatively adjusted depreciation notes","Numbers can be coaxed into saying nice things.",.42,"bankStanding",["He finds the figures flattering. He says so twice.","He accepts them but asks to see the originals, eventually.","The ink is still wet. So is his temper."]);
addTactic("canteen_ghost","D","deceive","Pretend to remember the canteen’s golden age","Invent a custard. Commit to it.",.4,"underRep",["‘The Thursday custard!’ you say. She weeps with joy and slides a crate of 1950s rations across the counter.","You guess wrong about custard. She is merely disappointed.","There was no custard. You have insulted a memory."]);
addTactic("canteen_ghost","E","intimidate","Demand the biscuits, hand on the lamp","Risky when the other party is already dead.",.5,"underRep",["She has seen worse. She nonetheless slides a tin across the counter, quietly.","She hands over one biscuit with immense dignity and no warmth.","She is a ghost and a mother. Do not."]);
addTactic("rival_foreman","D","deceive","Swap the corridor markers when he is not looking","The oldest trick in the cellars.",.42,"rivalRel",["He follows your markers into a collapsed wing. The corridor is yours.","He catches on halfway and splits the difference.","He catches on at the start. He remembers faces."]);
addTactic("rival_foreman","E","physical","Offer an arm-wrestle for the corridor","Strength, but with rules.",.5,"rivalRel",["Your best arm wins by an ankle’s width. He shakes your hand and means it.","A draw, which he calls a split decision.","He wins. He wins very thoroughly."]);
addTactic("rival_foreman","F","insight","Study how his crew looks at him","Loyalty or fatigue? The difference is a crate.",.2,"rivalRel",["They are tired of him. You offer them an excuse to leave, and they take it.","They are tired of him, but not of working.","You mistook loyalty for fatigue."]);
addTactic("hr_representative","D","intimidate","Mention what the cellars do to people who sign things","Say it like a policy.",.55,"underRep",["She sets down the pen very slowly.","She dates a form two weeks in advance and leaves.","‘Is that a threat? I need that in writing.’"]);
addTactic("hr_representative","E","persuade","Appeal to her wish to go home on time","Everyone has somewhere they would rather be.",.35,"underRep",["She checks the clock. You are both lying about knowing nothing. She waves you off.","She gives you ten minutes of grace, formally.","Overtime is her love language."]);
const dlgTactics=id=>{const d=NEGOTIATIONS[id];return d?[...new Set(d.options.map(o=>o.tactic).filter(Boolean))].map(t=>TACT[t].toLowerCase()).join(", "):""};

NEGOTIATIONS.guild_inspector={id:"guild_inspector",npc:"guildInspector",title:"Guild Safety Inspector",tag:"Negotiation encounter · Safety Checkpoint",
 opening:()=>{const g=gS();return g>=2?"The Inspector glances at your lantern, then at your stamps, and almost smiles. “Registered crew. Let us keep this brief.”":g<=-2?"The Inspector turns to a page headed with your company name. “Ah. Censured. How convenient for my morning.”":"A figure in a hard hat blocks the corridor with a clipboard. “Guild safety inspection. Oil, injuries, Form R-19. Whichever you are missing.”"},
 speakerHint:P=>pickSpeaker(P,["bureaucrat","clerk","lawyer","union","accountant","negotiator"]),
 options:[
  {key:"A",label:"Present clean papers and a Form R-19",approach:"Compliance · Low risk",desc:"Best with a Form R-19 on hand. Standing +1 and a 10g hazard rebate.",baseRisk:.24,roles:["bureaucrat","clerk","accountant"],forms:1,repKey:"guildStanding",
   ok:{text:"Every box is ticked. The Inspector stamps a commendation and files your rebate before you can ask.",gold:10,forms:1,rep:{guildStanding:1},pass:true},
   part:{text:"Two boxes are missing, but he lets you carry on and makes a note.",stress:1,pass:true},
   fail:{text:"“Incomplete.” He fines the crew on the spot and marks you down.",stress:2,rep:{guildStanding:-1}}},
  {key:"B",label:"Bribe the Inspector",approach:"Transactional · Spend 8g",desc:"Quick passage. If he is the honest kind, standing drops.",costGold:()=>8,baseRisk:.3,roles:["negotiator","scout"],
   ok:{text:"A coin vanishes into the clipboard. “Passage granted. Mind the damp.”",pass:true},
   part:{text:"He pockets the coin and waves you through, glaring at the paperwork you did not show him.",stress:1,pass:true},
   fail:{text:"“Is this a bribe?” He is delighted. A fine, a note on your file and a lecture.",stress:2,rep:{guildStanding:-1}}},
  {key:"C",label:"Argue a technicality",approach:"Procedural · Lawyer / Union Rep / Bureaucrat",desc:"Turn his checklist against him. Standing +1 and a crate of confiscated rival gear.",baseRisk:.5,roles:["lawyer","union","bureaucrat"],repKey:"guildStanding",
   ok:{text:"You cite his own checklist back at him. He issues a safety commendation and hands over a crate of confiscated rival gear.",crates:1,rep:{guildStanding:1},pass:true},
   part:{text:"He concedes one point, leaves in a sulk and is sure to be back.",stress:1,pass:true},
   fail:{text:"He cites the same clause, slower. You are written up.",stress:2,rep:{guildStanding:-1}}}
 ]};
EV.push(
 {n:"Guild Safety Inspector",min:2,dlgId:"guild_inspector",weight:1.1,c:[
  {t:"Present yourselves for inspection",y:"t",dlg:"guild_inspector"},
  {t:"Slip past the clipboard",y:"s",p:.3,g:1,h:1,s:1,ok:"You duck behind a pipe and re-emerge beyond his jurisdiction.",no:"He was standing behind the pipe, with a form for that too."}
 ]},
 {n:"The Rat Council",min:1,dlgId:"rat_council",weight:1.4,c:[
  {t:"Open negotiations with the council",y:"t",dlg:"rat_council"},
  {t:"Scatter them with boots and clubs",y:"f",p:.35,g:2,h:3,s:1,ok:"Democracy dies. Loot does not.",no:"Quorum achieved. Teeth, too."},
  {t:"Tip-toe around the chamber",y:"s",p:.25,g:1,h:1,s:1,ok:"You pass unnoticed past their tiny benches.",no:"A floorboard squeaks. Forty pairs of eyes turn."}
 ]},
 {n:"The Foreman Ghost",min:2,dlgId:"foreman_ghost",weight:1.4,c:[
  {t:"Step up to the shift desk and talk",y:"t",dlg:"foreman_ghost"},
  {t:"Tear down the checkpoint gate",y:"f",p:.42,g:3,h:3,s:2,ok:"The spectral barrier shatters. You grab the petty cash.",no:"You cannot punch a grievance procedure."},
  {t:"Slip past while he inspects his clipboard",y:"s",p:.3,g:2,h:2,s:1,ok:"Quiet boots carry you past the desk.",no:"“No running in the corridor!”"}
 ]},
 {n:"The Collection Agent",min:2,dlgId:"collection_agent",weight:1.35,c:[
  {t:"Enter negotiations with the agent",y:"t",dlg:"collection_agent"},
  {t:"Refuse payment and fight off seizure",y:"f",p:.45,g:4,h:4,s:2,ok:"He drops his collection satchel and retreats.",no:"His brass-shod ledger hits like an anvil."},
  {t:"Duck into a side maintenance duct",y:"s",p:.32,g:2,h:2,s:2,ok:"You bypass the field audit entirely.",no:"He hears your coins jingling in the pipe."}
 ]},
 {n:"Authorised Representatives of the Bank",min:3,dlgId:"bank_disaster",weight:1.15,c:[
  {t:"Attempt to salvage the conversation",y:"t",dlg:"bank_disaster"},
  {t:"Strike first before they close in",y:"f",p:.48,g:4,h:4,s:3,ok:"A desperate brawl clears the exit.",no:"They were already hungry."},
  {t:"Back away slowly without eye contact",y:"s",p:.36,g:1,h:3,s:3,ok:"You slip into the shadows while they argue over portions.",no:"Something blocks the passage behind you."}
 ]},
 {n:"A rival expedition blocks the gallery",min:2,dlgId:"rival_expedition",weight:1.25,c:[
  {t:"Parley with their foreman",y:"t",dlg:"rival_expedition"},
  {t:"Fight for the right of way",y:"f",p:.42,g:4,h:4,s:2,ok:"They abandon a crate in the retreat.",no:"They came prepared for a turf war."},
  {t:"Wait out their lantern patrol",y:"s",p:.28,g:2,h:2,s:1,ok:"You take the route behind them and find dropped wages.",no:"Their rear lookout spots your light."}
 ]},
 {n:"The Shift Supervisor",min:1,dlgId:"shift_supervisor",weight:1.3,c:[
  {t:"Report to the attendance desk",y:"t",dlg:"shift_supervisor"},
  {t:"Knock over the briefing stand",y:"f",p:.40,g:3,h:3,s:2,ok:"The stand topples and spills old pay tokens.",no:"He swings his pickaxe with forty-seven years of practice."},
  {t:"Slip behind the roster board",y:"s",p:.28,g:2,h:2,s:1,ok:"You cross while he hunts for his red pen.",no:"Your boot squeaks against the iron rail."}
 ]},
 {n:"The Debt Assessor",min:2,zone:3,dlgId:"debt_assessor",weight:1.3,c:[
  {t:"Submit to a verbal valuation",y:"t",dlg:"debt_assessor"},
  {t:"Refuse the valuation by force",y:"f",p:.44,g:4,h:4,s:2,ok:"He drops his valuation ledger and backs off.",no:"His calipers have sharp edges."},
  {t:"Step behind the archive partition",y:"s",p:.30,g:2,h:2,s:1,ok:"You slip past while he checks his watch.",no:"He spots your shadow under the partition."}
 ]},
 {n:"The Canteen Ghost",min:1,zone:1,dlgId:"canteen_ghost",weight:1.3,c:[
  {t:"Step up to the mess counter",y:"t",dlg:"canteen_ghost"},
  {t:"Clear the counter in a rush",y:"f",p:.38,g:3,h:3,s:2,ok:"Tins and coins rattle across the boards.",no:"The soup ladle hits harder than expected."},
  {t:"Slide past the serving hatch",y:"s",p:.26,g:2,h:1,s:1,ok:"You clear the counter without drawing a glance.",no:"A teacup clatters and draws its attention."}
 ]},
 {n:"The Rival Foreman",min:2,zone:5,dlgId:"rival_foreman",weight:1.3,c:[
  {t:"Discuss the claim stakes",y:"t",dlg:"rival_foreman"},
  {t:"Pull up their claim stakes",y:"f",p:.42,g:4,h:4,s:2,ok:"They pull back rather than bleed over a stake.",no:"They defend their markers with iron bars."},
  {t:"Circle around outside their line",y:"s",p:.28,g:2,h:2,s:1,ok:"You bypass the stakes and claim a quiet seam.",no:"Their scout catches movement in the dust."}
 ]},
 {n:"The HR Representative",min:2,dlgId:"hr_representative",weight:1.2,c:[
  {t:"Speak with the HR Representative",y:"t",dlg:"hr_representative"},
  {t:"Flip the personnel desk",y:"f",p:.42,g:3,h:4,s:2,ok:"Forms scatter and a cash box comes loose.",no:"She files an immediate incident report with teeth."},
  {t:"Duck under the filing racks",y:"s",p:.30,g:2,h:2,s:2,ok:"You slip past while she sorts incident slips.",no:"A drawer slides out and blocks your path."}
 ]}
);

function pickSpeaker(P,prefRoles){
 if(!P||!P.length)return null;
 for(const r of prefRoles){const f=P.find(w=>w.role===r);if(f)return f}
 const sil=P.find(w=>w.k==="silver");if(sil)return sil;
 return P[0];
}

function startDialogue(id){
 ensureRep();
 const def=NEGOTIATIONS[id];
 if(!def)return;
 const P=party();
 const sp=def.speakerHint(P);
 S.trip.dlg={id,speakerId:sp?sp.id:null};
 sfx("talkOpen");
 render();
}

function evalDlgOption(opt,P,sp){
 ensureRep();
 let risk=opt.baseRisk;
 const tags=[];
 if(S.trip&&S.trip.intel){risk-=.1;tags.push({t:"Intelligence: −10% risk",cls:"adv"})}
 const matchedRoles=P.filter(w=>opt.roles&&opt.roles.includes(w.role));
 if(matchedRoles.length){
  const best=matchedRoles[0];
  const info=ROLE_DLG[best.role]||{label:best.role,bonus:.12};
  risk-=info.bonus;
 }
 if(P.some(w=>w.k==="silver")&&((opt.traits&&opt.traits.includes("silver"))||opt.key!=="C")){
  risk-=.07;
  tags.push({t:"Silver Tongue: −7% risk",cls:"adv"});
 }
 if(P.some(w=>hasSpec(w,"mandatory_reconsideration"))){
  risk-=.10;
  tags.push({t:"Mandatory Reconsideration: −10% risk",cls:"adv"});
 }
 if(P.some(w=>hasSpec(w,"field_tactics"))||P.some(w=>hasSpec(w,"trap_sense"))){
  risk-=.05;
  tags.push({t:"Speciality poise: −5% risk",cls:"adv"});
 }
 if((S.retired||[]).some(r=>r.role==="bureaucrat")){
  risk-=.06;
  tags.push({t:"Retired Bureaucrat: −6% risk",cls:"adv"});
 }
 if(P.some(w=>w.k==="panic")&&opt.baseRisk>=.3){
  risk+=.06;
  tags.push({t:"Nervy crew: +6% pressure",cls:"risk"});
 }
 if(P.some(w=>w.k==="lucky")){
  risk-=.04;
  tags.push({t:"Fortunate: −4% risk",cls:"adv"});
 }
 if(S.items.some(x=>x.n==="Agatha's hand mirror")){
  risk-=.10;
  tags.push({t:"Agatha's mirror: −10% risk",cls:"adv"});
 }
 if(opt.id==="B"&&S.docs.includes("Access Document")){
  risk-=.10;
  tags.push({t:"Access Document: −10% risk",cls:"adv"});
 }
 if(opt.repKey){
  const rv=S.rep[opt.repKey]||0;
  if(rv!==0){
   risk-=rv*.03;
   const lbl=REP_META.find(m=>m.k===opt.repKey).n;
   tags.push({t:`${lbl} (${rv>0?"+":""}${rv}): ${rv>0?"−":"+"}${Math.abs(rv*3)}% risk`,cls:rv>0?"adv":"risk"});
  }
 }
 const insightful=P.some(w=>w.role==="scout"||w.role==="auditor"||w.k==="sharp");
 const tac=opt.tactic;
 if(tac){
  const tm=P.find(w=>(TACT_ROLES[tac]||[]).includes(w.role)&&!matchedRoles.includes(w));
  if(tm){risk-=.07;tags.push({t:`${tm.name} (${tm.role}) suits ${TACT[tac].toLowerCase()}: −7% risk`,cls:"adv",show:1})}
  const tw=P.find(w=>(TACT_TRAIT[tac]||[]).includes(w.k));
  if(tw){risk-=.04;tags.push({t:`${TRAITS[tw.k].n}: −4% risk`,cls:"adv",show:1})}
  if(sp&&sp.st>=6&&["persuade","deceive","insight"].includes(tac)){risk+=.05;tags.push({t:"Frayed speaker: +5% risk",cls:"risk",show:1})}
  if(["intimidate","physical"].includes(tac)){const av=P.reduce((a,w)=>a+w.hp/w.max,0)/Math.max(1,P.length);if(av<=.45){risk+=.06;tags.push({t:"Battered crew: +6% risk",cls:"risk",show:1})}}
  const nt=opt.nid&&NPC_TEMPER[opt.nid];
  if(nt){
   if(nt.like.includes(tac)){risk-=.06;tags.push({t:"They are receptive to this: −6% risk",cls:"adv",hid:1})}
   if(nt.dislike.includes(tac)){const pen=insightful?.03:.06;risk+=pen;tags.push({t:`They resent this approach: +${Math.round(pen*100)}% risk`,cls:"risk",hid:1})}
  }
 }
 if(opt.forms&&(S.r19Forms||0)>=1){risk-=.12;tags.push({t:"Form R-19 on hand: −12% risk",cls:"adv"})}
 {const did=S.trip&&S.trip.dlg&&S.trip.dlg.id;if(gS()>=4&&(did==="rival_expedition"||did==="rival_foreman")){risk-=.10;tags.push({t:"Board Fellow: rivals hesitate (−10% risk)",cls:"adv"})}}
 const gCost=opt.costGold?opt.costGold():0;
 const oCost=opt.costOil||0;
 if(gCost>0)tags.push({t:`Costs 🪙 ${gCost}g`,cls:"gold"});
 if(oCost>0)tags.push({t:`Costs ${oCost} oil`,cls:"gold"});
 risk=Math.max(.05,Math.min(.92,risk));
 const affordable=(!gCost||S.gold>=gCost)&&(!oCost||S.trip.oil>=oCost);
 return{risk,tags,gCost,oCost,affordable,matchedRoles,insightful};
}

function resolveDialogue(idx){
 const T=S.trip;
 if(!T||!T.dlg)return;
 const def=NEGOTIATIONS[T.dlg.id];
 const opt=def.options[idx];
 if(!opt)return;
 const P=party();
 const sp=P.find(w=>w.id===T.dlg.speakerId)||P[0];
 const evInfo=evalDlgOption(opt,P,sp);
 if(T.intel>0)T.intel--;
 if(!evInfo.affordable)return;

 if(evInfo.gCost){S.gold-=evInfo.gCost;S.sp=(S.sp||0)+evInfo.gCost;S.spent=1}
 if(evInfo.oCost){T.oil=Math.max(0,T.oil-evInfo.oCost)}

 const roll=Math.random();
 let tier="fail",pack=opt.fail;
 if(roll>=evInfo.risk){
  tier="ok";pack=opt.ok;
  sfx("talkOk");
 }else if(roll>=evInfo.risk*0.52&&opt.part){
  tier="part";pack=opt.part;
  sfx("talkPart");
 }else{
  tier="fail";pack=opt.fail;
  sfx(pack.clash?"talkClash":"talkFail");
 }

 {S.dlgLast=S.dlgLast||{};
  const risks=def.options.map(o=>evalDlgOption(o,P,sp).risk),minR=Math.min(...risks),safest=evInfo.risk<=minR+1e-9&&def.options.length>1;
  const repeat=S.dlgLast[def.id]===opt.key,mem=def.npc&&S.npcMem[def.npc]&&S.npcMem[def.npc].lastOption===opt.key;
  const chance=safest?Math.min(.4,.12+(repeat||mem?.18:0)+(T.depth>=4?.04:0)):0;
  S.dlgLast[def.id]=opt.key;
  if(tier!=="fail"&&Math.random()<chance){
   tier="fail";pack=Object.assign({},opt.fail);
   pack.text="They were braced for exactly that approach and take offence at being handled by the book. "+pack.text;
   pack.hp=Math.max(pack.hp||0,1);if(!pack.clash&&Math.random()<.5)pack.clash=true;
   sfx(pack.clash?"talkClash":"talkFail");
  }}
 const notes=[];
 if(pack.crates){
  if(pack.crates>0){
   const got=Math.min(pack.crates,cap()-T.crates);
   T.crates+=got;
   notes.push(`+${got} crate${got===1?"":"s"}`);
  }else{
   const lost=Math.min(T.crates,Math.abs(pack.crates));
   T.crates-=lost;
   if(lost>0)notes.push(`−${lost} crate${lost===1?"":"s"}`);
  }
 }
 if(pack.forms){S.r19Forms=Math.max(0,(S.r19Forms||0)+pack.forms);notes.push((pack.forms>0?"+":"")+pack.forms+" Form R-19")}
 if(pack.gold){
  S.gold+=pack.gold;S.total+=pack.gold;
  notes.push(`+${pack.gold}g`);
 }
 if(pack.debtDelta){
  S.debt=Math.max(50,S.debt+pack.debtDelta);
  notes.push(`Debt ${pack.debtDelta>0?"+":""}${pack.debtDelta}g`);
 }
 if(pack.doc&&!S.docs.includes(pack.doc)){
  S.docs.push(pack.doc);
  notes.push(`Gained ${pack.doc}`);
 }
 if(pack.rep){
  for(const [rk,rv] of Object.entries(pack.rep)){
   modRep(rk,rv);
   const rm=REP_META.find(m=>m.k===rk);
   if(rm)notes.push(`${rm.n} ${rv>0?"+":""}${rv}`);
  }
 }
 if(pack.hp){
  const v=pick(P);
  let dm=pack.hp;
  if(v.k==="tough"||hasSpec(v,"thick_skull"))dm=Math.max(1,dm-1);
  v.hp-=dm;v.hurt=dm;T.hit=[v.id];T.bad=1;sfx("hurt");
  notes.push(`${v.name} −${dm} HP`);
  if(v.hp<=0)notes.push(kill(v));
 }
 if(pack.stress){
  const extraPanic=P.some(w=>w.k==="panic")?1:0;
  const stDelta=pack.stress+extraPanic;
  P.forEach(w=>w.st=Math.max(0,Math.min(10,w.st+stDelta-(w.k==="steady"?1:0))));
  T.bad=1;
  notes.push(`+${stDelta} stress`);
 }
 if(pack.intel){T.intel=(T.intel||0)+pack.intel;notes.push("Intelligence gained")}
 if(pack.ach)A(pack.ach);
 if(pack.pass)A("email");
 if(def.npc&&pack.mem){
  S.npcMem[def.npc]={status:pack.mem,day:S.day,lastOption:opt.key};
 }
 if(sp){
  sp.clutch=(sp.clutch||0)+1;
  pushBio(sp,`${tier==="ok"?"Successfully negotiated":tier==="part"?"Reached a partial deal with":"Had a tense negotiation with"} ${def.title} (${opt.label}).`);
 }

 const tierLabel=tier==="ok"?"Success":tier==="part"?"Partial Success":"Failure";
 const resultKind=tier==="ok"?"success":tier==="part"?"partial":(pack.hp?"damage":(pack.clash?"fight":"failed"));
 T.resKind=resultKind;
 const resultLabel=tier==="ok"?"NEGOTIATION SUCCEEDED":tier==="part"?"PARTIAL AGREEMENT":pack.hp?"NEGOTIATION FAILED · CREW HURT":pack.clash?"NEGOTIATION FAILED · FIGHT": "NEGOTIATION FAILED";
 const summary=`[${resultLabel}] ${pack.text}${notes.length?" ("+notes.join(", ")+")":""}`;

 S.dialogueLog=S.dialogueLog||[];
 S.dialogueLog.unshift({
  day:S.day,zone:ZONES[S.round-1],depth:T.depth,
  title:def.title,speaker:sp?`${sp.name} (${sp.role})`:"Crew",
  choice:`${opt.key}. ${opt.label}`,tier:tierLabel,
  outcome:pack.text,effects:notes.join(" · ")||"No material change"
 });
 if(S.dialogueLog.length>40)S.dialogueLog.pop();

 T.dlg=null;
 if(!party().length){
  A("wipe");S.msg="No personnel returned. No cargo was recovered. The company has classified the expedition as “completed without deliverables”. The form has been signed by nobody, on behalf of everybody. "+pick(EPI);end(0);return;
 }
 if(pack.clash){
  T.res=summary;
  startClash(0);
  T.cb.log.unshift(`${resultLabel}: ${pack.text}`);
  return;
 }
 T.ev=null;
 T.res=summary;
 render();
}

const charterOffice=()=>`<div class="box"><h3 class="s">Office of the Permanent Charter</h3><p class="tag">The Records Office holds the Bank's final institutional paperwork.</p><div class="row store-shortcuts"><button class="b shop-trigger" onclick="openDeptWin('charter')"><b>The Permanent Charter</b><small>${S.charter?"Granted · "+esc(legacyTitle()):"Final institutional milestone"}</small></button></div></div>`;