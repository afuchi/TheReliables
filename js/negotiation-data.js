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