const $=s=>document.querySelector(s),rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)];
const oil1=n=>Math.round(Math.max(0,n)*10)/10;
const OIL='<i class="oil-drop" aria-label="oil"></i>';
const coinMark=n=>`${n}<span class="res-coin" aria-label="gold">🪙</span>`;
const buttonResources=value=>esc(value)
 .replace(/([+−-]?\d+(?:\.\d+)?)\s*g\b/gi,'$1<span class="res-coin" aria-label="gold">🪙</span>')
 .replace(/([+−-]?\d+(?:\.\d+)?)\s*oil\b/gi,'$1 <i class="oil-drop" aria-label="oil"></i>')
 .replace(/([+−-]?\d+(?:\.\d+)?)\s*crates?\b/gi,'$1 <span class="res-crate" aria-label="crates">📦</span>');

const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

/* ===== v3.1 Audio Engine ===== */
let mute=false,ac,masterBus,compNode,noiseBuf,activeVoices=0,settingsOpen=false,resetConfirm=false,logOpen=false;
const MAX_VOICES=10;
function ensureAudio(){
 try{
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  if(ac.state==="suspended")ac.resume();
  if(!masterBus){
   compNode=ac.createDynamicsCompressor();
   compNode.threshold.value=-14;compNode.knee.value=12;compNode.ratio.value=6;
   compNode.attack.value=0.003;compNode.release.value=0.15;
   masterBus=ac.createGain();
   masterBus.gain.value=mute?0:0.85;
   masterBus.connect(compNode);compNode.connect(ac.destination);
  }else{
   masterBus.gain.setTargetAtTime(mute?0:0.85,ac.currentTime,0.03);
  }
  return ac;
 }catch(e){return null}
}
["pointerdown","keydown"].forEach(ev=>window.addEventListener(ev,()=>{
 if(mute)return;
 if(!ac)ensureAudio();
 else if(ac.state==="suspended")ac.resume();
},{passive:true}));
function getNoise(){
 if(!ac)return null;
 if(noiseBuf)return noiseBuf;
 const len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),ch=buf.getChannelData(0);
 for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;
 return noiseBuf=buf;
}
function tone(freq,dur,type="triangle",vol=0.08,delay=0,endFreq=null,filterFreq=0){
 if(mute||activeVoices>=MAX_VOICES)return;
 const ctx=ensureAudio();if(!ctx)return;
 const t0=ctx.currentTime+delay,d=Math.max(0.02,dur);
 activeVoices++;
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;
 o.frequency.setValueAtTime(Math.max(25,freq),t0);
 if(endFreq)o.frequency.exponentialRampToValueAtTime(Math.max(25,endFreq),t0+d);
 g.gain.setValueAtTime(0.0001,t0);
 g.gain.linearRampToValueAtTime(vol,t0+Math.min(0.015,d*0.25));
 g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
 if(filterFreq>0){
  const flt=ctx.createBiquadFilter();flt.type="lowpass";flt.frequency.value=filterFreq;
  o.connect(flt);flt.connect(g);
 }else o.connect(g);
 g.connect(masterBus);
 o.onended=()=>{activeVoices=Math.max(0,activeVoices-1)};
 o.start(t0);o.stop(t0+d+0.02);
}
function burst(dur,vol=0.06,hp=400,lp=3200,delay=0){
 if(mute||activeVoices>=MAX_VOICES)return;
 const ctx=ensureAudio(),nb=getNoise();if(!ctx||!nb)return;
 const t0=ctx.currentTime+delay,d=Math.max(0.02,dur);
 activeVoices++;
 const src=ctx.createBufferSource();src.buffer=nb;src.loop=true;
 const f1=ctx.createBiquadFilter();f1.type="highpass";f1.frequency.value=hp;
 const f2=ctx.createBiquadFilter();f2.type="lowpass";f2.frequency.value=lp;
 const g=ctx.createGain();
 g.gain.setValueAtTime(0.0001,t0);
 g.gain.linearRampToValueAtTime(vol,t0+0.008);
 g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
 src.connect(f1);f1.connect(f2);f2.connect(g);g.connect(masterBus);
 src.onended=()=>{activeVoices=Math.max(0,activeVoices-1)};
 src.start(t0,Math.random());src.stop(t0+d+0.02);
}
function snd(f,d){tone(f,d||0.15,"triangle",0.06)}
function toggleMute(){
 mute=!mute;
 if(ac&&masterBus)masterBus.gain.setTargetAtTime(mute?0:0.85,ac.currentTime,0.03);
 render();
}
function sfx(name){
 if(mute)return;
 switch(name){
  case"select":tone(480,0.045,"triangle",0.045,0,560);burst(0.025,0.02,1200,4000);break;
  case"paperClick":burst(0.035,0.035,1400,5200);tone(240,0.03,"triangle",0.03,0,180);break;
  case"panelOpen":burst(0.08,0.035,900,3600);tone(310,0.09,"sine",0.035,0,420);break;
  case"panelClose":burst(0.07,0.03,800,3000);tone(380,0.08,"sine",0.03,0,260);break;
  case"stamp":burst(0.055,0.075,180,1400);tone(115,0.09,"triangle",0.09,0,58);burst(0.03,0.04,1800,6000,0.01);break;
  case"paperwork":burst(0.09,0.04,1600,5500);burst(0.04,0.05,220,1600,0.06);tone(130,0.07,"triangle",0.06,0.06,70);break;
  case"coin":tone(1180,0.08,"sine",0.05,0,1220);tone(1560,0.14,"sine",0.045,0.045,1540);break;
  case"upgrade":tone(330,0.12,"triangle",0.06);tone(440,0.12,"triangle",0.06,0.07);tone(554,0.22,"triangle",0.07,0.14);break;
  case"promotion":tone(392,0.12,"triangle",0.06);tone(494,0.12,"triangle",0.06,0.08);tone(587,0.14,"triangle",0.06,0.16);tone(784,0.28,"sine",0.07,0.24);break;
  case"charter":tone(220,0.28,"triangle",0.07);tone(330,0.26,"triangle",0.06,0.1);tone(440,0.28,"triangle",0.06,0.2);tone(659,0.45,"sine",0.07,0.32);burst(0.06,0.06,200,1500,0.35);break;
  case"achievement":burst(0.04,0.06,200,1800);tone(523,0.14,"triangle",0.06,0.03);tone(659,0.26,"sine",0.07,0.11);break;
  case"descend":burst(0.05,0.045,120,900);tone(140,0.07,"triangle",0.05,0,95);burst(0.045,0.04,140,950,0.1);tone(118,0.08,"triangle",0.05,0.1,78);break;
  case"crate":burst(0.05,0.06,250,1800);tone(185,0.08,"triangle",0.07,0,120);tone(420,0.06,"sine",0.035,0.05);break;
  case"oilRefill":tone(260,0.08,"sine",0.05,0,390);tone(340,0.09,"sine",0.05,0.07,510);burst(0.09,0.025,600,2200,0.02);break;
  case"oilSlosh":burst(0.14,0.045,500,2600);tone(280,0.12,"sine",0.04,0,160);break;
  case"oilOut":burst(0.28,0.06,900,4200);tone(160,0.35,"sawtooth",0.05,0.02,52,500);break;
  case"ambush":tone(196,0.14,"sawtooth",0.07,0,185,900);tone(208,0.22,"sawtooth",0.07,0.1,150,1100);burst(0.14,0.06,300,2000,0.05);break;
  case"hit":burst(0.09,0.08,160,1800);tone(135,0.12,"triangle",0.09,0,52);break;
  case"heavyHit":burst(0.14,0.11,100,1400);tone(98,0.2,"sawtooth",0.1,0,38,420);tone(62,0.22,"sine",0.1,0,34);break;
  case"parry":tone(940,0.09,"triangle",0.06,0,1120);tone(1420,0.15,"sine",0.05,0.02,880);burst(0.04,0.05,1800,6500);break;
  case"heal":tone(440,0.16,"sine",0.055,0,460);tone(554,0.2,"sine",0.055,0.08,587);break;
  case"bow":tone(620,0.06,"triangle",0.055,0,260);burst(0.06,0.05,1200,5000,0.02);break;
  case"darkPact":tone(110,0.32,"sawtooth",0.06,0,82,480);tone(164,0.3,"sine",0.055,0.05,123);burst(0.22,0.03,300,1200,0.04);break;
  case"victory":tone(392,0.14,"triangle",0.06);tone(494,0.14,"triangle",0.06,0.08);tone(587,0.24,"sine",0.07,0.16);break;
  case"flee":burst(0.04,0.04,400,2200);burst(0.04,0.04,450,2400,0.08);burst(0.04,0.04,500,2600,0.16);tone(280,0.18,"triangle",0.04,0,170);break;
  case"talkOpen":tone(370,0.09,"sine",0.045);tone(466,0.12,"sine",0.045,0.06);break;
  case"talkOk":tone(440,0.12,"triangle",0.055);tone(554,0.18,"sine",0.06,0.07);break;
  case"talkPart":tone(415,0.11,"triangle",0.05);tone(392,0.16,"triangle",0.045,0.09);break;
  case"talkFail":tone(260,0.14,"sawtooth",0.06,0,190,800);tone(155,0.22,"triangle",0.065,0.09,105);break;
  case"talkClash":tone(220,0.14,"sawtooth",0.07,0,140,900);tone(116,0.24,"sawtooth",0.08,0.08,75,700);burst(0.12,0.07,200,1800,0.06);break;
  case"hurt":burst(0.1,0.08,220,2400);tone(150,0.18,"sawtooth",0.08,0,65,700);break;
  case"injury":burst(0.14,0.09,280,2800);tone(180,0.24,"sawtooth",0.09,0,58,650);tone(95,0.26,"triangle",0.08,0.04,48);break;
  case"stressSlip":tone(680,0.06,"triangle",0.045,0,540);tone(710,0.07,"triangle",0.04,0.06,490);burst(0.04,0.025,1800,5200,0.03);break;
  case"breakdown":tone(311,0.18,"sawtooth",0.06,0,277,1100);tone(293,0.22,"sawtooth",0.06,0.06,220,900);burst(0.16,0.06,600,3200,0.04);break;
  case"death":tone(196,0.55,"triangle",0.08,0,146,700);tone(98,0.65,"sine",0.09,0.05,55);tone(130,0.45,"sine",0.05,0.18,88);break;
  case"bankWarn":tone(220,0.16,"triangle",0.06);tone(207,0.24,"triangle",0.065,0.14);break;
  case"default":tone(160,0.22,"sawtooth",0.07,0,98,600);tone(110,0.32,"triangle",0.08,0.12,68);break;
 }
}
const ROLES={
 hauler:{c:"#8a6a3b",cap:4,d:"Carries the most"},
 scout:{c:"#4f7a5a",cap:2,d:"Lowers danger; reads intentions"},
 brawler:{c:"#a8403a",cap:2,d:"Takes the edge off hits; intimidates"},
 accountant:{c:"#7a6aa8",cap:2,d:"Quarterly Review; debt disputes and creative interpretation of totals"},
 clerk:{c:"#a8923a",cap:2,d:"Form 27B; the correct form for situations in which no form is appropriate"},
 union:{c:"#5a8a8a",cap:2,d:"Work Stoppage; collective bargaining and refusal to be eaten on company time"},
 lawyer:{c:"#8a5a7a",cap:2,d:"Technicality; contracts, loopholes, and the precise definition of “alive”"},
 cutpurse:{c:"#6a6a6a",cap:2,d:"Finds hidden compartments"},
 lamplighter:{c:"#c9922a",cap:2,d:"Burns less oil"},
 debtor:{c:"#b08a6a",cap:3,d:"Balanced generalist"},
 physician:{c:"#6aa88a",cap:2,d:"Heals, halves injury chances"},
 huntsman:{c:"#7a8a4a",cap:2,d:"Ranged shots, limited arrows"},
 smith:{c:"#8a7a7a",cap:1,d:"Repairs items; tools take space"},
 negotiator:{c:"#5a7ab8",cap:2,d:"Budget Meeting; general persuasion"},
 bureaucrat:{c:"#a89a6a",cap:2,d:"Filing Error; delays, forms, and procedural obstruction"},
 auditor:{c:"#4a8a9a",cap:2,d:"Inspection reveals weakness, discrepancies, and occasionally loot"},
 headsman:{c:"#7a2a2a",cap:2,d:"Devastating single swing"},
 occultist:{c:"#4a2a6a",cap:2,d:"Strong in the dark, at a price"},
 alchemist:{c:"#3a8a5a",cap:2,d:"Tonics heal the whole party"},
 medic:{c:"#6a7fa8",cap:2,d:"Patches 1 HP per stop"}
};

const ROLE_DLG={
 accountant:{label:"Accountant",domain:"Financial arguments & debt disputes",bonus:.14},
 lawyer:{label:"Lawyer",domain:"Contracts, loopholes & legal threats",bonus:.15},
 union:{label:"Union Rep",domain:"Workers, labour disputes & bargaining",bonus:.15},
 negotiator:{label:"Negotiator",domain:"General persuasion & de-escalation",bonus:.14},
 bureaucrat:{label:"Bureaucrat",domain:"Forms, procedures & obstruction",bonus:.14},
 brawler:{label:"Brawler",domain:"Intimidation & physical leverage",bonus:.12},
 scout:{label:"Scout",domain:"Reading intentions & detecting deception",bonus:.12},
 auditor:{label:"Auditor",domain:"Variance checks & book scrutiny",bonus:.11},
 clerk:{label:"Clerk",domain:"Filing protocols & stamp verification",bonus:.10}
};

const STANDING_TIERS=[
 {rank:1,title:"Provisional Contractor",pressure:"Survival and debt"},
 {rank:2,title:"Registered Concern",pressure:"Regular inspections"},
 {rank:3,title:"Recognised Outfit",pressure:"Rival companies"},
 {rank:4,title:"Chartered Enterprise",pressure:"Political obligations"},
 {rank:5,title:"Public Institution",pressure:"Public expectations"},
 {rank:6,title:"Departmental Authority",pressure:"Government interference"},
 {rank:7,title:"Historical Institution",pressure:"Nobody remembers why it exists"}
];

const EXP_CONTRACTS=[
 {id:"salvage",name:"Standard Salvage Run",minStanding:1,reqGuild:-5,quota:1,rewardMult:1,riskMod:0,oilMod:0,bonusGold:0,reputation:{},desc:"A routine descent into the cellars. One crate is the minimum acceptable evidence that the day occurred."},
 {id:"recovery",name:"Official Recovery Operation",minStanding:1,reqGuild:-2,quota:2,rewardMult:1.2,riskMod:.03,oilMod:0,bonusGold:8,reputation:{bankStanding:1,guildStanding:1},desc:"Recover company property, the ownership of which has never been in doubt (except during audits). Two crates required. Includes an 8g administrative fee and a 20% valuation uplift."},
 {id:"rival_comm",name:"Rival Department Commission",minStanding:2,reqGuild:0,quota:2,rewardMult:1.25,riskMod:.04,oilMod:0,bonusGold:12,reputation:{guildStanding:1,rivalRel:-1},desc:"A rival department has commissioned work it cannot be seen commissioning. Two crates required. Includes 12g and a 25% valuation uplift. Relations may become complicated."},
 {id:"high_stakes",name:"High-Risk Contract",minStanding:2,reqGuild:1,quota:3,rewardMult:1.45,riskMod:.08,oilMod:0,bonusGold:20,reputation:{bankStanding:1},desc:"Three crates required. The Bank has increased the valuation by 45% and added 20g. The danger allowance has also been increased, though nobody can locate the relevant form."},
 {id:"property",name:"Company Asset Retrieval",minStanding:3,reqGuild:0,quota:2,rewardMult:1.3,riskMod:.05,oilMod:-0.5,bonusGold:15,reputation:{bankStanding:1,underRep:-1},desc:"Retrieve assets belonging to the company, as established by a deed whose location is classified. Starts with 0.5 less oil; pays 15g and values crates 30% higher."},
 {id:"investigation",name:"Past Expedition Investigation",minStanding:3,reqGuild:0,quota:1,rewardMult:1.2,riskMod:.04,oilMod:0,bonusGold:10,reputation:{settlements:1,underRep:1},desc:"Investigate earlier shifts. The previous investigators are listed as missing, transferred, and successfully retired, depending on which department is asked."},
 {id:"creature_debt",name:"Unpaid Creature Debt Collection",minStanding:4,reqGuild:1,quota:2,rewardMult:1.4,riskMod:.07,oilMod:0,bonusGold:18,reputation:{underRep:-1,guildStanding:1},desc:"Collect from entities that do not recognise currency, debt, or the authority of the Bank. Pays 18g and values crates 40% higher. Danger increases by 7%."},
 {id:"gov_sponsored",name:"Government-Sponsored Run",minStanding:5,reqGuild:1,quota:3,rewardMult:1.55,riskMod:.06,oilMod:-0.5,bonusGold:25,reputation:{bankStanding:1,settlements:1,rivalRel:-1},desc:"A government-backed descent under strict terms. Starts with 0.5 less oil; requires three crates; pays 25g and increases crate value by 55%. The Minister has declined to visit."}
];

const MAJOR_PROJECTS=[
 {id:"hq",name:"Company Headquarters",goldCost:140,minStanding:2,minTrips:3,reqClues:0,reqHeals:0,reqRetired:0,desc:"Establishes formal offices: +1 max roster cap, +2 daily upkeep, and +1 Standing progress."},
 {id:"infirmary",name:"Medical Infirmary",goldCost:120,minStanding:1,minTrips:2,reqClues:0,reqHeals:2,reqRetired:0,desc:"Requires 2+ medical acts. Improves medical recovery (+1 HP) & lowers injury odds."},
 {id:"training",name:"Training Hall",goldCost:130,minStanding:2,minTrips:4,reqClues:0,reqHeals:0,reqRetired:0,desc:"Grants +25% crew XP from expeditions and sharper field readiness."},
 {id:"archive",name:"Expedition Archive",goldCost:150,minStanding:2,minTrips:3,reqClues:2,reqHeals:0,reqRetired:0,desc:"Requires 2+ recovered records. Unlocks archival value (+2g per recovered record)."},
 {id:"depot",name:"Supply Depot",goldCost:125,minStanding:1,minTrips:2,reqClues:0,reqHeals:0,reqRetired:0,desc:"Expeditions start with +1 oil and +1 crate capacity."},
 {id:"memorial",name:"Memorial Hall",goldCost:110,minStanding:1,minTrips:2,reqClues:0,reqHeals:0,reqRetired:0,desc:"Honours fallen crew and grants +2 Prestige points plus civic/underground standing."},
 {id:"legal",name:"Legal Department",goldCost:155,minStanding:3,minTrips:5,reqClues:1,reqHeals:0,reqRetired:0,desc:"Requires 1+ record. Reduces daily maintenance by 25% and eases penalties."},
 {id:"pension",name:"Pension Office",goldCost:145,minStanding:4,minTrips:6,reqClues:1,reqHeals:0,reqRetired:1,desc:"Requires 1+ retired veteran. Boosts retired staff bonuses (+2g/retired upkeep)."}
];

/* ===== THE PERMANENT CHARTER (endgame) ===== */
const CHARTER_FEE=550;
const CHARTER_RESERVE=150;
const CHARTER_FACTIONS=["bankStanding","guildStanding","settlements","underRep","rivalRel"];
const charterStoryRecords=()=>(S.clues||[]).filter(c=>c&&c.n&&!/^\[(Incident|Rival Company Report|Founding Record)\]/.test(c.n)).length;
const lvlOf=w=>w.level||levelFromXp(w.xp||0);
const upTiers=()=>["sacks","lamp","mkt","dorm"].filter(k=>(S[k]||0)>=2).length;
const CHARTER_REQ=[
 {k:"rank",t:"Company Standing Rank 7 (Historical Institution)",ok:()=>computeStanding()&&S.standingRank>=7,p:()=>"Rank "+(S.standingRank||1)+"/7"},
 {k:"proj",t:"All eight major projects built",ok:()=>MAJOR_PROJECTS.every(p=>S.projects[p.id]),p:()=>MAJOR_PROJECTS.filter(p=>S.projects[p.id]).length+"/8"},
 {k:"rec",t:"14+ recovered records on file",ok:()=>(S.clues||[]).length>=14,p:()=>(S.clues||[]).length+"/14"},
 {k:"story",t:"2+ story, field or discovery records (not incident or rival filler)",ok:()=>charterStoryRecords()>=2,p:()=>Math.min(2,charterStoryRecords())+"/2"},
 {k:"bank",t:"Bank Standing +4 or better",ok:()=>(S.rep.bankStanding||0)>=4,p:()=>(S.rep.bankStanding||0)+"/4"},
 {k:"guild",t:"Guild standing +4 or better",ok:()=>(S.rep.guildStanding||0)>=4,p:()=>(S.rep.guildStanding||0)+"/4"},
 {k:"settle",t:"Settlements +2 or better, or no faction below -1",ok:()=>(S.rep.settlements||0)>=2||CHARTER_FACTIONS.every(f=>(S.rep[f]||0)>=-1)},
 {k:"under",t:"Underground Reputation +2 or better",ok:()=>(S.rep.underRep||0)>=2,p:()=>(S.rep.underRep||0)+"/2"},
 {k:"rat",t:"Rat Council Favour +2 or better",ok:()=>(S.rep.ratFavour||0)>=2,p:()=>(S.rep.ratFavour||0)+"/2"},
 {k:"ret",t:"3+ retired veterans on headquarters staff",ok:()=>(S.retired||[]).length>=3,p:()=>(S.retired||[]).length+"/3"},
 {k:"retlv",t:"At least one veteran retired at Level 7+",ok:()=>(S.retired||[]).some(r=>(r.level||0)>=7)},
 {k:"crew6",t:"A full roster of 6+ active crew",ok:()=>S.crew.length>=6,p:()=>S.crew.length+"/6"},
 {k:"lv5",t:"Two active crew at Level 5 or higher",ok:()=>S.crew.filter(w=>lvlOf(w)>=5).length>=2,p:()=>Math.min(2,S.crew.filter(w=>lvlOf(w)>=5).length)+"/2"},
 {k:"deep",t:"One expedition at depth 7+ with the full quota met",ok:()=>(S.deepQuota||0)>=7,p:()=>"best "+(S.deepQuota||0)+"/7"},
 {k:"quota5",t:"Meet the quota on 5 expeditions",ok:()=>(S.quotaRuns||0)>=5,p:()=>Math.min(5,S.quotaRuns||0)+"/5"},
 {k:"types",t:"Complete 4 different contract types",ok:()=>Object.keys(S.contractsDone||{}).length>=4,p:()=>Math.min(4,Object.keys(S.contractsDone||{}).length)+"/4"},
 {k:"flaw",t:"3 expeditions with quota met and nobody lost",ok:()=>(S.cleanRuns||0)>=3,p:()=>Math.min(3,S.cleanRuns||0)+"/3"},
 {k:"clean",t:"No defaults on the ledger (or debt settled at least once)",ok:()=>(S.defs||0)===0||!!S.debtPaidOnce},
 {k:"earn",t:"1,500g earned over the company's lifetime",ok:()=>(S.total||0)>=1500,p:()=>Math.min(1500,S.total||0)+"/1500"},
 {k:"outfit",t:"Sacks, lamp, market and dormitory each upgraded to tier 2+",ok:()=>upTiers()>=4,p:()=>upTiers()+"/4"},
 {k:"fee",t:CHARTER_FEE+"g filing fee plus "+CHARTER_RESERVE+"g reserve ("+(CHARTER_FEE+CHARTER_RESERVE)+"g on hand)",ok:()=>S.gold>=CHARTER_FEE+CHARTER_RESERVE,p:()=>S.gold+"/"+(CHARTER_FEE+CHARTER_RESERVE)+"g"}
];
const CHARTER_MODS=[
 {id:"ceremonial",name:"Ceremonial Year",desc:"Rewards +15%, but the Guild wants a speech: risk +3%.",rewardMult:1.15,riskMod:.03,bonusGold:0,oilMod:0},
 {id:"austerity",name:"Austerity Directive",desc:"Oil allowance −1, rewards +25%.",rewardMult:1.25,riskMod:0,bonusGold:0,oilMod:-1},
 {id:"audit",name:"Surprise Inspection Season",desc:"Risk +6%, +18g commendation per run.",rewardMult:1,riskMod:.06,bonusGold:18,oilMod:0},
 {id:"surplus",name:"Surplus Quarter",desc:"Start with +1.5 oil; rewards −10%.",rewardMult:.9,riskMod:-.02,bonusGold:0,oilMod:1.5},
 {id:"heritage",name:"Heritage Week",desc:"Historical discoveries are far more likely. Risk +2%.",rewardMult:1,riskMod:.02,bonusGold:0,oilMod:0,disc:.18},
 {id:"merger",name:"Merger Rumours",desc:"Rewards +35%, risk +8%. Nobody can say who merged.",rewardMult:1.35,riskMod:.08,bonusGold:0,oilMod:0}
];
const CHARTER_CONTRACTS=[
 {id:"ch_commission",charter:true,name:"Charter Commission",minStanding:7,reqGuild:0,quota:3,rewardMult:1.7,riskMod:.08,oilMod:0,bonusGold:30,reputation:{guildStanding:1,bankStanding:1},desc:"Standing government business. 3+ crates, +70% value, +30g, elevated risk."},
 {id:"ch_survey",charter:true,name:"Deep Survey for the Record",minStanding:7,reqGuild:0,quota:4,rewardMult:1.9,riskMod:.13,oilMod:-.5,bonusGold:45,reputation:{settlements:1,rivalRel:-1},desc:"Hazardous cartography. 4+ crates, +90% value, +45g, severe risk. Better odds of historic finds."},
 {id:"ch_unfinished",charter:true,name:"Ministry of Unfinished Business",minStanding:7,reqGuild:1,quota:2,rewardMult:2.2,riskMod:.17,oilMod:-1,bonusGold:60,reputation:{underRep:-1,guildStanding:1},desc:"Things nobody remembers ordering. 2+ crates, +120% value, +60g, extreme risk."}
];
const ADV_SPECS=[
 {id:"inst_memory",name:"Institutional Memory",desc:"+3 XP and +4g per expedition. Remembers every form ever filed."},
 {id:"charter_authority",name:"Charter Authority",desc:"Expedition danger −4%. Speaks with the Charter's voice."},
 {id:"chief_of_section",name:"Chief of Section",desc:"Adds +1 crate to the party's carrying capacity (a sub-department follows them)."},
 {id:"historian",name:"Company Historian",desc:"Historic discoveries +15% likely and worth +15g more."}
];
const PRESTIGE_PROJECTS=[
 {id:"p_atrium",name:"The Grand Atrium",goldCost:260,pts:4,desc:"A lobby large enough to accommodate the company, its creditors, and the creditors of its creditors. Daily upkeep −3g; Guild +1."},
 {id:"p_statue",name:"Founders' Statue",goldCost:300,pts:5,desc:"Bronze likeness of someone. Recovered crates sell +10%; Settlements +1."},
 {id:"p_bureau",name:"Deep Survey Bureau",goldCost:340,pts:4,desc:"Expeditions start with +1 oil; historic discoveries 10% likelier."},
 {id:"p_rail",name:"Private Rail Siding",goldCost:380,pts:5,desc:"A private railway descending into the hole. Nobody has established who is responsible for the return journey. +1 crate capacity; danger −3%."},
 {id:"p_dept",name:"Department of Departments",goldCost:480,pts:8,desc:"A department whose sole purpose is to supervise the other departments. It has requested a larger department. Upkeep −15%; +4g per run in paperwork rebates."}
];
const HIST_FINDS=[
 {n:"The Founding Ledger",detail:"The company's first account book. The first entry reads: 'Why are we down here?'",gold:40,pts:3},
 {n:"Surveyor's Brass Compass",detail:"Points towards the Bank regardless of where it is held, how it is turned, or whether the Bank is on the same continent. Cataloguers have classified this as a feature.",gold:30,pts:2},
 {n:"Charter of the Lower Cellars",detail:"A forgotten treaty granting the company the right to 'be here'.",gold:50,pts:3},
 {n:"Rival Founder's Tombstone",detail:"Gripe & Sons, 'We Were Here First'. The date predates the hole.",gold:35,pts:3},
 {n:"Sealed Minutes of the First Strike",detail:"The earliest recorded work stoppage. It is still ongoing.",gold:45,pts:3},
 {n:"The Unlabelled Crate",detail:"Inventory number zero. Opening it was forbidden by a memo that has since been lost.",gold:55,pts:4},
 {n:"A Portrait of the Previous Company",detail:"Smiling employees. All of them look like the current ones.",gold:40,pts:3},
 {n:"Map of the Deepest Floor",detail:"The final room is marked “HEAD OFFICE”. A note beneath it reads “temporarily unavailable pending review”.",gold:60,pts:4}
];
const ABSURD_DUTIES=[
 {t:"The Guild requires a ceremonial ribbon-cutting for a door that was already open.",g:-6},
 {t:"A commemorative plaque is unveiled for a memo. The memo is thrilled.",g:-4,p:1},
 {t:"The Ministry audits the audit of the audit. The company is found “broadly consistent”, the highest rating available to an organisation that has not misplaced the original audit.",g:8},
 {t:"A statue of the company's mascot is delivered. Nobody recalls adopting a mascot.",g:-8,p:1},
 {t:"The Bank sends flowers on the company’s behalf, charges the company for them, and requests reimbursement for the time spent arranging delivery.",g:-5},
 {t:"A school child's essay on the company wins a prize. Licensing fees arrive.",g:12},
 {t:"The government adds the company to its flag, then invoices the company for the ink on the grounds that it is now partly responsible for national representation.",g:-7,p:1}
];
const LEGACY_TITLES=[[0,"Newly Chartered"],[10,"Established Fixture"],[25,"Local Landmark"],[45,"National Monument"],[70,"Institution Beyond Reason"],[100,"Geological Feature"]];

EXP_CONTRACTS.push(...CHARTER_CONTRACTS);
const QUIRK={
 recovery:{ambCrate:.03,txt:"Company crates attract thieves: +3% ambush chance per crate carried."},
 rival_comm:{sneak:.06,talk:-.04,txt:"Rivals are watching: sneak choices +6% risk, talk choices −4%."},
 high_stakes:{deepStress:1,txt:"Every descent below depth 4 adds +1 stress to the whole party."},
 property:{sneak:.08,txt:"Bypassing is trespass: sneak choices +8% risk."},
 investigation:{talk:-.06,fight:.04,txt:"Witnesses cooperate: talk −6% risk, fighting +4%."},
 creature_debt:{talk:.08,fight:-.04,txt:"Creatures ignore money: talk +8% risk, fighting −4%."},
 gov_sponsored:{sneak:.06,xc:1.25,txt:"Paperwork forbids stealth (+6% sneak risk) and safe extraction costs 25% more."}
};
EXP_CONTRACTS.forEach(c=>{if(QUIRK[c.id])c.desc+=" Wrinkle: "+QUIRK[c.id].txt});
const quirkRisk=(ct,c)=>{const q=QUIRK[ct&&ct.id]||{};return c.y==="s"?(q.sneak||0):c.y==="t"?(q.talk||0):c.y==="f"?(q.fight||0):0};
const depthHazard=d=>d>=12?.10:d>=8?.06:d>=5?.03:0;
const ambExtra=T=>{const q=QUIRK[(T.contract||{}).id]||{};return (T.depth>=8?.02:0)*T.crates+(q.ambCrate||0)*T.crates};
const rivalLocked=c=>!!(S.rivalBlock&&S.rivalBlock.id===c.id&&S.day<S.rivalBlock.until);
const RIVAL_OUTFITS=["The Unfortunate Associates","Gripe & Sons Salvage","The Brass Ledger Co.","Midnight Pick & Shovel","The Subterranean Receivers"];

const ROLE_SPECIALITIES={
 brawler:[
  {id:"hard_knuckles",name:"Hard Knuckles",desc:"Heavy Blow & attacks deal +2 bonus damage."},
  {id:"thick_skull",name:"Thick Skull",desc:"Reduces physical damage taken by 1 more point."},
  {id:"last_one_standing",name:"Last One Standing",desc:"Deals +3 damage when alone or at/below 50% HP."}
 ],
 scout:[
  {id:"keen_eye",name:"Keen Eye",desc:"Lowers encounter danger by 6% and spots extra loot."},
  {id:"quick_escape",name:"Quick Escape",desc:"Reduces ambush risk by 12% and retreat crate loss."},
  {id:"trap_sense",name:"Trap Sense",desc:"Reduces hazard stress on sneak choices & aids talks."}
 ],
 medic:[
  {id:"field_surgery",name:"Field Surgery",desc:"Patch Up heals +2 extra HP and clears 1 stress."},
  {id:"steady_hands",name:"Steady Hands",desc:"Further halves lasting injury odds on heavy blows."},
  {id:"emergency_stimulant",name:"Emergency Stimulant",desc:"Grants +1 extra HP on expedition return."}
 ],
 accountant:[
  {id:"expense_manipulation",name:"Expense Manipulation",desc:"Cuts daily upkeep by 2g per completed expedition."},
  {id:"contingency_fund",name:"Contingency Fund",desc:"Recovers +6g on successful expedition returns."},
  {id:"creative_accounting",name:"Creative Accounting",desc:"Quarterly Review also recovers +1 crate."}
 ],
 hauler:[
  {id:"pack_mule",name:"Pack Mule",desc:"Adds +2 personal carry capacity on expeditions."},
  {id:"iron_back",name:"Iron Back",desc:"Reduces stress when carrying heavy loads (5+ crates)."},
  {id:"extra_capacity",name:"Extra Capacity",desc:"Adds +1 bonus crate on salvages at depth 2+."}
 ],
 bureaucrat:[
  {id:"procedural_delay",name:"Procedural Delay",desc:"Form 27B also weakens enemy attack (−1) for 1 turn."},
  {id:"form_27_b",name:"Form 27-B",desc:"Files a signed Form R-19 on successful returns."},
  {id:"mandatory_reconsideration",name:"Mandatory Reconsideration",desc:"Reduces negotiation failure risk by 10%."}
 ]
};
const DEFAULT_SPECS=[
 {id:"field_tactics",name:"Field Tactics",desc:"Role ability gains +2 potency in combat & +5% talk poise."},
 {id:"deep_acumen",name:"Deep Acumen",desc:"Lowers subterranean danger by 6% & adds +1 XP/run."},
 {id:"iron_ledger",name:"Iron Ledger",desc:"Adds +6g bonus salvage on successful returns."}
];
function specsForRole(role){return ROLE_SPECIALITIES[role]||DEFAULT_SPECS}
function hasSpec(w,id){return !!(w&&Array.isArray(w.specs)&&w.specs.includes(id))}
function levelFromXp(xp){
 const thresholds=[0,15,35,60,90,125,165,210,260,315];
 let lvl=1;
 for(let i=0;i<thresholds.length;i++){if((xp||0)>=thresholds[i])lvl=i+1}
 return Math.min(10,lvl);
}
function nextLevelXp(lvl){
 const thresholds=[0,15,35,60,90,125,165,210,260,315,999];
 return thresholds[Math.min(10,lvl)]||999;
}
function pushBio(w,line){
 if(!w||!line)return;
 w.bio=w.bio||[];
 if(!w.bio.includes(line)){w.bio.push(line);if(w.bio.length>12)w.bio.shift()}
}
function lRankNote(lvl){
 if(lvl===5)return" · Role ability upgraded (Tier I)";
 if(lvl===9)return" · Role ability upgraded (Tier II)";
 if(lvl===10)return" · Veteran";
 return"";
}
function grantXp(w,amount,reason,tierLabel){
 if(!w||amount<=0)return;
 const prevLvl=w.level||levelFromXp(w.xp||0);
 const prevMax=w.max;
 w.xp=(w.xp||0)+amount;
 const newLvl=levelFromXp(w.xp);
 w.level=newLvl;
 for(let l=prevLvl+1;l<=newLvl;l++){
  if([2,4,6,8].includes(l)){w.max+=1;w.hp=Math.min(w.max,w.hp+1)}
  if(l===10)pushBio(w,"Attained Veteran status (Level 10) through sheer persistence.");
  if(l===10&&S&&S.charter)queueCharterSpec(w);
  if([3,7].includes(l)){
   w.pendingSpecs=w.pendingSpecs||[];
   const slot=l===3?1:2;
   if(!w.pendingSpecs.some(x=>x.slot===slot)&&(!w.specs||w.specs.length<slot)){
    w.pendingSpecs.push({slot,level:l,options:specsForRole(w.role).map(s=>s.id)});
   }
  }
 }
 if(newLvl>prevLvl){
  const hpGain=w.max-prevMax;
  pushBio(w,`Reached Level ${newLvl}${hpGain>0?` (+${hpGain} max HP)`:""}${lRankNote(newLvl)}.`);
 }
 if(reason)pushBio(w,`${reason} (+${amount} XP${tierLabel?", "+tierLabel:""}).`);
}
function queueCharterSpec(w){
 w.pendingSpecs=w.pendingSpecs||[];w.specs=w.specs||[];
 if((w.level||1)>=10&&w.specs.length<3&&!w.pendingSpecs.some(x=>x.slot===3))w.pendingSpecs.push({slot:3,level:10,options:ADV_SPECS.map(x=>x.id)});
}
function chooseSpeciality(workerId,slot,specId){
 const w=S.crew.find(x=>x.id===workerId);
 if(!w)return;
 w.specs=w.specs||[];
 if(!w.specs.includes(specId))w.specs.push(specId);
 w.pendingSpecs=(w.pendingSpecs||[]).filter(p=>p.slot!==slot);
 const so=specsForRole(w.role).find(x=>x.id===specId)||DEFAULT_SPECS.concat(ADV_SPECS).find(x=>x.id===specId);
 if(so)pushBio(w,`Adopted speciality “${so.name}” — ${so.desc}`);
 sfx("promotion");
 render();
}
function retiredRoleBonusText(role){
 const map={
  medic:"Retired Medic: +1 HP recovery on clinic/leave & −15% injury chance.",
  scout:"Retired Scout: −6% expedition encounter danger.",
  accountant:"Retired Accountant: −3g off daily company maintenance.",
  brawler:"Retired Brawler: +1 combat damage across expedition clashes.",
  hauler:"Retired Hauler: +2 company crate carry capacity.",
  bureaucrat:"Retired Bureaucrat: −6% negotiation failure risk & +1 Form R-19 on return."
 };
 return map[role]||`Retired ${role}: provides institutional oversight and occasional favours.`;
}
function retireCrewMember(id){
 if(!S||S.trip)return;
 const idx=S.crew.findIndex(w=>w.id===id);
 if(idx<0)return;
 const w=S.crew[idx];
 const lvl=w.level||levelFromXp(w.xp||0);
 if(lvl<5){S.msg=`${esc(w.name)} must reach at least Level 5 before retiring.`;render();return}
 if(S.gold<12){S.msg="The retirement ceremony costs 12g.";render();return}
 if((S.r19Forms||0)<3){S.msg="Retirement requires three signed copies of Form R-19.";render();return}
 S.gold-=12;
 S.sp=(S.sp||0)+12;
 S.r19Forms-=3;
 S.crew.splice(idx,1);
 S.sel=S.sel.filter(x=>x!==id);
 if(S.inspect===id)S.inspect=null;
 S.retired=S.retired||[];
 pushBio(w,"Retired with ceremony and three signed copies of Form R-19 into Headquarters staff.");
 S.retired.push({
  id:w.id,name:w.name,role:w.role,level:lvl,xp:w.xp||0,
  trips:w.trips||0,earn:w.earn||0,best:w.best||0,
  bio:[...(w.bio||[])],favourUsedDay:0,
  benefitText:retiredRoleBonusText(w.role)
 });
 modRep("guildStanding",1);
 S.msg=`<span class="stamp">RETIRED</span> ${esc(w.name)} (${esc(w.role)}, Lv.${lvl}) completed the 12g ceremony with three signed copies of Form R-19 and joined Headquarters staff.`;
 sfx("stamp");
 render();
}
function claimRetiredFavour(retIdx){
 S.retired=S.retired||[];
 const r=S.retired[retIdx];
 if(!r||r.favourUsedDay===S.day)return;
 r.favourUsedDay=S.day;
 const roll=rnd(3);
 if(roll===0){S.gold+=15;S.total+=15;S.msg=`${esc(r.name)} calls in an old debt from Headquarters: +15g for the company.`}
 else if(roll===1){S.oil=Math.min(8+2*S.lamp,oil1(S.oil+1.5));S.msg=`${esc(r.name)} routes a spare drum of oil to the lamp: +1.5 oil.`}
 else{S.r19Forms=(S.r19Forms||0)+1;S.msg=`${esc(r.name)} countersigns a spare copy of Form R-19: +1 Form R-19.`}
 sfx(roll===0?"coin":roll===1?"oilRefill":"paperwork");
 render();
}
function computeStanding(){
 ensureRep();
 const projCount=Object.values(S.projects).filter(Boolean).length;
 const score=(S.round-1)+(S.pres||0)+projCount+S.retired.length+Math.floor(S.clues.length/2)+Math.max(0,(S.rep.guildStanding||0)+(S.rep.bankStanding||0));
 const rank=Math.max(1,Math.min(7,1+Math.floor(score/2)));
 S.standingRank=rank;
 if(S.charter){S.standingRank=7;return Object.assign({},STANDING_TIERS[6],{rank:7,pressure:"Maintaining an increasingly absurd institution",title:"Historical Institution (Chartered)"})}
 return STANDING_TIERS[rank-1];
}
function dailyMaintenanceCost(){
 if(!S)return 0;
 const st=computeStanding();
 const accRetired=(S.retired||[]).filter(r=>r.role==="accountant").length;
 const expAccBonus=(S.crew||[]).reduce((a,w)=>a+(hasSpec(w,"expense_manipulation")?(w.trips||0)*2:0),0);
 let base=4+(S.crew||[]).length+(st.rank-1)*2+((S.projects&&S.projects.hq)?2:0)+((S.projects&&S.projects.pension)?(S.retired||[]).length*2:0);
 base-=accRetired*3+expAccBonus;
 if(S.projects&&S.projects.legal)base=Math.round(base*.75);
 if((S.rep&&S.rep.bankStanding||0)<=-2)base+=3;
 if(S.charter){base+=charterOverhead();if(prestigeHas("p_atrium"))base-=3;if(prestigeHas("p_dept"))base=Math.round(base*.85)}
 return Math.max(2,base);
}
const BUILD_DAYS={infirmary:1,training:1,depot:1,memorial:1,hq:2,archive:2,pension:2,legal:3};
MAJOR_PROJECTS.forEach(p=>p.buildDays=BUILD_DAYS[p.id]||1);
const dayWord=n=>n+" day"+(n===1?"":"s");
function completeProject(id){
 const p=MAJOR_PROJECTS.find(x=>x.id===id);if(!p)return "";
 S.projects[id]=true;
 if(id==="memorial"){LIFE.pp=(LIFE.pp||0)+2;svL();modRep("settlements",1);modRep("underRep",1)}
 if(id==="hq"){modRep("guildStanding",1)}
 computeStanding();
 S.projNote=`<span class="stamp">PROJECT BUILT</span> Completed <b>${esc(p.name)}</b>. ${esc(p.desc)}`;
 sfx("upgrade");
 return S.projNote;
}
function tickProjectConstruction(){
 const a=S&&S.activeProject;if(!a)return "";
 a.daysLeft--;
 if(a.daysLeft>0)return "";
 S.activeProject=null;
 const note=completeProject(a.id);
 S.msg=(S.msg?S.msg+" ":"")+note;
 return note;
}
function buildProject(id){
 const p=MAJOR_PROJECTS.find(x=>x.id===id);
 if(!p||S.trip)return;
 ensureRep();
 if(S.projects[id]||S.activeProject)return;
 const st=computeStanding();
 const totalTrips=(S.crew||[]).reduce((a,w)=>a+(w.trips||0),0)+(S.retired||[]).reduce((a,r)=>a+(r.trips||0),0);
 const heals=S.healsCount||0;
 const clues=(S.clues||[]).length;
 const retCount=(S.retired||[]).length;
 if(S.gold<p.goldCost||st.rank<p.minStanding||totalTrips<p.minTrips||clues<p.reqClues||heals<p.reqHeals||retCount<p.reqRetired)return;
 S.gold-=p.goldCost;
 S.spent=1;
 S.sp=(S.sp||0)+p.goldCost;
 S.activeProject={id,daysLeft:p.buildDays,total:p.buildDays,start:S.day};
 S.projNote="";
 S.msg=`<span class="stamp">CONSTRUCTION STARTED</span> <b>${esc(p.name)}</b> will be ready in ${dayWord(p.buildDays)}. Its benefits only apply once it is finished.`;
 sfx("paperwork");
 render();
}

/* ===== Charter functions ===== */
function ensureCharter(){
 if(!S)return;
 S.legacy=S.legacy||{pts:0,discoveries:[],seasonsWon:0,seasonsLost:0,charterRuns:0,log:[],prestige:0};
 S.legacy.log=S.legacy.log||[];S.legacy.discoveries=S.legacy.discoveries||[];
 S.charterTier=S.charterTier||0;
}
function legacyTitle(){let t=LEGACY_TITLES[0][1];const p=(S&&S.legacy&&S.legacy.pts)||0;LEGACY_TITLES.forEach(x=>{if(p>=x[0])t=x[1]});return t}
function addLegacy(pts,text){
 ensureCharter();S.legacy.pts+=pts||0;
 if(text){S.legacy.log.unshift({day:S.day,text,pts:pts||0});if(S.legacy.log.length>40)S.legacy.log.pop()}
}
function canCharter(){return !S.charter&&!S.trip&&CHARTER_REQ.every(r=>r.ok())}
function grantCharter(){
 if(!canCharter())return;
 S.gold-=CHARTER_FEE;S.sp=(S.sp||0)+CHARTER_FEE;S.spent=1;
 S.charter={day:S.day,rank:7};
 ensureCharter();
 S.season={n:1,end:S.day+8,pts:0,rivals:{}};
 RIVAL_OUTFITS.forEach(o=>S.season.rivals[o]=0);
 addLegacy(5,"The Permanent Charter was signed on Day "+S.day+". The Bank, the Guild and the government all pretended this had been the plan.");
 S.clues.push({n:"[Founding Record] The Permanent Charter",detail:"The company can no longer be dissolved. Legal advises against asking why.",day:S.day,zone:ZONES[S.round-1]});
 S.crew.forEach(w=>queueCharterSpec(w));
 modRep("bankStanding",1);modRep("guildStanding",1);modRep("settlements",1);
 ensureCharterMod(true);
 S.msg='<span class="stamp">PERMANENT CHARTER</span> The company has become too important to dissolve. The Bank can no longer close it, the Guild cannot operate without it, and the government depends on its services. Postgame unlocked: charter contracts, rotating directives, historic discoveries, advanced specialities, rival seasons and prestige projects.';
 sfx("charter");render();
}
function ensureCharterMod(force){
 if(!S||!S.charter)return null;
 if(force||!S.charterMod||S.day>=(S.charterModUntil||0)){
  const prev=S.charterMod&&S.charterMod.id;
  const pool=CHARTER_MODS.filter(m=>m.id!==prev);
  S.charterMod=pick(pool);S.charterModUntil=S.day+4;
 }
 return S.charterMod;
}
function buildPrestige(id){
 const p=PRESTIGE_PROJECTS.find(x=>x.id===id);
 if(!p||S.trip||!S.charter||S.projects[id]||S.gold<p.goldCost)return;
 S.gold-=p.goldCost;S.sp=(S.sp||0)+p.goldCost;S.spent=1;S.projects[id]=true;
 if(id==="p_atrium")modRep("guildStanding",1);
 if(id==="p_statue")modRep("settlements",1);
 addLegacy(p.pts,"Prestige project completed: "+p.name+".");
 S.msg='<span class="stamp">PRESTIGE PROJECT</span> Completed <b>'+esc(p.name)+'</b>. '+esc(p.desc);
 sfx("charter");render();
}
function setCharterTier(n){S.charterTier=Math.max(0,Math.min(3,n));sfx("paperClick");render()}
function prestigeHas(id){return !!(S&&S.projects&&S.projects[id])}
function charterPerk(id){return (S.crew||[]).filter(w=>hasSpec(w,id)).length}
function seasonPoints(n){if(S.charter&&S.season)S.season.pts+=n}
function rivalSeasonTick(outfit,n){if(S.charter&&S.season){S.season.rivals[outfit]=(S.season.rivals[outfit]||0)+n}}
function resolveSeason(){
 const se=S.season;if(!se)return"";
 const rv=Object.entries(se.rivals||{}).sort((a,b)=>b[1]-a[1]);
 const top=rv[0]||["The Unfortunate Associates",0];
 let out;
 if(se.pts>top[1]){
  const g=30+5*se.n;S.gold+=g;S.total+=g;S.legacy.seasonsWon++;modRep("guildStanding",1);modRep("rivalRel",-1);
  addLegacy(2,`Charter Season ${se.n} won against ${top[0]} (${se.pts} to ${top[1]}).`);
  out=`<span class="stamp">SEASON WON</span> Charter Season ${se.n}: the company outscored ${esc(top[0])} (${se.pts}–${top[1]}) and receives a ${g}g commendation. `;
 }else{
  const loss=Math.min(S.gold,12+3*se.n);S.gold-=loss;S.legacy.seasonsLost++;modRep("rivalRel",1);
  addLegacy(0,`Charter Season ${se.n} lost to ${top[0]} (${se.pts} to ${top[1]}). They kept the commemorative mug.`);
  out=`<span class="stamp">SEASON LOST</span> Charter Season ${se.n}: ${esc(top[0])} out-filed the company (${top[1]}–${se.pts}). ${loss}g paid in 'participation fees'. `;
 }
 const nextN=se.n+1;
 S.season={n:nextN,end:S.day+8,pts:0,rivals:{}};
 RIVAL_OUTFITS.forEach(o=>S.season.rivals[o]=Math.max(0,Math.floor(((se.rivals||{})[o]||0)*.25)+nextN));
 return out;
}
function charterDiscovery(T,P){
 if(!S.charter)return"";
 const mod=S.charterMod||{};
 const chance=Math.min(.7,.08+.03*T.depth+(mod.disc||0)+(charterPerk("historian")?.15:0)+(prestigeHas("p_bureau")?.1:0)+(T.contract&&T.contract.id==="ch_survey"?.12:0)+.03*(S.charterTier||0));
 if(Math.random()>=chance)return"";
 const unseen=HIST_FINDS.filter(h=>!S.legacy.discoveries.includes(h.n));
 const h=unseen.length?pick(unseen):null;
 if(!h){const g=15+(charterPerk("historian")?15:0);S.gold+=g;S.total+=g;return` A duplicate heirloom sells to a collector for ${g}g.`}
 const bonus=charterPerk("historian")?15:0,g=h.gold+bonus;
 S.gold+=g;S.total+=g;S.legacy.discoveries.push(h.n);
 S.clues.push({n:"[Historic Discovery] "+h.n,detail:h.detail,day:S.day,zone:ZONES[S.round-1]});if(S.clues.length>40)S.clues.shift();
 addLegacy(h.pts,"Historic discovery: "+h.n+".");
 return` <b>Historic discovery: ${esc(h.n)}.</b> ${esc(h.detail)} (+${g}g, +${h.pts} legacy).`;
}
function charterOverhead(){
 if(!S||!S.charter)return 0;
 let o=2+Math.floor((S.day-S.charter.day)/10)*2;
 return Math.min(o,40);
}
function charterPanel(){
 ensureCharter();
 const reqs=`<div class="charter-req-list">${CHARTER_REQ.map(r=>{const ok=r.ok();return`<p style="margin:3px 0">${ok?"☑":"☐"} ${esc(r.t)}${r.p&&!ok?` <small style="opacity:.75">(${esc(r.p())})</small>`:""}</p>`}).join("")}</div>`;
 if(!S.charter){
  return`<div class="box" style="text-align:left"><p>The final institutional milestone. Once granted, the Bank can no longer close the company, and the postgame opens: endless contracts with rotating directives, riskier expeditions, rare historic discoveries, advanced crew specialities, rival seasons, prestige projects and a legacy record.</p>${reqs}<button class="b filebtn" style="margin-top:6px" onclick="grantCharter()" ${canCharter()?"":"disabled"}><b>${canCharter()?"Sign the Permanent Charter":"Requirements not met"}</b><small>${canCharter()?"Fee: "+CHARTER_FEE+"g. The Bank can no longer close the company.":"Complete every item on the list above."}</small></button></div>`;
 }
 const mod=ensureCharterMod();
 const se=S.season||{n:1,end:S.day,pts:0,rivals:{}};
 const rv=Object.entries(se.rivals||{}).sort((a,b)=>b[1]-a[1]).slice(0,3);
 const tiers=["Standard","Elevated","Severe","Absurd"];
 const pr=PRESTIGE_PROJECTS.map(p=>{const done=prestigeHas(p.id);return`<div class="proj-card"><div class="proj-head"><div><b>${esc(p.name)}</b> — <span class="g">${p.goldCost}g</span> <small>(+${p.pts} legacy)</small><br><small>${esc(p.desc)}</small></div><button class="b filebtn" onclick="buildPrestige('${p.id}')" ${done||S.gold<p.goldCost?"disabled":""}>${done?"Built":"Commission"}</button></div></div>`}).join("");
 return`<div class="box" style="text-align:left"><p><b>Chartered Day ${S.charter.day}.</b> Legacy points: <b class="g">${S.legacy.pts}</b> · Institutional overhead: <b class="d">+${charterOverhead()}g/day</b></p><p><b>Current directive:</b> ${esc(mod.name)} — <small>${esc(mod.desc)}</small> <small>(until Day ${S.charterModUntil})</small></p><p><b>Charter Season ${se.n}</b> (ends Day ${se.end}): company <b>${se.pts}</b> pts vs ${rv.map(r=>esc(r[0])+" "+r[1]).join(" · ")}</p><p><b>Expedition hazard tier:</b> ${tiers.map((t,i)=>`<button class="b filebtn ${(S.charterTier||0)===i?"on":""}" onclick="setCharterTier(${i})">${t}</button>`).join(" ")}<br><small>Each tier: +3% danger, +20% crate value, +8g bonus; Severe and Absurd cost oil. Also improves historic-find odds.</small></p></div><h3 class="s">Prestige projects</h3><div class="box" style="text-align:left">${pr}</div>`;
}
function legacyBlock(){
 ensureCharter();
 if(!S.charter)return`<div class="box" style="text-align:left"><h3>Company Legacy Records</h3><p>The Permanent Charter has not been granted. Legacy is only recorded once the company becomes permanent.</p></div>`;
 const L=S.legacy,found=L.discoveries;
 const trips=(S.crew||[]).reduce((a,w)=>a+(w.trips||0),0)+(S.retired||[]).reduce((a,r)=>a+(r.trips||0),0);
 return`<div class="box" style="text-align:left"><h3>Company Legacy Records</h3><p><b>${esc(legacyTitle())}</b> · ${L.pts} legacy points · Chartered Day ${S.charter.day}</p><table><tr><td>Charter-era expeditions</td><td>${L.charterRuns}</td></tr><tr><td>Lifetime expeditions (staff)</td><td>${trips}</td></tr><tr><td>Lifetime gold earned</td><td>${S.total}g</td></tr><tr><td>Crew lost</td><td>${S.dead.length}</td></tr><tr><td>Retired staff</td><td>${S.retired.length}</td></tr><tr><td>Historic discoveries</td><td>${found.length}/${HIST_FINDS.length}</td></tr><tr><td>Seasons won / lost</td><td>${L.seasonsWon} / ${L.seasonsLost}</td></tr><tr><td>Prestige projects</td><td>${PRESTIGE_PROJECTS.filter(p=>prestigeHas(p.id)).length}/${PRESTIGE_PROJECTS.length}</td></tr></table><h3>Chronicle</h3>${L.log.length?L.log.map(e=>`<div class="note"><small>Day ${e.day}${e.pts?" · +"+e.pts+" legacy":""}</small><p style="margin:3px 0">${esc(e.text)}</p></div>`).join(""):"<p>No entries yet.</p>"}</div>`;
}

function generateRivalReport(){
 ensureRep();
 const outfit=pick(RIVAL_OUTFITS);
 const outcomes=[
  {text:`${outfit} have recovered the missing shipment. Their expedition sustained three casualties, two disciplinary proceedings and a regrettable incident involving a municipal fountain.`,rep:{rivalRel:-1,guildStanding:1},gold:0},
  {text:`${outfit} misread a subterranean ledger and were evicted by local inhabitants, leaving behind half their crates and one slightly singed clerk.`,rep:{rivalRel:1,underRep:1},gold:4},
  {text:`${outfit} secured a rival department commission ahead of schedule, prompting the Guild to take closer notice of your own operations.`,rep:{rivalRel:-1,guildStanding:1},gold:0}
 ];
 const pickOut=pick(outcomes);
 for(const [k,v] of Object.entries(pickOut.rep))modRep(k,v);
 if(pickOut.gold){S.gold+=pickOut.gold;S.total+=pickOut.gold}
 S.rivalReports.unshift({day:S.day,zone:ZONES[S.round-1],outfit,text:pickOut.text});
 if(S.charter){const rp=1+rnd(3);rivalSeasonTick(outfit,rp);pickOut.text+=` (+${rp} season points to ${outfit}.)`;S.rivalReports[0].text=pickOut.text}
 if(S.rivalReports.length>12)S.rivalReports.pop();
 if(Math.random()<.35){const bid=pick(["recovery","rival_comm","high_stakes","property"]),bc=EXP_CONTRACTS.find(x=>x.id===bid);if(bc){S.rivalBlock={id:bid,until:S.day+3,outfit};const add=` ${outfit} also grabbed the "${bc.name}" contract; it is off the board until Day ${S.day+3} unless you contest it.`;pickOut.text+=add;S.rivalReports[0].text=pickOut.text;if(S.selectedContract===bid)S.selectedContract="salvage"}}
 S.clues.push({n:`[Rival Company Report] ${outfit}`,detail:pickOut.text,day:S.day,zone:ZONES[S.round-1]});
 if(S.clues.length>40)S.clues.shift();
}

const NAMES=["Gary","Brenda","Mortimer","Dolores","Ned","Philippa","Stan","Ottoline","Cuthbert","Wilma"];
const QUIRKS=["Afraid of the dark. Has requested a transfer to the night shift.","Insists the rats know him. They have asked that he stop saying this.","Calls every wound “a scratch”, including the one that required a new arm.","Has written his own epitaph. Management has returned it for formatting.","Keeps a spare leg “just in case”. No department accepts responsibility for it.","Hums during ambushes","Sues things. Has lost three cases against doors.","Was promised a pension. The promise has been entered as an asset.","Refuses to descend without a signed travel voucher. The voucher is currently underground.","Insists the ghosts are in the wrong department. The ghosts have filed a jurisdictional objection."];
const EPI=["The company extends its condolences. The estate will receive an itemised invoice.","Their boots are returned to Stores. The question of the feet is referred to another department.","A moment of silence is observed, subject to the usual timekeeping rules. Work resumes.","Their desk is reassigned before lunch. The vacancy is considered successfully resolved."];
const BRK=["eats the map","apologises to a wall","starts a union of one","adopts a rock","recites the safety manual backwards"];

function logIncident(w,title,detail){
 S.clues=S.clues||[];
 S.clues.push({n:`[Incident] ${title}`,detail:`${w.name} (${w.role}): ${detail}`,day:S.day,zone:ZONES[S.round-1]});
 if(S.clues.length>40)S.clues.shift();
}

function checkStressSlips(phase){
 const T=S.trip;if(!T)return"";
 const P=party().filter(w=>w.st>=7&&w.st<10);
 if(!P.length)return"";
 const notes=[];
 for(const w of P){
  if(Math.random()>=0.28)continue;
  let txt="";
  if((w.role==="lamplighter"||w.role==="occultist")&&T.oil>0.5){
   T.oil=Math.max(0,T.oil-0.5);
   txt="fiddles nervously with the wick to keep the dark back (−0.5 oil).";
  }else if(w.role==="accountant"||w.role==="bureaucrat"){
   T.slipRisk=(T.slipRisk||0)+0.08;
   const other=P.find(x=>x.id!==w.id)||party().find(x=>x.id!==w.id);
   if(other)other.st=Math.min(10,other.st+1);
   txt=`pauses mid-tunnel to audit the crates (+8% next danger${other?", +1 stress to "+other.name:""}).`;
  }else if(w.role==="scout"||w.role==="cutpurse"){
   if(phase==="deeper"){
    T.slipRisk=(T.slipRisk||0)+0.06;
    txt="advances rapidly without checking the ceiling. This is recorded as initiative (+6% danger).";
   }else{
    w.st=Math.min(10,w.st+1);
    txt="flinches at a shadow and bolts ahead, rattling their own nerves (+1 stress).";
   }
  }else if((w.role==="brawler"||w.role==="headsman")&&T.ev&&!T.dlg){
   T.lockedModes=T.lockedModes||{};
   T.lockedModes.t=1;T.lockedModes.s=1;
   txt="attacks a noise in the dark. The opportunity to negotiate or sneak is hereby closed, pending investigation.";
  }else if((w.role==="medic"||w.role==="physician")&&S.items.length){
   const it=pick(S.items);
   S.items=S.items.filter(x=>x!==it);
   txt=`over-prescribes supplies to prevent a collapse (uses up ${it.n}).`;
  }else if(w.role==="union"||w.role==="lawyer"){
   T.lockedAbility=T.lockedAbility||{};
   T.lockedAbility[w.id]=1;
   txt="calls an unauthorised recess. Their combat duties are suspended until the next incident has been properly minuted.";
  }else{
   txt=`loses composure and ${pick(BRK)}.`;
  }
  w.incidents=(w.incidents||0)+1;
  if(P.filter(x=>x.st>=8).length>=2){const others=party().filter(x=>x.id!==w.id&&x.st<10);if(others.length){others.forEach(x=>stUp(x));txt+=" Panic spreads through the party (+1 stress for everyone else)."}}
  pushBio(w,`Had a stress slip: ${txt}`);
  logIncident(w,"Out-of-Element Slip",txt);
  notes.push(`${esc(w.name)} (${esc(w.role)}) ${esc(txt)}`);
 }
 if(notes.length)sfx("stressSlip");
 return notes.length?" "+notes.join(" "):"";
}

function triggerBreakdown(w){
 const T=S.trip;if(!T)return"";
 w.incidents=(w.incidents||0)+1;
 if(!T.contained){
  const rescuer=party().find(x=>x.id!==w.id&&(x.k==="steady"||["brawler","medic","physician","union"].includes(x.role)));
  if(rescuer){
   T.contained=1;
   w.st=6;
   rescuer.st=Math.min(10,rescuer.st+1);
   const msg=`${w.name} nears a full meltdown, but ${rescuer.name} intervenes and restrains them (${w.name} set to 6 stress, ${rescuer.name} +1 stress).`;
   pushBio(rescuer,`Intervened when ${w.name} neared a breakdown.`);
   logIncident(w,"Sabotage Intercepted",msg);
   sfx("stressSlip");
   return" "+esc(msg);
  }
 }
 w.st=5;
 w.sabotages=(w.sabotages||0)+1;
 pushBio(w,` suffered a breakdown (sabotage #${w.sabotages}).`);
 if(T.crates>=cap())A("lastthing");

 const pool=[
  {w:3,fn:()=>{
   const lost=Math.min(T.crates,1+rnd(2));
   T.crates-=lost;
   return`dumps ${lost||"imaginary"} crate${lost===1?"":"s"} down a shaft to lighten the load.`;
  }},
  {w:3,fn:()=>{
   const spill=Math.min(T.oil,1+(rnd(2)*0.5));
   T.oil=Math.max(0,T.oil-spill);
   return`smashes the reserve flask, spilling ${spill.toFixed(1)} oil.`;
  }},
  {w:3,fn:()=>{
   party().filter(x=>x.id!==w.id).forEach(x=>x.st=Math.min(10,x.st+2));
   return`screams into the dark until the echoes answer (+2 stress to teammates).`;
  }},
  {w:2,fn:()=>{
   T.forceAmbush=1;
   return`pulls the emergency cord, triggering an immediate extraction ambush!`;
  }},
  {w:2,fn:()=>{
   T.forceClash=1;
   return`bangs a shovel against the iron pipes, drawing a hardened hostile patrol!`;
  }},
  {w:2,fn:()=>{
   const peers=party().filter(x=>x.id!==w.id);
   const target=peers.length?pick(peers):w;
   const dmg=2+rnd(2);
   target.hp-=dmg;target.hurt=dmg;T.hit=[target.id];
   let extra=target.hp<=0?" "+kill(target):"";
   return`swings wildly in the dark, hitting ${target.name} for ${dmg} HP.${extra}`;
  }},
  {w:2,fn:()=>{
   if(S.docs&&S.docs.length){
    const d=S.docs.pop();
    return`tears up the company's ${d} and scatters the pieces.`;
   }
   if(S.items.length){
    const it=S.items.pop();
    return`hurls the ${it.n} into a flooded sump, destroying it.`;
   }
   const lost=Math.min(T.crates,1);T.crates-=lost;
   return`rips up the expedition map and tosses ${lost} crate into the dark.`;
  }},
  {w:2,fn:()=>{
   const take=Math.min(S.gold,10+rnd(6));
   if(take>0){
    S.gold-=take;
    return`demands immediate hazard pay at knifepoint, extorting ${take}g from the company purse.`;
   }
   const lost=Math.min(T.crates,2);T.crates-=lost;
   return`demands hazard pay; finding the purse empty, kicks ${lost} crate${lost===1?"":"s"} into a crevice.`;
  }}
 ];

 if(w.role==="bureaucrat"||w.role==="clerk"){
  pool.push({w:4,fn:()=>{
   T.stopWorkDepth=T.depth;
   return`files an official Stop-Work Order, locking further descent at Depth ${T.depth}.`;
  }});
 }
 if(w.role==="accountant"||w.role==="auditor"){
  pool.push({w:4,fn:()=>{
   const dump=Math.max(1,Math.floor(T.crates/2));
   const actual=Math.min(T.crates,dump);
   T.crates-=actual;
   return`liquidates company assets to balance the risk ledger (−${actual} crate${actual===1?"":"s"}).`;
  }});
 }
 if(w.role==="lamplighter"){
  pool.push({w:4,fn:()=>{
   T.oil=0;T.dark=true;
   return`douses the lantern completely (“If we can’t see it, it can’t bill us” — 0 oil).`;
  }});
 }
 if(w.role==="negotiator"||w.role==="lawyer"){
  pool.push({w:4,fn:()=>{
   modRep("underRep",-1);
   T.slipRisk=(T.slipRisk||0)+0.12;
   return`drafts a unilateral concession to the underground (−1 Underground Reputation, +12% next danger).`;
  }});
 }

 const totalW=pool.reduce((a,x)=>a+x.w,0);
 let r=Math.random()*totalW,chosen=pool[0];
 for(const item of pool){r-=item.w;if(r<=0){chosen=item;break}}
 const detail=chosen.fn();
 logIncident(w,"Breakdown & Sabotage",detail);
 sfx("breakdown");
 return` ${esc(w.name)} snaps and ${esc(detail)}`;
}

const EV=[
{n:"A chest labelled “DO NOT OPEN. Management. This Means You.”",min:1,c:[{t:"Open it",p:.4,g:3,h:3,s:2,ok:"Coins, a mild curse, and a receipt for the curse. Mostly coins.",no:"It bites. Stores has confirmed that chests are not authorised to bite."},{t:"Poke it with a stick",p:.1,g:1,h:1,s:1,ok:"One coin rolls out. The stick is entered as a successful safety intervention.",no:"The stick is eaten. Morale is marked as “consumed with equipment”."}]},
{n:"A patch of glowing mushrooms hums the company anthem. Nobody remembers approving one.",min:1,c:[{t:"Harvest them",p:.3,g:2,h:2,s:3,ok:"They scream a little, then sell well. Accounts classifies the screaming as packaging noise.",no:"The tune turns out to be a warning. The mushrooms have filed it under “staff communications”."},{t:"Sing along",p:.15,g:1,h:1,s:2,ok:"They drop a few spores of gratitude. Sellable.",no:"You were flat. They take it personally."}]},
{n:"A cave-in has occupied the corridor. The Foreman insists the rubble is technically unassigned floor.",min:1,c:[{t:"Squeeze through",p:.4,g:3,h:3,s:2,ok:"You emerge on the other side, slightly flatter and carrying a revised understanding of ceiling ownership.",no:"The tunnel wins the argument. The company is advised not to appeal while still inside it."},{t:"Dig around",p:.2,g:1,h:2,s:1,ok:"Slow, dull, and profitable. The tunnel submits a complaint about unauthorised excavation.",no:"Digging is a mistake the ceiling shares."}]},
{n:"Three cultists are conducting a procurement ritual around a vending machine.",min:2,c:[{t:"Rob them",p:.35,g:4,h:3,s:2,ok:"Their offering plate is full. The machine has been operating without a licence for years.",no:"The machine rejects the transaction and initiates debt recovery."},{t:"Join the ritual",p:.25,g:2,h:2,s:3,ok:"You are blessed with exact change.",no:"You were not on the guest list."}]},
{n:"A skeleton asks whether the company dental plan covers employees who are already dead.",min:2,c:[{t:"Lie and loot",p:.3,g:3,h:2,s:2,ok:"The dentist is a lie. The loot is real. Benefits has declined to comment.",no:"It knows you lied. It has had several centuries to complete the relevant training."},{t:"Help it search",p:.15,g:1,h:1,s:3,ok:"You find the dentist. He is also a skeleton and accepts payment in teeth. The arrangement is not covered by the company plan.",no:"The dentist finds you instead. He has brought the invoice."}]},
{n:"A vault door bears a plaque: “FREE SAMPLES. ONE PER CUSTOMER. CUSTOMERS MUST BE ALIVE.”",min:3,c:[{t:"Force the door",p:.5,g:5,h:4,s:2,ok:"The samples are gold bars. The vault has a generous interpretation of the word “sample”.",no:"The door was the sample. You have been charged for handling."},{t:"Pick the lock",p:.3,g:3,h:2,s:1,ok:"Click. Cha-ching. A tidy little profit, now awaiting approval from Finance.",no:"The lock picks back. Security has been informed that the lock is armed."}]},
{n:"A grandmother appears. She is deceased, unfamiliar, and carrying a casserole with your name on it.",min:4,c:[{t:"Eat her stew",p:.4,g:5,h:4,s:3,ok:"Delicious, haunted, and surprisingly valuable. Catering has requested the recipe and a liability waiver.",no:"The stew has opinions. Your stomach has submitted a formal objection."},{t:"Listen to her story",p:.2,g:2,h:1,s:4,ok:"The story takes four hours and ends with a useful inheritance. The company has recorded the time as training.",no:"The story is true. This has been referred to Legal."}]},
{n:"A mimic has disclosed its nature in writing and is awaiting the standard inspection.",min:1,c:[{t:"Hug it",p:.3,g:2,h:2,s:2,ok:"It is touched. It parts with some gold and asks whether this counts as a workplace relationship.",no:"It is not touched. It is hungry. The disclosure form did not mention this."},{t:"Respect its boundaries",p:.1,g:1,h:1,s:1,ok:"It tips you for being polite. A rare case of the service industry functioning as intended.",no:"It was a different kind of boundary. The company has no policy covering it."}]},
{n:"A river of warm soup crosses the passage. Nobody has submitted the required environmental assessment.",min:3,c:[{t:"Wade across",p:.4,g:4,h:3,s:2,ok:"Pearls in the soup. The Health and Safety officer has requested that you stop describing it as soup.",no:"The soup is hot and has hands. The hands appear to be unionised."},{t:"Skim the surface",p:.2,g:2,h:1,s:1,ok:"A ladle of treasure. No questions are asked, which is itself a breach of procedure.",no:"Something skims you back. The incident is classified as reciprocal contact."}]}
];

const ZONES=["The Leaky Cellar","The Gut Mines","The Bank’s Basement","The Original Works","The Unpaid City","The First Account"];
let S,uid=0;
const TRAITS={
 dark:{n:"Night hauler",d:"Finds +1 crate from depth 3"},
 panic:{n:"Nervy",d:"Gains +1 extra stress on a bad turn; shaky in tense talks"},
 tough:{n:"Hard case",d:"Takes 1 less damage"},
 steady:{n:"Steady nerves",d:"Gains 1 less stress on a bad turn"},
 lucky:{n:"Fortunate",d:"Reduces danger by 5%"},
 frugal:{n:"Oil miser",d:"Uses 0.25 less oil per descent"},
 silver:{n:"Silver tongue",d:"Reduces talk danger by 7%; unlocks persuasive lines"},
 nimble:{n:"Light-footed",d:"Reduces sneak danger by 7%"},
 sharp:{n:"Sharp-eyed",d:"Finds +1 crate on a successful sneak"},
 opportunist:{n:"Opportunist",d:"Finds +1 crate on a successful fight"}
},KEY=Object.keys(TRAITS),KD=Object.fromEntries(Object.entries(TRAITS).map(([k,v])=>[k,v.d]));

const mk=(r,cand)=>{
 const i=rnd(QUIRKS.length),m=6+(cand?0:(S?S.dorm:0));
 const name=NAMES.length?NAMES.splice(rnd(NAMES.length),1)[0]:"Intern "+uid;
 return{
  id:uid++,cand:cand?1:0,name,role:r,hp:m,max:m,st:0,q:QUIRKS[i],k:pick(KEY),
  xp:0,level:1,specs:[],pendingSpecs:[],
  bio:[`Hired as a ${r} (${QUIRKS[i].toLowerCase()}).`]
 };
};

const MEMO=["","Memo: Thank you for your prompt payment. Should you find anything labelled “LEDGER”, it belongs to us. Do not read it. Previous shift records are not to be copied, discussed, or believed.","Memo: Our founder, Mr Gripe, is buried at the bottom with his favourite pen. Please do not disturb him. Please bring the pen. The Collections Department has requested that all staff avoid the First Receiver.","Memo: The Original Works predate the Bank’s current charter. Do not operate machinery marked PROPERTY OF THE FIRST RECEIVER. The warranty expired before the present accounting system.","Memo: The Unpaid City is not a settlement. It is a temporary accommodation arrangement for former debtors. Residents are not employees, citizens, or customers. Please do not ask which.","Memo: The First Account is not a department. It is a place. The Receiver is not a person. Please use the correct title in all correspondence."],FIN="At the bottom of the First Account you find Mr Gripe’s office, the First Receiver, and the Master Ledger. Its first entry predates the Bank. Its final entry is waiting for your signature. The loan is paid. The Bank now holds the deed to your name. The Reliables are promoted to Collections.";
const finalText=()=>S.story&&S.story.final_account?FIN:S.story&&S.story.gripe_office?"You find Mr Gripe's office and the original deed, but the Master Ledger's final entry remains blank. The Bank accepts your payment and declines to answer further questions.":S.story&&S.story.receiver_met?"The First Receiver acknowledges your company, but the original account remains incomplete. The Bank accepts your payment without comment.":"The sixth account is settled. The Bank accepts the money, declines to explain the First Account, and offers you another contract.";
const grave=()=>S.dead.length?`<h2>Graveyard</h2><div class="box">${S.dead.slice().reverse().map(d=>`<p><svg viewBox="0 0 20 24" width="16" height="20" aria-hidden="true"><path d="M2 24V9a8 8 0 0116 0v15z" fill="var(--line)"/><path d="M10 8v8M7 11h6" stroke="var(--bg)" stroke-width="1.6"/></svg> <b>${esc(d.n)}</b> the ${esc(d.r)}, day ${d.day}. Deepest: ${d.d}. Earned ${d.g}g for the company. Killed by ${esc(d.by)}. <span class="stamp">WRITTEN OFF</span></p>`).join("")}</div>`:"";
const officeGlyph=(kind)=>{
 const common='viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
 const paths={guild:'<path d="M5 19 18 6M13 5l6 1-1 6M4 20l3-1-2-2z"/><path d="m9 15 3 3"/>',hr:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 12h5M10 16h5"/>',baton:'<path d="M8 4 17 20"/><path d="m6 5 3-2 2 3-3 2zM15 18l3-2 2 3-3 2z"/>',mirror:'<circle cx="12" cy="9" r="6"/><path d="M10 15v5h4v-5"/>',broom:'<path d="m6 4 12 12M4 17l5 3 4-5-5-3z"/>',stamp:'<path d="M9 4h6v5l2 3H7l2-3zM6 14h12v6H6z"/><path d="M9 17h6"/>',wick:'<path d="M12 3c-2 2-2 3 0 4 2-1 2-2 0-4zM8 9h8v11H8zM6 20h12"/>',sack:'<path d="M9 4h6l-1 4c4 2 5 5 4 9-1 4-11 4-12 0-1-4 0-7 4-9z"/><path d="M9 4c1 2 5 2 6 0"/>',exemption:'<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v5h4M10 12h6M10 16h6"/>'};
 return `<svg ${common}>${paths[kind]||paths.stamp}</svg>`;
};
const favourGlyph=d=>officeGlyph(({baton:'baton',mirror:'mirror',broom:'broom',stamp:'stamp',wick:'wick',sack:'sack',exemption:'exemption'})[d.id]);
const ITEMS=[
 {id:"baton",n:"Security's confiscated baton",icon:"🏏",dept:"Security",y:"f",r:.08,u:1,rank:0,cost:0,d:"Your next fight choice has −8% danger. Adds +1 crate if successful, then is used up.",approval:"Security approves the loan after confirming that the baton was confiscated from someone who is no longer on the premises. The form asks no further questions.",reprimand:"SECURITY REPRIMAND: Company property has been damaged beyond its authorised service life. Your name has been entered in the register of persons who should not be issued batons."},
 {id:"mirror",n:"Agatha's hand mirror",icon:"🪞",dept:"Sales",y:"t",r:.10,u:1,rank:0,cost:0,d:"Your next talk choice has −10% danger, then it is used up.",approval:"Agatha agrees to lend it in exchange for an IOU. The IOU is perfumed, notarised, and has no expiry date. Agatha says this is standard practice.",reprimand:"AGATHA’S PERSONAL ACCOUNT: The mirror is returned in pieces. Agatha records that you owe her a sexual favour, to be arranged after hours at her convenience. The terms are not attached. You are hoping convenience never arrives."},
 {id:"broom",n:"Janitor's good broom",icon:"🧹",dept:"Maintenance",y:"s",r:.10,u:1,rank:0,cost:0,d:"Your next sneak choice has −10% danger, then it is used up.",approval:"The Janitor approves the loan after a lengthy inspection of your footwear. You are reminded that the broom is older than the current Board and has seniority.",reprimand:"MAINTENANCE REPRIMAND: The broom has suffered unauthorised wear. The replacement cost has been assessed at one week of your dignity."},
 {id:"stamp",n:"Auditor's lucky stamp",icon:"🔖",dept:"Accounts",y:"*",r:.04,u:1,rank:0,cost:0,d:"Your next choice has −4% danger, then it is used up.",approval:"The Auditor stamps the request APPROVED, then stamps the approval, then stamps the copy of the approval. One stamp is apparently lucky. Nobody knows which.",reprimand:"ACCOUNTS REPRIMAND: The stamp pad has been ruined. The Auditor has issued a formal notice concerning the improper destruction of a perfectly serviceable stamp."},
 {id:"wick",n:"Maintenance emergency wick",icon:"🕯️",dept:"Maintenance",y:"o",r:0,u:1,rank:0,cost:0,d:"On your next descent, restores 0.5 oil, then burns out.",approval:"Maintenance issues a wick from the emergency cupboard. It is not technically a wick. It is a length of something that burns, which is close enough for the department.",reprimand:"MAINTENANCE REPRIMAND: The emergency wick has been burned. This was its intended purpose, but the department maintains that the manner of burning was excessive."},
 {id:"sack",n:"Stores Department sample sack",icon:"🎒",dept:"Stores",y:"c",r:0,u:1,rank:0,cost:0,d:"Adds +1 crate to your next successful encounter, then is used up.",approval:"Stores provides a sack marked SAMPLE. The sample is the sack. The contents are not included, and the sack must be returned with all contents still inside.",reprimand:"STORES REPRIMAND: The sample sack has been used for carrying actual goods. Stores considers this a serious breach of the sample-only designation."},
 {id:"exemption",n:"Clerk's provisional exemption",icon:"📜",dept:"Registry",y:"*x",r:.12,u:1,rank:2,cost:0,d:"Your next choice has −12% danger, but adds +1 stress to everyone. Then it is used up.",approval:"The Clerk issues a provisional exemption from one or more consequences. The exemption is valid until challenged, noticed, or read. The crew are advised not to read it.",reprimand:"REGISTRY REPRIMAND: The exemption has been used. The Clerk has filed a complaint against the consequences for occurring without prior authorisation."}
];
const TAGN={f:"fight",t:"talk",s:"sneak"};
const sneakQualified=()=>party().some(w=>w.k==="nimble")||S.items.some(x=>x.n==="Janitor's good broom");
const LEGACY_ITEMS={"Rusty sword":"Security's confiscated baton","Silver tongue medal":"Agatha's hand mirror","Skeleton key set":"Janitor's good broom","Lucky coin":"Auditor's lucky stamp","Oil-soaked wick":"Maintenance emergency wick","Gilded sack":"Stores Department sample sack","Cursed ring":"Clerk's provisional exemption"};
const itd=n=>ITEMS.find(i=>i.n==(LEGACY_ITEMS[n]||n)),itm=c=>S.items.filter(x=>{const d=itd(x.n);return d&&(d.y==c.y||d.y[0]=="*")}).sort((a,b)=>itd(b.n).r-itd(a.n).r).slice(0,1);
const sat=()=>S.items.length?`<h2>Staff-issued equipment</h2><div class="box"><p class="tag">Every issue is single-use. The departments insist that “used up” and “returned” are legally distinct outcomes.</p>${S.items.map(x=>`<p><span class="item-inline favour-glyph" aria-hidden="true">${favourGlyph(itd(x.n))}</span> <b>${esc(itd(x.n).n)}</b> (single use): ${esc(itd(x.n).d)}</p>`).join("")}</div>`:"";
function favourShop(){const own=S.items.map(x=>itd(x.n)).filter(Boolean);return `<div class="box"><div class="note">Staff will lend you useful objects free of charge, for one approved use. The departments are relaxed about issuing property and considerably less relaxed about what happens to it.</div><div class="row">${ITEMS.map(d=>{const held=own.some(x=>x.y===d.y||(x.y[0]==="*"&&d.y[0]==="*"));const locked=(S.pres||0)<d.rank;const full=S.items.length>=6;const status=locked?`Available at rank ${d.rank}`:held?"Already issued":full?"Satchel full":"FREE · one use";return `<button class="b shop-option" onclick="requestFavor('${d.id}')" ${held||locked||full?"disabled":""}><span class="item-picture favour-glyph" aria-hidden="true">${favourGlyph(d)}</span><b>${esc(d.n)}</b><small>${esc(d.d)}</small><small>${esc(status)}</small></button>`}).join("")}</div><p class="tag">Issuance is free. Accountability is billed separately, in writing.</p></div>`}
const RECRUIT_GRADE=["General applicant","Qualified specialist","Senior specialist","Exceptional specialist"];
const recruitCost=r=>35+20*(RN[r]||0);
function refreshRecruitment(){
 const maxTier=Math.min(3,S.pres||0),pool=Object.keys(ROLES).filter(r=>(RN[r]||0)<=maxTier),chosen=[];
 const addFrom=t=>{const options=pool.filter(r=>(RN[r]||0)===t&&!chosen.some(x=>x.role===r));if(!options.length)return;const role=pick(options),w=mk(role,true);chosen.push(w)};
 if(maxTier>0)addFrom(maxTier);
 if(maxTier>1)addFrom(maxTier-1);
 while(chosen.length<3){const options=pool.filter(r=>!chosen.some(x=>x.role===r));if(!options.length)break;const role=pick(options),w=mk(role,true);chosen.push(w)}
 S.recruitOffers=chosen;S.recruitDay=S.day;
}
function toggleRecruitment(){S.deptWin=null;S.recruitShop=!S.recruitShop;if(S.recruitShop){S.favourShop=false;if(!Array.isArray(S.recruitOffers)||S.recruitDay!==S.day)refreshRecruitment()}sfx(S.recruitShop?"panelOpen":"panelClose");render()}
function recruitmentShop(){
 const offers=S.recruitOffers||[];
 const maxCrew=8+((S.projects&&S.projects.hq)?1:0);
 return `<div class="box"><div class="note">The Bank maintains a list of people who have expressed an interest in employment. Some have qualifications. Others have references. A few have both, which has made them difficult to place.</div><p class="tag">Current applicants · Day ${S.day} · Hiring limit: ${Math.max(0,maxCrew-S.crew.length)} place${Math.max(0,maxCrew-S.crew.length)===1?"":"s"}</p>${offers.length?`<div class="recruit-grid">${offers.map(w=>{const tier=RN[w.role]||0,cost=recruitCost(w.role),blocked=S.crew.length>=maxCrew||S.gold<cost;return `<div class="recruit-card"><div class="recruit-tier">${RECRUIT_GRADE[tier]} · ${RANKS[tier]}</div>${card(w,"",null)}<button class="b shop-option" onclick="hireCandidate(${w.id})" ${blocked?"disabled":""}><b>Hire ${esc(w.name)}</b><small>${esc(ROLES[w.role].d)}</small><small>${cost}g · ${blocked?(S.crew.length>=maxCrew?"Company roster full":"Insufficient funds"):"Available immediately"}</small></button></div>`}).join("")}</div>`:`<p>No applicants remain on today's list. Recruitment is a slow process, particularly when conducted by the Bank.</p>`}<p class="tag">New applicants arrive tomorrow. The present ones have already been disappointed.</p></div>`
}
function hireCandidate(id){const maxCrew=8+((S.projects&&S.projects.hq)?1:0);const i=(S.recruitOffers||[]).findIndex(w=>w.id===id);if(i<0||S.trip||S.crew.length>=maxCrew)return;const w=S.recruitOffers[i],cost=recruitCost(w.role);if(S.gold<cost)return;S.gold-=cost;S.spent=1;S.sp=(S.sp||0)+cost;S.crew.push(w);if(w.cand){w.cand=0;w.max+=(S.dorm||0);w.hp+=(S.dorm||0)}S.recruitOffers.splice(i,1);A("hire");S.msg=`${esc(w.name)} has joined the company as ${esc(w.role)}. Their references have been accepted provisionally.`;sfx("stamp");render()}

const LN=["Bright","Dim","Dark","Pitch black"],LD=["Safer, but the loot is thin.","Balanced.","Richer loot, but riskier and more stressful.","Richest loot, very dangerous. Head home."],light=T=>{const f=T.oil/(8+2*S.lamp);return f>=.6?0:f>.25?1:f>0?2:3};
const EN=/\brat\b|gargoyle|goblin|\beel\b|\bmoths?\b|bailiff|inspector|golem|sprite|spider|\btroll\b|bogeyman|watchman|\bbats?\b|cultist|skeleton|dragon|mimic|mannequin|choir|agent|ghost|clerk|undertaker|foreman|grandmother|taxidermist|debt collector|bell ringer|cave leech|hollow miner|foreman.s dog|filing cabinet|unfinished man|first receiver|stamping press|representatives/i;
function flash(){sfx("hurt");const f=$("#fx");f.classList.remove("on");void f.offsetWidth;f.classList.add("on")}
const LI=`<svg viewBox="0 0 20 28" width="13" height="19" aria-hidden="true" style="vertical-align:-3px"><path d="M5 7q5-8 10 0" stroke="currentColor" fill="none" stroke-width="2"/><rect x="4" y="7" width="12" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="10" cy="16" rx="3" ry="5" fill="#ffb43a"/></svg>`;

const foe=(n,x)=>{let g;
 if(/\brat\b/i.test(n))g=`<g transform="scale(-1,1)"><path d="M-19 39l-5-7 8-2 5-9 12-4 12 5 5 10-7 8-15 3z" fill="#65564d" stroke="#211d1a" stroke-width="2" stroke-linejoin="miter"/><path d="M-8 22l-5-13 12 6 4 5M7 21l8-12 2 15" fill="#65564d" stroke="#211d1a" stroke-width="2" stroke-linejoin="miter"/><path d="M8 28l17 3-10 7-11-3z" fill="#9b786b" stroke="#211d1a" stroke-width="1.5"/><path d="M12 34l5 1-3 4z" fill="#eee1ce"/><circle cx="8" cy="25" r="2.1" fill="#d21f20"/><path d="M-17 39l-5 6m14-4-3 7m22-9 4 6" stroke="#211d1a" stroke-width="2.5"/><path d="M-18 37q-17 8-21-5" stroke="#786052" stroke-width="2.5" fill="none"/></g>`;
 else if(/skeleton|clerk|undertaker/i.test(n))g=`<circle cx="0" cy="18" r="9" fill="#e8e4d0"/><circle cx="-3.5" cy="17" r="2.4" fill="#222"/><circle cx="3.5" cy="17" r="2.4" fill="#222"/><path d="M-4 25h8M-3 25v3M0 25v3M3 25v3" stroke="#222"/><path d="M-6 29v16M6 29v16M-6 33h12M-6 38h12" stroke="#e8e4d0" stroke-width="2"/>`;
 else if(/cultist|agent|foreman|representatives/i.test(n))g=`<path d="M0 8L-12 46h24z" fill="#6a2a4a"/><circle cx="0" cy="22" r="6" fill="#1a1a1a"/><circle cx="-2" cy="22" r="1.2" fill="#ff4040"/><circle cx="2" cy="22" r="1.2" fill="#ff4040"/>`;
 else if(/dragon/i.test(n))g=`<path d="M-14 44q4-20 14-24l14 10-6 4z" fill="#4f7a5a"/><path d="M-4 20l-4-10 8 6zM4 22l2-10 5 8z" fill="#c9b27a"/><circle cx="4" cy="27" r="2" fill="#ffd36b"/><path d="M12 30l8 3" stroke="#ff7a3a" stroke-width="2"/>`;
 else if(/mimic|mannequin/i.test(n))g=`<rect x="-14" y="26" width="28" height="18" rx="3" fill="#8a6a3b"/><path d="M-14 34h28" stroke="#3a2a14" stroke-width="2"/><path d="M-12 34l3 5 3-5 3 5 3-5 3 5 3-5 3 5" fill="#eee" stroke="#eee"/>`;
 else if(/leech/i.test(n))g=`<path d="M-20 34q-3-15 8-19t18 7q8 11-2 20t-18 1q-5-3-6-9z" fill="#7d3e42" stroke="#3b2425" stroke-width="2"/><path d="M-14 25l5 4m3-8 5 5m4-1 5 4M-12 39l4-3m7 6 3-4" stroke="#c27b68" stroke-width="2"/><circle cx="11" cy="29" r="2" fill="#f2d18a"/>`;
 else if(/dog/i.test(n))g=`<path d="M-18 27l-7-8 2-9 10 7 11-3 10 5 8-7 3 12-5 8-1 15h-6l-3-12h-9l-3 12h-6l1-15z" fill="#8a6a3b" stroke="#49351f" stroke-width="1.5"/><circle cx="-5" cy="22" r="1.5" fill="#171717"/><circle cx="8" cy="22" r="1.5" fill="#171717"/><path d="M-1 28q5 4 10 0" stroke="#2b1717" fill="none"/>`;
 else if(/taxidermist|debt collector|first receiver|deputy/i.test(n))g=`<path d="M-15 14l15-9 15 9-5 8 7 24h-34l7-24z" fill="#4a5550" stroke="#222a27" stroke-width="2"/><path d="M-8 16l8 8 8-8-4 18H-4z" fill="#d5c6a8"/><circle cx="0" cy="13" r="8" fill="#d2b995"/><path d="M-9 10h18l-3-7h-12z" fill="#292d2a"/><circle cx="-3" cy="14" r="1.2" fill="#a8403a"/><circle cx="3" cy="14" r="1.2" fill="#a8403a"/>`;
 else if(/bell ringer/i.test(n))g=`<path d="M-15 37q0-5 4-8l2-14q9-12 18 0l2 14q4 3 4 8z" fill="#b58a3d" stroke="#5d4723" stroke-width="2"/><path d="M-7 14q7-8 14 0M-3 38v5q3 5 6 0v-5" fill="none" stroke="#4b3920" stroke-width="2.5"/><circle cx="0" cy="44" r="3" fill="#6b4d22"/>`;
 else if(/filing cabinet/i.test(n))g=`<rect x="-16" y="7" width="32" height="42" rx="2" fill="#64716a" stroke="#28332d" stroke-width="2"/><path d="M-13 12h26v10h-26zM-13 26h26v10h-26zM-13 40h26v6h-26z" fill="#a7a28d" stroke="#39453e"/><path d="M-3 16h6m-6 14h6m-6 13h6" stroke="#303a34" stroke-width="2"/><circle cx="-7" cy="17" r="1.2" fill="#a8403a"/>`;
 else if(/hollow miner|unfinished man/i.test(n))g=`<circle cx="0" cy="16" r="10" fill="#c8c0aa"/><path d="M-12 13q12-14 24 0l-3-8h-18z" fill="#6a5435" stroke="#322a20" stroke-width="1.5"/><circle cx="-4" cy="17" r="2.5" fill="#1d2321"/><circle cx="4" cy="17" r="2.5" fill="#1d2321"/><path d="M-5 25l-8 21h26l-8-21z" fill="#59645c"/><path d="M-4 31h8M0 27v18" stroke="#a7a28d" stroke-width="2"/>`;
 else g=`<path d="M-10 46V20a10 10 0 0120 0v26l-5-4-5 4-5-4z" fill="#cfd8e0" opacity=".85"/><circle cx="-3.5" cy="22" r="2" fill="#222"/><circle cx="3.5" cy="22" r="2" fill="#222"/><ellipse cx="0" cy="30" rx="2.5" ry="3" fill="#222"/>`;
 return `<g transform="translate(${x},4)">${g}</g>`};

let LIFE={};try{LIFE=JSON.parse(localStorage.getItem("rel_ach")||"{}")}catch(e){}
const ACH={first:["First Day on the Job","Complete your first expedition."],hire:["Welcome Aboard","Hire your first recruit."],paid:["Good Standing","Pay off a debt instalment."],d10:["Going Deeper","Reach depth 10."],d20:["There Is No Bottom","Reach depth 20."],dark:["Lights Out","Continue exploring in pitch darkness."],empty:["Property Damage","Return with an empty lantern."],full:["Hoarding Disorder","Return with maximum crate capacity."],one:["Not Worth the Risk","Return with only one crate."],solo:["Short-Staffed","Return with only one adventurer."],team:["Team Building","Return with three different roles."],lost:["Workplace Accident","Lose your first adventurer."],wipe:["The Entire Department","Lose an entire expedition party."],form27:["Form 27B","Cancel an enemy action through paperwork."],review:["Quarterly Performance Review","Make an enemy lose attack through boredom."],union:["Union Break","Make an enemy refuse to fight."],ext:["One More Extension","Extend your deadline for the first time."],def:["Notice of Default","Default on a debt."],final:["The Bank Remembers","Reach the final debt tier."],free:["Debt-Free?","Pay off the entire debt."],fin:["Financially Responsible","Finish a campaign without defaulting."],noturn:["No Turning Back","Reach a depth milestone with almost no oil."],lastday:["Eight Days Later","Return from an expedition on the final day."],found:["We Found Something","Recover your first piece of mislaid departmental equipment."],vet10:["Employee of the Month","Have an adventurer survive 10 expeditions."],vet25:["A Long Service Record","Have an adventurer survive 25 expeditions."],visit:["No Hard Feelings","Visit the Records page after losing a crew member."],penny:["Penny Pincher","Complete an expedition without buying supplies."],upgr:["Money Well Spent","Purchase every available upgrade."],liquid:["Liquid Assets","Spend all your gold on oil."],nightmare:["The Accountant\u2019s Nightmare","Spend more gold than you earn during a campaign."],admin:["Administrative Error","Strip an enemy\u2019s special ability with a filing error."],hold:["Please Hold","Delay an enemy through negotiation."],hse:["Health and Safety Violation","Lose an adventurer to an environmental hazard."],usual:["The Usual Suspects","Complete 10 expeditions with the same three adventurers.",1],flawless:["Excellent Work, Everyone","Complete an expedition where nothing goes wrong.",1],lastthing:["The Last Thing We Need","Have a breakdown while carrying maximum loot.",1],email:["This Could Have Been an Email","Resolve an enemy encounter without fighting."],tech:["Read the Fine Print","Survive a killing blow on a technicality."],fine:["It\u2019s Probably Fine","Return with every adventurer at 1 HP.",1],ratfriend:["Footwear Approved","Earn high favour with the Rat Council."],subcontractor:["Subcontractor","Accept a Debtor Contract from the Collection Agent."]};
function A(id){if(!ACH[id]||LIFE[id])return;LIFE[id]=S?S.day:1;try{localStorage.setItem("rel_ach",JSON.stringify(LIFE))}catch(e){}const t=$("#toast");if(!t)return;t.innerHTML='<i class="seal"></i>Record filed: '+esc(ACH[id][0]);t.classList.remove("on");void t.offsetWidth;t.classList.add("on");sfx("achievement")}

const REP_META=[
 {k:"ratFavour",n:"Rat Council Favour",d:"Shapes rat tolls, safe passages, and council aid."},
 {k:"bankStanding",n:"Bank Standing",d:"Influences collection agents, fees, and contracts."},
 {k:"underRep",n:"Underground Reputation",d:"How workers, ghosts, and inhabitants treat your crew."},
 {k:"rivalRel",n:"Rival Company Relations",d:"Whether rival crews trade, cooperate, or sabotage."},
 {k:"guildStanding",n:"The Guild",d:"Unlocks specialized contracts and reflects completed runs."},
 {k:"settlements",n:"Local Settlements",d:"Reflects recovered supplies and civic goodwill."}
];
function ensureRep(){
 if(!S)return;
 S.rep=Object.assign({ratFavour:0,bankStanding:0,underRep:0,rivalRel:0,guildStanding:0,settlements:0},S.rep||{});
 S.npcMem=S.npcMem||{};
 S.docs=S.docs||[];
 S.dialogueLog=S.dialogueLog||[];
 S.projects=S.projects||{};
 S.retired=S.retired||[];
 S.rivalReports=S.rivalReports||[];
 S.r19Forms=S.r19Forms!=null?S.r19Forms:1;
 S.selectedContract=S.selectedContract||"salvage";
 S.healsCount=S.healsCount||0;
 if(S.charter)ensureCharter();
}
const REP_WHY={retireCrewMember:"Retired a veteran into headquarters staff",buildProject:"Built a major company project",completeProject:"Finished a major company project",grantCharter:"Signed the Permanent Charter",buildPrestige:"Funded a prestige project",resolveSeason:"Charter season result",generateRivalReport:"Rival company activity",triggerBreakdown:"Crew breakdown incident",resolveDialogue:"Negotiation outcome",takeDeal:"Took a deal",combatRewards:"Combat aftermath",guildAdvance:"Guild advancement",home:"Expedition return (contract terms)",takeObl:"Side obligation",contestRival:"Contested a rival claim"};
const BANK_WHY={pay:"Paid off the debt",def:"Defaulted on the loan",ext:"Took a loan extension"};
function repWhy(k,delta,stack){
 try{
  const fr=(stack||"").split("\n").slice(2);
  for(const l of fr){const m=l.match(/at\s+(?:async\s+)?([A-Za-z_$][\w$]*)|^([A-Za-z_$][\w$]*)@/);const n=m&&(m[1]||m[2]);if(!n||n==="modRep"||n==="repWhy"||n==="forEach"||n==="map"||n==="Array")continue;
   if(n==="bank"&&S._bankK)return BANK_WHY[S._bankK]||"Bank dealings";
   if(n==="resolveDialogue"){const T=S.trip,t=T&&(T.dlgTitle||(T.dlg&&(T.dlg.title||(T.dlg.neg&&T.dlg.neg.title))));return t?"Negotiation: "+t:REP_WHY[n]}
   if(n==="choose"||n==="chooseOption"){const T=S.trip;return T&&T.ev?"Encounter: "+T.ev.n:"Expedition encounter"}
   if(REP_WHY[n])return REP_WHY[n];
   if(n==="bank")return "Bank dealings";
  }
 }catch(e){}
 if(S.trip&&S.trip.ev&&S.trip.ev.n)return "Encounter: "+S.trip.ev.n;
 return "Company business";
}
function modRep(k,delta,why){
 ensureRep();
 const before=S.rep[k]||0;
 S.rep[k]=Math.max(-5,Math.min(5,before+delta));
 {const real=S.rep[k]-before;if(real!==0||delta!==0){S.repLog=S.repLog||{};const L=S.repLog[k]=S.repLog[k]||[];
  L.unshift({day:S.day,d:real,asked:delta,why:why||repWhy(k,delta,(new Error()).stack),now:S.rep[k]});if(L.length>25)L.pop()}}
 if(k==="ratFavour"&&S.rep[k]>=3)A("ratfriend");
}
function repLabel(v){
 if(v>=4)return"Exalted";
 if(v>=2)return"Favoured";
 if(v===1)return"Cordial";
 if(v===0)return"Neutral";
 if(v===-1)return"Wary";
 if(v>=-3)return"Hostile";
 return"Blacklisted";
}
function openRep(k){S.repView=k;sfx("panelOpen");render()}
function closeRep(){S.repView=null;sfx("panelClose");render()}
function repTierInfo(v){
 const cur=repLabel(v);let up=null,down=null;
 for(let x=v+1;x<=5;x++)if(repLabel(x)!==cur){up=[x,repLabel(x)];break}
 for(let x=v-1;x>=-5;x--)if(repLabel(x)!==cur){down=[x,repLabel(x)];break}
 return {cur,up,down};
}
function repEffects(k){
 const v=S.rep[k]||0,E=[];
 const add=(t,on)=>E.push({t,on});
 if(k==="ratFavour"){
  add("Rat Council toll costs 8g, but only 4g once Favoured (+2).",v>=2);
  add("At +3 the rats consider you friends (achievement).",v>=3);
  add("Council negotiations open warmer or colder depending on how you have treated it.",true);
  add("The Permanent Charter needs +2.",v>=2);
 }else if(k==="bankStanding"){
  add("Adds to your Company Standing score, which sets your rank.",true);
  add("At −2 or worse, daily upkeep rises by 3g.",v<=-2);
  add("Paying the debt gives +1. A default costs −2.",true);
  add("The Permanent Charter needs +4.",v>=4);
 }else if(k==="guildStanding"){
  add("Adds to your Company Standing score, which sets your rank.",true);
  add("At +3, safe extraction costs 20% less.",v>=3);
  add("At +4 (Board Fellow), contract bonus gold is 15% higher.",v>=4);
  add("At −2 or worse, safe extraction costs 25% more, each run adds +1 stress for the whole party and official contracts are locked.",v<=-2);
  add("The Permanent Charter needs +4.",v>=4);
 }else if(k==="underRep"){
  add("Shifts when you win or lose underground negotiations and guard or thief fights.",true);
  add("Higher standing makes ghosts and workers easier to talk past; it has no flat number attached.",v>=1);
  add("The Permanent Charter needs +2.",v>=2);
 }else if(k==="rivalRel"){
  add("At +2 or better, rival crews open with cooperation instead of suspicion.",v>=2);
  add("Rival commissions and sold tips push this down; mapping and trading push it up.",true);
 }else if(k==="settlements"){
  add("Rises from combat aftermath (recovered supplies) and investigation contracts.",true);
  add("The Permanent Charter needs +2, or no faction below −1.",v>=2);
 }
 return E;
}
const REP_DOCS={bankStanding:["Debtor Contract"],underRep:["Access Document"]};
const REP_NPCS={ratFavour:["ratCouncil"],bankStanding:["collectionAgent","debtAssessor"],underRep:["foremanGhost","shiftSupervisor","canteenGhost"]};
function repWindowMarkup(){
 if(!S||!S.repView||S.trip)return "";
 ensureRep();
 const m=REP_META.find(x=>x.k===S.repView);if(!m)return "";
 const k=m.k,v=S.rep[k]||0,sgn=v>0?"+"+v:String(v),ti=repTierInfo(v);
 const log=(S.repLog&&S.repLog[k])||[];
 let h=`<h3 class="s">${esc(m.n)}</h3><p style="text-align:center"><b>${sgn} (${esc(ti.cur)})</b><br><small>${esc(m.d)}</small></p>`;
 h+=`<p style="text-align:center"><small>${ti.up?"Next tier up: <b>"+esc(ti.up[1])+"</b> at "+(ti.up[0]>0?"+":"")+ti.up[0]:"Top tier reached."} · ${ti.down?"Falls to <b>"+esc(ti.down[1])+"</b> at "+ti.down[0]:"Bottom tier."}</small></p>`;
 h+='<h3 class="s">What this does</h3><div class="box" style="text-align:left">'+repEffects(k).map(e=>`<p style="margin:3px 0">${e.on?"●":"○"} ${esc(e.t)}</p>`).join("")+"</div>";
 const cs=EXP_CONTRACTS.filter(c=>!c.charter&&((c.reputation&&c.reputation[k])||(k==="guildStanding"&&c.reqGuild>-5)));
 if(cs.length)h+='<h3 class="s">Contracts tied to it</h3><div class="box" style="text-align:left">'+cs.map(c=>{const r=c.reputation&&c.reputation[k];const gate=k==="guildStanding"?` · needs Guild ${c.reqGuild>0?"+":""}${c.reqGuild}${(S.rep.guildStanding||0)>=c.reqGuild?" ✓":""}`:"";return `<p style="margin:3px 0"><b>${esc(c.name)}</b>${gate}${r?" · moves it "+(r>0?"+":"")+r:""}</p>`}).join("")+"</div>";
 h+='<h3 class="s">Ledger (latest first)</h3>';
 h+=log.length?`<table class="replog" style="width:100%;border-collapse:collapse">${log.map(e=>`<tr><td>Day ${e.day}</td><td><b class="${e.d>0?"reppos":e.d<0?"repneg":"repneu"}">${e.d>0?"+":""}${e.d}</b>${e.d!==e.asked?` <small>(capped, wanted ${e.asked>0?"+":""}${e.asked})</small>`:""}</td><td>${esc(e.why)}</td><td>${e.now>0?"+":""}${e.now}</td></tr>`).join("")}</table>`:'<div class="box"><small>No movements recorded yet. Changes made before this ledger existed are not shown.</small></div>';
 const docs=(S.docs||[]).filter(d=>(REP_DOCS[k]||[]).includes(d));
 const npcs=(REP_NPCS[k]||[]).filter(n=>S.npcMem&&S.npcMem[n]);
 if(docs.length||npcs.length){h+='<h3 class="s">Papers &amp; memory</h3><div class="box" style="text-align:left">';
  h+=docs.map(d=>`<p style="margin:3px 0"><span class="pill gold">${esc(d)}</span> held</p>`).join("");
  h+=npcs.map(n=>{const o=S.npcMem[n];const st=typeof o==="object"?Object.entries(o).filter(([a,b])=>typeof b!=="object").map(([a,b])=>a+": "+b).join(", "):String(o);return `<p style="margin:3px 0"><b>${esc(n)}</b>: ${esc(st)}</p>`}).join("")+"</div>"}
 if(k==="rivalRel"&&(S.rivalReports||[]).length)h+='<h3 class="s">Recent rival reports</h3><div class="box" style="text-align:left">'+S.rivalReports.slice(0,5).map(r=>`<p style="margin:3px 0"><small>Day ${r.day}</small> ${esc(r.text)}</p>`).join("")+"</div>";
 return deptShell(m.n+" ledger",h,"closeRep()","Close ledger");
}
function repBlock(){
 ensureRep();
 return `<section class="rep-section"><h2>Relations Department</h2><p class="tag">Company standing &amp; relations. All correspondence is considered binding unless the Bank says otherwise.</p><div class="repgrid">${REP_META.map(m=>{
  const v=S.rep[m.k]||0,cls=v>0?"reppos":v<0?"repneg":"repneu",sgn=v>0?"+"+v:String(v);
  return `<button class="repcard" onclick="openRep('${m.k}')" aria-label="Inspect ${esc(m.n)} ledger"><b>${esc(m.n)}</b><span class="repval ${cls}">${sgn} (${repLabel(v)})</span><br><small style="opacity:.8">${esc(m.d)}</small><small class="repgo">Inspect ledger ›</small></button>`;
 }).join("")}</div>${S.docs.length?`<div class="note" style="text-align:left"><b>Active Company Papers &amp; Contracts:</b> ${S.docs.map(d=>`<span class="pill gold">${esc(d)}</span>`).join(" ")}</div>`:""}</section>`;
}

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
const JSEC=[["all","Overview"],["clues","Story Records"],["dlg","Negotiation Minutes"],["rep","Relations"],["rivals","Rival Reports"],["retired","Retired Staff"],["legacy","Legacy"],["ach","Commendations"]];
const clueType=n=>{const m=/^\[([^\]]+)\]/.exec(n||"");return m?m[1].replace(/ Record$/,"").replace(/^Rival Company Report$/,"Rival"):"Story"};
function jSet(sec,v){S.jc=S.jc||{};S.jp=S.jp||{};S.jc[sec]=v;S.jp[sec]=0;sfx("paperClick");render()}
function jGo(sec,n){S.jp=S.jp||{};S.jp[sec]=Math.max(0,n);sfx("paperClick");render()}
function jTab(k){S.jFilter=k;sfx("paperClick");render()}
function jPaged(sec,items,per,draw,chipOf){
 S.jc=S.jc||{};S.jp=S.jp||{};
 const counts={};items.forEach(x=>{const c=chipOf(x);counts[c]=(counts[c]||0)+1});
 const cur=S.jc[sec]||"All";
 const list=cur==="All"?items:items.filter(x=>chipOf(x)===cur);
 const pages=Math.max(1,Math.ceil(list.length/per));
 const pg=Math.min(S.jp[sec]||0,pages-1);
 const chips=Object.keys(counts).length>1?`<div class="jchips">${["All",...Object.keys(counts)].map(c=>`<button class="b filebtn ${cur===c?"on":""}" onclick="jSet('${sec}','${esc(c)}')">${esc(c)} (${c==="All"?items.length:counts[c]})</button>`).join("")}</div>`:"";
 const pager=pages>1?`<div class="jpager"><button class="b filebtn" onclick="jGo('${sec}',${pg-1})" ${pg<=0?"disabled":""}>‹ Newer</button><small>Page ${pg+1} of ${pages} · entries ${pg*per+1}–${Math.min(list.length,pg*per+per)} of ${list.length}</small><button class="b filebtn" onclick="jGo('${sec}',${pg+1})" ${pg>=pages-1?"disabled":""}>Older ›</button></div>`:"";
 return chips+pager+list.slice(pg*per,pg*per+per).map(draw).join("")+(list.length>per?pager:"");
}
const storyEntry=x=>`<details class="jent"><summary><b>${esc(x.n)}</b> <small>· Day ${x.day} · ${esc(x.zone||"")}</small></summary><div class="jbody"><p style="margin:4px 0">${esc(x.detail)}</p></div></details>`;
const dlgEntry=d=>`<details class="jent"><summary><b>${esc(d.title)}</b> <span class="pill ${d.tier==="Success"?"adv":d.tier==="Failure"?"risk":"gold"}">${esc(d.tier)}</span> <small>· Day ${d.day}</small></summary><div class="jbody"><small>${esc(d.zone)} (Depth ${d.depth}) · Lead: ${esc(d.speaker)}</small><p style="margin:4px 0"><b>Response ${esc(d.choice)}:</b> ${esc(d.outcome)}</p><small><i>Outcome: ${esc(d.effects)}</i></small></div></details>`;
const dispatchPanel=()=>{
 const dlgs=(S.dialogueLog||[]),rivals=(S.rivalReports||[]);
 if(!dlgs.length&&!rivals.length)return "";
 const jump=k=>`S.screen='journal';S.jFilter='${k}';sfx('paperClick');render()`;
 return `<section class="dispatch-panel"><div class="dispatch-head"><h3 class="s">Field correspondence</h3><span class="tag">Recent dispatches</span></div><div class="dispatch-grid"><div class="dispatch-column"><h4>Dialogue &amp; negotiation</h4>${dlgs.length?dlgs.slice(0,2).map(dlgEntry).join(""):`<p class="tag">No negotiation minutes filed.</p>`}<button class="b filebtn" onclick="${jump('dlg')}">All negotiation minutes · ${dlgs.length} ›</button></div><div class="dispatch-column"><h4>Rival company reports</h4>${rivals.length?rivals.slice(0,2).map(r=>`<div class="rival-note"><b>${esc(r.outfit)}</b> <small>· Day ${r.day} · ${esc(r.zone)}</small><p>${esc(r.text)}</p></div>`).join(""):`<p class="tag">No rival dispatches received.</p>`}<button class="b filebtn" onclick="${jump('rivals')}">All rival reports · ${rivals.length} ›</button></div></div></section>`;
};
const journal=()=>{
 ensureRep();
 const st=computeStanding();
 let f=S.jFilter||"all";if(!JSEC.some(x=>x[0]===f))f="all";
 const clues=(S.clues||[]).slice().reverse();
 const dlgs=S.dialogueLog||[];
 const rivals=S.rivalReports||[];
 const retired=S.retired||[];
 const counts={all:"",clues:clues.length,dlg:dlgs.length,rep:"",rivals:rivals.length,retired:retired.length,legacy:S.charter?"":"locked",ach:Object.keys(ACH).filter(k=>LIFE[k]).length+"/"+Object.keys(ACH).length};
 const tabs=`<div class="jtabs">${JSEC.map(([k,n])=>`<button class="b filebtn ${f===k?"on":""}" onclick="jTab('${k}')">${n}${counts[k]!==""?" ("+counts[k]+")":""}</button>`).join("")}</div>`;
 let body="";
 if(f==="all"){
  const tile=(k,n,sub)=>`<button onclick="jTab('${k}')"><small>${n}</small><b>${sub}</b></button>`;
  body=`<div class="jstat">${tile("clues","Story Records",clues.length)}${tile("dlg","Negotiation Minutes",dlgs.length)}${tile("rep","Relations",REP_META.filter(m=>(S.rep[m.k]||0)!==0).length+" active")}${tile("rivals","Rival Reports",rivals.length)}${tile("retired","Retired Staff",retired.length)}${tile("ach","Commendations",counts.ach)}</div>`
   +`<h3 class="s">Latest story records</h3>${clues.length?clues.slice(0,3).map(storyEntry).join("")+(clues.length>3?`<p style="text-align:center"><button class="b filebtn" onclick="jTab('clues')">All ${clues.length} story records ›</button></p>`:""):`<p>No story records recovered yet. The hole is keeping its own minutes.</p>`}`
   +`<h3 class="s">Latest negotiations</h3>${dlgs.length?dlgs.slice(0,3).map(dlgEntry).join("")+(dlgs.length>3?`<p style="text-align:center"><button class="b filebtn" onclick="jTab('dlg')">All ${dlgs.length} negotiation minutes ›</button></p>`:""):`<p>No negotiations logged yet. Use Talk during an encounter to open dialogue.</p>`}`;
 }else if(f==="clues"){
  body=`<div class="box" style="text-align:left"><h3>Recovered Story Records</h3>${clues.length?jPaged("clues",clues,8,storyEntry,x=>clueType(x.n)):`<p>No story records recovered yet. The hole is keeping its own minutes.</p>`}</div>`;
 }else if(f==="dlg"){
  body=`<div class="box" style="text-align:left"><h3>Dialogue &amp; Negotiation Minutes</h3>${dlgs.length?jPaged("dlg",dlgs,6,dlgEntry,d=>d.tier||"Other"):`<p>No negotiations logged yet. Use Talk during an encounter to open dialogue.</p>`}</div>`;
 }else if(f==="rep"){
  body=repBlock();
 }else if(f==="rivals"){
  body=`<div class="box" style="text-align:left"><h3>Rival Company Reports</h3>${rivals.length?rivals.map(r=>`<div class="rival-note"><b>${esc(r.outfit)}</b> <small>(Day ${r.day} · ${esc(r.zone)})</small><p style="margin:4px 0">${esc(r.text)}</p></div>`).join(""):`<p>No rival company dispatches filed yet. Rival outfits appear as expeditions and standing progress.</p>`}</div>`;
 }else if(f==="retired"){
  body=`<div class="box" style="text-align:left"><h3>Retired Headquarters Staff</h3>${retired.length?retired.map((r,idx)=>`<div class="note"><b>${esc(r.name)}</b> — ${esc(r.role)} (Lv.${r.level}, ${r.trips} trips)<br><small>${esc(r.benefitText)}</small><div style="margin-top:6px"><button class="b filebtn" onclick="claimRetiredFavour(${idx})" ${r.favourUsedDay===S.day?"disabled":""}>${r.favourUsedDay===S.day?"Favour claimed today":"Request HQ favour"}</button></div></div>`).join(""):`<p>No crew members have retired to Headquarters yet. Level 5+ veterans may retire with 12g and 3 signed Form R-19 copies.</p>`}</div>`;
 }else if(f==="legacy"){
  body=legacyBlock();
 }else if(f==="ach"){
  body=`<div class="box" style="text-align:left"><h3>Company commendations &amp; filed achievements</h3>${Object.keys(ACH).map(k=>{const a=ACH[k],u=LIFE[k];return `<p style="opacity:${u?1:.65}">${u?'<i class="seal"></i>':'☐ '}${u?"<b>"+esc(a[0])+"</b>, filed day "+u+": "+esc(a[1]):a[2]?"<b>???</b> Classified.":"<b>"+esc(a[0])+"</b>: "+esc(a[1])}</p>`}).join("")}</div>`;
 }
 return `<div class="archive-display journal"><h2>Department of Records &amp; Correspondence</h2>
 <p class="tag">Company Standing: <b>Rank ${st.rank} — ${esc(st.title)}</b> (${esc(st.pressure)}) · Form R-19s: <b class="g">${S.r19Forms||0}</b> · Daily Upkeep: <b class="d">${dailyMaintenanceCost()}g/day</b></p>
 ${tabs}${body}
 </div>`;
};
const recs=()=>journal();

const ABL={hauler:["Swing the sack"],scout:["Find weakness"],brawler:["Heavy blow"],medic:["Patch up"],accountant:["Quarterly Review"],clerk:["Form 27B"],union:["Work Stoppage"],lawyer:["Technicality"],cutpurse:["Pick pocket"],lamplighter:["Trim the wick"],debtor:["Roll the dice"],physician:["Treat wounds"],huntsman:["Take the shot"],smith:["Hammer and repair"],negotiator:["Budget Meeting"],bureaucrat:["Filing Error"],auditor:["Surprise Inspection"],headsman:["Executioner\u2019s swing"],occultist:["Dark pact"],alchemist:["Brew tonic"]};

function startClash(i,tierBoost){
 const T=S.trip,m=3+T.depth*1.3;
 const tt=Math.min(5,1+(T.depth/3|0)+(tierBoost||0)),mm=Math.max(5,Math.round(m*[1,1.05,1.15,1.25,1.4][tt-1]));
 T.cb={i,n:T.ev.n,t:tt,hp:mm,max:mm,weak:0,skip:0,shield:0,next:0,tele:0,noSpecial:0,cover:0,expose:0,noInj:0,used:Object.assign({},T.lockedAbility||{}),f:famOf(T.ev.n),r:0,log:["It notices you. "+(FD[famOf(T.ev.n)]||"Paperwork has been filed.")]};
 T.lockedAbility={};flash();render();
}
function fightEvent(){startClash(-1)}

/* Retreat: preserves the crew, costs oil and cargo */
function retreatCost(T){
 const keep=party().some(w=>hasSpec(w,"quick_escape"));
 const oil=Math.min(1,T.oil);
 let crates=(T.crates>0&&!keep)?1:0;
 if(T.oil<=0&&T.crates>1&&!keep)crates=2;
 return {oil,crates};
}
function retreatText(T){
 const c=retreatCost(T);
 const parts=[];
 parts.push(c.oil>0?`Lose ${c.oil} oil`:"No oil to spend (you stumble out in the dark)");
 parts.push(c.crates>0?`Abandon ${c.crates} crate${c.crates>1?"s":""}`:"Keep your cargo");
 return parts.join(". ")+". The crew remains safe. This outcome has been entered as the principal deliverable.";
}
function applyRetreat(T){
 const c=Object.assign({},retreatCost(T));
 if(T.gv&&T.gv.rope&&c.crates>0){c.crates=0;T.gv.rope=0}
 T.oil=oil1(T.oil-c.oil);T.crates=Math.max(0,T.crates-c.crates);
 return `You back away in good order${c.oil?`: −${c.oil} oil`:""}${c.crates?`, ${c.crates} crate${c.crates>1?"s":""} abandoned`:""}. The crew is unharmed. The company considers this a satisfactory return on investment. Finance has requested that the word “satisfactory” be defined.`;
}
function retreatEvent(){
 const T=S.trip;if(!T||!T.ev)return;
 T.res=applyRetreat(T);T.ev=null;sfx("flee");render();
}

/* Archetypes: not everything underground needs killing */
function archetypeOf(n){
 if(/ghost|hollow miner|unfinished man|grandmother|skeleton/i.test(n))return"lost";
 if(/rival/i.test(n))return"rival";
 if(/clerk|inspector|filing cabinet|stamping press|representatives|first receiver/i.test(n))return"official";
 if(/bailiff|agent|debt collector|foreman|bell ringer|watchman|undertaker|cultist|choir/i.test(n))return"toll";
 if(/leech|spider|eel|taxidermist|dog|mimic|bogeyman|dragon|troll|moth|\bbats?\b/i.test(n))return"predator";
 return"territorial";
}
const ARCH={
 toll:{label:"Toll collectors",note:"They only want payment for passage."},
 territorial:{label:"Territorial creature",note:"Attacks if approached, but can be bought off or distracted."},
 rival:{label:"Rival contractors",note:"They can bargain, compete or fight."},
 lost:{label:"Lost expedition member",note:"Might be listened to, rescued or robbed."},
 official:{label:"Underground officials",note:"Want documents, fees and proof of authorisation."},
 predator:{label:"Hostile predator",note:"Mostly interested in eating the crew. Bait helps."}
};
function encounterDeal(T,arch){
 const d=T.depth;
 if(arch==="toll")return{t:"Pay the toll",g:6+3*d,res:"The toll is paid, receipted, stamped, and stamped again to confirm the first stamp was applied with sufficient conviction. The collectors step aside."};
 if(arch==="territorial"){return T.crates>0?{t:"Leave an offering",crates:1,res:"You leave a crate at the threshold. It sniffs it, loses interest in you, and lets the crew pass."}:{t:"Leave an offering",g:5+2*d,res:"You leave coins on the stone. It loses interest in you."}}
 if(arch==="rival")return{t:"Cut a deal",g:5+2*d,intel:1,rep:{rivalRel:1},res:"You split the find on paper and swap notes over the lantern. They leave you a map margin worth reading."};
 if(arch==="lost")return{t:"Hear them out",oil:1,intel:1,crate:.4,rep:{settlements:1},clue:1,res:"You spend an hour listening. They tell you where the old crews hid things, and thank you for being the first to ask."};
 if(arch==="official")return(S.r19Forms||0)>0?{t:"Present your papers",forms:1,res:"Form R-19 is presented. It is inspected, countersigned, and stamped three times, once for each department that will deny having seen it. Passage is granted."}:{t:"Pay the filing fee",g:8+3*d,res:"You have no Form R-19, so a fee is assessed. Passage is granted."};
 return{t:"Throw bait",crates:1,stress:1,res:"You offer it a crate. It consumes the crate, including the nails, and appears satisfied. The crew records the loss as a negotiated passage fee."};
}
function dealParts(dl){
 const c=[];
 if(dl.g)c.push(dl.g+"g");if(dl.crates)c.push(dl.crates+" crate"+(dl.crates>1?"s":""));if(dl.oil)c.push(dl.oil+" oil");if(dl.forms)c.push(dl.forms+" Form R-19");if(dl.stress)c.push("+"+dl.stress+" stress to the crew");
 const g=[];if(dl.intel)g.push("intelligence on what lies ahead");if(dl.crate)g.push("a "+Math.round(dl.crate*100)+"% chance of a crate");if(dl.rep)g.push("better relations");
 return{cost:c.join(", ")||"nothing",gain:g};
}
function dealAffordable(dl,T){return (!dl.g||S.gold>=dl.g)&&(!dl.crates||T.crates>=dl.crates)&&(!dl.oil||T.oil>=dl.oil)&&(!dl.forms||(S.r19Forms||0)>=dl.forms)}
function takeDeal(){
 const T=S.trip;if(!T||!T.ev)return;
 const dl=encounterDeal(T,archetypeOf(T.ev.n));
 if(!dealAffordable(dl,T))return;
 if(dl.g){S.gold-=dl.g;S.sp=(S.sp||0)+dl.g;S.spent=1}
 if(dl.crates)T.crates-=dl.crates;
 if(dl.oil)T.oil=oil1(T.oil-dl.oil);
 if(dl.forms)S.r19Forms-=dl.forms;
 if(dl.stress)party().forEach(w=>w.st=Math.min(10,w.st+dl.stress));
 let out=dl.res;
 if(dl.intel){T.intel=(T.intel||0)+1;out+=" Intelligence gained: the next choice is 10% less dangerous."}
 if(dl.crate&&Math.random()<dl.crate&&T.crates<cap()){T.crates++;out+=" They also hand over a crate."}
 if(dl.rep)for(const [k,v] of Object.entries(dl.rep))modRep(k,v);
 if(dl.clue){S.clues.push({n:"[Field Record] "+T.ev.n,detail:dl.res,day:S.day,zone:ZONES[S.round-1]});if(S.clues.length>40)S.clues.shift()}
 T.ev=null;T.res=out;sfx("paperwork");render();
}
const choiceBtn=(c,i)=>{const T=S.trip,lk=T.lockedModes&&T.lockedModes[c.y],sneakLocked=c.y==="s"&&!sneakQualified(),ico=c.dlg?"🗣️":c.y==="f"?"🗡️":c.y==="s"?"👣":c.y==="t"?"🗨️":"⚠️",risk=c.p==null?"":`<span class="risk-mark">🗡️</span> ${Math.round(riskOf(c)*100)}%`;return `<button class="b ch" onclick="choose(${i})" ${(c.cost&&S.gold<c.cost)||lk||sneakLocked?"disabled":""}><span>${ico} ${esc(c.t)} ${risk}</span><small>(${sneakLocked?"requires Light-footed crew or Janitor’s good broom":lk?"ruined by stressed crew":c.dlg?`negotiate · ${NEGOTIATIONS[c.dlg]?NEGOTIATIONS[c.dlg].options.length:3} responses: ${dlgTactics(c.dlg)}`:TAGN[c.y]||"gamble"}${c.cost?`; ${coinMark(c.cost)}`:""}${c.y=="f"&&!c.dlg?", costs "+OIL+" ½":""}${itm(c).length?"; using "+itm(c).map(x=>x.n).join(", "):""})</small><small>${c.dlg?`Opens a negotiation: you pick one of ${NEGOTIATIONS[c.dlg]?NEGOTIATIONS[c.dlg].options.length:3} responses.`:sneakLocked?"A successful sneak needs someone who knows how to move quietly, or suitable equipment.":stk(c)}</small></button>`};
function encounterPanel(T,P){
 const ev=T.ev,arch=archetypeOf(ev.n),A=ARCH[arch];
 const fi=ev.c.findIndex(c=>c.y==="f"),di=ev.c.findIndex(c=>c.dlg);
 const lock=m=>T.lockedModes&&T.lockedModes[m];
 const tt=Math.min(5,1+(T.depth/3|0)),danger=["Low","Moderate","Moderate","High","Severe"][tt-1];
 const dl=encounterDeal(T,arch),dp=dealParts(dl),aff=dealAffordable(dl,T);
 const nOpts=di>=0&&NEGOTIATIONS[ev.c[di].dlg]?NEGOTIATIONS[ev.c[di].dlg].options.length:3;
 const neg=di>=0
  ?`<button class="b" onclick="choose(${di})" ${lock("t")?"disabled":""}><span>🗣️ Negotiate</span><small>Opens a negotiation with ${nOpts} responses: ${esc(dlgTactics(ev.c[di].dlg))}. Aim: avoid injury, gain passage or information.</small></button>`
  :`<button class="b" onclick="takeDeal()" ${aff?"":"disabled"}><span>📜 ${esc(dl.t)}</span><small>Cost: ${buttonResources(dp.cost)}. Guaranteed passage, no combat.${dp.gain.length?" Also: "+esc(dp.gain.join(", "))+".":""}${aff?"":" You cannot afford this."}</small></button>`;
 const fight=`<button class="b" onclick="${fi>=0?`choose(${fi})`:"fightEvent()"}" ${lock("f")?"disabled":""}><span>🗡️ Fight</span><small>${danger} danger. Usually 2 to 4 rounds. Cost: HP, stress, possible injury. Possible reward: salvage, supplies, intelligence, reputation.</small></button>`;
 const ret=`<button class="b" onclick="retreatEvent()"><span>↩️ Retreat</span><small>${esc(retreatText(T))}</small></button>`;
 const others=ev.c.map((c,i)=>({c,i})).filter(x=>x.i!==fi&&x.i!==di);
 return `<div class="box"><h2>${esc(ev.n)}</h2><p class="tag"><b>${esc(A.label)}.</b> ${esc(A.note)}</p><div class="row expedition-actions">${neg}${fight}${ret}</div>${others.length?`<p class="tag">Other approaches</p>${others.map(x=>choiceBtn(x.c,x.i)).join("")}`:""}</div>`;
}

/* Combat rewards: an opportunity, not a loot dispenser */
function combatRewards(T,B){
 const notes=[],quick=B.r<=3,r=()=>Math.random();
 if(r()<(quick?.55:.4)){
  if(T.crates<cap()){T.crates++;notes.push("Salvage: +1 crate from the wreckage.")}
  else{const g=4+T.depth*2;S.gold+=g;S.total+=g;notes.push(`Salvage: sold on the spot for 🪙 ${g}g.`)}
 }
 if(r()<.25){
  if(r()<.5){const add=Math.min(1,8+2*S.lamp-T.oil);if(add>0){T.oil=oil1(T.oil+add);notes.push("Supplies: a flask of lamp oil. "+buttonResources("+1 oil")+".")}}
  else{const h=party().filter(w=>w.hp<w.max).sort((a,b)=>a.hp-b.hp)[0];if(h){h.hp=Math.min(h.max,h.hp+2);S.healsCount=(S.healsCount||0)+1;notes.push(`Supplies: a medical kit. ${h.name} recovers 2 HP.`)}}
 }
 if(r()<.2){T.intel=(T.intel||0)+1;notes.push("Intelligence: a shortcut sketched on its belongings. The next choice is 10% less dangerous.")}
 if(r()<.3){
  const m={swarm:["settlements",1],cult:["settlements",1],hollow:["settlements",1],guard:["underRep",1],thief:["underRep",1]}[B.f]||["settlements",1];
  modRep(m[0],m[1]);const meta=REP_META.find(x=>x.k===m[0]);notes.push(`Reputation: ${meta?meta.n:m[0]} +1.`);
 }
 return notes.join(" ");
}
function winClash(T,B,L){
 L.push("It falls.");B.log.push(...L);if(T.depth>=4)T.bFight=1;T.cb=null;sfx("victory");
 if(B.home)return fin();
 const hadChoice=!!(T.ev&&T.ev.c[B.i]);
 if(hadChoice)choose(B.i,true);
 else{T.ev=null;T.res="The opposition withdraws. The crew proceeds, pending a review of the incident.";}
 if(S.trip===T&&!T.cb&&!T.ev&&T.res!=null&&party().length){
  const extra=combatRewards(T,B)+(B.r<=3?" A short, decisive fight: nobody is much the worse for it.":"");
  if(extra.trim()){T.res=(T.res||"")+" "+extra;T.crates=Math.min(T.crates,cap());}
 }
 if(!hadChoice||S.trip===T)render();
}

function enemyTurn(T,B,L){
 let P=party();if(!P.length)return;
 const tierFam={1:"swarm",3:"cult",4:"hollow",5:"guard"}[B.t]||"";
 const fam=B.noSpecial>0?"":(B.f||tierFam);
 const pat=B.tele?"heavy":(B.noSpecial>0?"strike":["strike","wind","special"][(B.r-1)%3]);
 if(B.noSpecial>0)B.noSpecial--;
 let base=1+rnd(2+(T.depth/5|0))+(T.oil<=0?1:0)-(B.weak>0?1:0);B.weak=Math.max(0,B.weak-1);
 if(B.hp<=B.max*.4)base-=1;
 base=Math.max(1,base);
 let dm=base,verb="hits";
 if(pat==="wind"){dm=1;B.tele=1;verb="grazes";L.push("It rears back for a heavy blow!")}
 else if(pat==="heavy"){dm=base+2;B.tele=0;verb="slams"}
 else if(pat==="special"){
  if(fam==="swarm"){const o=P.filter(x=>true);const x=pick(o);x.hp-=1;x.hurt=1;L.push("The rest of the swarm bites "+x.name+" for 1.");if(x.hp<=0)L.push(kill(x));P=party();if(!P.length)return}
  else if(fam==="cult"){P.forEach(w=>stUp(w));L.push("The chanting gets in your heads. +1 stress for everyone.")}
  else if(fam==="hollow"){if(light(T)>=2){P.forEach(w=>stUp(w));L.push("It feeds on the dark. +1 stress for everyone.")}else{stUp(pick(P));L.push("It stares at someone for too long. +1 stress.")}}
  else if(fam==="guard"){dm=base+2;verb="strikes hard at"}
  else if(fam==="thief"){if(T.crates>0&&Math.random()<.5){T.crates--;T.cb=null;T.ev=null;T.res="It snatches a crate and bolts. Professional.";sfx("flee");render();return"fled"}dm=base+1;verb="lunges at"}
  else{dm=base+1;verb="lunges at"}
 }
 let v=pick(P);
 const br=P.find(x=>x.role==="brawler");
 if(br&&v!==br&&dm>1&&Math.random()<.5){v=br;dm=Math.max(1,dm-1);L.push("The blow is intercepted by "+br.name+", who steps in front.")}
 if(v.role==="scout"&&Math.random()<.4){L.push("The attack fails to locate "+v.name+", who is somewhere else.");sfx("flee");return}
 if(B.cover>0){dm=Math.max(0,dm-2);B.cover--;L.push("The crew's defensive formation absorbs part of the blow. Damage reduced by 2.");sfx("parry");if(dm<=0)return}
 if(B.shield&&v.hp-dm<=0){B.shield=0;v.hp=1;A("tech");sfx("parry");L.push("The attempted fatality of "+v.name+" is disputed on a technicality. The employee remains provisionally alive at 1 HP.")}
 else{
  if(dm>=3){T.oil=Math.max(0,T.oil-.5);L.push("The lamp sloshes. Half an oil is lost. The incident is attributed to unsuitable handling conditions.");sfx("oilSlosh")}
  v.hp-=dm;stUp(v);v.hurt=dm;if(B.fx){B.fx.e=1;B.fx.ed=dm;B.fx.t=v.id}T.hit=[v.id];T.bad=1;flash();
  L.push("It "+verb+" "+v.name+" for "+dm+".");
  if(!B.noInj){const ij=inj(v,dm,(B.r<=3?.6:1)*(P.some(w=>w.role==="medic")?.75:1));if(ij)L.push(ij)}else if(dm>=3)L.push("The medic's quick work prevents a lasting injury. The relevant form is completed while running.");
  if(v.hp<=0)L.push(kill(v));
 }
}
function enemyIntent(B){
 if(B.tele)return{kind:"HEAVY BLOW",detail:"The enemy is winding up for a stronger direct hit. Brace to reduce the damage, or use a control ability to interrupt it."};
 if(B.noSpecial>0)return{kind:"BASIC ATTACK",detail:"A direct attack is coming. Its special moves are currently suppressed. Bracing reduces the hit by 2."};
 const k=["strike","wind","special"][B.r%3];
 if(k==="strike")return{kind:"BASIC ATTACK",detail:"A direct hit against one crew member. Bracing reduces the damage by 2."};
 if(k==="wind")return{kind:"WINDING UP",detail:"The enemy is preparing a heavy direct hit for its following action. Brace now or interrupt it with a control ability."};
 const details={swarm:"It will bite an additional crew member, alongside its ordinary attack.",cult:"Its chanting will add stress to everyone, then it will make an ordinary attack.",hollow:"It will cause stress, then make an ordinary attack. Darkness makes the stress effect worse.",guard:"A powerful direct strike is coming. Bracing reduces its damage by 2.",thief:"It may steal a crate and flee. Otherwise it will make a stronger direct attack."};
 return{kind:"SPECIAL: "+(B.f||"UNKNOWN").toUpperCase(),detail:details[B.f]||FD[B.f]||"Its special move is difficult to predict."};
}

function clash(a){
 const T=S.trip,B=T.cb;let P=party(),dmg=0;const L=[];
 if(a=="v"){
  if(T.oil<=0)return;
  S.gold=Math.max(0,S.gold-15);T.oil=0;P.forEach(w=>stUp(w));
  sfx("oilOut");
  const q="'Uh-uh. Not on company time.' The lamp goes into its face and you vanish into the dark. HR logs a 15g reprimand and replacement fee. The lantern is gone: pitch black. ";
  T.cb=null;if(B.home){T.pre=q;return fin()}T.ev=null;T.res=q;return render();
 }
 if(a=="run"&&B.home){
  T.cb=null;sfx("flee");
  const retCut=P.some(w=>hasSpec(w,"quick_escape"))?.075:.15;
  T.crates=Math.max(0,T.crates-Math.ceil(T.crates*retCut));
  T.pre="You withdrew under the emergency provisions, leaving a portion of the haul behind. The crew is unharmed. The company considers this a satisfactory return on investment. Finance has requested that the word “satisfactory” be defined. Stores will be informed that the missing crates were never really ours. ";return fin();
 }
 if(a=="run"&&T.oil<=0){
  const c=8*T.depth;
  if(S.gold>=c){S.gold-=c;T.res="You bribe your way out in the dark: -"+c+"g.";sfx("coin")}
  else{const l=Math.ceil(T.crates*.5);T.crates-=l;T.res="Out of cash, you drop "+l+" crates to scramble out.";sfx("flee")}
  T.cb=null;T.ev=null;return render();
 }
 if(a=="run"){
  T.cb=null;T.ev=null;sfx("flee");
  T.res=applyRetreat(T);return render();
 }
 if(a=="g"){
  B.cover=Math.max(B.cover||0,1);sfx("parry");L.push("The crew braces and closes ranks. The next direct hit is reduced by 2 damage.");
 }else if(a[0]=="a"){
  const retBrawler=(S.retired||[]).some(r=>r.role=="brawler")?1:0;
  const lowHpClutch=P.some(w=>hasSpec(w,"last_one_standing")&&(P.length===1||w.hp<=w.max/2))?3:0;
  const knuck=P.some(w=>hasSpec(w,"hard_knuckles"))?2:0;
  dmg=3+rnd(3)+(P.length>=3?1:0)+B.next+(P.some(x=>x.role=="brawler")?1:0)+(itm({y:"f"}).length?2:0)+retBrawler+lowHpClutch+knuck;
  B.next=0;L.push("The crew hits it for "+dmg+".");sfx("hit");
 }else{
  const w=P.find(x=>x.id==a.slice(2));
  if(!w)return;
  const r=w.role,lvl=w.level||levelFromXp(w.xp||0);
  const tierBonus=(lvl>=9?3:lvl>=5?1:0)+(hasSpec(w,"field_tactics")?2:0);
  B.used[w.id]=1;B.abl=ABL[r][0];w.clutch=(w.clutch||0)+1;
  if(r=="hauler"){dmg=3+tierBonus;B.tele=0;B.cover=1+(lvl>=5?1:0);sfx("parry");L.push(w.name+" swings the sack for "+dmg+" and braces the line. The next "+B.cover+" hit"+(B.cover>1?"s":"")+" on the crew are reduced by 2, and any wind-up is broken.")}
  if(r=="scout"){B.next+=3+tierBonus;B.expose=1;sfx("hit");L.push(w.name+" finds its weak spot. The next hit gets +"+(3+tierBonus)+" and every hit after gets +1.")}
  if(r=="brawler"){dmg=5+rnd(3)+tierBonus+(hasSpec(w,"hard_knuckles")?2:0);B.tele=0;sfx("heavyHit");L.push(w.name+" lands a heavy blow for "+dmg+", staggering it. Any wind-up is cancelled.")}
  if(r=="medic"){const h=P.slice().sort((x,y)=>x.hp-y.hp)[0];const healAmt=3+tierBonus+(hasSpec(w,"field_surgery")?2:0);h.hp=Math.min(h.max,h.hp+healAmt);h.st=Math.max(0,h.st-1-(hasSpec(w,"field_surgery")?1:0));B.noInj=1;S.healsCount=(S.healsCount||0)+1;sfx("heal");L.push(w.name+" patches "+h.name+" up. +"+healAmt+" HP, -1 stress, and no lasting injuries this round.")}
  if(r=="accountant"){B.weak=2+(lvl>=5?1:0);B.noSpecial=2;dmg=2;A("review");sfx("paperwork");if(hasSpec(w,"creative_accounting")){T.crates=Math.min(cap(),T.crates+1);L.push(w.name+" audits its last attack as an unauthorised expenditure: a 2 damage penalty, its attacks weaken, its special moves are frozen, and +1 crate is recovered.")}else{L.push(w.name+" audits its last attack as an unauthorised expenditure: a 2 damage penalty. Its attacks weaken for "+B.weak+" rounds and its special moves are frozen for 2.")}}
  if(r=="clerk"){B.skip=1;B.tele=0;if(lvl>=9)B.weak=Math.max(B.weak,2);if(hasSpec(w,"procedural_delay"))B.weak=Math.max(B.weak,1);A("form27");sfx("paperwork");L.push(w.name+" cites Form 27B. Its next action lacks authorisation. The creature has been asked to submit Form 27B before proceeding.")}
  if(r=="union"){B.skip=1+(lvl>=9?1:0);B.tele=0;A("union");sfx("paperwork");L.push(w.name+" calls a work stoppage. The creature's next attack is suspended pending collective bargaining.")}
  if(ABX[r]){
   dmg=ABX[r](w,B,T,L,P)+((r==="debtor"||r==="huntsman"||r==="smith"||r==="headsman"||r==="occultist")?tierBonus:0);
   sfx(r==="headsman"?"heavyHit":r==="huntsman"?"bow":r==="occultist"?"darkPact":r==="physician"||r==="alchemist"?"heal":r==="debtor"?"coin":r==="smith"?"hit":"paperwork");
  }
  if(r=="cutpurse"){dmg=2+tierBonus;T.crates=Math.min(cap(),T.crates+1);sfx("coin");L.push(w.name+" lifts a purse off it for "+dmg+" damage and a crate\u2019s worth of coin.")}
  if(r=="lamplighter"){const oilGain=1+(lvl>=5?.5:0);T.oil=oil1(T.oil+oilGain);sfx("oilRefill");L.push(w.name+" trims the wick. +"+oilGain+" oil.")}
  if(r=="lawyer"){B.shield=1+(lvl>=9?1:0);sfx("parry");L.push(w.name+" raises a technicality. The next killing blow will be disputed, delayed, and referred to a higher authority.")}
 }
 {const P2=party();B.r++;
  if(T.oil<=0){P2.forEach(w=>stUp(w));if(dmg>0&&Math.random()<.3){dmg=0;L.push("Swung blindly in zero visibility; clipped "+pick(P2).name+"\u2019s shin instead.")}else L.push("There is no illumination. Stress rises. The incident report will be completed when visibility permits, which may be never.")}
  if(B.expose&&dmg>0)dmg+=1;
 }
 B.hp-=dmg;B.fx={p:1,pd:dmg,ab:a[0]=="b"?B.abl:"Attack"};
 if(B.hp<=0){return winClash(T,B,L)}
 if(B.skip>0){B.skip--;B.tele=0;L.push("It does nothing. Procedure has prevailed over instinct, briefly.")}
 else if(party().length){if(enemyTurn(T,B,L)==="fled")return}
 B.noInj=0;
 B.log.push(...L);
 if(!party().length){A("wipe");S.msg="No personnel returned. No cargo was recovered. The company has classified the expedition as “completed without deliverables”. The form has been signed by nobody, on behalf of everybody. "+pick(EPI);T.cb=null;end(0);return}
 render();
}

const famOf=n=>/\brat\b|cave leech|foreman.s dog/i.test(n)?"swarm":/cultist|agent|foreman|choir|bell ringer|representatives/i.test(n)?"cult":/mimic|mannequin/i.test(n)?"thief":/dragon|taxidermist|debt collector|bailiff|inspector|golem|filing cabinet|first receiver|stamping press/i.test(n)?"guard":/skeleton|clerk|undertaker|ghost|grandmother|hollow miner|unfinished man/i.test(n)?"hollow":"",FD={swarm:"A swarm: it bites someone extra every round.",cult:"A cult: its chanting adds stress every round.",thief:"A thief: it may steal a crate and flee.",guard:"A guardian: every third round it strikes hard.",hollow:"Hollow: it feeds on darkness, adding stress when the light is low."};
const maxD=()=>10+2*(S.round-1);

const THIRD={
"A chest labelled “DO NOT OPEN. Management. This Means You.”":["Read the warning aloud","The chest is embarrassed and opens. A crate of petty cash.","The warning was a legally binding instruction."],
"A patch of glowing mushrooms hums the company anthem. Nobody remembers approving one.":["Cover your ears and harvest the quiet ones","The quiet patch is full of sellable caps.","The quiet ones were keeping the others calm."],
"A cave-in has occupied the corridor. The Foreman insists the rubble is technically unassigned floor.":["Apologise to the tunnel","It accepts the apology and opens a narrow route.","It requests a written apology, in triplicate."],
"Three cultists are conducting a procurement ritual around a vending machine.":["Insert an offering","The machine dispenses coins and a stale blessing.","The machine keeps the offering. The cultists keep you."],
"A skeleton asks whether the company dental plan covers employees who are already dead.":["Give it directions to the surface","It leaves you a purse and a very old appointment card.","It says the dentist is waiting just behind you."],
"A vault door bears a plaque: “FREE SAMPLES. ONE PER CUSTOMER. CUSTOMERS MUST BE ALIVE.”":["Read the terms and conditions","A loophole grants access to the sample cupboard.","The terms are written on the inside of the door."],
"A grandmother appears. She is deceased, unfamiliar, and carrying a casserole with your name on it.":["Ask for the family discount","She gives you a brooch and a warning about the Bank.","She asks which side of the family you stole it from."],
"A mimic has disclosed its nature in writing and is awaiting the standard inspection.":["Ask it to hold your valuables","It returns them with interest. A crate of interest.","It interprets 'hold' as 'digest'."],
"A river of warm soup crosses the passage. Nobody has submitted the required environmental assessment.":["Ask the soup for directions","A spoon points to a dry crossing and a lost purse.","The soup answers in a language of bubbles."],
"A choir of drowned miners needs a fourth for their quartet":["Ask for the sheet music","The notes reveal a hidden cache beneath the conductor.","They sing your name in the missing bar."],
"The hole itself leans in and asks how you are":["Ask what it wants","It asks for the Master Ledger by name, then withdraws.","It says it wants you to stay."]
};
EV.forEach(e=>{if(e.c.length<3){const q=THIRD[e.n];if(q){e.c.push({t:q[0],y:"s",p:.25,g:2,h:2,s:2,ok:q[1],no:q[2]})}}});

function save(){try{if(S&&!S.over)localStorage.setItem("rel_save",JSON.stringify({S,uid}));else localStorage.removeItem("rel_save")}catch(e){}}
function boot(){
 let d=null;try{d=JSON.parse(localStorage.getItem("rel_save")||"null")}catch(e){}
 if(d&&d.S&&d.S.crew&&d.S.dead){
  S=d.S;uid=d.uid||100;S.items=S.items||[];
  S.items.forEach(x=>{if(LEGACY_ITEMS[x.n])x.n=LEGACY_ITEMS[x.n];x.u=1});
  S.recruitOffers=S.recruitOffers||[];S.recruitDay=S.recruitDay||0;
  S.recruitShop=!!S.recruitShop;S.favourShop=!!S.favourShop;
  ensureRep();
  S.crew.forEach(w=>{
   if(!w.k||!TRAITS[w.k])w.k=KEY[(w.id||0)%KEY.length];
   w.xp=w.xp||0;
   w.level=levelFromXp(w.xp);
   w.specs=w.specs||[];
   w.pendingSpecs=w.pendingSpecs||[];
   w.bio=w.bio||[`Active as a ${w.role}.`];
  });
  computeStanding();
  const used=S.crew.map(w=>w.name).concat(S.dead.map(x=>x.n),S.recruitOffers.map(x=>x.name),(S.retired||[]).map(x=>x.name));
  NAMES.splice(0,NAMES.length,...["Gary","Brenda","Mortimer","Dolores","Ned","Philippa","Stan","Ottoline","Cuthbert","Wilma"].filter(n=>!used.includes(n)));
  if(!S.trip)S.msg="Your company ledger has been restored from your last visit.";
  render();
 }else{S=null;render()}
}

function continueCollections(){if(!S||!S.over||S.over.t!=="Debt paid")return;S.over=null;S.post=1;S.round=6;S.pres=5;S.debt=Math.round(S.debt*1.6/10)*10;S.due+=8;S.ext=0;S.contract=pick(POST_CONTRACTS).n;S.rec=[];S.storySeen=S.storySeen||[];S.msg=`<span class="stamp">CONTINUING OPERATIONS</span> Collections contract renewed. Current clause: <b>${esc(S.contract)}</b>. ${esc(POST_CONTRACTS.find(x=>x.n===S.contract).d)}`;S.screen="base";sfx("promotion");render()}

const DEBT_MULT=[1.6,1.55,1.5,1.45,1.45];
function bank(k){
 S._bankK=k;
 const D=S.debt;ensureRep();
 if(k=="pay"){
  if(S.gold<D)return;S.gold-=D;S.debtPaidOnce=1;modRep("bankStanding",1);sfx("promotion");
  if(S.charter&&S.round>=6){S.debt=Math.round(D*1.15/10)*10;S.due+=8;S.ext=0;S.gold+=60;S.total+=60;S.crew.forEach(w=>{w.hp=w.max;w.st=0});addLegacy(1,"Annual Charter Levy of "+D+"g settled. The Bank sent a thank-you card it then billed for.");S.msg=`<span class="stamp">LEVY SETTLED</span> The Bank accepts ${D}g and renews the Charter levy at a new, larger figure. Charter bonus: +60g and a fully rested crew.`}
  else if(S.round>=6){S.over={t:"Debt paid",m:`You settle the sixth account: ${D}g. The Bank acknowledges receipt, then asks whether you would like to continue handling its other accounts. ${S.crew.length} crew members survived to see it.`}}
  else{S.round++;S.pres=Math.min(5,(S.pres||0)+1);S.gold+=50*S.pres;S.crew.forEach(w=>{w.hp=w.max;w.st=0});A("paid");if(S.round===6)A("final");S.debt=Math.round(D*DEBT_MULT[Math.max(0,Math.min(DEBT_MULT.length-1,S.round-2))]/10)*10;S.due+=8;S.ext=0;S.msg=`<span class="stamp">PAID</span> Debt paid! You are promoted to ${RANKS[Math.min(S.pres,5)]}. Promotion bonus: +${50*S.pres}g, and the crew is rested and fully patched up. The bank lends you more. Welcome to ${ZONES[S.round-1]}. ${MEMO[S.round-1]}`}
 }
 if(k=="ext"&&!S.ext){const f=Math.ceil(D*((S.pres||0)>=5?.05:(S.pres||0)>=2?.1:.2));if(S.gold<f)return;S.gold-=f;S.ext=1;S.due+=4;S.debt=Math.round(D*1.1);A("ext");sfx("paperwork");S.msg="<span class=\"stamp\">EXTENDED</span> Extension granted. Fee "+f+"g, and the balance grows 10%. The bank is understanding in a very specific way."}
 if(k=="def"){S.defs=(S.defs||0)+1;S.pres=Math.max(0,(S.pres||0)-1);modRep("bankStanding",-2);A("def");sfx("default");if(S.defs>2&&!S.charter)S.over={t:"Repossessed",m:`Third default. You owed ${D}g and had ${S.gold}g. The bank takes the crew, the sacks, and the tavern. The lamp, it leaves, out of pity.`};else{const z=Math.floor(S.gold*.6);S.gold-=z;S.debt=Math.round(D*1.25);S.due+=6;S.ext=0;S.msg=`<span class="stamp">DEFAULTED</span> ${S.charter?"The Charter prevents repossession; the Bank files a strongly worded sigh. ":""}Default recorded. The bank seizes ${z}g and restructures the debt to ${S.debt}g. You have 6 more days.`}}
 computeStanding();
 S.screen="base";render();
}

const TF=["Drowned and Vermin","Forgotten","Cult","Hollow","Deep Things"];
const ABX={
 debtor:(w,B,T,L)=>{const d=1+rnd(6);L.push(w.name+" rolls the dice for "+d+".");return d},
 physician:(w,B,T,L,P)=>{const h=P.slice().sort((a,b)=>a.hp-b.hp)[0];const bonus=hasSpec(w,"field_surgery")?2:0;h.hp=Math.min(h.max,h.hp+3+bonus);h.st=Math.max(0,h.st-2-(hasSpec(w,"field_surgery")?1:0));S.healsCount=(S.healsCount||0)+1;L.push(w.name+" treats "+h.name+": +"+(3+bonus)+" HP, \u22122 stress.");return 0},
 huntsman:(w,B,T,L)=>{T.ammo=T.ammo==null?3:T.ammo;if(T.ammo>0){T.ammo--;const d=6+rnd(3);L.push(w.name+" takes the shot for "+d+". "+T.ammo+" arrows left.");return d}L.push(w.name+" is out of arrows. A thrown insult for 1.");return 1},
 smith:(w,B,T,L)=>{L.push(w.name+" hammers out a 3-damage repair estimate. Nobody has authorised the work.");return 3},
 negotiator:(w,B,T,L)=>{B.skip=2;A("hold");L.push(w.name+" calls a budget meeting. It overruns for 2 rounds.");return 0},
 bureaucrat:(w,B,T,L)=>{B.skip=Math.max(B.skip,1);B.noSpecial=3;B.tele=0;B.weak=Math.max(B.weak,(w.level||1)>=5?2:1);A("admin");L.push(w.name+" opens a dispute over jurisdiction. It loses its next action, then its special moves and heavy blows are struck from the record for 3 rounds.");return 0},
 auditor:(w,B,T,L)=>{B.next+=4;T.crates=Math.min(cap(),T.crates+1);L.push(w.name+" inspects it: weakness exposed (+4 next hit) and a hidden crate found.");return 0},
 headsman:(w,B,T,L)=>{const d=7+rnd(4);L.push(w.name+" swings for "+d+".");return d},
 occultist:(w,B,T,L)=>{const d=5+(light(T)>=2?4:0);stUp(w,2);L.push(w.name+" makes a pact for "+d+" damage. +2 stress.");return d},
 alchemist:(w,B,T,L,P)=>{P.forEach(x=>x.hp=Math.min(x.max,x.hp+2));S.healsCount=(S.healsCount||0)+1;L.push(w.name+" brews a round of tonic. +2 HP for everyone.");return 0}
};

const amb=T=>{
 const P=party();
 const quickBonus=P.some(w=>hasSpec(w,"quick_escape"))?.12:0;
 const scoutRet=(S.retired||[]).some(r=>r.role==="scout")?.06:0;
 return Math.max(.03,Math.min(.6,.06*T.depth-.03*S.lamp+(T.oil<=0?.25:0)-quickBonus-scoutRet-(T.gv&&T.gv.lamp?.05:0)+ambExtra(T)));
};
const xc=T=>Math.round((6*T.depth+2*T.crates)*(gS()>=3?.8:gS()<=-2?1.25:1)*((QUIRK[(T.contract||{}).id]||{}).xc||1));

function rest(){
 ensureRep();
 const infBonus=(S.projects&&S.projects.infirmary)?1:0;
 const retMedBonus=(S.retired||[]).some(r=>r.role==="medic")?1:0;
 S.crew.forEach(w=>{w.hp=Math.min(w.max,w.hp+2+infBonus+retMedBonus+dormRestHP());w.st=Math.max(0,w.st-3-dormRestSt())});
 S.healsCount=(S.healsCount||0)+1;
 const maint=dailyMaintenanceCost();
 S.gold=Math.max(0,S.gold-maint);
 S.sp=(S.sp||0)+maint;
 S.day++;
 if(S.day%2===0)generateRivalReport();
 computeStanding();
 S.msg=`The crew took a day of leave (paid ${maint}g daily upkeep).`;
 tickProjectConstruction();
 if(S.day>=S.due)S.screen="bank";
 sfx(S.day>=S.due?"bankWarn":"paperClick");
 render();
}

const tabs=()=>`<div class="row">${[["roster","Roster"],["ops","Operations"],["journal","Records Office"]].map(t=>`<button class="b tab${(t[0]==="journal"?S.screen==="journal":(S.screen==="base")&&(S.tab||"roster")==t[0])?" on":""}" onclick="${t[0]==="journal"?"S.screen='journal'":`S.tab='${t[0]}';S.inspect=null;S.screen='base'`};sfx('paperClick');render()">${t[1]}</button>`).join("")}</div>`;

function closeReport(){S.extractReport=null;sfx("panelClose");render()}
function reportMarkup(){
 const R=S.extractReport;if(!R)return"";
 const p=t=>`<p style="margin:4px 0;text-align:center">${t}</p>`,h=t=>`<h3 class="s" style="margin:12px 0 2px;text-align:center">${t}</h3>`;
 const ok=!R.wipe&&!R.failed,sm=R.wipe?["WRITTEN OFF","Day "+R.day]:!ok?["FILED UNDER LOSSES","Day "+R.day]:R.dead.length?["ACCEPTED WITH REGRET","Day "+R.day]:R.met?["APPROVED","Day "+R.day]:["NOTED","Day "+R.day];
 const stamp=`<div class="rstamp${R.wipe||R.dead.length||!ok?" bad":""}"><b>${sm[0]}</b><small>${sm[1]} · Dept. of Recovered Property</small></div>`;
 const bon=[["Documents",R.docBonus],["Contract",R.bonus],["Archive",R.arch]].filter(x=>x[1]>0).map(x=>x[0]+" +"+x[1]+"g").join(" · ");
 let m=h("Haul &amp; finances");
 if(R.failed&&!R.crates&&!R.price)m+=p("No crates were recovered. The expedition nevertheless generated several pages of documentation.");
 else m+=p(`📦 Crates ${R.crates}/${R.cap} × ${R.price}g = ${R.crates*R.price}g`)+(bon?p(bon):"")+p(`Total earned <b class="g">+${R.earn}g</b>`);
 if(R.bounty)m+=p(R.bounty.done?`Guild bounty “${esc(R.bounty.n)}” <b class="g">completed</b>: standing +1, +${R.bounty.forms} Form R-19`:`Guild bounty “${esc(R.bounty.n)}” not met.`);
 if(R.ins)m+=p(`Guild hazard policy repaid <b class="g">+${R.ins}g</b>`);
 m+=p(`Upkeep −${R.maint||0}g · Funds <b>${R.gold}g</b> vs debt <b class="d">${R.debt}g</b> (${Math.max(0,R.debt-R.gold)}g still needed)`);
 m+=h("Depth &amp; risk")+p(`Deepest depth ${R.depth} · ${esc(R.ct)}`+(R.wipe||R.failed?"":` · Oil left ${R.oil} · Quota ${R.met?"met":"not met"} (${R.quota} crate${R.quota==1?"":"s"})`));
 m+=h("Casualties")+(R.dead.length?R.dead.map(d=>p(`<b>${esc(d.n)}</b> (${esc(d.r)}) lost at depth ${d.d} · ${esc(d.by)}`)).join(""):p("No casualties. This is a welcome change and will not be used as a precedent."));
 m+=h("XP &amp; progression");
 if(R.wipe||!R.xp.length)m+=p("No extraction XP: nobody came back.");
 else m+=(R.mult<1?p(`Survival ${R.alive}/${R.dep}: extraction XP ×${R.mult}`):"")+R.xp.map(x=>p(`<b>${esc(x.n)}</b> (${esc(x.r)}) +${x.xp} XP → Lv.${x.lv} (${x.tot} XP)${x.up?' <span class="stamp">LEVEL UP</span>':""}${x.spec?' <span class="stamp" style="color:var(--gold);border-color:var(--gold)">SPEC READY</span>':""}`)).join("");
 return `<div class="department-overlay" id="extract-overlay"><section class="department-window" role="dialog" aria-label="Expedition report"><header style="justify-content:center;position:relative"><h2 style="text-align:center">${R.wipe?"Expedition lost":"Expedition report"}</h2></header><div class="department-scroll rpt">${m}${stamp}<div style="text-align:center;margin-top:8px"><button class="b" onclick="closeReport()" style="margin-left:auto;margin-right:auto;width:fit-content">Continue</button></div></div></section></div>`;
}
function logMsg(cur,trip){
 if(!S)return;
 if(!cur){S.mlast="";return}
 if(S.mlast===cur)return;
 S.mlast=cur;
 S.mlog=S.mlog||[];
 const entry={d:S.day,k:trip?"T":"H",t:cur};
 S.mlog.push(entry);
 while(S.mlog.length>40)S.mlog.shift();
}
function logMarkup(){
 const L=(S&&S.mlog)||[];
 return `<section class="msglog-sheet" role="region" aria-label="Company ticker history"><div id="msglog-list">${L.length?L.map(e=>`<p class="lg ${e.k==="T"?"trp":"crew"}"><b>${e.k==="T"?"Trip":"HQ"} · Day ${e.d}</b> ${e.t}</p>`).join(""):'<p class="tag">No notices have been received. This should not be interpreted as evidence that nothing happened.</p>'}</div></section>`;
}
function toggleLog(){
 logOpen=!logOpen;
 sfx(logOpen?'panelOpen':'panelClose');
 render();
}
function dock(){
 if(!S||S.screen=="intro"||S.over)return"";
 const T=S.trip;
 const shown=(S.screen==="base"&&S.msg)?S.msg:(T&&T.res?T.res:"");
 logMsg(shown,!!T);
 const lastLog=(S.mlog||[]).slice(-1)[0];
 const resultKind=T&&T.resKind;
 const resultLabel=resultKind?`<span class="dlg-result-label ${resultKind}">${resultKind==="success"?"AGREED":resultKind==="partial"?"PARTIAL":resultKind==="damage"?"CREW HURT":resultKind==="fight"?"FIGHT": "FAILED"}</span>`:"";
 const notice=`<button class="dock-message" title="${logOpen?"Close":"Open"} ticker history" aria-expanded="${logOpen}" onclick="toggleLog()"><b class="logtag">Ticker</b><span class="dock-last">${resultLabel}${lastLog?`${esc(lastLog.t.replace(/<[^>]*>/g,""))}`:"No notices yet. The company is enjoying a brief administrative silence."}</span></button>`;
 const deploy=(!S.trip&&S.screen==="base")?`<button class="b dock-deploy" onclick="go()" ${S.sel.length?"":"disabled"}>↧ DEPLOY · ${S.sel.length}</button>`:"";
 const st=computeStanding(),maint=dailyMaintenanceCost();
 const status=`<div class="dock-company-status"><span><b>Standing</b> · Rank ${st.rank} — ${esc(st.title)} <i>(${esc(st.pressure)})</i></span><span><b>Forms R-19</b> · ${S.r19Forms||0}</span><span><b>Daily maintenance</b> · <strong class="d">${maint}g</strong></span></div>`;
 return `<div class="dock-topline">${notice}${deploy}</div>`+hdr()+status;
}

function stage(T){const B=T.cb,P=party(),fx=B.fx||{};delete B.fx;
 const pf=P.map((w,i)=>`<g transform="translate(${16+i*64},77) scale(1.3)"><g class="pidle${w.st>=6?" pj":""}" style="animation-delay:-${i*.45}s"><g class="${fx.t==w.id?"hf":""} ${w.hp/w.max<=.5?"slp":""}">${fig(w).replace(/<svg[^>]*>|<\/svg>/g,"")}</g></g></g>`).join("");
 return `<svg class="stage" viewBox="0 0 600 170" role="img" aria-label="Clash"><rect y="146" width="600" height="24" fill="var(--line)" opacity=".5"/><g class="${fx.p&&fx.pd>0?"lr":""}">${pf}</g><g class="${fx.e?"ll":""}"><g class="idle" style="animation-duration:${{swarm:.6,thief:.9,guard:3.2,hollow:2.8}[B.f]||2.4}s"><g transform="translate(${500+(B.hp<=B.max*.5?4:0)},${36+(B.hp<=B.max*.25?14:B.hp<=B.max*.5?7:0)}) rotate(${B.hp<=B.max*.25?14:B.hp<=B.max*.5?6:0},0,40) scale(${B.hp<=B.max*.25?1.75:B.hp<=B.max*.5?2:2.2})" opacity="${B.hp<=B.max*.25?.7:B.hp<=B.max*.5?.88:1}">${foe(B.n,0)}</g></g></g><rect x="440" y="6" width="130" height="8" fill="var(--line)"/><rect x="440" y="6" width="${130*Math.max(0,B.hp)/B.max}" height="8" fill="var(--blood)"/>${fx.p&&fx.pd>0?`<g transform="translate(455,86)"><path class="spark" d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4z" fill="#ffd36b"/></g><text class="fl2" x="470" y="70">\u2212${fx.pd}</text>`:""}${fx.e?`<g transform="translate(70,90)"><path class="spark" d="M0-14L4-4 14 0 4 4 0 14-4 4-14 0-4-4z" fill="#ff5a4a"/></g><text class="fl2" style="fill:var(--blood)" x="60" y="70">\u2212${fx.ed}</text>`:""}${fx.ab&&fx.ab!="Attack"?`<text class="fl2" x="40" y="40">${esc(fx.ab)}</text>`:""}</svg>`}

function fin(){const T=S.trip;T.arr=1;T.pre=T.pre||"You secured an exit by means of sustained disagreement. ";home()}
const disc=()=>1-Math.min(.6,.1*S.dorm+(S.pres>=4?.15:0)),cTav=()=>S.crew.some(w=>w.st>0)?Math.max(1,Math.round(20*disc())):0,cDoc=()=>Math.max(0,Math.round(S.crew.reduce((a,w)=>a+Math.min(3,w.max-w.hp),0)*4*disc()*gMed()));
const rankBenefit=()=>S.pres>=5?"Managing Partner: loan extensions cost 5%.":S.pres>=4?"Partner: recovery services cost 15% less.":S.pres>=3?"Senior Associate: crates sell for 10% more.":S.pres>=2?"Associate: senior specialists and advanced equipment unlocked.":S.pres>=1?"Contractor: specialist recruitment and expedition equipment unlocked.":"Probationary: no privileges. The badge is temporary.";

function inj(v,d,mult){
 v.injuries=(v.injuries||0)+1;
 const infMod=(S.projects&&S.projects.infirmary)?.15:0;
 const retMedMod=(S.retired&&S.retired.some(r=>r.role==="medic"))?.15:0;
 const specMod=hasSpec(v,"steady_hands")?.15:0;
 const chance=Math.max(.04,((party().some(w=>w.role=="physician")?.2:.4)-infMod-retMedMod-specMod)*(mult||1));
 if(d>=3&&v.hp>0&&Math.random()<chance){
  v.inj=(v.inj||0)+1;v.max=Math.max(3,v.max-1);v.hp=Math.min(v.hp,v.max);
  pushBio(v,`Sustained a lasting injury (max HP now ${v.max}).`);
  sfx("injury");
  return" "+esc(v.name)+" is left with a lasting injury (max HP \u22121).";
 }
 return "";
}

const RN={physician:1,huntsman:1,smith:2,negotiator:2,alchemist:2,bureaucrat:3,auditor:3,headsman:3,occultist:3,clerk:1,union:1,cutpurse:2,lamplighter:2,lawyer:3},svL=()=>{try{localStorage.setItem("rel_ach",JSON.stringify(LIFE))}catch(e){}};
const PK=[["seed","Seed money: start with +30g",3],["rank","Fast-tracked: start at Contractor rank",5],["kit","Starter kit: start with a random item",4]],POST_CONTRACTS=[{n:"Fuel Rationing",d:"Expeditions begin with 1 less oil."},{n:"Hazard Pay",d:"Recovered crates sell for 20% more."},{n:"Compliance Inspection",d:"Choices are 5% more dangerous."},{n:"Overtime Clause",d:"Successful finds at depth 5+ gain an extra crate."}];
function perks(){LIFE.pk=LIFE.pk||{};return `<p>Prestige points: <b class="g">${LIFE.pp||0}</b>. Perks apply to every future company.</p><div class="row">${PK.map(p=>`<button class="b" onclick="buyPk('${p[0]}')" ${LIFE.pk[p[0]]||(LIFE.pp||0)<p[2]?"disabled":""}><b>${esc(p[1])}${LIFE.pk[p[0]]?" \u2713":""}</b><small>${p[2]} prestige pts${LIFE.pk[p[0]]?" · owned":""}</small></button>`).join("")}</div>`}
function buyPk(k){const p=PK.find(x=>x[0]==k);LIFE.pk=LIFE.pk||{};if(LIFE.pk[k]||(LIFE.pp||0)<p[2])return;LIFE.pp-=p[2];LIFE.pk[k]=1;svL();sfx("upgrade");render()}
const RANKS=["Probationary","Contractor","Associate","Senior Associate","Partner","Managing Partner"];
function init(){
 uid=0;S=null;try{localStorage.removeItem("rel_save")}catch(e){}
 NAMES.splice(0,NAMES.length,"Gary","Brenda","Mortimer","Dolores","Ned","Philippa","Stan","Ottoline","Cuthbert","Wilma");
 S={
  oil:8,items:[],dead:[],story:{},storySeen:[],clues:[],dialogueLog:[],docs:[],
  rep:{ratFavour:0,bankStanding:0,underRep:0,rivalRel:0,guildStanding:0,settlements:0},
  npcMem:{},projects:{},retired:[],rivalReports:[],r19Forms:1,selectedContract:"salvage",healsCount:0,
  deep:1,total:0,round:1,dorm:0,mkt:0,day:1,gold:50,debt:350,due:9,
  crew:["hauler","scout"].map(mk),
  sacks:0,lamp:0,sel:[],recruitOffers:[],recruitDay:0,recruitShop:false,favourShop:false,
  screen:"base",msg:"Day one. The Bank of Mild Threats has advanced you 350g and issued one courteous instruction: descend beneath the basement and recover what is “owed”. It has declined to define “what”, “owed”, or the precise legal status of the hole.",
  trip:null,over:null
 };
 const pk=LIFE.pk||{};S.pres=pk.rank?1:0;if(pk.seed)S.gold+=30;if(pk.kit){const d=pick(ITEMS.filter(d=>d.rank<=(S.pres||0)));S.items.push({n:d.n,u:d.u})}
 S.sel=S.crew.map(w=>w.id);
 computeStanding();sfx("stamp");render();
}

const party=()=>S.trip?S.crew.filter(w=>S.trip.party.includes(w.id)):[];
const cap=()=>party().reduce((a,w)=>a+ROLES[w.role].cap+S.sacks+(hasSpec(w,"pack_mule")?2:0),0)+((S.retired||[]).filter(r=>r.role==="hauler").length*2)+((S.projects&&S.projects.depot)?1:0)+(S.charter?charterPerk("chief_of_section")+(prestigeHas("p_rail")?1:0):0);

const SKIN=["#e2c9a0","#d4a87c","#b98760","#8f6444","#f0d9b8"],HAIR=["#3a2c22","#6b4a2f","#a8793a","#2a2a2e","#8a8a86","#7a3b2a"];
const FIGARCH={hauler:"heavy",brawler:"heavy",headsman:"heavy",smith:"heavy",accountant:"office",clerk:"office",lawyer:"office",bureaucrat:"office",auditor:"office",negotiator:"office",scout:"field",cutpurse:"field",lamplighter:"field",huntsman:"field",occultist:"field",medic:"support",physician:"support",alchemist:"support",union:"support"};
const COAT={heavy:"#6d6a5c",office:"#4a525c",field:"#586048",support:"#8b8f80"};
const TRAITPIN={dark:"#4a4f8a",panic:"#d8c24a",tough:"#9a9a9a",steady:"#5a9ac8",lucky:"#4fb06a",frugal:"#d9a22a",silver:"#d8d8e2",nimble:"#6ac8b8",sharp:"#e0703a",opportunist:"#b86aaa"};
function fig(w){
 const rc=ROLES[w.role].c,sc=w.st>=7,id=w.id||0,A=FIGARCH[w.role]||"plain",heavy=A==="heavy",ink="#1c211e";
 const coat=COAT[A]||"#77796d",skin=SKIN[id%SKIN.length],hair=HAIR[(id*3+1)%HAIR.length];
 const lvl=w.level||levelFromXp(w.xp||0);
 const fr=w.hp/w.max,cl=(fr<=.3?"sl2 ":fr<=.6?"sl1 ":"")+(w.st>=9?"sh2":w.st>=6?"sh1":"");
 let h=`<svg class="${cl}" viewBox="0 0 40 56" aria-hidden="true"><g class="breath" style="animation-delay:-${((id*.73)%2.8).toFixed(2)}s">`;
 h+=`<ellipse cx="20" cy="54.6" rx="${heavy?13:11}" ry="2.1" fill="#000" opacity=".28"/>`;
 if(A==="field")h+=`<path d="M10 25l-3 25 6-3 7 4 7-4 6 3-3-25z" fill="#33382a" stroke="${ink}" stroke-width=".8"/>`;
 if(A==="office")h+=`<path d="M11 38l-2 15h22l-2-15z" fill="#3b424b" stroke="${ink}" stroke-width=".8"/><path d="M20 40v13" stroke="${ink}" stroke-width=".6"/>`;
 const lx=heavy?[13.5,26.5]:[14,26],lw=heavy?5.2:4;
 h+=`<path d="M${lx[0]} 44v7M${lx[1]} 44v7" stroke="#2b2f2c" stroke-width="${lw}"/><path d="M${lx[0]-3} 52.4q0-2 2.4-2h${lw+.2}q2.4 0 2.4 2v1.4h-${lw+5}zM${lx[1]-3} 52.4q0-2 2.4-2h${lw+.2}q2.4 0 2.4 2v1.4h-${lw+5}z" fill="#3a2a1e" stroke="${ink}" stroke-width=".7"/>`;
 if(heavy)h+=`<path d="M4 27l5-3 22 0 5 3-3 13-4 1-1-6v10H11V35l-1 6-4-1z" fill="${coat}" stroke="${ink}" stroke-width=".9" stroke-linejoin="round"/><circle cx="5" cy="40.5" r="2.6" fill="${skin}" stroke="${ink}" stroke-width=".7"/><circle cx="35" cy="40.5" r="2.6" fill="${skin}" stroke="${ink}" stroke-width=".7"/>`;
 else h+=`<rect x="10" y="23" width="20" height="22" rx="3" fill="${coat}" stroke="${ink}" stroke-width=".9"/><path d="M10 27l-4 9 4 2M30 27l4 9-4 2" fill="${coat}" stroke="${ink}" stroke-width="1"/><circle cx="6.4" cy="36.6" r="1.8" fill="${skin}"/><circle cx="33.6" cy="36.6" r="1.8" fill="${skin}"/>`;
 h+=`<path d="M${heavy?24:23} 24h5q3 0 3 3v${heavy?14:18}h-${heavy?8:6}z" fill="#000" opacity=".15"/><path d="M12 25.5h5" stroke="#fff" stroke-width="1" opacity=".22" stroke-linecap="round"/>`;
 h+=`<rect x="17" y="21" width="6" height="4.5" fill="${skin}"/><path d="M17 21h6v1.6q-3 1.6-6 0z" fill="#000" opacity=".16"/>`;
 if(A!=="support")h+=`<path d="M14.5 23.4l5.5 5.4 5.5-5.4" fill="none" stroke="${rc}" stroke-width="1.7" stroke-linejoin="round"/>`;
 if(heavy||A==="field")h+=`<rect x="10" y="40" width="20" height="2.6" fill="#2a2f2c"/><rect x="18.4" y="39.8" width="3.2" height="3" rx=".5" fill="#c9a24a" stroke="${ink}" stroke-width=".4"/>`;
 h+=`<circle cx="20" cy="15" r="9" fill="${skin}" stroke="${ink}" stroke-width=".8"/><circle cx="11.2" cy="15.5" r="1.7" fill="${skin}" stroke="${ink}" stroke-width=".5"/><circle cx="28.8" cy="15.5" r="1.7" fill="${skin}" stroke="${ink}" stroke-width=".5"/><path d="M25.5 7.6a9 9 0 0 1 0 14.2q4.5-6.6 0-14.2z" fill="#000" opacity=".14"/>`;
 h+=`<path d="M11.2 12q1-8.6 8.8-8.6t8.8 8.6q-3-4.2-8.8-4.2t-8.8 4.2z" fill="${hair}" stroke="${ink}" stroke-width=".5"/>`;
 h+=sc?`<circle cx="16.5" cy="14" r="2.6" fill="#fff"/><circle cx="23.5" cy="14" r="2.6" fill="#fff"/><circle cx="16.5" cy="14" r="1" fill="#000"/><circle cx="23.5" cy="14" r="1" fill="#000"/><path d="M16 20q4-3 8 0" stroke="#000" fill="none"/>`:`<circle cx="17" cy="14" r="1.3" fill="#222"/><circle cx="23" cy="14" r="1.3" fill="#222"/><path d="M17 19h6" stroke="#222"/>`;
 for(let i=0;i<(w.cand?0:S.sacks);i++)h+=`<circle cx="7" cy="${44-i*9}" r="5" fill="#a98a55" stroke="#6b4f26"/><path d="M5 ${40-i*9}h4" stroke="#6b4f26"/>`;

 if(w.role=="hauler")h+=`<circle cx="32" cy="31" r="8" fill="#a98a55" stroke="#6b4f26" stroke-width=".9"/><path d="M28 24q4 3 8 0" fill="none" stroke="#6b4f26"/><path d="M11 8.5q9-7 18 0v2.6H11z" fill="#6b4f26" stroke="${ink}" stroke-width=".7"/><path d="M12 9.5q8-4 16 0" stroke="#c9a56a" stroke-width=".9" fill="none" opacity=".7"/>`;
 if(w.role=="scout")h+=`<path d="M10 17q-1.6-14 10-14t10 14q-3-7.4-10-7.4T10 17z" fill="#33382a" stroke="${ink}" stroke-width=".8"/><circle cx="16.5" cy="14" r="3" fill="none" stroke="#4b4b43" stroke-width="1.2"/><circle cx="23.5" cy="14" r="3" fill="none" stroke="#4b4b43" stroke-width="1.2"/><path d="M19.5 14h1" stroke="#4b4b43"/><path d="M31 25l6 15" stroke="#8a6a3b" stroke-width="1.6"/>`;
 if(w.role==="brawler")h+=`<path d="M11 25q2-3 5-2l4 3 4-3q4-1 5 2l-2 17H13z" fill="#e6dfd0" stroke="#777064" stroke-width=".8"/><path d="M16 24l4 3 4-3M13 41h14" stroke="#a49b89" stroke-width="1" fill="none"/><path d="M10.4 9.4h19.2v2.8H10.4z" fill="${rc}" stroke="${ink}" stroke-width=".6"/>`;
 if(w.role==="headsman")h+=`<path d="M9.6 17q-1.4-14.4 10.4-14.4T30.4 17q-3.4-7.6-10.4-7.6T9.6 17z" fill="#1d1d20" stroke="${ink}" stroke-width=".8"/><path d="M34 21l2 26" stroke="#5a4636" stroke-width="2"/><path d="M34 21q6 1 5.6 8l-5.6-1.6z" fill="#9aa2a6" stroke="${ink}" stroke-width=".8"/>`;
 if(w.role==="smith")h+=`<path d="M12 26h16l-1.4 18H13.4z" fill="#6b4a2f" stroke="${ink}" stroke-width=".8"/><path d="M33 29v12" stroke="#5a4636" stroke-width="2"/><rect x="29.4" y="26" width="7.6" height="4.6" rx=".8" fill="#8a9094" stroke="${ink}" stroke-width=".8"/>`;
 if(w.role==="cutpurse")h+=`<path d="M10.4 9.6q9.6-6.4 19.2 0l2 2.2H8.4z" fill="#2e3033" stroke="${ink}" stroke-width=".8"/><path d="M30 34h7v3h-2v5h-3v-5h-2z" fill="#343638" stroke="#17191a" stroke-width=".8"/><path d="M31 33h5v2h-5z" fill="#777"/>`;
 if(w.role==="lamplighter")h+=`<rect x="13" y="1" width="14" height="7" rx="1" fill="#2b2f2c" stroke="${ink}" stroke-width=".7"/><rect x="9.6" y="7.6" width="20.8" height="2.4" rx="1" fill="#2b2f2c" stroke="${ink}" stroke-width=".7"/><path d="M13 6h14" stroke="${rc}" stroke-width="1.4"/><path d="M35 22v24" stroke="#5a4636" stroke-width="1.6"/><rect x="32.4" y="19" width="5.2" height="6.4" rx="1" fill="#ffd36b" stroke="${ink}" stroke-width=".8"/>`;
 if(w.role==="huntsman")h+=`<ellipse cx="20" cy="9.4" rx="14" ry="3" fill="#5a4a2f" stroke="${ink}" stroke-width=".8"/><path d="M12.4 9q7.6-9 15.2 0z" fill="#5a4a2f" stroke="${ink}" stroke-width=".8"/><path d="M26 6l5-4" stroke="#7a8a4a" stroke-width="1.6"/><path d="M33 22q6 14 0 28" fill="none" stroke="#6b4a2f" stroke-width="1.6"/><path d="M33 22v28" stroke="#d8d2be" stroke-width=".5"/>`;
 if(w.role==="occultist")h+=`<path d="M9 18q-1.8-15.6 11-15.6T31 18l-4-4q-7-6-14 0z" fill="#3a2250" stroke="${ink}" stroke-width=".8"/><path d="M17 32l3-4 3 4-3 4z" fill="none" stroke="#b890e0" stroke-width="1.1"/><circle cx="20" cy="32" r=".9" fill="#b890e0"/>`;
 if(w.role==="alchemist")h+=`<path d="M12 25h16l-1.6 19H13.6z" fill="#d8dcc8" stroke="#6f7566" stroke-width=".8"/><path d="M31 35h4l-1 3 3 5h-9l3-5z" fill="#3a8a5a" stroke="${ink}" stroke-width=".8"/><path d="M29 28q3-1 4 2" stroke="#d8dcc8" stroke-width="1.4" fill="none"/><path d="M11 12.5h18" stroke="#3a3a3a" stroke-width="1.4" opacity=".8"/>`;
 if(w.role==="union")h+=`<path d="M10.6 9.6q9.4-8.4 18.8 0v2.4H10.6z" fill="#d9a82a" stroke="${ink}" stroke-width=".8"/><path d="M10 27l20 11" stroke="${rc}" stroke-width="3.4"/><path d="M10 27l20 11" stroke="#fff" stroke-width=".6" stroke-dasharray="2 2" opacity=".6"/>`;
 if(w.role==="medic"||w.role==="physician"){
  const clinical=w.role==="physician"||((w.id||0)%2===0);
  if(clinical)h+=`<path d="M12 24l8 5 8-5 3 19H9z" fill="#e8e5d8" stroke="#77796d" stroke-width=".8"/><path d="M17 27l3 4 3-4M20 31v10M16 35h8" stroke="#a8403a" stroke-width="1.5" fill="none"/><path d="M13 25l-2 5 4 2M27 25l2 5-4 2" fill="#e8e5d8" stroke="#77796d" stroke-width=".7"/><path d="M12 10q8-7 16 0l-2 3H14z" fill="#e8e5d8" stroke="#77796d" stroke-width=".8"/><path d="M20 8v4M18 10h4" stroke="#a8403a" stroke-width="1.4"/>`;
  else h+=`<path d="M20 28v8M16 32h8" stroke="#fff" stroke-width="3"/>`;
 }

 if(["accountant","clerk","lawyer","negotiator","bureaucrat","auditor"].includes(w.role))h+=`<path d="M14 24l6 7 6-7-3-2h-6z" fill="#e8e2d3" stroke="${ink}" stroke-width=".5"/><path d="M19 29h2l1 10-2 2-2-2z" fill="#8d3430"/><rect x="24" y="34" width="4" height="6" rx=".5" fill="#d7c89c" stroke="#6e624b" stroke-width=".5"/><path d="M13 24l7 9 7-9" fill="none" stroke="${rc}" stroke-width=".9"/>`;
 if(w.role==="lawyer")h+=`<rect x="29" y="35" width="8" height="6.4" rx="1" fill="#4a3a2a" stroke="${ink}" stroke-width=".8"/><path d="M31.6 35v-1.6h2.8V35" fill="none" stroke="${ink}" stroke-width=".8"/>`;
 if(w.role==="auditor")h+=`<circle cx="34" cy="33" r="3" fill="#cfe3e6" fill-opacity=".5" stroke="${ink}" stroke-width=".9"/><path d="M36.2 35.2l3 3.6" stroke="${ink}" stroke-width="1.3"/>`;
 if(w.name==="Gary")h+=`<path d="M11 8q9-8 18 0v3H11z" fill="#6c4930" stroke="#35291f"/><path d="M24 10h13" stroke="#6c4930" stroke-width="2"/>`;
 if(w.name==="Brenda")h+=`<circle cx="29" cy="8" r="4" fill="#6a4630"/><circle cx="17" cy="14" r="3" fill="none" stroke="#493a2d"/><circle cx="24" cy="14" r="3" fill="none" stroke="#493a2d"/><path d="M20 14h1" stroke="#493a2d"/>`;
 if(w.name==="Mortimer")h+=`<circle cx="16.5" cy="14" r="3.2" fill="none" stroke="#51483d" stroke-width="1"/><circle cx="23.5" cy="14" r="3.2" fill="none" stroke="#51483d" stroke-width="1"/><path d="M19.7 14h.6M18 22l2 3 2-3" stroke="#51483d" fill="none"/>`;
 if(w.name==="Dolores")h+=`<path d="M11 8q-5-6-7 0 4 5 7 0M11 8q5-6 7 0-4 5-7 0" fill="#a84e55" stroke="#6c2934"/><circle cx="11" cy="8" r="1.5" fill="#e6c27a"/>`;
 if(w.name==="Ned")h+=`<path d="M3 31l8-8 2 2-8 8 2 2-3 3-4-4z" fill="#92999a" stroke="#454b4d"/><path d="M3 31l-2-2 4-4 2 2" fill="none" stroke="#454b4d"/>`;
 if(w.name==="Philippa")h+=`<path d="M12 25q8 5 16 0l-2 7q-6 3-12 0z" fill="#7b566e" stroke="#493447"/><path d="M18 29l3 2 3-2" stroke="#d7b6c8" fill="none"/>`;
 if(w.name==="Stan")h+=`<path d="M10 10q10-8 20 0l2 3H9z" fill="#5a5145" stroke="#302c26"/><path d="M9 13h23" stroke="#302c26" stroke-width="1.5"/>`;
 if(w.name==="Ottoline")h+=`<circle cx="16.5" cy="14" r="3.2" fill="none" stroke="#6e777c" stroke-width="1.2"/><circle cx="23.5" cy="14" r="3.2" fill="none" stroke="#6e777c" stroke-width="1.2"/><path d="M19.7 14h.6M30 29h8v12h-8z" fill="#a58b5c" stroke="#5d4c32"/><path d="M32 33h4M32 36h4" stroke="#5d4c32"/>`;
 if(w.name==="Cuthbert")h+=`<rect x="30" y="34" width="8" height="7" rx="1" fill="#e8dfcb" stroke="#665b4b"/><path d="M38 35q4 0 2 4h-2M32 32q-2-3 0-5M35 32q-1-3 1-5" fill="none" stroke="#8d8170" stroke-width="1"/>`;
 if(w.name==="Wilma")h+=`<rect x="1" y="31" width="8" height="13" rx="2" fill="#718b79" stroke="#344b3b"/><path d="M3 31v-3h4v3M3 35h4M3 39h4" stroke="#344b3b" fill="none"/>`;

 for(let k=0;k<Math.min(3,Math.floor(lvl/3));k++)h+=`<path d="M11.8 ${38.4-k*2.5}l2.4 1.7 2.4-1.7" stroke="#e0b84a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
 if(lvl>=10)h+=`<rect x="8.6" y="24" width="5.4" height="2.2" rx=".6" fill="#e0b84a" stroke="${ink}" stroke-width=".4"/><rect x="26" y="24" width="5.4" height="2.2" rx=".6" fill="#e0b84a" stroke="${ink}" stroke-width=".4"/><path d="M15 31.4l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#e0b84a" stroke="${ink}" stroke-width=".3"/>`;
 if(w.k&&TRAITPIN[w.k])h+=`<circle cx="26.2" cy="29.6" r="1.8" fill="${TRAITPIN[w.k]}" stroke="${ink}" stroke-width=".6"/><circle cx="25.6" cy="29" r=".5" fill="#fff" opacity=".7"/>`;
 if(w.inj>0)h+=`<path d="M10 26l15 12" stroke="#e8e0cc" stroke-width="3.2"/><path d="M10 26l15 12" stroke="#a8403a" stroke-width=".6" stroke-dasharray="1.5 2.5"/>`;
 const f=w.hp/w.max;
 if(f<=.3)h+=`<circle cx="20" cy="15" r="9" fill="#7a9a7a" opacity=".3"/>`;
 if(w.st>=4)h+=`<path d="M14.5 17.5q2.5 1.6 5 0M20.5 17.5q2.5 1.6 5 0" stroke="#5a3a5a" stroke-width="1.3" fill="none" opacity=".75"/>`;
 if(w.st>=7)h+=`<path d="M31 9q2 3 0 5M9 10q-2 3 0 5" stroke="#8fc4e8" stroke-width="1.8" fill="none"/>`;
 if(w.st>=9)h+=`<path d="M12 9l3 3 3-5 3 5 3-5 3 5 2-3" stroke="#222" stroke-width="1.5" fill="none"/>`;
 if(f<=.7)h+=`<path d="M22 8l3 6" stroke="#9b1c1c" stroke-width="2.2"/><circle cx="24.5" cy="20" r="1.4" fill="#9b1c1c"/>`;
 if(f<=.5)h+=`<path d="M11 24l4 3-2 3M25 31l3 5" stroke="#8b1515" stroke-width="2.4" fill="none"/><path d="M14 6.5h12v4H14z" fill="#e8e0cc"/><path d="M18 6.5l1 4M23 6.5l-1 4" stroke="#9b1c1c" stroke-width="1.3"/>`;
 if(f<=.3)h+=`<circle cx="16.5" cy="14" r="3.4" fill="#5a2a5a" opacity=".6"/><path d="M15 41l3 3-1 4M23 37l2 6M27 21q1 5-1 7" stroke="#8b1515" stroke-width="2.4" fill="none"/>`;
 return h+"</g></svg>";
}

function slipForecast(w){
 const r=w.role;
 if(r==="lamplighter"||r==="occultist")return "Likely to burn extra oil fiddling with the wick.";
 if(r==="accountant"||r==="bureaucrat")return "Likely to stop and audit the crates, raising danger and spreading stress.";
 if(r==="scout"||r==="cutpurse")return "Likely to bolt ahead without checking the ceiling.";
 if(r==="brawler"||r==="headsman")return "Likely to ruin a talk or sneak attempt by swinging at shadows.";
 if(r==="medic"||r==="physician")return "Likely to over-prescribe and burn supplies.";
 if(r==="union"||r==="lawyer")return "Likely to declare a recess and lock out their combat ability.";
 return "Likely to lose composure at a bad moment.";
}
const panicState=w=>w.st>=10?"Breaking point":w.st>=7?"Slip risk":w.st>=5?"Uneasy":w.st>=3?"Mildly concerned":"Composed";
function specNames(w){return (w.specs||[]).map(id=>{const l=ROLE_SPECIALITIES[w.role]||[];const f=l.find(x=>x.id===id);return f?f.name:id})}
function dossier(w){
 const cap=(ROLES[w.role].cap||0)+(S.sacks||0)+(hasSpec(w,"pack_mule")?2:0);
 const sp=specNames(w);
 const note=performance(w)[0];
 return `<small class="dos"><b>State:</b> ${panicState(w)} (stress ${w.st}/10)</small><small class="dos"><b>Loadout:</b> carries ${cap} crate${cap===1?"":"s"}${sp.length?" · "+esc(sp.join(", ")):" · no specialities yet"}</small><small class="dos"><b>Record:</b> ${w.trips||0} trip${(w.trips||0)===1?"":"s"} · ${w.earn||0}g earned · deepest ${w.best||0}</small><small class="dos"><i>Clerk's note: ${esc(note)}</i></small>`;
}
function statusTag(w,sel){
 if(w.st>=10)return "Refuses stairs";
 if(w.st>=7)return "Filing grievances";
 if(w.hp/w.max<=.34)return "Provisionally alive";
 if(w.inj)return "Liability, duly filed";
 if(w.st>=5)return "Over-caffeinated";
 if(w.pendingSpecs&&w.pendingSpecs.length)return "Awaiting promotion paperwork";
 if(sel)return "Cleared for descent";
 return "Adequately employed";
}
const isAvail=w=>w.st<10;
const faceOf=w=>fig(w).replace('viewBox="0 0 40 56"','viewBox="9 1 22 23"');
function opsCard(w){
 const sel=S.sel.includes(w.id),av=isAvail(w),lvl=w.level||levelFromXp(w.xp||0),rc=ROLES[w.role].c;
 const ico=`${w.pendingSpecs&&w.pendingSpecs.length?'<span title="Speciality ready" style="color:var(--gold)">★</span>':""}${w.inj?'<span title="Permanent injury" style="color:var(--blood)">✚</span>':""}${w.st>=7?'<span title="Slip risk" style="color:var(--blood)">⚠</span>':""}`;
 return `<div class="opc ${sel?"sel":""} ${av?"":"off"}" style="--rc:${rc}">
  <div class="opc-top"><div class="opc-face">${faceOf(w)}</div><div class="opc-id"><b>${esc(w.name)} <span class="opc-i">${ico}</span></b><small>${esc(w.role)} · Lv.${lvl}</small><div class="opc-t">${esc(statusTag(w,sel))}</div></div></div>
  <div class="opc-meters">
   <div class="opc-meter"><span><b>${w.hp}/${w.max}</b><small>Condition</small></span><div class="bar"><i style="width:${Math.max(0,w.hp)/w.max*100}%;background:var(--blood)"></i></div></div>
   <div class="opc-meter"><span><b>${w.st}/10</b><small>Stress</small></span><div class="bar"><i style="width:${Math.min(100,w.st*10)}%;background:#8a6ab8"></i></div></div>
  </div>
 </div>`;
}
function card(w,cls,fn,full){
 const rDlg=ROLE_DLG[w.role];
 const lvl=w.level||levelFromXp(w.xp||0);
 const nextXp=nextLevelXp(lvl);
 const pend=(w.pendingSpecs&&w.pendingSpecs.length)?`<span class="stamp" style="color:var(--gold);border-color:var(--gold)">SPEC READY</span>`:"";
 const rc=ROLES[w.role].c;
 const body=`${w.hurt?`<span class="fl">−${w.hurt}</span>`:""}<div class="pbd" style="--rc:${rc}">${fig(w)}</div><b>${esc(w.name)}</b><small class="rl"><span style="color:${rc};font-weight:700">${esc(w.role)}</span> · <span style="color:var(--gold)">Lv.${lvl}${lvl>=10?" Vet":""}</span></small><div class="stamps">${pend}${w.hp/w.max<=.34?'<span class="stamp">PROVISIONALLY ALIVE</span>':""}${cls.includes("sel")?'<span class="stamp" style="color:var(--gold);border-color:var(--gold)">ASSIGNED</span>':""}${w.inj?'<span class="stamp">LIABILITY</span>':""}${w.st>=10&&!S.trip?'<span class="stamp">MAX STRESS · WON\'T DEPLOY</span>':""}</div><div class="bar" title="HP"><i style="width:${w.hp/w.max*100}%;background:var(--blood)"></i></div><div class="bar" title="Stress"><i style="width:${Math.min(100,w.st*10)}%;background:#8a6ab8"></i></div><small>${w.hp}/${w.max} · stress ${w.st}/10${w.inj?" · injured x"+w.inj:""}</small><div class="meta"><small>${esc(ROLES[w.role].d)}</small><small>XP ${w.xp||0}${lvl<10?"/"+nextXp:" (MAX)"}</small>${rDlg?`<small style="color:var(--moss)">Talk: ${esc(rDlg.domain)}</small>`:""}${w.k&&TRAITS[w.k]?`<small>Trait: <span class="trait-name">${esc(TRAITS[w.k].n)}</span> · ${esc(KD[w.k])}</small>`:""}<small class="qk"><i>${esc(w.q)}</i></small>${full?dossier(w):""}</div>`;
 return fn
  ?`<div class="person"><button class="w ${cls}" style="border-top:5px solid ${ROLES[w.role].c}" onclick="${fn}">${body}</button><button class="b filebtn" onclick="inspect(${w.id})">Personnel file</button></div>`
  :`<button class="w ${cls}" style="border-top:5px solid ${ROLES[w.role].c}">${body}</button>`;
}

function performance(w){
 const trips=w.trips||0,earned=w.earn||0,deep=w.best||0,inj=w.injuries||0,sab=w.sabotages||0,inc=w.incidents||0;
 const notes=[];
 if(trips>=10)notes.push("Long-serving employee. Has repeatedly returned from the hole, a habit the company has elected not to discourage.");
 else if(trips>=3)notes.push("Established field experience. Knows which end of the lantern is dangerous.");
 else if(trips===0)notes.push("No completed expeditions on record. Performance review pending, despite the absence of performance to review.");
 if(earned>=150)notes.push("Strong revenue contribution. Finance has taken an interest.");
 if(deep>=10)notes.push("Demonstrated willingness to work at considerable depth.");
 if(inj>=3)notes.push("Frequent workplace injuries. Safety has been informed and has opened a file. The file is considered progress.");
 if(w.inj)notes.push("Currently carries a permanent injury record.");
 if(sab>=1)notes.push(`Flagged for ${sab} expedition sabotage incident${sab>1?"s":""}. Retained solely due to staffing shortages.`);
 else if(inc>=2)notes.push("Exhibits stress-induced irregularities under pressure. HR describes these as “opportunities for personal development”.");
 if(!notes.length)notes.push("Insufficient data for a meaningful assessment. Management has issued one anyway, in accordance with the policy on visible management activity.");
 return notes;
}

function inspect(id){S.inspect=id;sfx("panelOpen");render()}

function personnel(){
 const w=S.crew.find(x=>x.id===S.inspect);
 if(!w)return "";
 const h=(w.history||[]).slice(-5).reverse(),notes=performance(w),rDlg=ROLE_DLG[w.role];
 const lvl=w.level||levelFromXp(w.xp||0),nextXp=nextLevelXp(lvl);
 const specs=w.specs||[],pending=w.pendingSpecs||[],bio=w.bio||[];
 const canRetire=lvl>=5&&(S.gold>=12)&&((S.r19Forms||0)>=3);
 const animFig=`<svg viewBox="0 0 40 56" role="img" aria-label="${esc(w.name)} portrait"><g class="pidle${w.st>=6?" pj":""}"><g class="${w.hp/w.max<=.45?"slp":""}">${fig(w).replace(/<svg[^>]*>|<\/svg>/g,"")}</g></g></svg>`;
 const specHtml=specs.length
  ?specs.map(sid=>{const so=specsForRole(w.role).find(x=>x.id===sid)||DEFAULT_SPECS.concat(ADV_SPECS).find(x=>x.id===sid);return so?`<p style="margin:3px 0"><b class="skill-name">${esc(so.name)}:</b> ${esc(so.desc)}</p>`:""}).join("")
  :"<p>None chosen yet (unlocks at Level 3 and Level 7"+(S.charter?"; Charter speciality at Level 10":"")+").</p>";
 const pendingHtml=pending.map(p=>{
  const pool=p.slot===3?ADV_SPECS:specsForRole(w.role);
  return `<div class="spec-box"><b>${p.slot===3?"Select Charter Speciality (Veteran, Slot 3)":"Select Level "+p.level+" Speciality (Slot "+p.slot+")"}</b><div class="spec-choices">${pool.map(s=>`<button class="b spec-btn" onclick="chooseSpeciality(${w.id},${p.slot},'${s.id}')"><span class="skill-name">${esc(s.name)}</span><small>${esc(s.desc)}</small></button>`).join("")}</div></div>`;
 }).join("");
 return `<div class="personnel personnel-modal"><div class="personnel-top"><div class="personnel-portrait" style="border-top:5px solid ${ROLES[w.role].c}">${animFig}<b>${esc(w.name)}</b><small>Level ${lvl}${lvl>=10?" · Veteran":""} · ${w.xp||0}${lvl<10?"/"+nextXp:" (Max)"} XP</small>${w.hp/w.max<=.34?'<span class="stamp">PROVISIONALLY ALIVE</span>':""}${S.sel.includes(w.id)?'<span class="stamp" style="color:var(--gold);border-color:var(--gold)">ASSIGNED</span>':""}${w.inj?'<span class="stamp">LIABILITY</span>':""}<div class="bar" title="HP"><i style="width:${w.hp/w.max*100}%;background:var(--blood)"></i></div><div class="bar" title="Stress"><i style="width:${Math.min(100,w.st*10)}%;background:#8a6ab8"></i></div><small>HP ${w.hp}/${w.max} · Stress ${w.st}/10</small></div><div class="personnel-summary"><p><b>${esc(w.role)}</b> · ${esc(ROLES[w.role].d)}${rDlg?`<br><small>Negotiation specialty: ${esc(rDlg.domain)}</small>`:""}</p><p><i>“${esc(w.q)}”</i>${w.k&&TRAITS[w.k]?`<br><small>Trait: <span class="trait-name">${esc(TRAITS[w.k].n)}</span> · ${esc(KD[w.k])}</small>`:""}</p><h3>Service record</h3><table><tr><td>Level / XP</td><td>Lv.${lvl} (${w.xp||0} XP)</td></tr><tr><td>Expeditions completed</td><td>${w.trips||0}</td></tr><tr><td>Company earnings credited</td><td>${w.earn||0}g</td></tr><tr><td>Deepest descent</td><td>${w.best||0}</td></tr><tr><td>Injuries sustained</td><td>${w.injuries||0}</td></tr><tr><td>Permanent injuries</td><td>${w.inj||0}</td></tr><tr><td>Stress slips / Sabotage incidents</td><td>${w.incidents||0} / ${w.sabotages||0}</td></tr><tr><td>Current condition</td><td>${w.hp}/${w.max} HP · ${w.st}/10 stress</td></tr><tr><td>Current assignment</td><td>${S.sel.includes(w.id)?"Selected for expedition":"Available"}</td></tr></table></div></div>${pendingHtml}<h3>Specialities</h3><div class="box">${specHtml}</div><h3>Personal history</h3><div class="box">${bio.length?bio.map(b=>`<p style="margin:3px 0">• ${esc(b)}</p>`).join(""):"<p>No personal notes recorded yet.</p>"}</div><h3>Recent expedition history</h3>${h.length?`<table>${h.map(x=>`<tr><td>Day ${x.day}: depth ${x.depth}, ${x.crates} crates</td><td>+${x.earned}g</td></tr>`).join("")}</table>`:"<p>No completed expeditions recorded.</p>"}<h3>Management assessment</h3>${notes.map(n=>`<p class="assessment">${esc(n)}</p>`).join("")}${lvl>=5?`<div class="row" style="justify-content:flex-start"><button class="b" onclick="retireCrewMember(${w.id})" ${canRetire?"":"disabled"}><b>Retire to Headquarters</b><small>12g + 3 Form R-19 (you have ${S.r19Forms||0})</small></button></div>`:""}</div>`;
}

const OFFICIAL=["recovery","gov_sponsored","ch_commission"];
const offLock=c=>{if(gS()>-2)S.reinstated=0;return rivalLocked(c)||(OFFICIAL.includes(c.id)&&gS()<=-2&&!S.reinstated)};
const gS=()=>(S.rep&&S.rep.guildStanding)||0;
const gTier=n=>n>=4?"Board Fellow":n>=3?"Accredited":n>=2?"In Good Standing":n>=1?"Registered":n>=0?"Unregistered":n>=-1?"Warned":"Censured";
const gMed=()=>gS()>=2?.85:1,cSur=()=>Math.round(45*gMed()),duesCost=()=>20+10*Math.max(0,gS());
function guildAdvance(how){
 ensureRep();if(S.guildDay===S.day||gS()>=5)return;
 if(how==="gold"){const c=duesCost();if(S.gold<c)return;S.gold-=c;S.sp=(S.sp||0)+c}
 else{if((S.r19Forms||0)<2)return;S.r19Forms-=2}
 S.guildDay=S.day;modRep("guildStanding",1);sfx("stamp");
 S.msg='<span class="stamp">GUILD</span> '+(how==="gold"?"Dues paid":"Two copies of Form R-19 filed")+'. Standing is now '+(gS()>0?"+":"")+gS()+' ('+gTier(gS())+').';render();
}
const BOUNTIES={
 clean:{n:"Zero casualties",d:"Everyone you send comes home. Reward: standing +1, 1 Form R-19.",forms:1,test:(T,al,dp)=>al>=dp},
 deep:{n:"Reach depth 5",d:"Shallow walks earn no Guild credit. Reward: standing +1, 2 Form R-19.",forms:2,test:T=>T.depth>=5},
 clear:{n:"Win a fight at depth 4+",d:"Clear a hostile at depth 4 or deeper. Reward: standing +1, 1 Form R-19.",forms:1,test:T=>!!T.bFight}
};
function setBounty(k){if(S.trip)return;S.bounty=S.bounty===k?null:k;sfx("paperClick");render()}
function buyGear(k){const c=k==="lamp"?20:25;S.gearV=S.gearV||{};if(S.trip||gS()<1||S.gearV[k]||S.gold<c)return;S.gold-=c;S.sp=(S.sp||0)+c;S.gearV[k]=1;sfx("stamp");render()}
function guildReferral(){
 if(S.trip||gS()<2||S.gold<30||S.refDay===S.day)return;
 S.gold-=30;S.sp=(S.sp||0)+30;S.refDay=S.day;refreshRecruitment();
 const spec=["accountant","lawyer","union","auditor","medic"].filter(r=>ROLES[r]);
 if(spec.length&&!S.recruitOffers.some(w=>spec.includes(w.role))){S.recruitOffers[S.recruitOffers.length-1]=mk(pick(spec),true)}
 S.recruitDay=S.day;sfx("stamp");S.msg='<span class="stamp">GUILD</span> A certified specialist referral has been added to the Recruitment office.';render();
}
function guildReinstate(how){
 if(gS()>-2||S.reinstated)return;
 if(how==="gold"){if(S.gold<40)return;S.gold-=40;S.sp=(S.sp||0)+40}else{if((S.r19Forms||0)<3)return;S.r19Forms-=3}
 S.reinstated=1;sfx("stamp");S.msg='<span class="stamp">GUILD</span> Reinstatement filed. Official contracts are open again while your standing recovers.';render();
}
function guildExtras(){
 const g=gS(),b=S.bounty,gv=S.gearV||{},H=t=>`<h3 class="s" style="margin-top:12px">${t}</h3>`;
 const bt=Object.keys(BOUNTIES).map(k=>stBtn("",(b===k?"✓ ":"")+"Bounty: "+BOUNTIES[k].n,BOUNTIES[k].d,false,"setBounty('"+k+"')")).join("");
 return H("Guild bounties")+`<p class="tag">Optional for your next expedition. Pays Guild backing instead of gold.</p><div class="row">${bt}</div>`
 +H("Certified gear")+`<div class="row">${stBtn("",gv.lamp?"Stamped lantern ready":"Guild-stamped lantern · 20g",g<1?"Requires standing +1.":"−5% ambush chance on your next extraction.",gv.lamp||g<1||S.gold<20,"buyGear('lamp')")}${stBtn("",gv.rope?"Rope rig ready":"Certified rope rig · 25g",g<1?"Requires standing +1.":"Your next retreat leaves your crates intact.",gv.rope||g<1||S.gold<25,"buyGear('rope')")}</div>`
 +H("Specialist referral")+`<div class="row">${stBtn("","Certified specialist referral · 30g",g<2?"Requires standing +2.":S.refDay===S.day?"One referral per day.":"Adds an Accountant, Lawyer, Union Rep, Auditor or Medic to the applicants.",g<2||S.gold<30||S.refDay===S.day,"guildReferral()")}</div>`
 +(g<=-2&&!S.reinstated?H("Reinstatement")+`<p class="tag">Official contracts are locked while you are censured.</p><div class="row">${stBtn("","Pay reinstatement fine · 40g","Reopens official contracts.",S.gold<40,"guildReinstate('gold')")}${stBtn("","File 3 Form R-19","Reopens official contracts.",(S.r19Forms||0)<3,"guildReinstate('forms')")}</div>`:"");
}
function toggleInsurance(){
 if(S.trip||gS()<1&&!S.insured)return;
 if(S.insured){S.insured=0;S.gold+=15;S.sp=Math.max(0,(S.sp||0)-15)}
 else{if(S.gold<15)return;S.gold-=15;S.sp=(S.sp||0)+15;S.insured=1}
 sfx("paperClick");render();
}
function guildPanel(){
 ensureRep();const g=gS(),used=S.guildDay===S.day,max=g>=5;
 const perks=[[1,"Registered","Hazard insurance and Official Recovery contracts."],[2,"In Good Standing","Clinic and surgery cost 15% less; +1 Form R-19 every 3 days."],[3,"Accredited","Safe extraction costs 20% less; required for the Permanent Charter."],[4,"Board Fellow","Guild commissions pay +15% bonus gold."]];
 const pk=`<div class="perk-grid">`+perks.map(x=>`<div class="perk${g>=x[0]?" on":" locked"}"><b>${x[1]}</b><small>${x[2]}</small><small class="meta">${g>=x[0]?"Unlocked":"Requires standing +"+x[0]}</small></div>`).join("")+`</div>`;
 const bad=g<=-2?`<div class="perk-grid"><div class="perk bad"><b>Censured</b><small>Surprise audits add +1 stress on return and safe extraction costs 25% more. Pay dues or file Form R-19 to recover.</small><small class="meta">Standing ${g}</small></div></div>`:"";
 return `<div class="box"><div class="note">Safety, certification and dues. The Bank wants crates; the Guild wants paperwork.</div><div class="tag">Standing ${g>0?"+":""}${g} · ${gTier(g)} · Form R-19s held: ${S.r19Forms||0}</div>${bad}${pk}<div class="row">${stBtn("","Pay Guild dues · "+duesCost()+"g",max?"Standing is already at maximum.":used?"One advance per day.":"Advance standing by 1.",max||used||S.gold<duesCost(),"guildAdvance('gold')")}${stBtn("","File 2 Form R-19",max?"Standing is already at maximum.":used?"One advance per day.":"Turn in two signed copies to advance standing by 1.",max||used||(S.r19Forms||0)<2,"guildAdvance('forms')")}${stBtn("",S.insured?"Hazard policy active · cancel (refund 15g)":"Hazard insurance · 15g",S.insured?"Covers your next expedition.":g<1?"Requires standing +1.":"Single run. If anyone dies, the Guild repays 20g per casualty.",!S.insured&&(g<1||S.gold<15),"toggleInsurance()")}</div>${guildExtras()}</div>`;
}
function deptShell(title,body,close,label,mark=""){
 const seal=mark?`<span class="department-identity-mark" aria-hidden="true">${officeGlyph(mark)}</span>`:"";
 const closeBtn=label?`<button class="b dept-close" aria-label="${esc(label)}" title="${esc(label)}" onclick="${close}">×</button>`:"";
 return `<div class="department-overlay" role="dialog" aria-modal="true" aria-label="${esc(title)}" onclick="if(event.target===this){${close}}"><section class="department-window ${mark?"has-department-mark":""}"><header class="department-header"><h2>${esc(title)}</h2>${seal}${closeBtn}</header><div class="department-scroll">${body}</div></section></div>`;
}
function personnelWindowMarkup(){
 if(!S||S.screen!=="base"||S.trip||S.inspect==null)return "";
 const w=S.crew.find(x=>x.id===S.inspect);
 if(!w)return "";
 return deptShell("Personnel file: "+w.name,`${personnel()}`,"S.inspect=null;sfx('panelClose');render()","Close file");
}
function openDeptWin(w){S.deptWin=w;S.favourShop=false;S.recruitShop=false;sfx("panelOpen");render()}
function closeDeptWin(){S.deptWin=null;sfx("panelClose");render()}
function departmentWindowMarkup(){
 if(S&&S.deptWin&&!S.trip&&(S.screen==="base"||(S.screen==="journal"&&S.deptWin==="charter"))){
  const ch=S.deptWin==="charter";
  if(S.deptWin==="guild")return deptShell("Guild Hall",guildPanel(),"closeDeptWin()","Close Guild Hall","guild");
  return deptShell(ch?"The Permanent Charter":"Major company projects",ch?charterPanel():`${projectsPanel()}`,"closeDeptWin()",ch?"Close charter":"Close projects");
 }
 if(!S||S.screen!=="base"||S.trip||(!S.favourShop&&!S.recruitShop))return "";
 const recruitment=!!S.recruitShop;
 return deptShell(recruitment?"Recruitment office":"Staff favours · single-use issue",recruitment?recruitmentShop():favourShop(),recruitment?"toggleRecruitment()":"toggleFavours()",recruitment?"Close recruitment":"Close requests",recruitment?"hr":"stamp");
}

function hdr(){
 const T=S.trip,exp=!!T,st=computeStanding(),maint=dailyMaintenanceCost();
 const depth=exp?`<span class="substat">Depth ${T.depth}/${maxD()}</span>`:"";
 const crates=exp?`<span class="top-stat crates"><label data-s="Crates">Crates · ${Math.round((18+mktB())*(1+.08*(T.depth-1)))}g each</label><strong>${T.crates}/${cap()}</strong></span>`:"";
 const oil=exp?`<span class="top-stat oil"><label data-s="Oil">Oil</label><strong>${OIL} ${oil1(T.oil)}/${8+2*S.lamp}</strong><span class="substat">${LN[light(T)]} · ${LD[light(T)]}</span></span>`:`<span class="top-stat oil"><label data-s="Oil">Oil</label><strong>${OIL} ${oil1(S.oil)}/${8+2*S.lamp}</strong></span>`;
 return `<div id="top"><span class="top-stat level"><label>Current location · Rank ${st.rank}</label><strong>${esc(ZONES[S.round-1])}</strong><span class="substat">${esc(st.title)}${depth?" · "+depth.replace(/<[^>]+>/g,""):""}</span></span><span class="top-stat"><label>Company rank</label><strong>${RANKS[Math.min(S.pres||0,5)]}</strong></span><span class="top-stat"><label>Day</label><strong>${S.day} <small style="font:400 .72em Alegreya,Georgia,serif">of ${S.due-1}</small></strong></span><span class="top-stat"><label data-s="Funds">Company funds</label><strong class="g">${S.gold}g</strong></span>${crates}<span class="top-oil-tools">${oil}<button class="b top-action settings-cog" aria-label="Settings" title="Company settings" onclick="settingsOpen=!settingsOpen;resetConfirm=false;sfx(settingsOpen?'panelOpen':'panelClose');render()">⚙</button></span><span class="top-stat debt"><label data-s="Debt · day ${S.due}">Outstanding debt · due day ${S.due}</label><strong class="d">${S.debt}g <small style="font:400 .68em Alegreya,Georgia,serif">· ${Math.max(0,S.debt-S.gold)}g still needed · ${S.due-S.day} days left</small></strong><i class="m"><u style="width:${Math.min(100,S.gold/S.debt*100)}%"></u></i></span>${S.trip||S.screen=="bank"?"":`<button class="b top-action" onclick="S.screen=S.screen=='rec'?'base':'rec';sfx('paperClick');render()">Records</button>`}</div>`;
}

function toggleTheme(){const root=document.documentElement;const next=root.getAttribute("data-theme")==="light"?"dark":"light";root.setAttribute("data-theme",next);try{localStorage.setItem("rel_theme",next)}catch(e){}sfx("paperClick");render()}
function settingsMarkup(){const lightMode=document.documentElement.getAttribute("data-theme")==="light";return `<div id="settings-panel" onclick="if(event.target===this){settingsOpen=false;resetConfirm=false;sfx('panelClose');render()}"><section class="settings-sheet"><div class="close-header"><h2>Company settings</h2><button class="b filebtn" onclick="settingsOpen=false;resetConfirm=false;sfx('panelClose');render()">Close</button></div><div class="settings-row"><div><b>Sound</b><p>Enable or silence game audio</p></div><button class="b settings-choice" onclick="toggleMute()">${mute?"Muted":"Enabled"}</button></div><div class="settings-row"><div><b>Display</b><p>Choose the company's paperwork appearance</p></div><button class="b settings-choice" onclick="toggleTheme()">${lightMode?"Light mode":"Dark mode"}</button></div><div class="settings-row" style="display:block"><b>Company administration</b><p>Close the current company and begin again. Existing progress will be lost.</p><div class="settings-actions" style="margin-top:10px">${resetConfirm?`<button class="b settings-danger" onclick="settingsOpen=false;resetConfirm=false;init()">Confirm: start a new company</button><button class="b" onclick="resetConfirm=false;sfx('paperClick');render()">Cancel</button>`:`<button class="b settings-danger" onclick="resetConfirm=true;sfx('paperClick');render()">Start a new company</button>`}</div></div><div class="settings-version">The Reliables: Dispatch Office · skin build on v5.0</div></section></div>`}

function projectsPanel(){
 const st=computeStanding();
 const totalTrips=(S.crew||[]).reduce((a,w)=>a+(w.trips||0),0)+(S.retired||[]).reduce((a,r)=>a+(r.trips||0),0);
 const a0=S.activeProject,ap=a0&&MAJOR_PROJECTS.find(x=>x.id===a0.id);
 const banner=ap?`<div class="note"><b>Under construction:</b> ${esc(ap.name)} · <b>${dayWord(a0.daysLeft)}</b> remaining (ready around Day ${S.day+a0.daysLeft}). Only one project can be built at a time, and its benefits start when it is finished.</div>`:(S.projNote?`<div class="note">${S.projNote}</div>`:`<div class="note"><small>One project at a time. Costs are paid up front, and benefits start when construction finishes (days pass when you rest or return from an expedition).</small></div>`);
 return `<div class="box">${banner}${MAJOR_PROJECTS.map(p=>{
   const done=!!(S.projects&&S.projects[p.id]);
   const act=S.activeProject,building=!!act&&act.id===p.id,busy=!!act&&!building;
   const ok=!busy&&!building&&S.gold>=p.goldCost&&st.rank>=p.minStanding&&totalTrips>=p.minTrips&&(S.clues||[]).length>=p.reqClues&&(S.healsCount||0)>=p.reqHeals&&(S.retired||[]).length>=p.reqRetired;
   const reqs=[`Rank ${p.minStanding}+`,`${p.minTrips} trips`,...(p.reqClues?[`${p.reqClues} records`]:[]),...(p.reqHeals?[`${p.reqHeals} medical acts`]:[]),...(p.reqRetired?[`${p.reqRetired} retired staff`]:[])].join(" · ");
   return `<div class="proj-card"><div class="proj-head"><div class="proj-body"><b>${esc(p.name)}</b><small>${esc(p.desc)}</small><small class="meta">${p.goldCost}g · ${esc(reqs)} · ${dayWord(p.buildDays)} to build</small></div><button class="b filebtn" onclick="buildProject('${p.id}')" ${done||!ok?"disabled":""}>${done?"Built":building?"Building · "+dayWord(act.daysLeft)+" left":busy?"Slot busy":"Commission"}</button></div></div>`;
  }).join("")}`;
}

function cleanButtonTitles(){
 const re=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu;
 document.querySelectorAll("button.b > span:first-child, button.b > b:first-child").forEach(el=>{
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(n=>{n.nodeValue=n.nodeValue.replace(re,"").replace(/^[\s·]+/,"")});
  el.querySelectorAll(".res-coin,.res-crate,.oil-drop").forEach(n=>n.remove());
 });
}
function render(){
 render0();
 if(settingsOpen&&S)$("#app").insertAdjacentHTML("beforeend",settingsMarkup());
 if(S)$("#app").insertAdjacentHTML("beforeend",personnelWindowMarkup());
 if(S)$("#app").insertAdjacentHTML("beforeend",departmentWindowMarkup());
 if(S)$("#app").insertAdjacentHTML("beforeend",repWindowMarkup());
 $("#dock").innerHTML=dock();
 document.body.classList.toggle("ticker-open",!!(logOpen&&S&&S.screen!=="intro"));
 if(S&&S.extractReport&&S.screen!=="intro")$("#app").insertAdjacentHTML("beforeend",reportMarkup());
 if(logOpen&&S&&S.screen!=="intro"){$("#app").insertAdjacentHTML("beforeend",logMarkup());const l=$("#msglog-list");if(l)l.scrollTop=l.scrollHeight}
 cleanButtonTitles();
}
if(window.ResizeObserver)new ResizeObserver(()=>document.documentElement.style.setProperty("--dockH",$("#dock").offsetHeight+"px")).observe($("#dock"));

function dlgPackPreview(pack){
 const effects=[];
 if(pack.crates>0)effects.push(`up to +${pack.crates} crate${pack.crates===1?"":"s"} (carry limit applies)`);
 if(pack.crates<0)effects.push(`−${Math.abs(pack.crates)} crate${Math.abs(pack.crates)===1?"":"s"}`);
 if(pack.gold)effects.push(`${pack.gold>0?"+":""}${pack.gold}g`);
 if(pack.debtDelta)effects.push(`debt ${pack.debtDelta>0?"+":""}${pack.debtDelta}g`);
 if(pack.doc)effects.push(`document: ${pack.doc}`);
 if(pack.rep)for(const [k,v] of Object.entries(pack.rep)){const m=REP_META.find(x=>x.k===k);effects.push(`${m?m.n:k} ${v>0?"+":""}${v}`)}
 if(pack.hp)effects.push(`${Math.abs(pack.hp)} HP damage to one crew member`);
 if(pack.stress)effects.push(`${pack.stress>0?"+":""}${pack.stress} stress to crew`);
 if(pack.pass)effects.push("encounter resolved without combat");
 if(pack.clash)effects.push("combat begins");
 if(pack.mem)effects.push("changes this contact's future response");
 return `${esc(pack.text)}${effects.length?` <i>(${buttonResources(effects.join(" · "))})</i>`:""}`;
}

function renderDialogueBox(T,P){
 const def=NEGOTIATIONS[T.dlg.id];
 const sp=P.find(w=>w.id===T.dlg.speakerId)||P[0];
 const openingText=def.opening().split("\n").map(line=>`<div>${esc(line)}</div>`).join("");
 return `<div class="box dlgbox ${def.disaster?"disaster":""}">
  <h2>${esc(def.title)}</h2>
  <div class="dlgquote">${openingText}</div>
  <div class="dlgchoices">${def.options.map((opt,idx)=>{
   const evInfo=evalDlgOption(opt,P,sp);
   const successPct=Math.round((1-evInfo.risk)*100),partialPct=opt.part?Math.round(evInfo.risk*.48*100):0,failPct=Math.max(0,100-successPct-partialPct);
   const bits=[];if(opt.desc)bits.push(opt.desc);
   evInfo.tags.filter(t=>t.show||(t.hid&&evInfo.insightful)).forEach(t=>bits.push(t.t));
   if(evInfo.gCost>0)bits.push(`Costs ${evInfo.gCost}g`);
   if(evInfo.oCost>0)bits.push(`Costs ${evInfo.oCost} oil`);
   if(!evInfo.affordable)bits.push("insufficient funds or oil");
   const outcomePreview=(tier,pack)=>pack?`<div class="dlg-preview ${tier.toLowerCase().replace(/ /g,'-')}"><b>${esc(tier)}:</b> ${dlgPackPreview(pack)}</div>`:"";
   const choiceLabel=opt.tactic?`${opt.label} (${TACT[opt.tactic].toLowerCase()})`:opt.label;
   return `<div class="dlg-choice"><button class="b dlgopt" onclick="resolveDialogue(${idx})" ${evInfo.affordable?"":"disabled"}><span>${esc(choiceLabel)}</span><small class="dlg-risk">Chance this goes wrong: ${Math.round(evInfo.risk*100)}%</small>${bits.length?`<small>${buttonResources(bits.join(" · "))}</small>`:""}</button></div>`;
  }).join("")}</div>
 </div>`;
}

function render0(){
 save();
 document.body.classList.toggle("in-expedition",!!(S&&S.trip));
 document.body.classList.toggle("game-active",!!(S&&S.screen!=="intro"));
 document.documentElement.dataset.z=S?S.round||1:1;
 const a=$("#app");
 a.dataset.tab=S&&S.tab||"roster";
 if(!S||S.screen==="intro"){
  a.innerHTML=`<section class="intro"><div class="seal" aria-hidden="true"></div><h1>The Reliables</h1><p class="tag">A subsidiary of the Bank of Mild Threats</p><p class="introlead">The Bank has a straightforward proposition: descend into its cellars, recover the crates, and repay what you owe. The Bank considers the arrangement simple because it will not be doing any of the descending.</p><div class="introcopy"><p>Your company has been advanced <b class="g">350g</b> and given <b>eight days</b> to make good on the loan. The Bank assures you that the cellars contain valuable goods. It has declined to provide an inventory, a map, or an explanation that would survive cross-examination.</p><p>Begin with two workers, then hire and manage a larger crew. Choose up to three workers for each expedition, keep the lantern burning, and bring as many crates back as you can. Sell the salvage to meet the deadline. Injuries, stress, dwindling oil, and disagreements with the locals are classified as operational expenses. The Bank has specifically declined to classify them as its problem.</p><p><b>The assignment:</b> recover the Bank’s property, settle the debt, and avoid becoming another line in its ledger. There is no bonus for becoming a particularly legible line.</p></div><button class="b introstart" onclick="init()">Start company</button></section>`;
  return;
 }
 if(S.over){
  if(S.over.pp==null){S.over.pp=Math.floor(S.deep/2)+(S.pres||0)*2+(S.over.t=="Debt paid"?5:0);if(S.over.t=="Debt paid"){A("free");if(!S.defs)A("fin")}if((S.sp||0)>S.total)A("nightmare");LIFE.pp=(LIFE.pp||0)+S.over.pp;svL()}
  a.innerHTML=`<div class="box"><h2>${esc(S.over.t)}</h2><p>${esc(S.over.m)}</p>${S.over.t=="Debt paid"?`<p>${esc(finalText())}</p>`:""}<p>Prestige earned: <b class="g">+${S.over.pp||0}</b></p><p><b>Final tally:</b> deepest descent ${S.deep}, ${S.total}g earned, ${S.dead.length} fallen.</p>${perks()}${S.over.t==="Debt paid"?`<button class="b" onclick="continueCollections()"><b>Continue Collections</b><small>Keep the company running into the postgame.</small></button>`:""}<button class="b" onclick="init()"><b>New enterprise</b><small>Start again from day 1.</small></button></div>${grave()}`;
  return;
 }
 if(S.screen=="bank"){
  const D=S.debt,f=Math.ceil(D*((S.pres||0)>=5?.05:(S.pres||0)>=2?.1:.2));
  a.innerHTML=`<div class="box"><h2>The deadline</h2><p>The Bank of Mild Threats has arrived. You owe <b class="d">${D}g</b> and hold <b class="g">${S.gold}g</b>.</p><div class="row"><button class="b" onclick="bank('pay')" ${S.gold<D?"disabled":""}><b>Repay in full</b><small>${D}g${S.round>=6?". Settle the final account.":". Rank up: better item finds."}</small></button><button class="b" onclick="bank('ext')" ${S.ext||S.gold<f?"disabled":""}><b>Extend the deadline</b><small>${f}g fee, +4 days, balance +10%, same rank${S.ext?" (already used)":""}.</small></button><button class="b" onclick="bank('def')"><b>Default</b><small>Lose 60% of your gold, debt +25%, +6 days (${S.defs||0}/2 used).</small></button></div></div>`;
  return;
 }
 if(S.screen=="journal"){a.innerHTML=tabs()+charterOffice()+journal()+`<button class="b" style="margin:8px auto;min-width:240px" onclick="S.screen='base';sfx('paperClick');render()"><b>Back to company</b></button>`+grave();return}
 if(S.screen=="rec"){S.screen="journal";if(S.dead.length)A("visit");a.innerHTML=tabs()+charterOffice()+journal()+grave();return}
 if(S.screen=="base"){
  ensureRep();
  const st=computeStanding(),maint=dailyMaintenanceCost();
  const n=S.crew.length,maxCrew=8+((S.projects&&S.projects.hq)?1:0),sk=S.sacks,lm=S.lamp;
  const totalTrips=(S.crew||[]).reduce((a,w)=>a+(w.trips||0),0)+(S.retired||[]).reduce((a,r)=>a+(r.trips||0),0);
  const availContracts=EXP_CONTRACTS.filter(c=>(!c.charter||S.charter)&&st.rank>=c.minStanding&&(S.rep.guildStanding||0)>=c.reqGuild&&!offLock(c));
  const pickedContract=availContracts.find(c=>c.id===S.selectedContract)||availContracts[0];
  if(pickedContract)S.selectedContract=pickedContract.id;
  a.innerHTML=tabs()+`<div class="ros"><h2>Your crew (pick up to 3 to send)</h2><div id="crew">${S.crew.map(w=>card(w,S.sel.includes(w.id)?"sel":"",`tog(${w.id})`,true)).join("")}</div><div class="contract-bar"><b>Expedition contract &amp; operation type</b><div class="contract-grid">${availContracts.map(c=>`<button class="b contract-opt ${S.selectedContract===c.id?"picked":""}" onclick="S.selectedContract='${c.id}';sfx('paperClick');render()"><span>${esc(c.name)}</span><small>${esc(c.desc)}</small></button>`).join("")}</div></div></div><div class="ops"><h2>Spend wisely, or at all</h2>${S.contract?`<p class="tag">Continuing contract: ${esc(S.contract)}.</p>`:""}<h3 class="s">Crew condition</h3><div class="opsgrid">${S.crew.slice().sort((a,b)=>(isAvail(b)-isAvail(a))).map(opsCard).join("")}</div>${sat()}${dispatchPanel()}<h3 class="s">Company offices</h3><div class="row store-shortcuts"><button class="b shop-trigger" onclick="openDeptWin('projects')"><b>Major company projects</b><small>${MAJOR_PROJECTS.filter(p=>S.projects&&S.projects[p.id]).length}/${MAJOR_PROJECTS.length} built</small></button><button class="b shop-trigger" onclick="toggleFavours()" ${S.items.length>=6?"disabled":""}><b>Staff favours</b><small>Request departmental equipment</small></button><button class="b shop-trigger guild-shortcut" onclick="openDeptWin('guild')"><b>Guild Hall</b><small>Dues, insurance, standing perks</small></button><button class="b shop-trigger" onclick="toggleRecruitment()" ${n>=maxCrew?"disabled":""}><b>Recruitment office</b><small>Review applicants and hire (${n}/${maxCrew})</small></button></div>${shopHtml(n,maxCrew)}${oblHtml()}</div>
  </div>`;
  return;
 }

 const T=S.trip,P=party(),M=10,base=Math.max(0,T.depth-6),xs=i=>40+i*520/M;
 const lf=Math.max(0,Math.min(1,T.oil/(8+2*S.lamp))),on=T.oil>0;
 const lan=`<g transform="translate(6,2)"><circle cx="17" cy="30" r="${12+22*lf}" fill="#ffd36b" opacity="${on?.1+.22*lf:0}"/><path d="M11 14q6-10 12 0" stroke="var(--line)" stroke-width="2.5" fill="none"/><rect x="9" y="13" width="16" height="4" rx="1" fill="var(--line)"/><rect x="10" y="17" width="14" height="22" rx="3" fill="${on?"#3a2f1a":"#222"}" stroke="var(--line)" stroke-width="2"/>${on?`<ellipse cx="17" cy="${36-4*lf}" rx="${2+3*lf}" ry="${2+7*lf}" fill="#ffb43a"/><ellipse cx="17" cy="${37-3*lf}" rx="1.5" ry="${1+4*lf}" fill="#fff3b0"/>`:`<path d="M17 15q-4-6 0-10" stroke="#888" stroke-width="1.5" fill="none" opacity=".7"/>`}<rect x="9" y="39" width="16" height="3" rx="1" fill="var(--line)"/><text x="17" y="56" text-anchor="middle" font-size="12" fill="var(--gold)">${oil1(T.oil)}</text></g>`;
 const en=T.ev&&EN.test(T.ev.n)?(/\brat\b|cultist|mannequin|choir|representatives/i.test(T.ev.n)?[520,560]:[540]).map(x=>foe(T.ev.n,x)).join(""):"";
 let sv=`<svg class="track" viewBox="0 0 600 120" role="img" aria-label="Expedition depth ${T.depth}"><path d="M40 70H${xs(M)}" stroke="var(--line)" stroke-width="6"/>`;
 for(let i=0;i<=M;i++){sv+=`<circle cx="${xs(i)}" cy="70" r="11" fill="${base+i<=T.depth?"var(--gold)":"var(--card)"}" stroke="var(--line)" stroke-width="3" opacity="${Math.max(.3,1-i*.7/M)}"/><text x="${xs(i)}" y="108" text-anchor="middle" font-size="13" fill="var(--ink)" opacity="${Math.max(.3,1-i*.7/M)}">${base+i||"Top"}</text>`}
 sv+=`<g transform="translate(${xs(T.depth-base)-18},0) scale(.9)">${P.map((w,i)=>`<g transform="translate(${i*14-6},${i*2})">${fig(w).replace("<svg",'<svg x="0" y="0" width="40" height="56"').replace(/<svg[^>]*>|<\/svg>/g,"")}</g>`).join("")}</g>${en}<defs><radialGradient id="wg" gradientUnits="userSpaceOnUse" cx="${xs(T.depth-base)}" cy="60" r="${30+70*lf}"><stop offset="0" stop-color="#ffb43a" stop-opacity="${on?.28:0}"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></radialGradient><radialGradient id="lg" gradientUnits="userSpaceOnUse" cx="${xs(T.depth-base)}" cy="60" r="${60+190*lf}"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".93"/></radialGradient></defs><rect width="600" height="120" fill="url(#wg)"/>${[...Array(8)].map((_,i)=>`<circle class="dust" cx="${40+i*72}" cy="${20+(i*37)%80}" r="1.6" fill="#d8d2be" opacity=".4" style="animation-delay:-${i}s"/>`).join("")}<rect width="600" height="120" fill="url(#lg)"/>${lan}</svg>`;

 let body;
 if(T.cb){body=""}
 else if(T.dlg){body=renderDialogueBox(T,P)}
 else if(T.ev&&EN.test(T.ev.n)){body=encounterPanel(T,P)}
 else if(T.ev){body=`<div class="box"><h2>${esc(T.ev.n)}</h2>${T.ev.c.map((c,i)=>choiceBtn(c,i)).join("")}</div>`}
 else {body=`<div class="row expedition-actions"><button class="b" onclick="deeper()" ${!P.length||T.oil<=0||T.depth>=maxD()||T.stopWorkDepth===T.depth?"disabled":""}><span>⬇️ ${T.stopWorkDepth===T.depth?"Stop-Work Order active":T.depth>=maxD()?"Depth limit reached":"Push deeper"}</span><small>Costs ${OIL}. Harder encounters.</small></button><button class="b" onclick="home()"><span>🗡️ Walk out</span><small><span class="risk-mark">🗡️</span> ${Math.round(amb(T)*100)}% ambush chance. Keep haul; ambush risks fight or retreat.</small></button><button class="b" onclick="steady()" ${(T.steady&&T.steady[T.depth])||T.oil<.5||!P.some(w=>w.st>=4)?"disabled":""}><span>🔏 Steady the crew · 0.5 ${OIL}</span><small>−2 stress (−3 with a medic or steady hand) for anyone at 4+. Once per depth.</small></button><button class="b" onclick="home(1)" ${S.gold<xc(T)?"disabled":""}><span>Safe extraction · ${coinMark(xc(T))}</span><small>No ambush. Paid now.</small></button></div>`}

 const unease=P.filter(w=>w.st>=5).map(w=>`<small><b>${esc(w.name)}</b> (stress ${w.st}): ${w.st>=7?"may slip now. ":"getting uneasy. "}${esc(slipForecast(w))}</small>`).join("<br>");
 const hz=depthHazard(T.depth),qk=QUIRK[(T.contract||{}).id];
 const zinfo=`<p class="tag" style="margin:4px 0">Depth ${T.depth}${hz?" · hazard +"+Math.round(hz*100)+"% danger":""}${T.depth>=8?" · cargo draws ambushes":""}${qk?" · "+esc(qk.txt):""}</p>`;
 const nt=T.dlg?NPC_TEMPER[T.dlg.id]:null,reader=nt&&P.find(w=>w.role==="scout"||w.role==="auditor"||w.k==="sharp");
 const fieldRead=reader?`<p class="tag" style="margin:3px 0 7px"><b>Field note · ${esc(reader.name)}:</b> ${esc(nt.read)}</p>`:"";
 a.innerHTML=`<div class="opsgrid expedition-opsgrid">${P.map(opsCard).join("")}</div>`+zinfo+fieldRead+(unease?`<div class="field-warning"><b>Crew unease</b><br>${unease}</div>`:"")+sv+body;

 if(T.cb){
  const B=T.cb;
  const retLabel=B.home?"Flee":T.oil<=0?"Buy out":"Retreat";
  const retDesc=B.home?"Abandon a little of the haul (15%, halved with Quick Escape). Crew stays safe.":T.oil<=0?`Pay ${8*T.depth}g or drop half your crates`:retreatText(T);
  const intent=enemyIntent(B),enemyHp=Math.max(0,B.hp),hpPct=Math.max(0,Math.min(100,enemyHp/B.max*100));
  const fight=`<div class="fight-overlay" role="dialog" aria-modal="true" aria-label="Combat encounter"><section class="fight-window"><header><h2>${esc(B.n)}</h2><span>Tier ${B.t}: ${esc(TF[B.t-1])}</span></header><div class="fight-scroll"><div class="enemy-status"><div class="enemy-status-top"><span>ENEMY CONDITION</span><strong>${enemyHp} / ${B.max} HP · ${B.hp<=B.max*.25?"STAGGERING":B.hp<=B.max*.5?"BLOODIED":"STEADY"}</strong></div><div class="enemy-hp" role="progressbar" aria-label="Enemy health" aria-valuemin="0" aria-valuemax="${B.max}" aria-valuenow="${enemyHp}"><i style="width:${hpPct}%"></i></div></div>${stage(T)}<div class="fight-crew">${P.map(w=>`<div class="${w.hp<=0?"down":""}"><b>${esc(w.name)}</b><div class="bar" title="HP"><i style="width:${Math.max(0,w.hp)/w.max*100}%;background:var(--blood)"></i></div><div class="bar" title="Stress"><i style="width:${Math.min(100,w.st*10)}%;background:#8a6ab8"></i></div><small>🔏 ${Math.max(0,w.hp)}/${w.max} · stress ${w.st}/10</small></div>`).join("")}</div><div class="enemy-intent"><b>TELEGRAPH: ${esc(intent.kind)}</b><div>${esc(intent.detail)}</div></div><div class="fight-log">${B.log.slice(innerWidth<=600?-3:-6).map(l=>{const f=/^(It |The rest of the swarm|The chanting|The guardian|The blow|The lamp)/.test(l);return '<p class="lg '+(f?"foe":"crew")+'"><b>'+(f?"ENEMY":"CREW")+'</b> '+esc(l)+'</p>'}).join("")}</div><div class="fight-actions"><button class="b" onclick="clash('a:0')"><span>🗡️ Attack</span><small>Deal 3–5 base damage plus crew bonuses. Advances the enemy turn.</small></button><button class="b guard-action" onclick="clash('g')"><span>🛡️ Brace</span><small>Reduce the next direct hit by 2. No damage dealt.</small></button>${P.filter(w=>ABL[w.role]&&!B.used[w.id]).map(w=>`<button class="b" onclick="clash('b:${w.id}')"><span>⚙️ ${esc(w.name)}: ${esc(ABL[w.role][0])}</span><small>${esc(ABD[w.role]||"Role action")}</small></button>`).join("")}<button class="b" onclick="clash('v')" ${T.oil<=0?"disabled":""}><span>💨 Vanish</span><small>Smash lamp, pay ${coinMark(15)} and escape into darkness.</small></button><button class="b" onclick="clash('run')"><span>↩️ ${esc(retLabel)}</span><small>${buttonResources(retDesc)}</small></button></div></div></section></div>`;
  a.insertAdjacentHTML("beforeend",fight);
 }
 P.forEach(w=>delete w.hurt);
}
const stUp=(w,n=1)=>{w.st=Math.max(0,Math.min(10,(w.st||0)+n))};
function tog(id){
 const w=S.crew.find(x=>x.id===id),i=S.sel.indexOf(id);
 if(i<0&&w&&w.st>=10){S.msg=`<span class="stamp">MAX STRESS</span> ${esc(w.name)} is at 10/10 stress and refuses to go into the hole. Send them to the tavern or give them a day of leave.`;sfx("paperClick");render();return}
 if(i>=0)S.sel.splice(i,1);else if(S.sel.length<3)S.sel.push(id);sfx("select");render()}
function toggleFavours(){S.deptWin=null;S.favourShop=!S.favourShop;if(S.favourShop)S.recruitShop=false;sfx(S.favourShop?"panelOpen":"panelClose");render()}
function requestFavor(id){const d=ITEMS.find(x=>x.id===id);if(!d||S.trip||S.items.length>=6||(S.pres||0)<d.rank)return;if(S.items.some(x=>{const q=itd(x.n);return q&&(q.y===d.y||(q.y[0]==="*"&&d.y[0]==="*"))}))return;S.items.push({n:d.n,u:d.u});S.favourShop=false;S.msg=`${esc(d.approval)} <b>${esc(d.n)}</b> issued: ${esc(d.d)}`;sfx("paperwork");render()}

const UP={
 sack:{max:5,cost:[50,70,95,125,165],nm:["Stitched sacks","Waxed canvas sacks","Frame packs","Hauler's harnesses","Company pack-mule rigs"]},
 lamp:{max:5,cost:[60,80,105,140,180],nm:["Trimmed wick","Brass reflector","Hooded lantern","Double-wall oil tank","Surveyor's beacon"]},
 mkt:{max:5,cost:[70,95,125,165,215],nm:["Price tags","Scales and a ledger","Trade contacts","Auction-house standing","Exclusive buyers"]},
 dorm:{max:5,cost:[80,105,135,170,215],nm:["Proper bunks","Quiet hours","Mess hall","Common room","Residential wing"]}
};
const upCost=k=>UP[k].cost[Math.min(S[k==="sack"?"sacks":k],UP[k].max-1)];
const mktB=()=>[0,4,8,12,15,18][Math.min(S.mkt,5)];
const dormRestHP=()=>Math.floor(S.dorm/2),dormRestSt=()=>(S.dorm>=3?1:0)+(S.dorm>=5?1:0);
function upBtn(k,desc){
 const key=k==="sack"?"sacks":k,lv=S[key],U=UP[k],m=lv>=U.max,c=m?0:upCost(k),used=S.upDay===S.day;
 return `<button class="b up${m?" maxed":""}" onclick="buy('${k}')" ${m||used||S.gold<c?"disabled":""}><b>${m?U.nm[U.max-1]:U.nm[lv]} <span class="lv">(${lv}/${U.max})</span></b><small>${buttonResources(desc)}${m?" Fully upgraded.":" Cost: "+c+"g."+(used?" One gear upgrade per day, resets tomorrow.":"")}</small></button>`;
}
function stBtn(id,title,desc,dis,fn){return `<button class="b up" ${id?`id="${id}"`:""} onclick="${fn}" ${dis?"disabled":""}><b>${title}</b><small>${buttonResources(desc)}</small></button>`}
const OBLS=[
 {n:"Shady courier errand",d:"+55g now. Bank standing −1 and one random crew member +2 stress.",ok:()=>true,fn:()=>{S.gold+=55;S.total+=55;modRep("bankStanding",-1);const w=pick(S.crew);if(w)stUp(w,2);return"The parcel was not addressed to anyone. +55g, Bank −1"+(w?", "+w.name+" +2 stress":"")+"."}},
 {n:"Moonlight as oil decanters",d:"+35g now, but 2 oil leaves the stores.",ok:()=>S.oil>=2,fn:()=>{S.gold+=35;S.total+=35;S.oil=Math.max(0,S.oil-2);return"A quiet sale of lamp oil. +35g, −2 oil."}},
 {n:"Sell a tip to a rival outfit",d:"+40g. Rival relations −1 and Guild standing −1.",ok:()=>true,fn:()=>{S.gold+=40;S.total+=40;modRep("rivalRel",-1);modRep("guildStanding",-1);return"Information changed hands. +40g, Rivals −1, Guild −1."}}
];
function takeObl(i){
 const o=OBLS[i];if(!o||S.oblDay===S.day||!o.ok())return;
 S.oblDay=S.day;S.msg='<span class="stamp">SIDE OBLIGATION</span> '+o.fn();sfx("paperwork");render();
}
function contestRival(){
 const b=S.rivalBlock;if(!b||S.day>=b.until||S.gold<25)return;
 S.gold-=25;S.sp=(S.sp||0)+25;S.spent=1;modRep("rivalRel",-1);S.rivalBlock=null;
 S.msg='<span class="stamp">CONTESTED</span> You filed a counter-claim (25g, Rivals −1). The contract is back on the board.';sfx("stamp");render();
}
function oblHtml(){
 let h='<h3 class="s">Side obligations &amp; rival moves</h3>';
 const b=S.rivalBlock;
 if(b&&S.day<b.until){const c=EXP_CONTRACTS.find(x=>x.id===b.id);h+=`<div class="box obl"><b>${esc(b.outfit)}</b> has locked <b>${esc(c?c.name:b.id)}</b> until Day ${b.until}.<br><button class="b filebtn" onclick="contestRival()" ${S.gold<25?"disabled":""}><b>Contest it · 25g</b><small>Rivals −1. Reopens the contract now.</small></button></div>`}
 h+='<div class="row">'+OBLS.map((o,i)=>`<button class="b" onclick="takeObl(${i})" ${S.oblDay===S.day||!o.ok()?"disabled":""}><b>${esc(o.n)}</b><small>${buttonResources(o.d)}${S.oblDay===S.day?" One obligation per day.":""}</small></button>`).join("")+'</div>';
 return h;
}
function shopHtml(n,maxCrew){
 const done=k=>S.svc&&S.svc[k]==S.day,maint=dailyMaintenanceCost(),dp=Math.round((1-disc())*100);
 const oilCap=8+2*S.lamp,oilCost=Math.ceil(oilCap-S.oil)*2;
 const rec=`<h3 class="s">Recovery</h3><div class="row">`+
  stBtn("b-tav","Stress relief","−4 stress each. Cost: "+cTav()+"g"+(dp?" (dormitory discount −"+dp+"%)":"")+"."+(done("tav")?" Done today.":""),S.gold<cTav()||!cTav()||done("tav"),"buy('tav')")+
  stBtn("b-doc","Clinic","+3 HP each. Cost: "+cDoc()+"g"+(dp?" (−"+dp+"%)":"")+"."+(done("doc")?" Done today.":""),S.gold<cDoc()||!cDoc()||done("doc"),"buy('doc')")+
  stBtn("b-sur","Surgery","Cure one injury. Cost: "+cSur()+"g.",S.gold<cSur()||!S.crew.some(w=>w.inj),"buy('sur')")+
  stBtn("","Day of leave","Everyone +"+(2+dormRestHP())+" HP, −"+(3+dormRestSt())+" stress. Uses up a day, "+maint+"g upkeep.",false,"rest()")+`</div>`;
 const gear=`<h3 class="s">Gear and staff</h3><div class="row">`+
  upBtn("sack","+1 carry per worker.")+
  upBtn("lamp","−4% danger, +2 max oil.")+
  stBtn("","Lamp oil","Now "+oil1(S.oil)+"/"+oilCap+". Refill cost: "+oilCost+"g.",S.oil>=oilCap||S.gold<oilCost,"buy('oil')")+`</div>`;
 const biz=`<h3 class="s">The business</h3><div class="row">`+
  upBtn("mkt","Crates sell for +"+(UP.mkt.max>S.mkt?[4,4,4,3,3][S.mkt]:0)+"g more (now +"+mktB()+"g each).")+
  upBtn("dorm","+1 max HP for all. Leave: +"+(S.dorm<UP.dorm.max?Math.floor((S.dorm+1)/2):dormRestHP())+" HP, −"+(S.dorm<UP.dorm.max?3+((S.dorm+1)>=3?1:0)+((S.dorm+1)>=5?1:0):3+dormRestSt())+" stress. Recovery services 10% cheaper (now −"+dp+"%).")+`</div>`;
 return rec+gear+biz;
}
function buy(k){
 ensureRep();
 if((k=="tav"||k=="doc")&&S.svc&&S.svc[k]==S.day)return;
 if((k=="sack"||k=="lamp"||k=="mkt"||k=="dorm")&&S.upDay===S.day)return;
 if((k=="sack"&&S.sacks>=UP.sack.max)||(k=="lamp"&&S.lamp>=UP.lamp.max)||(k=="mkt"&&S.mkt>=UP.mkt.max)||(k=="dorm"&&S.dorm>=UP.dorm.max))return;
 const c={tav:cTav(),doc:cDoc(),sur:cSur(),sack:UP.sack.cost[S.sacks]||0,lamp:UP.lamp.cost[S.lamp]||0,mkt:UP.mkt.cost[S.mkt]||0,dorm:UP.dorm.cost[S.dorm]||0,oil:Math.ceil(8+2*S.lamp-S.oil)*2}[k];
 if(S.gold<c)return;
 S.gold-=c;S.spent=1;S.sp=(S.sp||0)+c;if(k=="sack"||k=="lamp"||k=="mkt"||k=="dorm")S.upDay=S.day;if(k=="oil"&&S.gold==0)A("liquid");
 const infBonus=(S.projects&&S.projects.infirmary)?1:0;
 const retMedBonus=(S.retired||[]).some(r=>r.role==="medic")?1:0;
 if(k=="tav"||k=="doc"){
  if(k=="tav")S.crew.forEach(w=>w.st=Math.max(0,w.st-4));
  else{S.crew.forEach(w=>w.hp=Math.min(w.max,w.hp+3+infBonus+retMedBonus));S.healsCount=(S.healsCount||0)+1}
  S.svc=S.svc||{};S.svc[k]=S.day;S.msg=k=="tav"?"Everyone feels calmer. Stress reduced.":"Everyone is patched up. HP restored.";
  sfx("heal");
 }
 if(k=="sur"){
  const w=S.crew.slice().sort((a,b)=>(b.inj||0)-(a.inj||0))[0];
  if(w&&w.inj){w.inj--;w.max++;w.hp=Math.min(w.max,w.hp+1);S.healsCount=(S.healsCount||0)+1;pushBio(w,"Had a lasting injury surgically resolved.");S.msg=esc(w.name)+" is patched up properly. One injury cured.";sfx("heal")}
  else{S.gold+=c}
 }
 if(k=="oil"){S.oil=8+2*S.lamp;S.msg="Lantern refilled.";sfx("oilRefill")}
 if(k=="sack"){S.sacks++;sfx("upgrade")}
 if(k=="mkt"){S.mkt++;sfx("upgrade")}
 if(k=="dorm"){S.dorm++;S.crew.forEach(w=>{w.max++;w.hp++});sfx("upgrade")}
 if(k=="lamp"){S.lamp++;sfx("upgrade")}
 if(S.sacks>=3&&S.lamp>=3&&S.mkt>=3&&S.dorm>=3)A("upgr");
 computeStanding();
 S.msg=(k=="tav"||k=="doc"||k=="oil"||k=="sur")?S.msg:"";
 render();
}

function go(){
 ensureRep();computeStanding();
 S.sel=S.sel.filter(id=>S.crew.some(w=>w.id==id));
 {const mx=S.sel.map(id=>S.crew.find(w=>w.id==id)).filter(w=>w&&w.st>=10);
  if(mx.length){S.sel=S.sel.filter(id=>!mx.some(w=>w.id==id));S.msg=`<span class="stamp">MAX STRESS</span> ${mx.map(w=>esc(w.name)).join(", ")} refuse${mx.length==1?"s":""} to deploy at 10/10 stress.`}}
 if(!S.sel.length){render();return}
 let ct=EXP_CONTRACTS.find(x=>x.id===S.selectedContract&&(!x.charter||S.charter)&&!offLock(x))||EXP_CONTRACTS[0];
 if(S.charter){
  ensureCharter();const m=ensureCharterMod(),tr=S.charterTier||0;
  ct=Object.assign({},ct,{
   name:ct.name+(tr?" ["+["","Elevated","Severe","Absurd"][tr]+"]":"")+" · "+m.name,
   rewardMult:(ct.rewardMult||1)*m.rewardMult*(1+.2*tr),
   riskMod:(ct.riskMod||0)+m.riskMod+.03*tr+(prestigeHas("p_rail")?-.03:0),
   bonusGold:(ct.bonusGold||0)+m.bonusGold+8*tr,
   oilMod:(ct.oilMod||0)+m.oilMod+(tr>=2?-.5:0)+(tr>=3?-.5:0)+(prestigeHas("p_bureau")?1:0)
  });
 }
 const depotOil=(S.projects&&S.projects.depot)?1:0;
 const startOil=oil1(Math.max(2,S.oil-(S.contract==="Fuel Rationing"?1:0)+(ct.oilMod||0)+depotOil));
 S.trip={depth:1,crates:0,oil:startOil,hit:[],party:[...S.sel],departed:S.sel.length,insured:!!S.insured,bounty:S.bounty||null,gv:Object.assign({},S.gearV||{}),deadStart:(S.dead||[]).length,ev:null,dlg:null,res:"",lockedModes:{},lockedAbility:{},slipRisk:0,contained:0,contract:ct};
 S.insured=0;S.bounty=null;S.gearV=null;S.screen="trip";S.msg="";ev();
 const initSlip=checkStressSlips("go");
 if(initSlip)S.trip.res=initSlip.trim();
 sfx("descend");
 render();
}

EV.push(
 {n:"The First Receiver's Empty Chair",min:2,zoneMin:3,once:true,storyFlag:"receiver_met",weight:2.5,c:[
  {t:"Sign the visitors' book",y:"t",p:.2,g:2,h:1,s:1,ok:"The chair is warm. A grey hand has already signed your company name above the line, in ink that is still wet. Someone has been expecting the Reliables for a long time.",no:"The pen is chained to a desk that was not there a moment ago. The book closes on your sleeve."},
  {t:"Search the desk drawers",y:"s",p:.32,g:3,h:2,s:2,ok:"A stamped receipt in your company's name, dated before the company existed. The First Receiver has filed you under 'Acknowledged'.",no:"The drawers are full of other people's receipts. They want them back."},
  {t:"Wait for it to return",y:"f",p:.42,g:2,h:3,s:3,ok:"Nobody arrives, but a stamp lands on your paperwork by itself. The First Receiver has noticed you.",no:"Something sits down in the chair. It is not interested in your paperwork."}
 ]},
 {n:"Mr Gripe's Office, door marked “Out”",min:3,zoneMin:4,requires:"receiver_met",once:true,storyFlag:"gripe_office",weight:2.5,c:[
  {t:"Knock and wait",y:"t",p:.25,g:2,h:2,s:2,ok:"The door opens on a desk, a cold pen holder and the original deed to the cellars. The deed does not name the Bank. You copy it before the draught takes the page.",no:"The knock is answered with a second knock, from inside the wood."},
  {t:"Pick the lock",y:"s",p:.34,g:3,h:2,s:2,ok:"Click. A dusty office, a single framed IOU and the original deed in a drawer marked 'Do Not Pay'. You take notes, not the deed.",no:"The lock picks you back and files a complaint."},
  {t:"Break the door down",y:"f",p:.45,g:3,h:4,s:3,ok:"The door goes. So does a century of dust. The original deed is under the desk, exactly where nobody looked.",no:"Mr Gripe's door is not as dead as Mr Gripe. It hits back."}
 ]},
 {n:"The Master Ledger, final entry blank",min:4,zoneMin:5,requires:"gripe_office",once:true,storyFlag:"final_account",weight:3,c:[
  {t:"Read the first entry aloud",y:"t",p:.3,g:3,h:2,s:3,ok:"The first entry predates the Bank. The ledger listens, turns its own page, and leaves the last line waiting for a signature that is not yours yet.",no:"The ledger reads you instead. It is not impressed."},
  {t:"Copy the entries quickly",y:"s",p:.38,g:4,h:3,s:2,ok:"You copy the final account in a hurry, ink flying. The last line is blank, and it wants to be signed. You leave before it learns your handwriting.",no:"The ledger notices the copying. The ink runs backwards across your sleeve."},
  {t:"Sign the final entry",y:"f",p:.5,g:5,h:5,s:4,ok:"The pen is cold and the line is already warm. When you lift it, the First Account is closed in your company's favour, and something below applauds.",no:"The pen writes its own name. The ledger tightens."}
 ]}
);

function ev(){
 const T=S.trip;S.rec=S.rec||[];S.story=S.story||{};S.storySeen=S.storySeen||[];T.lockedModes={};
 const eligible=e=>e.min<=T.depth&&(!e.zone||e.zone===S.round)&&(!e.zoneMin||S.round>=e.zoneMin)&&(!e.requires||!!S.story[e.requires])&&(!e.once||!S.storySeen.includes(e.n));
 let p=EV.filter(e=>eligible(e)&&!S.rec.includes(e.n));
 if(!p.length)p=EV.filter(e=>eligible(e));
 const total=p.reduce((a,e)=>a+(e.weight||1),0);
 let r=Math.random()*total,e=p[p.length-1];
 for(const q of p){r-=q.weight||1;if(r<=0){e=q;break}}
 T.ev=e;S.rec.push(e.n);if(S.rec.length>18)S.rec.shift();
}

function deeper(){
 const T=S.trip;if(T.depth>=maxD()||T.stopWorkDepth===T.depth)return;
 T.depth++;S.deep=Math.max(S.deep,T.depth);
 if(T.depth>=10)A("d10");if(T.depth>=10&&T.oil<=1)A("noturn");if(T.depth>=20)A("d20");
 const P=party(),saving=Math.min(.5,P.filter(w=>w.k=="frugal").length*.25);
 T.oil-=Math.max(.25,1-(P.some(w=>w.role=="lamplighter")?.5:0)-saving);
 const wk=S.items.find(x=>x.n=="Maintenance emergency wick");
 if(wk){T.oil+=.5;S.items=S.items.filter(i=>i!==wk);T.pre=(T.pre||"")+" "+esc(wk.n)+" has burned out. "+esc(itd(wk.n).reprimand)}
 T.oil=oil1(T.oil);T.hit=[];T.res="";T.resKind=null;T.dlg=null;
 {const zq=QUIRK[(T.contract||{}).id]||{};let zn="";
  if(T.depth===5){T.oil=oil1(T.oil-.25);zn="The Narrows: the ceiling drops and the lantern burns hard (−0.25 oil). Danger +3% from here down.";}
  else if(T.depth===8){zn="The Flooded Galleries: danger +6%. Heavy crates slow you down, so ambush chance now climbs with every crate carried.";}
  else if(T.depth===12){party().forEach(w=>stUp(w));zn="The Listening Dark: danger +10%. Something learns your names (+1 stress for everyone).";}
  if(zq.deepStress&&T.depth>4){party().forEach(w=>stUp(w,zq.deepStress));zn+=(zn?" ":"")+"Contract clause: +1 stress for everyone."}
  if((S.rep.bankStanding||0)<=-2&&T.depth>=4&&!T.bailiff&&Math.random()<.3){T.bailiff=1;zn+=(zn?" ":"")+"A Bank bailiff has fallen in behind the party. He will take 15% of the haul when you reach the surface."}
  if((S.rep.guildStanding||0)<=-1&&T.depth===6){const paper=party().some(w=>["accountant","bureaucrat","clerk","lawyer","auditor"].includes(w.role));
   if(paper)zn+=(zn?" ":"")+"A Guild compliance audit stops the party at depth 6, but your paperwork people talk it down.";
   else if(T.crates>0){T.crates--;zn+=(zn?" ":"")+"A Guild compliance audit stops the party at depth 6. Without anyone who can handle forms, one crate is impounded."}
   else zn+=(zn?" ":"")+"A Guild compliance audit stops the party at depth 6. You have nothing to impound, which they find suspicious."}
  T._zn=zn;}
 sfx("descend");
 if(T._zn)T.res=T._zn;
 if(T.oil<=0){T.dark=true;party().forEach(w=>stUp(w));T.res="The lantern gutters. Something in the dark has noticed you. +1 stress for everyone.";sfx("oilOut")}
 if(S.round===6&&T.depth%3===0){party().forEach(w=>w.st=Math.min(10,w.st+1));T.auditNotice="The Bank's audit catches up with you. +1 stress for everyone."}
 ev();
 const slipMsg=checkStressSlips("deeper");
 if(slipMsg)T.res=(T.res?T.res+" ":"")+slipMsg.trim();
 render();
}

function steady(){
 const T=S.trip;if(!T||T.cb||T.ev||T.dlg)return;
 T.steady=T.steady||{};
 const P=party();
 if(T.steady[T.depth]||T.oil<.5)return;
 const need=P.filter(w=>w.st>=4);
 if(!need.length){T.res="Nobody is rattled enough to warrant a team talk.";render();return}
 const calm=P.some(w=>w.role==="medic"||w.role==="physician"||w.k==="steady")?3:2;
 need.forEach(w=>{w.st=Math.max(0,w.st-calm)});
 T.oil=oil1(T.oil-.5);T.steady[T.depth]=1;
 T.res="You call a halt, share the lamp and read the safety manual aloud. "+need.length+" crew member"+(need.length>1?"s":"")+" steadied (−"+calm+" stress, −0.5 oil). Once per depth.";
 sfx("paperClick");render();
}
const ABD={
 hauler:"3 damage, blocks the next hits (-2) and breaks wind-ups",scout:"next hit +3, then every hit +1",brawler:"5 to 7 damage, cancels its wind-up",medic:"+3 HP, -1 stress, no new injuries this round",
 accountant:"2 damage, weakens its attacks and freezes its special moves",clerk:"enemy skips its next action",union:"enemy skips its next action",
 lawyer:"survive the next killing blow at 1 HP",cutpurse:"2 damage and +1 crate",lamplighter:"+1 oil",
 debtor:"1 to 6 damage",physician:"+3 HP, \u22122 stress for the most hurt",huntsman:"6 to 8 damage, 3 arrows per trip",
 smith:"3 damage",negotiator:"enemy skips 2 rounds",bureaucrat:"it skips a turn, then loses special moves for 3 rounds",
 auditor:"next hit +4 and +1 crate",headsman:"7 to 10 damage",occultist:"5 damage (9 in the dark), +2 stress",
 alchemist:"+2 HP to everyone"
};

function riskOf(c){
 const T=S.trip,P=party(),ct=T.contract||EXP_CONTRACTS[0];
 let r=c.p+.04+.05*(T.depth-1)+.04*(S.round-1)+(S.round===6?.06:0)+(S.contract==="Compliance Inspection"?.05:0)+(ct.riskMod||0)-.04*S.lamp-.05*P.filter(w=>w.k=="lucky").length-(P.some(w=>w.role=="scout")?.08:0)-.07*P.filter(w=>w.k=="silver"&&c.y=="t").length-.07*P.filter(w=>w.k=="nimble"&&c.y=="s").length;
 if(P.some(w=>hasSpec(w,"keen_eye")||hasSpec(w,"deep_acumen")))r-=.06;
 if((S.retired||[]).some(r2=>r2.role==="scout"))r-=.06;
 if(T.intel)r-=.1;
 if(S.charter)r-=.04*charterPerk("charter_authority")+0;
 r+=[-.06,0,.06,.12][light(T)];
 r-=itm(c).reduce((a,x)=>a+itd(x.n).r,0);
 r+=depthHazard(T.depth)+quirkRisk(ct,c);
 return Math.max(.05,Math.min(.9,r));
}

const stk=c=>{
 if(c.p==null)return"";
 const T=S.trip,r=riskOf(c),g=Math.max(1,Math.round((c.g||1)*(1+.1*(T.depth-1))*[.8,1,1.25,1.5][light(T)]));
 return `<span class="risk-mark">🗡️</span> ${Math.round(r*100)}% risk · Win: +${g} <span class="res-crate" aria-label="crates">📦</span>. Fail: up to ${(c.h||1)+(T.depth/4|0)} damage, +${c.s||0} stress.`;
};

function choose(i,win){
 const T=S.trip,c=T.ev.c[i];if(!c)return;
 if(T.lockedModes&&T.lockedModes[c.y])return;
 if(c.y==="s"&&!sneakQualified()){T.res="The crew cannot attempt a proper sneak without someone Light-footed or the Janitor’s good broom. The company declines to classify blind stumbling as stealth.";render();return;}
 if(c.dlg){startDialogue(c.dlg);return}
 if(!win&&c.y=="f"&&EN.test(T.ev.n)){startClash(i);return}
 if(c.cost&&!win){if(S.gold<c.cost)return;S.gold-=c.cost;S.sp=(S.sp||0)+c.cost;S.spent=1}
 let P=party(),r=riskOf(c)+(T.slipRisk||0);T.slipRisk=0;if(T.intel&&!win)T.intel--;
 const lv=light(T);if(lv==3)A("dark");
 const used=itm(c);r=Math.max(.05,Math.min(.9,r));
 let out;
 let grudge=false;
 if(!win&&c.p!=null&&EN.test(T.ev.n)&&T.ev.c.length>1){
  T.lastPick=T.lastPick||{};
  const rs=T.ev.c.filter(x=>x.p!=null).map(x=>riskOf(x)),safest=riskOf(c)<=Math.min(...rs)+1e-9;
  const repeatPick=(S.lastChoice||{})[T.ev.n]===i;
  if(safest&&Math.random()<Math.min(.35,.1+(repeatPick?.2:0)+(T.depth>=4?.04:0))){grudge=true}
 }
 S.lastChoice=S.lastChoice||{};S.lastChoice[T.ev.n]=i;
 if(!grudge&&(win||Math.random()>=r)){
  if(c.story)S.story[c.story]=1;
  if(T.ev.storyFlag){S.story[T.ev.storyFlag]=1;S.clues=S.clues||[];S.clues.push({n:T.ev.n,detail:c.ok,day:S.day,zone:ZONES[S.round-1]});if(S.clues.length>30)S.clues.shift()}
  if(T.ev.once&&!S.storySeen.includes(T.ev.n))S.storySeen.push(T.ev.n);
  sfx("crate");
  if(!win&&c.y!="f"&&EN.test(T.ev.n))A("email");
  if(c.y=="f"&&EN.test(T.ev.n))flash();
  const extraHauler=P.reduce((a,w)=>a+((hasSpec(w,"extra_capacity")&&T.depth>=2)?1:0),0);
  const g=Math.round(c.g*(1+.1*(T.depth-1))*[.8,1,1.25,1.5][lv])+(T.depth>=3&&P.some(w=>w.k=="dark")?1:0)+(c.y=="s"&&P.some(w=>w.k=="sharp")?1:0)+(c.y=="f"&&P.some(w=>w.k=="opportunist")?1:0)+(c.y=="f"&&used.some(x=>x.n=="Security's confiscated baton")?1:0)+(P.some(w=>w.role=="cutpurse")&&Math.random()<.4?1:0)+(S.items.some(x=>x.n=="Stores Department sample sack")?1:0)+extraHauler;
  const got=Math.min(g,cap()-T.crates);
  T.crates+=got;
  P.forEach(w=>{w.clutch=(w.clutch||0)+1;pushBio(w,`Succeeded at “${T.ev.n}” (${c.t}).`)});
  out=`${esc(c.ok)} +${got} crate${got==1?"":"s"}${got<g?" (the rest will not fit)":""}.`;
  if(c.oil){const add=Math.min(c.oil,8+2*S.lamp-T.oil);T.oil+=Math.max(0,add);if(add>0){out+=` Machinery salvage: +${add} oil.`;sfx("oilRefill")}}
  if(S.round===4&&T.depth%3===0&&!T.worksSalvaged){const add=Math.min(1,8+2*S.lamp-T.oil);T.oil+=Math.max(0,add);T.worksSalvaged=1;if(add>0){out+=" The old works cough up a usable flask. +1 oil.";sfx("oilRefill")}}
  if(S.round===5&&c.y=="t"){T.cityFavors=(T.cityFavors||0)+1;if(T.cityFavors%2===0&&T.crates<cap()){T.crates++;out+=" A city contact settles a small account in your favour. +1 crate."}}
  if(S.contract==="Overtime Clause"&&T.depth>=5&&T.crates<cap()){T.crates++;out+=" Overtime approved. +1 crate."}
 }else{
  const v=pick(P);
  let d=1+rnd(c.h)+(T.depth/4|0);
  if(P.some(w=>w.role=="brawler"&&w!==v))d=Math.max(1,d-1);
  if(v.k=="tough"||hasSpec(v,"thick_skull"))d=Math.max(1,d-1);
  v.hp-=d;
  P.forEach(w=>{
   const backRelief=(hasSpec(w,"iron_back")&&T.crates>=5)?1:0;
   const trapRelief=(c.y=="s"&&hasSpec(w,"trap_sense"))?1:0;
   const delta=Math.max(0,c.s+(w.k=="panic"?1:0)-(w.k=="steady"?1:0)+(lv>=2?1:0)+(T.depth/5|0)-backRelief-trapRelief);
   w.st=Math.max(0,Math.min(10,w.st+delta));
  });
  T.hit=[v.id];v.hurt=d;T.bad=1;sfx("hurt");
  if(EN.test(T.ev.n))flash();
  pushBio(v,`Hit by setback during “${T.ev.n}” (−${d} HP).`);
  out=`${grudge?"It had been waiting for the cautious option and takes offence at being predictable. ":""}${esc(c.no)} ${esc(v.name)} loses ${d} HP.`+inj(v,d);
  if(v.hp<=0)out+=" "+kill(v);
 }
 if(/ \+\d+ crate/.test(out)&&Math.random()<.1+.05*(S.pres||0)&&S.items.length<6){const d=pick(ITEMS.filter(q=>q.rank<=(S.pres||0)));if(S.items.some(x=>{const q=itd(x.n);return x.n==d.n||(q&&(q.y==d.y||(q.y[0]==="*"&&d.y[0]==="*")))})){S.gold+=8;out+=" You find a spare departmental issue, already have one, and sell it to Stores for scrap. +8g."}else{S.items.push({n:d.n,u:d.u});A("found");out+=" You also find a mislaid departmental issue: "+esc(d.n)+". Its return date was last Tuesday."}}
 if(/ \+\d+ crate/.test(out)&&Math.random()<.12){T.oil=Math.min(8+2*S.lamp,T.oil+2);out+=" You find a flask of lamp oil. "+buttonResources("+2 oil")+".";sfx("oilRefill")}
 if(c.y=="f"&&!win)T.oil-=.5;
 if(T.oil<=0&&!T.dark){T.dark=true;party().forEach(w=>stUp(w));out+=" The lantern gutters out. +1 stress for everyone.";sfx("oilOut")}
 T.oil=oil1(T.oil);if(T.oil>0)T.dark=false;
 const gs=S.items.find(x=>x.n=="Stores Department sample sack");
 if(gs&&/ \+\d+ crate/.test(out)){S.items=S.items.filter(i=>i!==gs);out+=" "+esc(gs.n)+" has been used. "+esc(itd(gs.n).reprimand);const gi=used.indexOf(gs);if(gi>=0)used.splice(gi,1)}
 if(used.some(x=>x.n=="Clerk's provisional exemption"))party().forEach(w=>stUp(w));
 used.forEach(x=>{S.items=S.items.filter(i=>i!==x);const d=itd(x.n);out+=" "+esc(x.n)+" has been used once. "+esc(d&&d.reprimand||"The department has been informed.")});
 P=party();
 const m=P.find(w=>w.role=="medic");
 if(m){const h=P.filter(w=>w.hp<w.max);if(h.length){pick(h).hp++;S.healsCount=(S.healsCount||0)+1;out+=" The medic patches someone up."}}
 out+=checkStressSlips("choice");
 party().filter(w=>w.st>=10).forEach(w=>{out+=triggerBreakdown(w)});
 if(T.auditNotice){out=esc(T.auditNotice)+" "+out;T.auditNotice=""}
 T.crates=Math.min(T.crates,cap());T.ev=null;T.res=out;
 if(!party().length){A("wipe");S.msg="No personnel returned. No cargo was recovered. The company has classified the expedition as “completed without deliverables”. The form has been signed by nobody, on behalf of everybody. "+pick(EPI);end(0);return}
 if(T.forceAmbush){T.forceAmbush=0;T.pre=out+" ";home();return}
 if(T.forceClash){T.forceClash=0;T.ev={n:pick(["A rat council drawn by the noise","Cultists investigating the racket","A skeleton watch alerted by the pipes","Mannequins that converged on the sound"]),c:[]};startClash(0,1);T.cb.log.unshift(out);return}
 render();
}

function kill(v){
 A("lost");
 if(S.trip&&S.trip.ev&&/chest|tunnel|bridge|lift|soup|mushroom/i.test(S.trip.ev.n))A("hse");
 sfx("death");
 S.dead.push({n:v.name,r:v.role,d:Math.max(v.best||0,S.trip?S.trip.depth:1),g:v.earn||0,day:S.day,by:S.trip&&S.trip.ev?S.trip.ev.n:"an ambush on the way home"});
 S.crew=S.crew.filter(w=>w!==v);
 if(S.trip)S.trip.party=S.trip.party.filter(id=>id!=v.id);
 S.sel=S.sel.filter(id=>id!=v.id);
 if(S.inspect===v.id)S.inspect=null;
 return`${esc(v.name)} is no longer with us. ${esc(pick(EPI))}`;
}

function home(pay){
 const T=S.trip;let n=T.pre||"";
 if(!T.arr){
  if(pay){if(S.gold<xc(T))return;S.gold-=xc(T);S.sp=(S.sp||0)+xc(T);n="Safe extraction paid ("+xc(T)+"g). "}
  else if(Math.random()<amb(T)&&party().length){
   T.ev={n:pick(["A rat council on the stairs","Cultists waiting at the landing","A skeleton guarding the exit","Mannequins that were not there before"]),c:[]};
   sfx("ambush");startClash(0);T.cb.home=1;T.cb.log.unshift("Ambush on the way out!");return;
  }
 }
 ensureRep();
 const ct=T.contract||EXP_CONTRACTS[0];
 let docBonus=0;
 if(S.docs.includes("Access Document")){S.docs=S.docs.filter(d=>d!=="Access Document");docBonus+=20;n+="Access Document redeemed (+20g). "}
 if(S.docs.includes("Debtor Contract")){S.docs=S.docs.filter(d=>d!=="Debtor Contract");docBonus+=25;modRep("bankStanding",1);n+="Debtor Contract settled (+25g). "}
 const price=Math.round((18+mktB())*(1+.08*(T.depth-1))*(S.pres>=3?1.1:1)*(S.contract==="Hazard Pay"?1.2:1)*(prestigeHas("p_statue")?1.1:1)*(ct.rewardMult||1)*(pay?1.08:1)*(1+.04*Math.max(0,S.round-3)));
 if(!pay&&!T.arr&&T.depth>=8&&T.crates>0){party().forEach(w=>stUp(w));n+="Hurried walk-out from the deep: +1 stress for everyone. "}
 if(pay)n+="Clean manifest: crates sell for 8% more. "
 const archBonus=(S.projects&&S.projects.archive)?(S.clues||[]).length*2:0;
 const bg=Math.round((ct.bonusGold||0)*(gS()>=4?1.15:1));
 let earn=T.crates*price+docBonus+bg+archBonus;
 if(T.bailiff){const cut=Math.round(earn*.15);earn-=cut;n+="The Bank's bailiff waited at the stairs and took a 15% cut ("+cut+"g). "}
 S.gold+=earn;S.total+=earn;
 const objMet=T.crates>=(ct.quota||1);
 if(objMet){S.deepQuota=Math.max(S.deepQuota||0,T.depth);S.quotaRuns=(S.quotaRuns||0)+1;S.contractsDone=S.contractsDone||{};S.contractsDone[ct.id]=1;if(S.dead.length-(T.deadStart==null?S.dead.length:T.deadStart)===0)S.cleanRuns=(S.cleanRuns||0)+1}
 let charterNote="";
 if(S.charter){
  ensureCharter();S.legacy.charterRuns++;
  const deptRebate=prestigeHas("p_dept")?4:0;if(deptRebate){S.gold+=deptRebate;S.total+=deptRebate}
  seasonPoints((objMet?2:1)+Math.floor(T.depth/4)+(S.charterTier||0));
  if(objMet&&ct.charter)addLegacy(1,"Completed "+ct.name+" (depth "+T.depth+").");
  charterNote=charterDiscovery(T,party());
 }
 if(ct.reputation)for(const [rk,rv] of Object.entries(ct.reputation))modRep(rk,rv);
 const P=party();
 const dep=T.departed||P.length,alive=P.length,xpMult=alive>=dep?1:(alive===dep-1?.65:.35),xpRows=[];
 const infHeal=(S.projects&&S.projects.infirmary)?1:0;
 const retHeal=(S.retired||[]).some(r=>r.role==="medic")?1:0;
 if(P.some(w=>w.role=="medic"))P.forEach(w=>w.hp=Math.min(w.max,w.hp+1+infHeal+retHeal));
 if(P.length){
  const trainMult=(S.projects&&S.projects.training)?1.25:1;
  const allAlive=P.every(w=>w.hp>0);
  const topEarn=Math.max(...P.map(w=>w.earn||0));
  const share=Math.round(earn/P.length);
  P.forEach(w=>{
   w.earn=(w.earn||0)+share;
   w.trips=(w.trips||0)+1;
   w.best=Math.max(w.best||0,T.depth);
   w.history=w.history||[];
   w.history.push({day:S.day,depth:T.depth,crates:T.crates,earned:share});
   if(w.trips>=10)A("vet10");if(w.trips>=25)A("vet25");
   let xpGain=10+(allAlive?3:0)+(objMet?3:0)+((w.clutch||0)>0||(w.earn||0)>=topEarn?2:0)+(hasSpec(w,"deep_acumen")?1:0);
   w.clutch=0;
   if(S.charter&&hasSpec(w,"inst_memory")){xpGain+=3;S.gold+=4;S.total+=4}
   xpGain=Math.round(xpGain*trainMult*xpMult);
   const pl=w.level||levelFromXp(w.xp||0),ps=(w.pendingSpecs||[]).length;
   grantXp(w,xpGain,`Completed ${ct.name} at depth ${T.depth} with ${T.crates} crate${T.crates===1?"":"s"}`);
   xpRows.push({n:w.name,r:w.role,xp:xpGain,tot:w.xp,lv:w.level,up:w.level>pl,spec:(w.pendingSpecs||[]).length>ps});
   if(hasSpec(w,"contingency_fund")){S.gold+=6;S.total+=6}
   if(hasSpec(w,"form_27_b")||w.role==="bureaucrat")S.r19Forms=(S.r19Forms||0)+1;
  });
 }
 if(P.length==3&&P.every(w=>(w.trips||0)>=10))A("usual");
 // Crew left at headquarters do not recover automatically. Medical recovery must be purchased.
 if((S.r19Forms||0)<3&&S.day%2===0)S.r19Forms=(S.r19Forms||0)+1;
 if(S.day%2===0||computeStanding().rank>=3)generateRivalReport();
 computeStanding();
 A("first");if(!T.bad)A("flawless");if(P.length&&P.every(w=>w.hp==1))A("fine");if(T.crates>=cap())A("full");if(T.crates==1)A("one");if(P.length==1)A("solo");if(new Set(P.map(w=>w.role)).size>=3)A("team");if(T.dark)A("dark");if(T.oil<=0)A("empty");if(!S.spent)A("penny");if(S.day+1==S.due)A("lastday");
 S.oil=oil1(T.oil);
 if(gS()<=-2)P.forEach(w=>w.st=Math.min(10,(w.st||0)+1));
 S.extractReport={day:S.day,depth:T.depth,ct:ct.name,quota:ct.quota||1,met:objMet,crates:T.crates,cap:cap(),price,docBonus,bonus:bg,arch:archBonus,earn,oil:oil1(T.oil),dep,alive,mult:xpMult,dead:S.dead.slice(T.deadStart==null?S.dead.length:T.deadStart),xp:xpRows,done:0};
 if(T.insured&&S.extractReport.dead.length){const r=20*S.extractReport.dead.length;S.gold+=r;S.extractReport.ins=r}
 if(T.bounty&&BOUNTIES[T.bounty]){const bo=BOUNTIES[T.bounty],dn=!!bo.test(T,alive,dep);S.extractReport.bounty={n:bo.n,done:dn,forms:bo.forms};if(dn){modRep("guildStanding",1);S.r19Forms=(S.r19Forms||0)+bo.forms}}
 S.msg=`${esc(n)}Returned from depth ${T.depth} (${esc(ct.name)}) with 📦 ${T.crates} crate${T.crates==1?"":"s"}, earning <b class="g">${earn}g</b>${objMet?" (quota met)":""}.${charterNote}`;
 sfx("coin");
 end(1);
}

function end(ok){
 const T0=S.trip;
 if(!ok&&T0&&!(S.extractReport&&!S.extractReport.done)){const al=S.crew.filter(w=>(T0.party||[]).includes(w.id)).length;S.extractReport={day:S.day,wipe:!al,failed:1,depth:T0.depth,ct:(T0.contract||{}).name||"",dep:T0.departed||0,alive:al,earn:0,dead:S.dead.slice(T0.deadStart==null?S.dead.length:T0.deadStart),xp:[],done:0};if(T0.insured&&S.extractReport.dead.length){const r=20*S.extractReport.dead.length;S.gold+=r;S.extractReport.ins=r}}
 S.trip=null;
 if(!ok&&S.crew&&S.crew.length){
  S.crew.forEach(w=>grantXp(w,2,"Survived a failed expedition day"));
 }
 const maint=dailyMaintenanceCost();
 S.gold=Math.max(0,S.gold-maint);
 S.sp=(S.sp||0)+maint;
 if(S.extractReport&&!S.extractReport.done)Object.assign(S.extractReport,{maint,gold:S.gold,debt:S.debt,done:1});
 S.day++;S.spent=0;
 tickProjectConstruction();
 if(gS()>=2&&S.day%3===0)S.r19Forms=(S.r19Forms||0)+1;
 if(S.charter){
  let extra="";
  if(S.season&&S.day>=S.season.end)extra+=resolveSeason();
  if(S.day%5===0){const d=pick(ABSURD_DUTIES);if(d.g<0){const l=Math.min(S.gold,-d.g);S.gold-=l}else{S.gold+=d.g;S.total+=d.g}if(d.p)addLegacy(d.p);extra+=" <i>Charter obligation: "+esc(d.t)+" ("+(d.g>0?"+":"")+d.g+"g)</i>"}
  if(extra)S.msg=(S.msg||"")+" "+extra;
 }
 computeStanding();
 S.screen=S.day>=S.due?"bank":"base";
 if(S.screen==="bank")sfx("bankWarn");
 render();
}

(function(){try{const saved=localStorage.getItem("rel_theme");if(saved==="light"||saved==="dark")document.documentElement.setAttribute("data-theme",saved)}catch(e){}})();
boot();
