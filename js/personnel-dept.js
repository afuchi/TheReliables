const PD_PERSONALITIES=[
{id:"steady",name:"Steady",desc:"Keeps a cool head. Recovers stress more easily on leave."},
{id:"ambitious",name:"Ambitious",desc:"Thrives on success. Gains extra morale from a successful preferred approach.",success:2},
{id:"gregarious",name:"Gregarious",desc:"Builds trust quickly with colleagues who share their working style.",bond:1},
{id:"reserved",name:"Reserved",desc:"Prefers familiar routines. Gains less morale from unfamiliar approaches.",avoid:1},
{id:"proud",name:"Proud",desc:"Takes failure personally. Holds a stronger grudge after being harmed."},
{id:"adaptable",name:"Adaptable",desc:"Adjusts readily. Dislikes no particular approach."}
];
const PD_MODES=[["f","Direct action"],["t","Negotiation"],["s","Stealth"]];
const PD_DUTIES={clinic:["Clinic attendant","Adds 2 HP and 1 stress recovery on leave."],quartermaster:["Quartermaster","Reduces daily maintenance by 1g."],trainer:["Training officer","Awards 2 XP to the lowest-level available worker on leave."],morale:["Welfare officer","Adds 1 stress recovery and 2 morale to everyone on leave."],archivist:["Records clerk","Files one extra Form R-19 every third day."]};
function pdNewProfile(){const p=pick(PD_PERSONALITIES),like=pick(PD_MODES)[0],avoid=pick(PD_MODES.filter(x=>x[0]!==like))[0];return {type:p.id,likes:like,avoids:p.id==="adaptable"?"":avoid[0],duty:pick(Object.keys(PD_DUTIES))}}
function pdProfile(w){return PD_PERSONALITIES.find(p=>p.id===(w.personality||{}).type)||PD_PERSONALITIES[0]}
function pdProfileText(w){const p=pdProfile(w),pr=w.personality||{},like=PD_MODES.find(x=>x[0]===pr.likes),avoid=PD_MODES.find(x=>x[0]===pr.avoids),duty=PD_DUTIES[pr.duty];return p.name+" · "+p.desc+" · prefers "+(like?like[1]:"any approach")+(avoid?" · dislikes "+avoid[1]:"")+" · "+(duty?"would favour "+duty[0].toLowerCase():"no HQ preference")}
function pdEnsure(){S.bonds=S.bonds||{};S.crew.forEach(w=>{if(w.morale==null)w.morale=70;if(w.assignment===undefined)w.assignment="";if(!w.personality)w.personality=pdNewProfile()})}
function pdChoiceReaction(P,c,success){if(!P||!c)return;P.forEach(w=>{const p=pdProfile(w),pr=w.personality||{},like=pr.likes===c.y,avoid=pr.avoids===c.y;let morale=0,stress=0;if(success){if(like){morale+=2+(p.success||0);stress-=1}else if(avoid){morale-=2+(p.avoid||0);stress+=1}}else{morale+=p.id==="proud"?-2:0;if(p.id==="steady")stress-=1}if(p.id==="adaptable"&&avoid)morale+=2;w.morale=Math.max(0,Math.min(100,(w.morale==null?70:w.morale)+morale));w.st=Math.max(0,Math.min(10,w.st+stress));if(morale||stress)pushBio(w,(success?"Reacted to a preferred approach. ":"Reacted to an unwanted approach. ")+(morale?"Morale "+(morale>0?"+":"")+morale+". ":"")+(stress?"Stress "+(stress>0?"+":"")+stress+".":""))})}
function pdReturnBondDelta(a,b){const same=a.personality?.likes&&a.personality.likes===b.personality?.likes;return 1+(same?1:0)+(pdProfile(a).bond&&pdProfile(b).bond?1:0)}
function pdMood(w){const m=w.morale==null?70:w.morale;return m>=80?"Content":m>=60?"Settled":m>=40?"Restless":m>=20?"Disgruntled":"At breaking point"}
function pdBond(a,b){return Number((S.bonds||{})[[a,b].sort((x,y)=>x-y).join("_")]||0)}
function pdBondAdjust(a,b,delta,reason){
 if(!a||!b||a.id===b.id)return 0;
 S.bonds=S.bonds||{};S.bondEvents=S.bondEvents||[];
 const key=[a.id,b.id].sort((x,y)=>x-y).join("_"),before=pdBond(a.id,b.id);
 const after=Math.max(-3,Math.min(5,before+delta));S.bonds[key]=after;
 if(after!==before){
  const ev={day:S.day,a:a.id,b:b.id,delta:after-before,reason};
  S.bondEvents.push(ev);if(S.bondEvents.length>40)S.bondEvents.shift();
  if(after<before||[1,3,5].includes(after)){pushBio(a,reason);pushBio(b,reason);}
 }
 return after;
}
function pdGrudge(hurt,source,reason){
 if(!hurt||!source||hurt.id===source.id)return "";
 const before=pdBond(hurt.id,source.id),after=pdBondAdjust(hurt,source,pdProfile(hurt).id==="proud"?-2:-1,reason);
 if(after<before)return `${hurt.name} holds ${source.name} responsible. Their relationship sours.`;
 return "";
}
function pdBondSupport(P,T){
 if(!P||P.length<2||T.bondLift)return "";
 let best=null;
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){
  const v=pdBond(P[i].id,P[j].id);if(v>=4&&(!best||v>best.v))best={a:P[i],b:P[j],v};
 }
 if(!best)return "";
 T.bondLift=1;
 const calm=w=>w.st=Math.max(0,w.st-1);
 calm(best.a);calm(best.b);
 pushBio(best.a,"Steadied by "+best.b.name+" during a difficult moment.");
 pushBio(best.b,"Helped "+best.a.name+" keep their nerve.");
 return `${best.a.name} and ${best.b.name} fall into step. Familiar teamwork steadies them both (−1 stress).`;
}
function pdAssign(id,duty){pdEnsure();const w=S.crew.find(x=>x.id===id);if(!w||S.trip||duty&&!PD_DUTIES[duty])return;if(duty&&S.crew.some(x=>x.id!==id&&x.assignment===duty)){S.msg="That post is already occupied.";render();return}w.assignment=duty||"";S.sel=(S.sel||[]).filter(x=>x!==id);pushBio(w,duty?"Assigned to Headquarters: "+PD_DUTIES[duty][0]+".":"Released from Headquarters duty.");S.msg=esc(w.name)+(duty?" appointed "+PD_DUTIES[duty][0]+".":" released for field duty.");sfx("paperClick");render()}
function pdRecover(id,kind){const w=S.crew.find(x=>x.id===id);if(!w||S.trip)return;const cost=kind==="injury"?14:6;if(S.gold<cost||kind==="injury"&&!(w.inj>0))return;S.gold-=cost;S.sp=(S.sp||0)+cost;if(kind==="injury"){w.inj=Math.max(0,w.inj-1);w.max++;w.hp=Math.min(w.max,w.hp+2);pushBio(w,"One lasting injury treated at the company clinic.");S.msg=esc(w.name)+" received injury treatment."}else{w.hp=Math.min(w.max,w.hp+4);w.st=Math.max(0,w.st-2);pushBio(w,"Received individual clinic treatment.");S.msg=esc(w.name)+" received individual treatment."}sfx("heal");render()}
function pdTrain(id){const w=S.crew.find(x=>x.id===id);if(!w||S.trip||(w.level||levelFromXp(w.xp||0))>=10||S.gold<8)return;S.gold-=8;S.sp=(S.sp||0)+8;grantXp(w,8,"Completed a paid training session");w.morale=Math.min(100,(w.morale||70)+2);S.msg=esc(w.name)+" completed training (+8 XP).";sfx("promotion");render()}
function pdMentor(i,id){const r=(S.retired||[])[i],w=S.crew.find(x=>x.id===id);if(!r||!w||S.trip||r.mentorDay===S.day||(w.level||levelFromXp(w.xp||0))>=10||S.gold<5)return;S.gold-=5;S.sp=(S.sp||0)+5;r.mentorDay=S.day;grantXp(w,6,"Mentored by retired "+r.role+" "+r.name);w.morale=Math.min(100,(w.morale||70)+3);S.msg=esc(r.name)+" mentored "+esc(w.name)+" (+6 XP).";sfx("promotion");render()}
function personnelDailyTick(){pdEnsure();const moraleOfficer=S.crew.some(w=>w.assignment==="morale");S.crew.forEach(w=>{const p=pdProfile(w),d=(w.st<=3&&w.hp>=w.max*.75?3:(w.st>=7||w.hp<w.max*.5?-3:0))+(moraleOfficer?2:0)+(p.id==="steady"?1:0)+(w.assignment&&w.personality?.duty===w.assignment?2:0)-(w.assignment&&w.personality?.duty!==w.assignment?1:0);w.morale=Math.max(0,Math.min(100,(w.morale==null?70:w.morale)+d))});const tr=S.crew.find(w=>w.assignment==="trainer");if(tr){const w=S.crew.filter(x=>!x.assignment&&(x.level||levelFromXp(x.xp||0))<10).sort((a,b)=>(a.level||levelFromXp(a.xp||0))-(b.level||levelFromXp(b.xp||0)))[0];if(w)grantXp(w,2,"Headquarters training")}const ar=S.crew.find(w=>w.assignment==="archivist");if(ar&&S.day%3===0)S.r19Forms=(S.r19Forms||0)+1}
function personnelDepartmentPanel(tab){pdEnsure();const crew=S.crew,ret=S.retired||[];const worker=w=>'<div class="pd-worker"><div class="pd-face">'+faceOf(w)+'</div><div><b>'+esc(w.name)+'</b><small>'+esc(w.role)+' · Lv.'+(w.level||levelFromXp(w.xp||0))+'</small><small class="pd-mood">'+pdMood(w)+' · '+w.morale+'/100</small></div></div>';
if(tab==="assign"){return '<p class="pd-intro">Each post has one place. Assigned employees remain at headquarters and cannot be deployed until released.</p><div class="pd-list">'+crew.map(w=>'<section class="pd-card">'+worker(w)+(w.assignment?'<p><b>'+esc(PD_DUTIES[w.assignment]?.[0]||w.assignment)+'</b></p><button class="b pd-action" data-action="personnel-assign" data-id="'+w.id+'" data-value="">Release to field roster</button>':'<div class="pd-actions">'+Object.keys(PD_DUTIES).map(k=>'<button class="b pd-action" data-action="personnel-assign" data-id="'+w.id+'" data-value="'+k+'" '+(crew.some(x=>x.assignment===k)?'disabled':'')+' >'+PD_DUTIES[k][0]+'</button>').join('')+'</div>')+'</section>').join('')+'</div><div class="pd-duty-notes">'+Object.keys(PD_DUTIES).map(k=>'<p><b>'+PD_DUTIES[k][0]+':</b> '+PD_DUTIES[k][1]+'</p>').join('')+'</div>'}
if(tab==="recovery"){return '<p class="pd-intro">Individual clinic treatment. General leave still restores the whole roster.</p><div class="pd-list">'+crew.map(w=>'<section class="pd-card">'+worker(w)+'<p class="pd-stats">HP '+w.hp+'/'+w.max+' · Stress '+w.st+'/10 · Injuries '+(w.inj||0)+'</p><div class="pd-actions"><button class="b pd-action" data-action="personnel-recover" data-id="'+w.id+'" data-value="basic" '+(S.gold<6||w.hp>=w.max&&w.st<=0?'disabled':'')+'>Clinic treatment · 6g <small>+4 HP, −2 stress</small></button><button class="b pd-action" data-action="personnel-recover" data-id="'+w.id+'" data-value="injury" '+(S.gold<14||!(w.inj>0)?'disabled':'')+'>Treat injury · 14g <small>Remove 1 injury, +1 max HP</small></button></div></section>').join('')+'</div>'}
if(tab==="training"){const train=crew.filter(w=>!w.assignment&&(w.level||levelFromXp(w.xp||0))<10);let h='<p class="pd-intro">Paid training grants 8 XP. Retired veterans can mentor one employee per day for 6 XP. Existing speciality unlocks remain at Levels 3 and 7.</p><div class="pd-list">'+train.map(w=>'<section class="pd-card">'+worker(w)+'<button class="b pd-action" data-action="personnel-train" data-id="'+w.id+'" '+(S.gold<8?'disabled':'')+'>Training session · 8g <small>+8 XP</small></button></section>').join('')+'</div>';if(ret.length)h+='<h3>Veteran mentors</h3><div class="pd-list">'+ret.map((r,i)=>'<section class="pd-card"><b>'+esc(r.name)+'</b><small>Retired '+esc(r.role)+' · Lv.'+r.level+'</small><div class="pd-actions">'+train.map(w=>'<button class="b pd-action" data-action="personnel-mentor" data-id="'+w.id+'" data-index="'+i+'" '+(S.gold<5||r.mentorDay===S.day?'disabled':'')+'>Mentor '+esc(w.name)+' · 5g <small>+6 XP</small></button>').join('')+'</div></section>').join('')+'</div>';return h}
if(tab==="relations"){const pairs=[];for(let i=0;i<crew.length;i++)for(let j=i+1;j<crew.length;j++)pairs.push({a:crew[i],b:crew[j],v:pdBond(crew[i].id,crew[j].id)});pairs.sort((a,b)=>b.v-a.v);return `<p class="pd-intro">Shared expeditions build trust. Stress slips and breakdowns can create lasting grudges. Personalities influence reactions to success, failure and one another.</p><div class="pd-list">${pairs.length?pairs.map(x=>{const label=x.v<=-2?"Grudge":x.v<0?"Bad blood":x.v>=5?"Trusted companions":x.v>=3?"Familiar faces":x.v>=1?"Recognise one another":"Barely acquainted";const last=(S.bondEvents||[]).filter(e=>e.a===x.a.id&&e.b===x.b.id||e.a===x.b.id&&e.b===x.a.id).slice(-1)[0];return `<section class="pd-card pd-pair"><b>${esc(x.a.name)} + ${esc(x.b.name)}</b><small>${label} · ${x.v}/5</small><div class="pd-bond"><i style="width:${Math.max(0,x.v)*20}%"></i></div>${last?`<small>Day ${last.day} · ${esc(last.reason)}</small>`:""}</section>`}).join(""):"<p>Not enough employees to establish relationships.</p>"}</div>`}
if(tab==="history"){return '<p class="pd-intro">Employment records, notable incidents, injuries and retirement status.</p><div class="pd-list">'+crew.map(w=>'<section class="pd-card">'+worker(w)+'<p class="pd-stats">'+(w.trips||0)+' expeditions · '+(w.earn||0)+'g · deepest '+(w.best||0)+' · '+(w.injuries||0)+' injuries</p>'+(w.bio||[]).slice(-4).reverse().map(x=>'<small class="pd-history">'+esc(x)+'</small>').join('')+(w.history||[]).slice(-3).reverse().map(x=>'<small>Day '+x.day+' · depth '+x.depth+' · '+x.crates+' crates · +'+x.earned+'g</small>').join('')+'</section>').join('')+'</div>'+(ret.length?'<h3>Retired staff</h3><div class="pd-list">'+ret.map(r=>'<section class="pd-card"><b>'+esc(r.name)+'</b><small>Retired '+esc(r.role)+' · Lv.'+r.level+' · '+(r.trips||0)+' expeditions</small><p>'+esc(r.benefitText||"Headquarters staff")+'</p></section>').join('')+'</div>':'<p>No retired employees yet. Retirement is available from Level 5 in their personnel file.</p>')}
return ""}