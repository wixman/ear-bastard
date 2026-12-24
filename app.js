/* Ear Bastard: the sound, the screens and your progress. music.js holds the harmony, course.js the lessons. */
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], M=Music, C=Course;

/* ---------------- progress ---------------- */
const KEY="ear-bastard-v1", DAYGOAL=10;
const DEF={done:{},stats:{},box:{},days:{},tab:"today",names:"numbers",voicing:"auto",timed:false,walk:false,drums:true,bite:true,bpm:90,piano:"steinway"};
let S=(()=>{ try{ return {...DEF,...JSON.parse(localStorage.getItem(KEY)||"{}")}; }catch(e){ return {...DEF}; } })();
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} };
const dayKey=(t=new Date())=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
const dayNo=()=>{ const t=new Date(); return Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/864e5); };
const hit=t=>(S.days[dayKey(t)]||0)>=DAYGOAL;
function streak(){ let n=0; const t=new Date(); if(!hit(t)) t.setDate(t.getDate()-1); while(hit(t)){ n++; t.setDate(t.getDate()-1); } return n; }
/* Recent answers count for more: old ones fade as new ones come in. */
function record(kind,id,given){ const k=kind+":"+id, s=S.stats[k]=S.stats[k]||{n:0,ok:0,as:{}}, f=.93, ok=String(given)===String(id);
  s.n=s.n*f+1; s.ok=s.ok*f+(ok?1:0); for(const x in s.as) s.as[x]*=f; if(given&&!ok) s.as[given]=(s.as[given]||0)+1;
  S.days[dayKey()]=(S.days[dayKey()]||0)+1; save(); return ok; }
const rate=(kind,id)=>{ const s=S.stats[kind+":"+id]; return s&&s.n>=2.5?s.ok/s.n:null; };
const has=(l,st)=>!!(S.done[l.id]||{})[st], full=l=>C.stages(l).every(st=>has(l,st));
const nextLesson=()=>C.LESSONS.find(l=>!full(l)), nextStage=l=>C.stages(l).find(st=>!has(l,st))||"one";
function finish(l,st){ (S.done[l.id]=S.done[l.id]||{})[st]=1; if(st==="one") for(const id of l.pool){ const k=l.kind+":"+id; if(!S.box[k]) S.box[k]={b:0,due:dayNo()+1}; } save(); }
/* A sound is always asked among the choices of the latest lesson you've finished that has it. */
const homeOf=k=>{ const [kind,...r]=k.split(":"), id=r.join(":"); return C.LESSONS.filter(l=>l.kind===kind&&has(l,"one")&&l.pool.some(x=>String(x)===id)).pop(); };
const typed=(l,id)=>l.pool.find(x=>String(x)===id);
const items=ks=>ks.map(k=>{ const l=homeOf(k); return l&&{l,id:typed(l,k.slice(2))}; }).filter(Boolean);
const due=()=>Object.keys(S.box).filter(k=>S.box[k].due<=dayNo()&&homeOf(k)).sort((a,b)=>S.box[a].due-S.box[b].due);
const weak=()=>Object.keys(S.stats).filter(k=>homeOf(k)).map(k=>({k,r:rate(k[0],k.slice(2))})).filter(x=>x.r!==null&&x.r<.85).sort((a,b)=>a.r-b.r);

/* ---------------- sound ---------------- */
const PIANOS={ // [note, how many cents the recording is out by, so it can be corrected]
  steinway:{name:"Steinway",sub:"Warm, close-up grand",ks:[[44,-23],[46,11],[48,3],[50,1],[52,0],[54,-5],[56,-5],[58,-12],[60,-2],[62,-3],[64,-4],[66,-3],[68,-2],[70,-3],[72,-6],[74,-1],[76,2],[78,-2],[80,-3],[82,2],[84,3],[86,2]]},
  yamaha:{name:"Yamaha",sub:"Clear, open concert grand",ks:[[45,-6],[48,-15],[51,-2],[54,-5],[57,1],[60,-1],[63,2],[66,-3],[69,0],[72,5],[75,3],[78,5],[81,8],[84,8]]},
  upright:{name:"Upright",sub:"Living-room piano, homely",ks:[[45,-18],[48,-7],[51,-13],[54,-14],[57,-5],[60,-1],[63,-3],[66,-1],[69,-6],[72,-4],[75,5],[78,1],[81,1],[84,-4]]},
  wurlitzer:{name:"Wurlitzer",sub:"Electric, soulful",ks:[[45,2],[51,10],[56,11],[61,1],[66,-2],[71,5],[73,0],[79,9],[85,0]]} };
const BASS=[24,27,31,34,38,41,45,48,52,55,57];
const PGAIN=1.6;
const Snd={ ac:null, bufs:{}, live:new Set(), jobs:{},
  ctx(){ if(!this.ac){ this.ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:"interactive"}); this.wire();
      try{ if(navigator.audioSession) navigator.audioSession.type="playback"; }catch(e){} } // plays even with the iPhone's silent switch on
    if(this.ac.state!=="running") this.ac.resume(); return this.ac; },
  wire(){ const c=this.ac, comp=c.createDynamicsCompressor(); comp.threshold.value=-12; comp.ratio.value=3; const out=c.createGain(); out.gain.value=.68; comp.connect(out).connect(c.destination);
    const bus=v=>{ const g=c.createGain(); g.gain.value=v; g.connect(comp); return g; };
    this.piano=bus(.42); this.kit=bus(.16);
    const n=Math.floor(c.sampleRate*1.3), ir=c.createBuffer(2,n,c.sampleRate); for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.5); }
    const rev=c.createConvolver(), wet=bus(.14); rev.buffer=ir; this.piano.connect(rev); this.kit.connect(rev); rev.connect(wet);
    // bass: clean, plus a driven copy without the lows, so phone speakers can carry the line
    this.bass=bus(.85); this.bite=c.createGain(); const sh=c.createWaveShaper(), hp=c.createBiquadFilter(), lp=c.createBiquadFilter(), g=bus(.3);
    sh.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*5)); hp.type="highpass"; hp.frequency.value=170; lp.type="lowpass"; lp.frequency.value=1500;
    this.bass.connect(this.bite); this.bite.connect(sh).connect(hp).connect(lp).connect(g); this.mix(); },
  mix(){ if(this.bite) this.bite.gain.value=S.bite?1:0; },
  /* One job per file, so switching pianos only fetches what's new; a failed file can be tried again. */
  get(f){ const c=this.ctx(); return this.jobs[f]=this.jobs[f]||(async()=>{ const r=await fetch(`./audio/${f}.mp3`); if(!r.ok) throw new Error(f); const ab=await r.arrayBuffer();
      const b=await new Promise((ok,no)=>{ const p=c.decodeAudioData(ab,ok,no); if(p&&p.catch) p.catch(no); });
      // find the attack (decoders add a little silence); the pianos are already matched for level, the rest are evened out here
      const d=b.getChannelData(0), pre=/^[a-z]+/.exec(f)[0] in PIANOS; let pk=0; for(let i=0;i<d.length;i++) pk=Math.max(pk,Math.abs(d[i])); let i=0; while(i<d.length&&Math.abs(d[i])<pk*.04) i++;
      this.bufs[f]={b,off:Math.max(0,i/b.sampleRate-.004),g:pre?PGAIN:.8/(pk||1)}; })().catch(e=>{ delete this.jobs[f]; throw e; }); },
  async load(){ const p=PIANOS[S.piano]?S.piano:(S.piano="steinway"); await Promise.all([...PIANOS[p].ks.map(k=>p+k[0]),...BASS.map(m=>"bass"+m),"ride1","ride2","ride3","ride4","hh1","hh2"].map(f=>this.get(f))); this.now=p; },
  hit(f,bus,t,dur,vel,rate=1,rel=.09){ const c=this.ac, x=this.bufs[f]; if(!x) return; const s=c.createBufferSource(), g=c.createGain(); s.buffer=x.b; s.playbackRate.value=rate;
    g.gain.setValueAtTime(vel*x.g,t); g.gain.setValueAtTime(vel*x.g,t+dur); g.gain.setTargetAtTime(0,t+dur,rel); s.connect(g).connect(bus); s.start(t,x.off); s.stop(t+dur+rel*7);
    const rec={s,g}; this.live.add(rec); s.onended=()=>this.live.delete(rec); },
  near:(list,m)=>list.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a),
  note(m,t,d,v){ const p=PIANOS[this.now], [k,c]=p.ks.reduce((a,b)=>Math.abs(b[0]-m)<Math.abs(a[0]-m)?b:a); this.hit(this.now+k,this.piano,t,d,v,2**((m-k-c/100)/12),.12); },
  low(m,t,d,v){ const k=this.near(BASS,m); this.hit("bass"+k,this.bass,t,d,v,2**((m-k)/12),.05); },
  event(e,t0,spb,drums){ const t=t0+e.b*spb;
    if(e.k==="piano") e.ns.forEach((m,i)=>this.note(m,t+i*.006,e.d*spb,e.v)); else if(e.k==="bass") this.low(e.m,t,e.d*spb,e.v);
    else if(drums) this.hit(e.k+(1+Math.floor(Math.random()*(e.k==="ride"?4:2))),this.kit,t,1.6,e.v); },
  stop(){ if(!this.ac) return; const t=this.ac.currentTime; for(const r of this.live){ try{ r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(0,t,.03); r.s.stop(t+.25); }catch(e){} } this.live.clear(); }
};
/* Play a list of events, time in beats. */
let raf=0;
function run(ev,total,spb,{onbeat,onend,drums=false}={}){ const c=Snd.ctx(); Snd.stop(); cancelAnimationFrame(raf); const t0=c.currentTime+.1; let q0=-1;
  for(const e of ev) Snd.event(e,t0,spb,drums);
  const loop=()=>{ const t=c.currentTime-t0; if(t>=total*spb){ onend&&onend(); return; } const q=Math.floor(t/spb); if(t>=0&&q!==q0){ q0=q; onbeat&&onbeat(q); } raf=requestAnimationFrame(loop); };
  raf=requestAnimationFrame(loop); }
function silence(){ cancelAnimationFrame(raf); Snd.stop(); beatDots(-1); }
document.addEventListener("visibilitychange",()=>{ if(document.hidden){ if(R&&R.playing) halt(); else silence(); } });
async function ready(){ try{ await Snd.load(); return true; }catch(e){ return false; } }
const NOLOAD="The sounds didn't load. Check your connection, then tap play.";

/* ---------------- what things sound like ---------------- */
const voiced=l=>S.voicing==="auto"?(l.plain?"plain":"jazz"):S.voicing;
const homeId=key=>key.minor?"i":"I";
const shift=(ev,b)=>ev.map(e=>({...e,b:e.b+b}));
/* one held chord: bass and piano */
const held=(id,key,style,b,d,part)=>{ const o=[]; if(part!=="piano") o.push({k:"bass",m:M.bassRoot(id,key),b,d:Math.min(d,3.9),v:1}); if(part!=="bass") o.push({k:"piano",ns:M.voicing(id,key,style),b,d,v:.62}); return o; };
const tonic=key=>{ const p=M.pcOf(key.n); return p>6?48+p:60+p; }, STEPS=[0,2,4,5,7,9,11];
const one=(m,b,d,v=.8)=>({k:"piano",ns:[m],b,d,v});
/* a chord colour on its own, from any root */
function colour(q,root,b,d){ const iv={maj7:[0,4,7,11],m7:[0,3,7,10],"7":[0,4,7,10],m7b5:[0,3,6,10],dim7:[0,3,6,9]}[q]; return [{k:"bass",m:root-12>43?root-24:root-12,b,d:Math.min(d,3.9),v:.9},{k:"piano",ns:iv.map(x=>x+root),b,d,v:.62}]; }
/* Ways to hear a sound: full = as asked, short = without the long set-up, and the teaching versions. */
function sound(l,id,key,how,other){ const spb=.5, p=[];
  if(l.kind==="s"){ const t=tonic(key), n=STEPS[id-1]+t;
    const cad=[...held("I",key,"plain",0,1.8),...held("V",key,"plain",2,1.8),...held("I",key,"plain",4,2.4)], h=held("I",key,"plain",0,1.9);
    if(how==="full") return [[...cad,one(n,7,3)],10,spb];
    if(how==="short") return [[...h,one(n,3,3)],6,spb];
    if(how==="bare") return [[one(t,0,1.8),one(n,2,3)],5,spb]; // home note, then the note
    if(how==="walk"){ const path=id<=4?Array.from({length:id},(_,i)=>STEPS[id-1-i]):[...STEPS.slice(id-1),12]; path.forEach((x,i)=>p.push(one(t+x,i,i===path.length-1?2.5:.95,i===0||i===path.length-1?.85:.55))); return [p,path.length+2,.42]; }
    if(how==="vs") return [[...h,one(n,3,1.9),one(STEPS[other-1]+t,5,2.5)],8,spb]; }
  if(l.kind==="c"){ const r=key;
    if(how==="walk"){ const c=colour(id,r,0,1)[1].ns; c.forEach((m,i)=>p.push(one(m,i,5-i,.7))); p.push(...colour(id,r,5,3)); return [p,8,.45]; }
    if(how==="vs") return [[...colour(id,r,0,2.8),...colour(other,r,3,3)],6,spb];
    return [colour(id,r,0,4),4,.6]; }
  const st=voiced(l), s=60/Math.max(S.bpm,80), h=homeId(key);
  if(how==="bass") return [[...held(h,key,st,0,2.8,"bass"),...held(id,key,st,3,3,"bass")],6,s];
  if(how==="walk") return [[...held(h,key,st,0,2.8,"bass"),...held(id,key,st,3,2.8,"bass"),...held(h,key,st,6,2.8),...held(id,key,st,9,3)],12,s*.85];
  if(how==="vs") return [[...held(h,key,st,0,2.8),...held(id,key,st,3,2.8),...held(h,key,st,6,2.8),...held(other,key,st,9,3)],12,s];
  if(how==="short") return [[...held(h,key,st,0,1.9),...held(id,key,st,2,3)],5,s];
  return [[...held(h,key,st,0,2.8),...held(id,key,st,3,3.5)],6.5,s]; }
const hear=(l,id,key,how,other,o)=>{ const [ev,t,spb]=sound(l,id,key,how,other); run(ev,t,spb,o); };
let lastKey="";
function randKey(l){ if(l.kind==="c"){ let r; do r=52+Math.floor(Math.random()*12); while(r===lastKey); return lastKey=r; }
  const ks=(l.minor?M.MINOR:M.MAJOR).filter(k=>k!==lastKey); lastKey=ks[Math.floor(Math.random()*ks.length)]; return {n:lastKey,minor:!!l.minor}; }

/* ---------------- moving around ---------------- */
let G=null, Q=null, R=null; // meeting, one at a time, four bars
function show(id){ silence(); for(const s of ["home","meet","one","bars"]) $("#"+s).hidden=s!==id; $("#tabs").hidden=id!=="home"; document.body.classList.toggle("in",id!=="home"); $("#scrim").hidden=true; scrollTo(0,0); }
function goHome(){ G=Q=R=null; show("home"); render(); }
$$("[data-quit]").forEach(b=>b.onclick=goHome);
$("#tabs").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; S.tab=b.dataset.t; save(); render(); scrollTo(0,0); };
function sheet(html){ $("#sheet").innerHTML=html; $("#scrim").hidden=false; $("#sheet").scrollTop=0; }
$("#scrim").onclick=e=>{ if(e.target.id==="scrim"&&!$("#home").hidden){ silence(); $("#scrim").hidden=true; render(); } };
const act=(sel,fn)=>{ const b=$("#sheet "+sel); if(b) b.onclick=fn; };
const STG={meet:["MEET IT","What it is, how it sounds, what to listen for"],one:["PRACTISE IT","One at a time, with hints"],bars:["USE IT","Four bars with the band"]};
function go(l,st){ Snd.ctx(); if(st==="meet") startMeet(l); else if(st==="one") startOne({l}); else startBars(l); }

let open=null;
function render(){ const nx=nextLesson();
  $$("#tabs button").forEach(b=>{ const on=b.dataset.t===S.tab; b.classList.toggle("on",on); b.setAttribute("aria-current",on?"page":"false"); });
  for(const t of ["road","today","rec"]) $("#tab-"+t).hidden=S.tab!==t;
  if(open===null) open=nx?nx.u:0;
  $("#road").innerHTML=C.UNITS.map((u,i)=>`<div class="unit"><button class="uh" data-u="${i}" aria-expanded="${open===i}"><span>${u.name}</span><small>${u.lessons.filter(full).length} / ${u.lessons.length} ${open===i?"▲":"▼"}</small></button>${open!==i?"":`<p>${u.blurb}</p>`+u.lessons.map(l=>`<button class="les ${full(l)?"full":l===nx?"next":""}" data-l="${l.i}"><span class="n">${full(l)?"✓":l.i+1}</span><span class="nm">${l.name}<small>${l.news.map(id=>C.info(l.kind,id).r).join(", ")}</small></span><span class="dots" aria-label="${C.stages(l).filter(s=>has(l,s)).length} of ${C.stages(l).length} steps done">${C.stages(l).map(s=>`<i class="${has(l,s)?"on":""}"></i>`).join("")}</span></button>`).join("")}</div>`).join("");
  renderToday(nx); renderRecords(); }
$("#road").onclick=e=>{ const u=e.target.closest(".uh"), l=e.target.closest(".les"); if(u){ open=open===+u.dataset.u?-1:+u.dataset.u; render(); } else if(l) lessonSheet(C.LESSONS[+l.dataset.l]); };
function renderToday(nx){ const n=S.days[dayKey()]||0, d=due(), w=weak(), t=new Date(), st=streak(), days=[...Array(7)].map((_,i)=>{ const x=new Date(t); x.setDate(t.getDate()-6+i); return x; });
  const stg=nx&&nextStage(nx), first=nx&&nx.i===0&&stg==="meet";
  $("#today").innerHTML=(d.length?`<div class="card hero"><span class="lbl">KEEP IT</span><h2>${d.length} sound${d.length>1?"s":""} to refresh</h2><p>Ones you've learned that are due back before they fade.</p><button class="go amber" id="tRev">REVIEW</button></div>`:"")
   +(nx?`<div class="card ${d.length?"":"hero"}"><span class="lbl">${first?"START HERE":"NEXT UP"} · LESSON ${nx.i+1} OF ${C.LESSONS.length}</span><h2>${nx.name}</h2><p>${first?nx.intro:STG[stg][1]+"."}</p><button class="go" id="tGo">${STG[stg][0]}</button></div>`:`<div class="card"><span class="lbl">COURSE COMPLETE</span><h2>You've heard it all</h2><p>Keep the reviews going, and play four-bar rounds from any lesson on the roadmap.</p></div>`)
   +(w.length&&!d.length?`<div class="card"><span class="lbl">WEAK SPOTS</span><p style="margin-top:8px">${w.slice(0,3).map(x=>C.info(x.k[0],x.k.slice(2)).r).join(", ")} could use some work.</p><button class="ghost" id="tWeak" style="margin-top:14px">WORK ON THEM</button></div>`:"")
   +`<div class="card"><span class="lbl">${st?`${st}-DAY STREAK`:"THIS WEEK"}</span><div class="week">${days.map((x,i)=>`<span class="${i===6?"t":""}"><i class="${hit(x)?"on":""}"></i>${"SMTWTFS"[x.getDay()]}</span>`).join("")}</div><p style="margin-top:12px">${n>=DAYGOAL?`${n} answers today. That's a day on the streak.`:`${n} of ${DAYGOAL} answers today to light it up.`}</p></div>`;
  if(d.length) $("#tRev").onclick=()=>{ Snd.ctx(); startOne({queue:items(d.slice(0,12)),review:true}); };
  if(nx) $("#tGo").onclick=()=>go(nx,stg);
  if($("#tWeak")) $("#tWeak").onclick=()=>{ Snd.ctx(); const ks=w.slice(0,3).map(x=>x.k); startOne({queue:items([...ks,...ks,...ks]).sort(()=>Math.random()-.5)}); }; }
function renderRecords(){ const ks=Object.keys(S.stats), total=Object.values(S.days).reduce((a,b)=>a+b,0);
  const grp=[["s","SCALE STEPS"],["c","CHORD COLOURS"],["h","CHORDS IN A KEY"]].map(([k,name])=>{ const rows=ks.filter(x=>x[0]===k&&rate(k,x.slice(2))!==null).map(x=>({id:x.slice(2),r:rate(k,x.slice(2)),as:Object.entries(S.stats[x].as).sort((a,b)=>b[1]-a[1])[0]})).sort((a,b)=>a.r-b.r); if(!rows.length) return "";
    const w=rows.find(x=>x.r<.85&&x.as&&x.as[1]>.5);
    return `<div class="card"><span class="lbl">${name}</span>${rows.map(x=>`<div class="ear ${x.r<.85?"weak":""}"><span>${C.info(k,x.id).r}</span><div class="bar"><i style="width:${Math.round(x.r*100)}%"></i></div><span>${Math.round(x.r*100)}%</span></div>`).join("")}${w?`<p class="mix">You often hear ${C.info(k,w.id).r} as ${C.info(k,w.as[0]).r}.</p>`:""}</div>`; }).join("");
  $("#records").innerHTML=`<div class="trio"><div><b>${streak()}</b><small>DAY STREAK</small></div><div><b>${C.LESSONS.filter(full).length}/${C.LESSONS.length}</b><small>LESSONS</small></div><div><b>${total}</b><small>ANSWERS</small></div></div>`+(grp||`<div class="card"><span class="lbl">YOUR EARS</span><p style="margin-top:8px">After a few answers, this shows how well you hear each sound and what you mix it up with.</p></div>`); }
function lessonSheet(l){ const nx=nextStage(l), known=has(l,"one");
  sheet(`<span class="lbl">LESSON ${l.i+1}</span><h2>${l.name}</h2><p>${l.intro}</p><div style="height:8px"></div>${C.stages(l).map((s,i)=>`<button class="stg ${has(l,s)?"done":s===nx?"next":""}" data-s="${s}"><span class="n">${has(l,s)?"✓":i+1}</span><span><b>${STG[s][0]}</b><small>${STG[s][1]}</small></span></button>`).join("")}<div class="${known?"":"rowb"}" style="margin-top:14px"><button class="ghost" id="shX">CLOSE</button>${known?"":`<button class="ghost" id="shT">I KNOW THIS. TEST ME</button>`}</div>`);
  $$("#sheet .stg").forEach(b=>b.onclick=()=>go(l,b.dataset.s)); act("#shX",()=>{ $("#scrim").hidden=true; }); act("#shT",()=>{ Snd.ctx(); startOne({l,test:true}); }); }

/* ---------------- 1. meet it ---------------- */
function startMeet(l){ G={l,key:randKey(l),i:0,cards:[{t:"intro"},...l.news.map(id=>({t:"new",id})),{t:"tip"}]}; show("meet"); drawMeet(); ready(); }
const VERB={s:["▶ HEAR IT","▶ WALK IT HOME"],c:["▶ HEAR IT","▶ NOTE BY NOTE"],h:["▶ HEAR IT AFTER HOME","▶ BASS FIRST"]};
function drawMeet(){ const {l,i,cards,key}=G, c=cards[i]; silence(); $("#mTitle").textContent=l.name; $("#mNo").textContent=`${i+1}/${cards.length}`; $("#mLine").style.width=(i+1)/cards.length*100+"%";
  const body=$("#mBody"), bt=$("#mBtns"), known=l.pool.filter(x=>!l.news.includes(x));
  if(c.t==="intro"){ body.innerHTML=`<span class="lbl">LESSON ${l.i+1}</span><div class="sym word">${l.name}</div><p class="say">${l.intro}</p>`; bt.innerHTML=known.length?`<p class="center" style="color:var(--muted);font-size:13px">Warm up: the sounds you know</p><div class="cmp" style="flex-wrap:wrap;margin:0 0 4px">${known.map(id=>`<button class="hear y" data-id="${id}" data-how="full">▶ ${C.info(l.kind,id).r}</button>`).join("")}</div>`:""; }
  else if(c.t==="new"){ const x=C.info(l.kind,c.id), o=l.vs[c.id], sub=l.kind==="h"?`${M.chordName(c.id,key)} in ${M.keyName(key)}`:l.kind==="s"?`“${x.sub}”, in ${M.keyName(key)}`:x.sub;
    body.innerHTML=`<span class="lbl">NEW SOUND</span><div class="sym ${x.r.length>5?"word":""}">${x.r}</div><p style="color:var(--muted);font-weight:700">${sub}</p><p class="say">${x.why}</p>`;
    bt.innerHTML=`<button class="again" data-id="${c.id}" data-how="full">${VERB[l.kind][0]}</button><div class="two"><button class="ghost" data-id="${c.id}" data-how="walk">${VERB[l.kind][1]}</button><button class="ghost" data-id="${c.id}" data-how="vs" data-o="${o}">▶ THEN ${C.info(l.kind,o).r}</button></div>`; }
  else { body.innerHTML=`<span class="lbl">BEFORE YOU START</span><p class="say">Listen to each one again until you can tell them apart. There's no rush.</p><div class="tipbox">${l.tip}</div>`; bt.innerHTML=`<div class="cmp" style="flex-wrap:wrap;margin:0 0 4px">${l.pool.map(id=>`<button class="hear ${l.news.includes(id)?"":"y"}" data-id="${id}" data-how="full">▶ ${C.info(l.kind,id).r}</button>`).join("")}</div>`; }
  $("#mNext").textContent=i===cards.length-1?"PRACTISE IT":"NEXT"; $("#mBody").scrollTop=0; }
$("#mBtns").onclick=async e=>{ const b=e.target.closest("[data-how]"); if(!b||!G) return; const g=G; Snd.ctx(); if(!await ready()){ const s=$("#mBody .say"); if(s) s.textContent=NOLOAD; return; } if(G!==g) return;
  const id=typed(g.l,b.dataset.id), o=b.dataset.o&&typed(g.l,b.dataset.o); hear(g.l,id,g.key,b.dataset.how,o); };
$("#mNext").onclick=()=>{ if(G.i<G.cards.length-1){ G.i++; drawMeet(); } else { const l=G.l; finish(l,"meet"); G=null; startOne({l}); } };

/* ---------------- 2. practise it: one sound at a time ---------------- */
function startOne(o){ const l=o.l; Q={...o,hist:[],n:0,right:0,meter:0,wrong:0,goal:o.test?10:o.queue?o.queue.length:l.pool.length>=5?10:8,again:null,wait:0,key:null,todo:o.queue?[...o.queue]:null,seen:new Set()}; if(o.queue&&!o.queue.length){ goHome(); return; } show("one"); ask(); }
function cols(p,n){ p.style.setProperty("--cols",n>6?3:2); p.style.setProperty("--padh",n>6?"54px":"59px"); }
function ask(){ clearTimeout(Q.timer); let l=Q.l, id;
  if(Q.todo){ const t=Q.todo[0]; l=t.l; id=t.id; } else { if(Q.wait>0) Q.wait--; id=C.choose(l.pool,x=>rate(l.kind,x),Q.hist,Q.wait===0?Q.again:null); if(id===Q.again) Q.again=null; }
  const same=Q.cur&&Q.cur.l===l&&l.kind!=="c"&&!Q.test&&!Q.todo&&Q.meter<Q.goal/2; // the key stays put until you've found your feet
  Q.key=same?Q.key:randKey(l); Q.cur={l,id,hint:false,given:null,how:same&&Q.n%4?"short":"full"}; Q.hist.push(id); Q.n++;
  $("#oTitle").textContent=Q.test?"TEST":Q.review?"REVIEW":Q.todo?"WEAK SPOTS":l.name; meter();
  $("#oAsk").textContent=l.kind==="s"?"WHICH STEP IS THE LAST NOTE?":l.kind==="c"?"WHAT KIND OF CHORD IS IT?":"WHAT'S THE SECOND CHORD?";
  $("#oHint").hidden=!!Q.test; $("#oHint").textContent={s:"Hint: walk it home",c:"Hint: note by note",h:"Hint: bass first"}[l.kind];
  $("#oFb").innerHTML=l.kind==="c"?"":`In ${M.keyName(Q.key)}`; $("#oNext").hidden=true;
  const p=$("#oPads"); cols(p,l.pool.length); p.hidden=false; p.classList.remove("idle"); const names=l.kind==="h"&&S.names==="names";
  p.innerHTML=l.pool.map(x=>{ const f=C.info(l.kind,x); return `<button class="pad" data-id="${x}">${names?M.chordName(x,Q.key):f.r}${f.sub?`<small>${f.sub}</small>`:""}</button>`; }).join("");
  playQ(Q.cur.how); }
async function playQ(how,other){ const q=Q, c=q.cur; Snd.ctx(); if(!Snd.isReady) $("#oFb").textContent="Loading the piano…"; const ok=await ready(); if(Q!==q||q.cur!==c) return;
  if(!ok){ $("#oFb").textContent=NOLOAD; return; } if(!Snd.isReady){ Snd.isReady=true; $("#oFb").innerHTML=c.l.kind==="c"?"":`In ${M.keyName(q.key)}`; } hear(c.l,other??c.id,q.key,how); }
function meter(){ const v=Q.test?Q.n-1:Q.todo?Q.goal-Q.todo.length:Q.meter; $("#oNo").textContent=`${v}/${Q.goal}`; $("#oLine").style.width=v/Q.goal*100+"%"; }
$("#oPlay").onclick=()=>Q&&playQ("full");
$("#oHint").onclick=()=>{ if(!Q) return; if(!Q.cur.given&&!Q.cur.hint){ Q.cur.hint=true; if(!Q.todo) $("#oFb").textContent="Hinted answers don't fill the bar, but they do train your ear."; } playQ("walk"); };
$("#oPads").onclick=e=>{ const b=e.target.closest(".pad"), c=Q&&Q.cur; if(!b||!c||c.given!==null||!Snd.isReady) return; const l=c.l, id=c.id, given=typed(l,b.dataset.id), k=l.kind+":"+id; c.given=given;
  const ok=given===id; if(!c.hint||!ok) record(l.kind,id,given); else { S.days[dayKey()]=(S.days[dayKey()]||0)+1; save(); } if(ok) Q.right++;
  if(Q.review&&!Q.seen.has(k)){ Q.seen.add(k); S.box[k]=C.later(S.box[k],ok&&!c.hint,dayNo()); save(); }
  if(Q.todo){ const t=Q.todo.shift(); if(!ok) Q.todo.splice(Math.min(3,Q.todo.length),0,t); } // a miss comes round again
  else if(!Q.test){ if(ok&&!c.hint) Q.meter++; else if(!ok){ Q.meter=Math.max(0,Q.meter-1); Q.again=id; Q.wait=2; } }
  if(Q.test&&!ok) Q.wrong++;
  $("#oPads").classList.add("idle"); $$("#oPads .pad").forEach(x=>{ if(x.dataset.id===String(id)) x.classList.add("ok"); else if(x===b) x.classList.add("no"); });
  if(!Q.test) meter(); const f=C.info(l.kind,id), over=Q.test?Q.n>=Q.goal||Q.wrong>1:Q.todo?!Q.todo.length:Q.meter>=Q.goal, nm=l.kind==="h"?` <span style="color:var(--muted)">${M.chordName(id,Q.key)}</span>`:"";
  const next=()=>{ if(!Q||Q.cur!==c) return; over?endOne():ask(); };
  if(ok){ $("#oFb").innerHTML=`<b class="big good">✓ ${f.r}${nm}</b>`; let w=900; if(l.kind==="s"&&!Q.test){ hear(l,id,Q.key,"walk"); w=((id<=4?id:9-id)+1)*420+350; } Q.timer=setTimeout(next,w); }
  else { silence(); const g=C.info(l.kind,given); $("#oFb").innerHTML=`<b class="big bad">That was ${f.r}${nm}</b>${f.why}<div class="cmp"><button class="hear y" data-w="${given}">▶ ${g.r}</button><button class="hear" data-w="${id}">▶ ${f.r}</button></div>`; $("#oPads").hidden=true; $("#oNext").hidden=false; $("#oNext").onclick=next; } };
$("#oFb").onclick=e=>{ const b=e.target.closest("[data-w]"); if(b&&Q) playQ("short",typed(Q.cur.l,b.dataset.w)); };
function endOne(){ const q=Q, l=q.l; silence();
  if(q.todo){ Q=null; const n=due().length; show("home"); S.tab="today"; save(); render(); sheet(`<div class="center"><span class="lbl">${q.review?"REVIEW DONE":"NICE WORK"}</span><div class="big">${q.right} / ${q.n}</div><p>${q.review?(n?`${n} more due today.`:"The ones you got stay away longer. Any you missed come back tomorrow."):"Short and often is what trains your ear."}</p><button class="go" id="shOk">DONE</button></div>`); act("#shOk",()=>{ $("#scrim").hidden=true; }); return; }
  if(q.test&&q.wrong>1){ sheet(`<div class="center"><span class="lbl">NOT QUITE YET</span><h2>Worth doing this one properly</h2><p>The test allows one miss in ten. The lesson takes a few minutes.</p><button class="go" id="shA">MEET IT</button><button class="ghost" id="shB">BACK</button></div>`); act("#shA",()=>startMeet(l)); act("#shB",goHome); return; }
  if(q.test) for(const s of C.stages(l)) finish(l,s); else { finish(l,"meet"); finish(l,"one"); }
  const st=C.stages(l).find(s=>!has(l,s)), nx=nextLesson(); open=null;
  sheet(`<div class="center"><span class="lbl">${st?"PRACTICE DONE":"LESSON COMPLETE"}</span><div class="big">👂 ${l.news.length>1?"Got them":"Got it"}</div><p>${st?`Now hear ${l.news.map(id=>C.info(l.kind,id).r).join(" and ")} go by in a real progression.`:nx?`Next: ${nx.name}. These sounds will come back for review tomorrow.`:"That's the whole course. Reviews will keep it sharp."}</p><button class="go" id="shA">${st?STG[st][0]:nx?"NEXT LESSON":"DONE"}</button><button class="ghost" id="shB">THAT'S ENOUGH FOR NOW</button></div>`);
  act("#shA",()=>{ Q=null; st?go(l,st):nx?go(nx,nextStage(nx)):goHome(); }); act("#shB",goHome); }

/* ---------------- 3. use it: four bars with the band ---------------- */
const PERFECT=3; let lastSeq="";
function startBars(l){ R={l,perfect:0,n:0}; show("bars"); newRound(); }
function newRound(){ silence(); $("#scrim").hidden=true; const l=R.l, st=Object.fromEntries(l.pool.map(id=>[id,S.stats["h:"+id]])), s=M.pick(l.level,st,lastSeq); lastSeq=s.c.join();
  const give=R.perfect===0&&!has(l,"bars")&&!S.timed;
  R={l,perfect:R.perfect,n:R.n+1,seq:s.c,tune:s.tune,key:randKey(l),give,ans:[give?s.c[0]:null,null,null,null],sel:give?1:0,bar:-2,playing:false,heard:false,done:false,shut:0,failed:false};
  $("#bKey").textContent=M.keyName(R.key); $("#bNo").textContent=`${R.perfect}/${PERFECT}`; $("#bLine").style.width=R.perfect/PERFECT*100+"%";
  const p=$("#bPads"); cols(p,l.pool.length); p.innerHTML=l.pool.map(id=>`<button class="pad" data-id="${id}">${M.label(id,R.key,S.names)}</button>`).join(""); draw(); start(); }
const opts=l=>({voicing:voiced(l),walk:S.walk});
async function start(){ const r=R; Snd.ctx(); $("#bPrompt").textContent="Loading the band…"; const ok=await ready(); if(R!==r) return; r.failed=!ok; if(!ok){ $("#bPrompt").textContent=NOLOAD; draw(); return; }
  Snd.isReady=true; r.playing=r.heard=true; r.bar=-1; draw(); const h=homeId(r.key), ev=[...held(h,r.key,voiced(r.l),0,3.5),{k:"hh",b:1,v:.8},{k:"hh",b:3,v:.8},...shift(M.arrange(r.seq,r.key,opts(r.l)),4)];
  run(ev,20,60/S.bpm,{drums:S.drums,onbeat:q=>{ beatDots(q%4,q<4); const b=q<4?-1:Math.floor(q/4)-1; if(b!==r.bar){ r.bar=b; if(S.timed&&b>0){ r.shut=b; r.sel=Math.max(r.sel,b); } draw(); } },
    onend:()=>{ beatDots(-1); r.playing=false; r.bar=-2; S.timed?check():draw(); }}); }
function halt(){ silence(); R.playing=false; R.bar=-2; if(S.timed){ Object.assign(R,{heard:false,ans:[null,null,null,null],sel:0,shut:0}); } draw(); }
function beatDots(b,home){ $("#beats").classList.toggle("count",!!home); $$("#beats i").forEach((x,i)=>x.classList.toggle("on",i===b)); }
function draw(){ if(!R||!R.seq) return; const all=R.ans.every(Boolean), given=i=>R.give&&i===0;
  $("#slots").innerHTML=R.ans.map((a,i)=>{ const t=a?M.label(a,R.key,S.names):"?"; return `<button class="slot ${i===R.sel&&!R.done?"sel":""} ${i===R.bar?"now":""} ${given(i)||S.timed&&i<R.shut?"locked":""}" data-i="${i}" aria-label="Chord ${i+1}, ${a?t:"empty"}"><small>${given(i)?"GIVEN":i+1}</small><b>${t}</b></button>`; }).join("");
  $("#bPads").classList.toggle("idle",!R.heard);
  if(!R.failed) $("#bPrompt").textContent=!R.heard?"Ready when you are":R.bar===-1?"This is home…":all&&!S.timed?"Tap a chord to change it, or check":R.playing?`Chord ${R.bar+1} of 4`:"Tap a slot to hear that chord again";
  $("#replayBtn").hidden=S.timed; $("#acts").classList.toggle("one",S.timed); $("#replayBtn").textContent=R.playing?"STOP":"REPLAY";
  const g=$("#goBtn"); g.hidden=S.timed&&R.heard; g.textContent=R.heard?"CHECK":"PLAY"; g.disabled=R.heard&&!all; }
$("#bPads").onclick=e=>{ const b=e.target.closest(".pad"); if(!b||!R||R.done||!R.heard||S.timed&&(R.bar<0||R.sel<R.shut)) return;
  R.ans[R.sel]=b.dataset.id; for(let k=1;k<4;k++){ const i=(R.sel+k)%4; if(!R.ans[i]&&i>=R.shut){ R.sel=i; break; } } draw(); };
$("#slots").onclick=e=>{ const b=e.target.closest(".slot"); if(!b||!R||R.done||!R.heard) return; const i=+b.dataset.i; if(S.timed){ if(i>=R.shut){ R.sel=i; draw(); } return; }
  if(!(R.give&&i===0)) R.sel=i; draw(); if(!R.playing){ const r=R; r.bar=i; draw(); run(held(r.seq[i],r.key,voiced(r.l),0,3.5),4,60/S.bpm,{onend:()=>{ r.bar=-2; if(R===r) draw(); }}); } };
$("#replayBtn").onclick=()=>R.playing?halt():start();
$("#goBtn").onclick=()=>{ if(!R.heard) start(); else if(R.ans.every(Boolean)) check(); };
function check(){ silence(); const r=R, l=r.l; r.done=true; r.playing=false; r.bar=-2; const ok=r.seq.map((c,i)=>c===r.ans[i]), n=ok.filter(Boolean).length; r.seq.forEach((c,i)=>{ if(!(r.give&&i===0)) record("h",c,r.ans[i]); });
  if(n===4) r.perfect++; const won=r.perfect>=PERFECT, was=full(l); if(won) finish(l,"bars"); const nx=nextLesson(); if(won) open=null; $("#bNo").textContent=`${r.perfect}/${PERFECT}`; $("#bLine").style.width=Math.min(1,r.perfect/PERFECT)*100+"%"; draw();
  const nm=id=>`${M.CH[id].r}<small>${M.chordName(id,r.key)}</small>`, go2=won&&!was&&nx;
  sheet(`<div class="center"><span class="lbl">${won&&!was?"LESSON COMPLETE":M.keyName(r.key).toUpperCase()}</span><div class="big">${n} / 4${n===4?" ✓":""}</div></div>${r.seq.map((c,i)=>{ const a=r.ans[i];
    return `<div class="rv ${ok[i]?"ok":""}"><div class="rvh"><span class="mk" aria-label="${ok[i]?"Right":"Missed"}">${ok[i]?"✓":"✗"}</span><div class="nm">${nm(c)}</div>${!ok[i]&&a?`<button class="hear y" data-i="${i}" data-y="1">▶ YOURS</button>`:""}<button class="hear" data-i="${i}">▶ ${ok[i]?"HEAR":"ANSWER"}</button></div>${ok[i]?"":`<p>${a?`You said ${M.CH[a].r}, this is ${M.CH[c].r}. `:"No answer in time. "}${M.CH[c].why}</p>`}</div>`; }).join("")}${r.tune?`<p class="tune">You'll find this move in <b>${r.tune}</b>.</p>`:""}<p class="tune">${won?(was?"Play on for as long as you like.":nx?`Next lesson: ${nx.name}.`:"That's the whole course."):n===4?`${r.perfect} of ${PERFECT} perfect rounds.`:`${PERFECT-r.perfect} perfect round${PERFECT-r.perfect>1?"s":""} to go. Compare the ones you missed before you move on.`}</p><div class="rowb"><button class="ghost" id="shB">▶ HEAR IT ALL</button><button class="go" id="shA">${go2?"NEXT LESSON":"NEXT ROUND"}</button></div><button class="ghost" id="shQ">DONE FOR NOW</button>`);
  $$("#sheet .hear").forEach(b=>b.onclick=()=>{ const i=+b.dataset.i, id=b.dataset.y?r.ans[i]:r.seq[i], pre=i?r.seq[i-1]:homeId(r.key), st=voiced(l); run([...held(pre,r.key,st,0,2.8),...held(id,r.key,st,3,3.5)],7,60/Math.max(S.bpm,80)); }); // the chord before it, then the chord
  act("#shB",()=>run(M.arrange(r.seq,r.key,opts(l)),16,60/S.bpm,{drums:S.drums})); act("#shA",()=>{ if(go2){ R=null; go(nx,nextStage(nx)); } else newRound(); }); act("#shQ",goHome); }

/* ---------------- settings ---------------- */
$("#gearBtn").onclick=()=>{ const seg=(k,o)=>`<div class="seg" role="group">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" class="${S[k]===v?"on":""}" aria-pressed="${S[k]===v}">${t}</button>`).join("")}</div>`, tog=(k,t,d)=>`<label class="opt"><span>${t}<small>${d}</small></span><input type="checkbox" data-c="${k}" ${S[k]?"checked":""}><i class="sw"></i></label>`;
  sheet(`<span class="lbl">PIANO</span><div class="pianos" role="group" aria-label="Piano sound">${Object.entries(PIANOS).map(([k,p])=>`<button data-p="${k}" class="${S.piano===k?"on":""}" aria-pressed="${S.piano===k}"><b>${p.name}</b><small>${p.sub}</small></button>`).join("")}</div><p id="pMsg" role="status">Tap one to hear it.</p><span class="lbl">SETTINGS</span><div style="height:10px"></div><div class="opt"><span>Name chords by</span>${seg("names",[["numbers","Number"],["names","Letter"]])}</div><div class="opt"><span>Voicings<small>Auto starts plain, then adds 9ths and 13ths</small></span>${seg("voicing",[["auto","Auto"],["plain","Plain"],["jazz","Jazz"]])}</div>
   <label class="opt"><span>Tempo<small id="bpmL">${S.bpm} beats a minute</small></span><input type="range" id="bpm" min="60" max="180" step="5" value="${S.bpm}"></label>${tog("timed","Answer in time","Four bars, one listen, no stopping")}${tog("walk","Walking bass","Off: roots and fifths, easier to follow")}${tog("drums","Drums","Ride and hi-hat in the four-bar rounds")}${tog("bite","Phone speaker bass","Adds bite so small speakers carry it")}<button class="go" id="shX">DONE</button>`);
  $$("#sheet [data-p]").forEach(b=>b.onclick=async()=>{ const k=S.piano=b.dataset.p; save(); Snd.ctx(); silence(); $$("#sheet [data-p]").forEach(x=>{ x.classList.toggle("on",x===b); x.setAttribute("aria-pressed",x===b); });
    const say=t=>{ const p=$("#pMsg"); if(p) p.textContent=t; }; say("Loading…"); const ok=await ready(); if(S.piano!==k||!$("#pMsg")||$("#scrim").hidden) return; if(!ok){ say("That piano didn't load. Check your connection and tap it again."); return; }
    say(`${PIANOS[k].name}, playing a ii–V–I.`); run(M.arrange(["ii","V","I"],{n:"E♭"},{voicing:"jazz"}),12,60/110); });
  $$("#sheet [data-k]").forEach(b=>b.onclick=()=>{ S[b.dataset.k]=b.dataset.v; save(); $$(`#sheet [data-k="${b.dataset.k}"]`).forEach(x=>{ x.classList.toggle("on",x===b); x.setAttribute("aria-pressed",x===b); }); });
  $$("#sheet [data-c]").forEach(c=>c.onchange=()=>{ S[c.dataset.c]=c.checked; save(); Snd.mix(); });
  $("#bpm").oninput=e=>{ S.bpm=+e.target.value; $("#bpmL").textContent=S.bpm+" beats a minute"; save(); }; act("#shX",()=>{ silence(); $("#scrim").hidden=true; render(); }); };

render();
if("serviceWorker" in navigator&&location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
