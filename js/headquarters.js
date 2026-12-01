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
   return `<div class="proj-card"><div class="proj-head"><div class="proj-body"><b>${esc(p.name)}</b><small>${esc(p.desc)}</small><small class="meta">${p.goldCost}g · ${esc(reqs)} · ${dayWord(p.buildDays)} to build</small></div><button class="b filebtn" data-action="build-project" data-value="${p.id}" ${done||!ok?"disabled":""}>${done?"Built":building?"Building · "+dayWord(act.daysLeft)+" left":busy?"Slot busy":"Commission"}</button></div></div>`;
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
   return `<div class="dlg-choice"><button class="b dlgopt" data-action="resolve-dialogue" data-index="${idx}" ${evInfo.affordable?"":"disabled"}><span>${esc(choiceLabel)}</span><small class="dlg-risk">Chance this goes wrong: ${Math.round(evInfo.risk*100)}%</small>${bits.length?`<small>${buttonResources(bits.join(" · "))}</small>`:""}</button></div>`;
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
  a.innerHTML=`<section class="intro"><div class="seal" aria-hidden="true"></div><h1>The Reliables</h1><p class="tag">A subsidiary of the Bank of Mild Threats</p><p class="introlead">The Bank has a straightforward proposition: descend into its cellars, recover the crates, and repay what you owe. The Bank considers the arrangement simple because it will not be doing any of the descending.</p><div class="introcopy"><p>Your company has been advanced <b class="g">350g</b> and given <b>eight days</b> to make good on the loan. The Bank assures you that the cellars contain valuable goods. It has declined to provide an inventory, a map, or an explanation that would survive cross-examination.</p><p>Begin with two workers, then hire and manage a larger crew. Choose up to three workers for each expedition, keep the lantern burning, and bring as many crates back as you can. Sell the salvage to meet the deadline. Injuries, stress, dwindling oil, and disagreements with the locals are classified as operational expenses. The Bank has specifically declined to classify them as its problem.</p><p><b>The assignment:</b> recover the Bank’s property, settle the debt, and avoid becoming another line in its ledger. There is no bonus for becoming a particularly legible line.</p></div><button class="b introstart" data-action="new-company">Start company</button></section>`;
  return;
 }
 if(S.over){
  if(S.over.pp==null){S.over.pp=Math.floor(S.deep/2)+(S.pres||0)*2+(S.over.t=="Debt paid"?5:0);if(S.over.t=="Debt paid"){A("free");if(!S.defs)A("fin")}if((S.sp||0)>S.total)A("nightmare");LIFE.pp=(LIFE.pp||0)+S.over.pp;svL()}
  a.innerHTML=`<div class="box"><h2>${esc(S.over.t)}</h2><p>${esc(S.over.m)}</p>${S.over.t=="Debt paid"?`<p>${esc(finalText())}</p>`:""}<p>Prestige earned: <b class="g">+${S.over.pp||0}</b></p><p><b>Final tally:</b> deepest descent ${S.deep}, ${S.total}g earned, ${S.dead.length} fallen.</p>${perks()}${S.over.t==="Debt paid"?`<button class="b" data-action="continue-collections"><b>Continue Collections</b><small>Keep the company running into the postgame.</small></button>`:""}<button class="b" data-action="new-company"><b>New enterprise</b><small>Start again from day 1.</small></button></div>${grave()}`;
  return;
 }
 if(S.screen=="bank"){
  const D=S.debt,f=Math.ceil(D*((S.pres||0)>=5?.05:(S.pres||0)>=2?.1:.2));
  a.innerHTML=`<div class="box"><h2>The deadline</h2><p>The Bank of Mild Threats has arrived. You owe <b class="d">${D}g</b> and hold <b class="g">${S.gold}g</b>.</p><div class="row"><button class="b" data-action="bank" data-value="pay" ${S.gold<D?"disabled":""}><b>Repay in full</b><small>${D}g${S.round>=6?". Settle the final account.":". Rank up: better item finds."}</small></button><button class="b" data-action="bank" data-value="ext" ${S.ext||S.gold<f?"disabled":""}><b>Extend the deadline</b><small>${f}g fee, +4 days, balance +10%, same rank${S.ext?" (already used)":""}.</small></button><button class="b" data-action="bank" data-value="def"><b>Default</b><small>Lose 60% of your gold, debt +25%, +6 days (${S.defs||0}/2 used).</small></button></div></div>`;
  return;
 }
 if(S.screen=="journal"){a.innerHTML=tabs()+charterOffice()+journal()+`<button class="b" style="margin:8px auto;min-width:240px" data-action="return-company"><b>Back to company</b></button>`+grave();return}
 if(S.screen=="rec"){S.screen="journal";if(S.dead.length)A("visit");a.innerHTML=tabs()+charterOffice()+journal()+grave();return}
 if(S.screen=="base"){
  ensureRep();
  const st=computeStanding(),maint=dailyMaintenanceCost();
  const n=S.crew.length,maxCrew=8+((S.projects&&S.projects.hq)?1:0),sk=S.sacks,lm=S.lamp;
  const totalTrips=(S.crew||[]).reduce((a,w)=>a+(w.trips||0),0)+(S.retired||[]).reduce((a,r)=>a+(r.trips||0),0);
  const availContracts=EXP_CONTRACTS.filter(c=>(!c.charter||S.charter)&&st.rank>=c.minStanding&&(S.rep.guildStanding||0)>=c.reqGuild&&!offLock(c));
  const pickedContract=availContracts.find(c=>c.id===S.selectedContract)||availContracts[0];
  if(pickedContract)S.selectedContract=pickedContract.id;
  a.innerHTML=tabs()+`<div class="ros"><h2>Your crew (pick up to 3 to send)</h2><div id="crew">${S.crew.map(w=>card(w,S.sel.includes(w.id)?"sel":"",`tog(${w.id})`,true)).join("")}</div><div class="contract-bar"><b>Expedition contract &amp; operation type</b><div class="contract-grid">${availContracts.map(c=>`<button class="b contract-opt ${S.selectedContract===c.id?"picked":""}" data-action="select-contract" data-value="${c.id}"><span>${esc(c.name)}</span><small>${esc(c.desc)}</small></button>`).join("")}</div></div></div><div class="ops"><h2>Spend wisely, or at all</h2>${S.contract?`<p class="tag">Continuing contract: ${esc(S.contract)}.</p>`:""}<h3 class="s">Crew condition</h3><div class="opsgrid">${S.crew.slice().sort((a,b)=>(isAvail(b)-isAvail(a))).map(opsCard).join("")}</div>${sat()}${dispatchPanel()}<h3 class="s">Company offices</h3><div class="row store-shortcuts"><button class="b shop-trigger" data-action="open-department" data-value="projects"><b>Major company projects</b><small>${MAJOR_PROJECTS.filter(p=>S.projects&&S.projects[p.id]).length}/${MAJOR_PROJECTS.length} built</small></button><button class="b shop-trigger" data-action="toggle-favours" ${S.items.length>=6?"disabled":""}><b>Staff favours</b><small>Request departmental equipment</small></button><button class="b shop-trigger guild-shortcut" data-action="open-department" data-value="guild"><b>Guild Hall</b><small>Dues, insurance, standing perks</small></button><button class="b shop-trigger" data-action="toggle-recruitment" ${n>=maxCrew?"disabled":""}><b>Recruitment office</b><small>Review applicants and hire (${n}/${maxCrew})</small></button></div>${shopHtml(n,maxCrew)}${oblHtml()}</div>
  </div>`;
  return;
 }

 const T=S.trip,P=party(),lf=Math.max(0,Math.min(1,T.oil/(8+2*S.lamp))),on=T.oil>0;
 const depthBand=T.depth>=10?"deep":T.depth>=5?"lower":"upper";
 const en=T.ev&&EN.test(T.ev.n)?(/rat|cultist|mannequin|choir|representatives/i.test(T.ev.n)?[520,560]:[540]).map(x=>foe(T.ev.n,x)).join(""):"";
 const walkers=P.map((w,i)=>`<div class="expedition-walker" style="--walker-i:${i}"><div class="expedition-walker-figure">${fig(w)}</div><span>${esc(w.name)}</span></div>`).join("");
 const sceneHtml=`<section class="expedition-scene ${T.ev?"has-encounter":""}" data-depth-band="${depthBand}" aria-label="The crew advancing through the underground cellars">
  <div class="expedition-scene-heading"><span>THE CELLARS</span><b>DESCENT · ${String(T.depth).padStart(2,"0")}</b><span class="expedition-oil">LANTERN <i>${oil1(T.oil)}</i></span></div>
  <div class="expedition-art">
   <svg class="expedition-cavern" viewBox="0 0 1000 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
     <linearGradient id="caveSky" x2="0" y2="1"><stop stop-color="#151d1b"/><stop offset=".58" stop-color="#29332b"/><stop offset="1" stop-color="#4a4937"/></linearGradient>
     <linearGradient id="caveFloor" x2="0" y2="1"><stop stop-color="#62543c"/><stop offset=".22" stop-color="#39382c"/><stop offset="1" stop-color="#171e1b"/></linearGradient>
     <linearGradient id="caveLight" x2="0" y2="1"><stop stop-color="#f0b65a" stop-opacity=".08"/><stop offset="1" stop-color="#f0b65a" stop-opacity="0"/></linearGradient>
     <radialGradient id="caveVignette"><stop offset=".42" stop-color="#080d0c" stop-opacity="0"/><stop offset="1" stop-color="#080d0c" stop-opacity=".78"/></radialGradient>
     <pattern id="caveGrain" width="46" height="38" patternUnits="userSpaceOnUse"><path d="M4 8l9-3m15 19 8-2M9 33l5-2" stroke="#b3a17a" stroke-opacity=".12" stroke-width="1"/><circle cx="34" cy="7" r="1" fill="#d2c49c" opacity=".12"/></pattern>
    </defs>
    <rect width="1000" height="340" fill="url(#caveSky)"/>
    <g class="cave-far"><path d="M0 0h1000v176l-62-23-54 25-74-35-71 34-88-46-70 44-87-33-83 41-84-30-82 32-76-24-69 27z" fill="#202a25"/>
     <path d="M0 88l58 24 31-52 37 75 58-26 36 42 57-68 38 68 65-48 38 53 60-80 42 78 67-47 34 48 52-67 42 58 54-41 47 43 47-61 54 68 48-40 54 30v-95z" fill="#30382d" opacity=".76"/>
     <g fill="#111a18" opacity=".68"><path d="M85 0h24l-8 78-8 30-7-31zM245 0h18l-7 54-6 28-7-29zM436 0h28l-8 72-7 22-7-24zM690 0h18l-4 60-8 30-8-28zM884 0h27l-8 66-8 23-8-28z"/></g>
    </g>
    <g class="cave-mid" fill="#3c4232" stroke="#202a23" stroke-width="5">
     <path d="M0 0h1000v34q-80-16-120 44l-35 88-38-79q-31-68-104-55-64 8-91 88l-31 63-35-71q-29-58-92-51-70 9-91 86l-25 57-34-72q-26-57-89-48-61 9-82 74L0 202z"/>
     <path d="M0 0h1000v22q-150 9-201 107l-28 67-29-77q-35-75-113-65-78 10-105 97l-20 53-30-75q-32-66-102-57-75 9-102 91l-25 60-31-72q-29-61-96-52-68 9-96 84L0 222z" fill="#2b342a" opacity=".65" stroke="none"/>
    </g>
    <g class="cave-ruins" fill="none" stroke="#74694b" stroke-width="8" opacity=".52">
     <path d="M115 235v-70q0-80 68-80t68 80v70M126 235v-68q0-67 57-67t57 67v68" />
     <path d="M690 222v-92q0-71 62-71t62 71v92M702 222v-91q0-57 50-57t50 57v91"/>
     <path d="M0 239h1000" stroke-width="3" opacity=".45"/>
    </g>
    <g class="cave-stalactites" fill="#111a17"><path d="M160 0h20l-5 36-6 20-5-21zM300 0h15l-4 29-5 17-5-18zM560 0h24l-6 39-6 18-6-20zM790 0h17l-5 35-4 13-4-15zM950 0h22l-5 34-6 19-5-20z"/></g>
    <path d="M0 236q105-24 202-6t190 0 196 8 205-7 207 6v103H0z" fill="url(#caveFloor)"/>
    <path d="M0 264q160-25 300-5t290 4 410-8" fill="none" stroke="#9a8151" stroke-opacity=".38" stroke-width="3"/>
    <g fill="#171f1b" stroke="#74694b" stroke-width="3"><path d="M0 286l46-32 28 11 19 35H0zM830 284l40-42 25 12 23 37zM930 291l30-26 40 14v27z"/><path d="M330 285l22-18 25 5 18 21zM610 293l28-20 25 4 18 20z"/></g>
    <g fill="#9b8759" opacity=".35"><path d="M70 282q55-13 110 0-48 7-110 0zM420 300q62-18 128 0-64 8-128 0zM740 276q52-14 102 0-50 7-102 0z"/></g>
    <g class="cave-props" stroke="#211f19" stroke-width="4" fill="#655238"><path d="M770 240v-48h72v48zM766 193h80l-8-10h-65zM777 204h58v28h-58z" /><path d="M790 204v28m15-28v28m15-28v28" stroke="#3b3021" stroke-width="3"/><path d="M90 251v-48h8v48m-15-43h22" fill="none" stroke="#5b5038" stroke-width="6"/></g>
    <g class="cave-water" fill="#9baf9a" opacity=".28"><path d="M220 306q35-9 71 0-36 8-71 0zM540 280q28-7 55 0-27 7-55 0zM895 312q24-6 48 0-24 6-48 0z"/></g>
    <rect width="1000" height="340" fill="url(#caveGrain)"/><rect width="1000" height="340" fill="url(#caveLight)"/><rect width="1000" height="340" fill="url(#caveVignette)"/>
   </svg>
   <div class="expedition-parallax expedition-parallax-back"></div><div class="expedition-haze"></div>
   <div class="expedition-walkers">${walkers}</div>
   <div class="expedition-lantern ${on?"lit":"unlit"}" style="--lamp-power:${lf}"><span></span></div>
   ${en?`<svg class="expedition-foe" viewBox="0 0 600 100" aria-hidden="true">${en}</svg>`:""}
   <div class="expedition-grain"></div>
  </div>
  <div class="expedition-scene-footer"><span>DEPTH ${T.depth}</span><div class="expedition-depth-track"><i style="width:${Math.max(3,Math.min(100,T.depth/maxD()*100))}%"></i></div><span>${Math.round(T.depth/maxD()*100)}% OF KNOWN DESCENT</span></div>
 </section>`;


 let body;
 if(T.cb){body=""}
 else if(T.dlg){body=renderDialogueBox(T,P)}
 else if(T.ev&&EN.test(T.ev.n)){body=encounterPanel(T,P)}
 else if(T.ev){body=`<div class="box"><h2>${esc(T.ev.n)}</h2>${T.ev.c.map((c,i)=>choiceBtn(c,i)).join("")}</div>`}
 else {body=`<div class="row expedition-actions"><button class="b" data-action="go-deeper" ${!P.length||T.oil<=0||T.depth>=maxD()||T.stopWorkDepth===T.depth?"disabled":""}><span>⬇️ ${T.stopWorkDepth===T.depth?"Stop-Work Order active":T.depth>=maxD()?"Depth limit reached":"Push deeper"}</span><small>Costs ${OIL}. Harder encounters.</small></button><button class="b" data-action="extract"><span>🗡️ Walk out</span><small><span class="risk-mark">🗡️</span> ${Math.round(amb(T)*100)}% ambush chance. Keep haul; ambush risks fight or retreat.</small></button><button class="b" data-action="steady-crew" ${(T.steady&&T.steady[T.depth])||T.oil<.5||!P.some(w=>w.st>=4)?"disabled":""}><span>🔏 Steady the crew · 0.5 ${OIL}</span><small>−2 stress (−3 with a medic or steady hand) for anyone at 4+. Once per depth.</small></button><button class="b" data-action="safe-extract" ${S.gold<xc(T)?"disabled":""}><span>Safe extraction · ${coinMark(xc(T))}</span><small>No ambush. Paid now.</small></button></div>`}

 const unease=P.filter(w=>w.st>=5).map(w=>`<small><b>${esc(w.name)}</b> (stress ${w.st}): ${w.st>=7?"may slip now. ":"getting uneasy. "}${esc(slipForecast(w))}</small>`).join("<br>");
 const hz=depthHazard(T.depth),qk=QUIRK[(T.contract||{}).id];
 const zinfo=`<p class="tag" style="margin:4px 0">Depth ${T.depth}${hz?" · hazard +"+Math.round(hz*100)+"% danger":""}${T.depth>=8?" · cargo draws ambushes":""}${qk?" · "+esc(qk.txt):""}</p>`;
 const nt=T.dlg?NPC_TEMPER[T.dlg.id]:null,reader=nt&&P.find(w=>w.role==="scout"||w.role==="auditor"||w.k==="sharp");
 const fieldRead=reader?`<p class="tag" style="margin:3px 0 7px"><b>Field note · ${esc(reader.name)}:</b> ${esc(nt.read)}</p>`:"";
 a.innerHTML=`<div class="opsgrid expedition-opsgrid">${P.map(opsCard).join("")}</div>`+zinfo+fieldRead+(unease?`<div class="field-warning"><b>Crew unease</b><br>${unease}</div>`:"")+sceneHtml+body;

 if(T.cb){
  const B=T.cb;
  const retLabel=B.home?"Flee":T.oil<=0?"Buy out":"Retreat";
  const retDesc=B.home?"Abandon a little of the haul (15%, halved with Quick Escape). Crew stays safe.":T.oil<=0?`Pay ${8*T.depth}g or drop half your crates`:retreatText(T);
  const intent=enemyIntent(B),enemyHp=Math.max(0,B.hp),hpPct=Math.max(0,Math.min(100,enemyHp/B.max*100));
  const fight=`<div class="fight-overlay" role="dialog" aria-modal="true" aria-label="Combat encounter"><section class="fight-window"><header><h2>${esc(B.n)}</h2><span>Tier ${B.t}: ${esc(TF[B.t-1])}</span></header><div class="fight-scroll"><div class="enemy-status"><div class="enemy-status-top"><span>ENEMY CONDITION</span><strong>${enemyHp} / ${B.max} HP · ${B.hp<=B.max*.25?"STAGGERING":B.hp<=B.max*.5?"BLOODIED":"STEADY"}</strong></div><div class="enemy-hp" role="progressbar" aria-label="Enemy health" aria-valuemin="0" aria-valuemax="${B.max}" aria-valuenow="${enemyHp}"><i style="width:${hpPct}%"></i></div></div>${stage(T)}<div class="fight-crew">${P.map(w=>`<div class="${w.hp<=0?"down":""}"><b>${esc(w.name)}</b><div class="bar" title="HP"><i style="width:${Math.max(0,w.hp)/w.max*100}%;background:var(--blood)"></i></div><div class="bar" title="Stress"><i style="width:${Math.min(100,w.st*10)}%;background:#8a6ab8"></i></div><small>🔏 ${Math.max(0,w.hp)}/${w.max} · stress ${w.st}/10</small></div>`).join("")}</div><div class="enemy-intent"><b>TELEGRAPH: ${esc(intent.kind)}</b><div>${esc(intent.detail)}</div></div><div class="fight-log">${B.log.slice(innerWidth<=600?-3:-6).map(l=>{const f=/^(It |The rest of the swarm|The chanting|The guardian|The blow|The lamp)/.test(l);return '<p class="lg '+(f?"foe":"crew")+'"><b>'+(f?"ENEMY":"CREW")+'</b> '+esc(l)+'</p>'}).join("")}</div><div class="fight-actions"><button class="b" data-action="fight" data-value="a:0"><span>🗡️ Attack</span><small>Deal 3–5 base damage plus crew bonuses. Advances the enemy turn.</small></button><button class="b guard-action" data-action="fight" data-value="g"><span>🛡️ Brace</span><small>Reduce the next direct hit by 2. No damage dealt.</small></button>${P.filter(w=>ABL[w.role]&&!B.used[w.id]).map(w=>`<button class="b" data-action="fight" data-value="b:${w.id}"><span>⚙️ ${esc(w.name)}: ${esc(ABL[w.role][0])}</span><small>${esc(ABD[w.role]||"Role action")}</small></button>`).join("")}<button class="b" data-action="fight" data-value="v" ${T.oil<=0?"disabled":""}><span>💨 Vanish</span><small>Smash lamp, pay ${coinMark(15)} and escape into darkness.</small></button><button class="b" data-action="fight" data-value="run"><span>↩️ ${esc(retLabel)}</span><small>${buttonResources(retDesc)}</small></button></div></div></section></div>`;
  a.insertAdjacentHTML("beforeend",fight);
 }
 P.forEach(w=>delete w.hurt);
}
const stUp=(w,n=1)=>{w.st=Math.max(0,Math.min(10,(w.st||0)+n))};
function tog(id){
 const w=S.crew.find(x=>x.id===id),i=S.sel.indexOf(id);
 if(i<0&&w&&clinicHas(w.id)){S.msg=`${esc(w.name)} is recovering at the Village Clinic and cannot be deployed.`;render();return}
 if(i<0&&w&&w.assignment){S.msg=`${esc(w.name)} is assigned to Headquarters and cannot be deployed. Release them in Personnel first.`;render();return}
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
 return `<button class="b up${m?" maxed":""}" data-action="buy" data-value="${k}" ${m||used||S.gold<c?"disabled":""}><b>${m?U.nm[U.max-1]:U.nm[lv]} <span class="lv">(${lv}/${U.max})</span></b><small>${buttonResources(desc)}${m?" Fully upgraded.":" Cost: "+c+"g."+(used?" One gear upgrade per day, resets tomorrow.":"")}</small></button>`;
}
function stBtn(id,title,desc,dis,fn){const action=fn==="rest()"?'data-action="rest-day"':`data-action="buy" data-value="${fn.startsWith("buy(")?fn.slice(5,-2):""}"`;return `<button class="b up" ${id?`id="${id}"`:""} ${action} ${dis?"disabled":""}><b>${title}</b><small>${buttonResources(desc)}</small></button>`}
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
 if(b&&S.day<b.until){const c=EXP_CONTRACTS.find(x=>x.id===b.id);h+=`<div class="box obl"><b>${esc(b.outfit)}</b> has locked <b>${esc(c?c.name:b.id)}</b> until Day ${b.until}.<br><button class="b filebtn" data-action="contest-rival" ${S.gold<25?"disabled":""}><b>Contest it · 25g</b><small>Rivals −1. Reopens the contract now.</small></button></div>`}
 h+='<div class="row">'+OBLS.map((o,i)=>`<button class="b" data-action="take-obligation" data-index="${i}" ${S.oblDay===S.day||!o.ok()?"disabled":""}><b>${esc(o.n)}</b><small>${buttonResources(o.d)}${S.oblDay===S.day?" One obligation per day.":""}</small></button>`).join("")+'</div>';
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
