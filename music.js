/* Ear Bastard: the harmony. Chord vocabulary, spelling in every key, levels, voicings and the rhythm section.
   Nothing here touches the page, so it can be tested on its own in Node. */
"use strict";
(function(root){
const SCALE=[0,2,4,5,7,9,11], LETTERS="CDEFGAB", LPC=[0,2,4,5,7,9,11];

/* Each chord: roman numeral, scale step + accidental of its root (against the major scale of the tonic), quality, what it does. */
const CH={
  I:   {r:"Imaj7",  s:1,a:0, q:"maj7", why:"Home. Settled and bright, nothing pulls anywhere."},
  ii:  {r:"ii7",    s:2,a:0, q:"m7",   why:"Soft and minor, a step above home. It leans gently towards V7."},
  iii: {r:"iii7",   s:3,a:0, q:"m7",   why:"Minor, but it shares three notes with home, so it feels like home with a shadow over it."},
  IV:  {r:"IVmaj7", s:4,a:0, q:"maj7", why:"Bright like home, but lifted: the bass has stepped up a 4th and it floats."},
  V:   {r:"V7",     s:5,a:0, q:"7",    why:"The pull. The bass sits a 5th above home and wants to drop back to it."},
  vi:  {r:"vi7",    s:6,a:0, q:"m7",   why:"The relative minor: home turned sad. The bass falls a minor 3rd from home."},
  VI7: {r:"VI7",    s:6,a:0, q:"7b9",  why:"Same bass as vi7, but with a bright major 3rd that isn't in the key. That note pushes up into ii7."},
  II7: {r:"II7",    s:2,a:0, q:"7",    why:"Same bass as ii7, but major and open. Listen for the raised 4th of the key: the 'A' Train sound."},
  I7:  {r:"I7",     s:1,a:0, q:"7",    why:"Home gone restless. The flat 7 tips it forward into IV."},
  v:   {r:"v7",     s:5,a:0, q:"m7",   why:"The bass says V, but the chord is minor and doesn't pull home. It is the ii of a ii–V into IV."},
  iv:  {r:"iv7",    s:4,a:0, q:"m7",   why:"IV gone dark. The flattened 6th of the key gives it that wistful sag."},
  bVII:{r:"♭VII7",  s:7,a:-1,q:"7",    why:"The backdoor. A dominant a whole step below home that slides up into it, warmer than V7."},
  bII: {r:"♭II7",   s:2,a:-1,q:"7",    why:"The tritone sub. It replaces V7, and the bass slides down a half step into home."},
  "#I":{r:"♯I°7",   s:1,a:1, q:"dim7", why:"A tense passing chord. The bass climbs by half step from home up to ii7."},
  bIII:{r:"♭III°7", s:3,a:-1,q:"dim7", why:"A tense passing chord going the other way: the bass slips down by half step from iii7 to ii7."},
  i:   {r:"i6",     s:1,a:0, q:"m6",   why:"Minor home. Dark but settled, with the 6th adding some smoke."},
  iio: {r:"iiø7",   s:2,a:0, q:"m7b5", why:"The minor-key ii. The flat 5 makes it hollow and unsettled."},
  Vm:  {r:"V7♭9",   s:5,a:0, q:"7alt", why:"The pull to a minor home. The flat 9 and flat 13 give it more bite than a plain V7."},
  ivm: {r:"iv7",    s:4,a:0, q:"m7",   why:"Minor and open, a 4th above home. It drifts away without pulling back."},
  bVI: {r:"♭VI7",   s:6,a:-1,q:"7",    why:"A dominant a half step above V. The bass sinks down into V7."}
};
const SUFFIX={maj7:"maj7",m7:"m7","7":"7","7b9":"7♭9","7alt":"7♭9",m7b5:"ø7",dim7:"°7",m6:"m6"};

/* Voicings above the bass. jazz = rootless (A and B positions), plain = the four basic notes in close position. */
const VOICE={
  maj7:{jazz:[[4,7,11,14],[11,14,16,19]],plain:[0,4,7,11]},
  m7:  {jazz:[[3,7,10,14],[10,14,15,19]],plain:[0,3,7,10]},
  "7": {jazz:[[4,9,10,14],[10,14,16,21]],plain:[0,4,7,10]},
  "7b9":{jazz:[[4,7,10,13],[10,13,16,19]],plain:[0,4,7,10]},
  "7alt":{jazz:[[4,8,10,13],[10,13,16,20]],plain:[0,4,7,10]},
  m7b5:{jazz:[[3,6,10,12],[10,12,15,18]],plain:[0,3,6,10]},
  dim7:{jazz:[[0,3,6,9],[6,9,12,15]],plain:[0,3,6,9]},
  m6:  {jazz:[[3,7,9,14],[9,14,15,19]],plain:[0,3,7,9]}
};
const FIFTH={m7b5:6,dim7:6}, THIRD={maj7:4,"7":4,"7b9":4,"7alt":4};

/* Keys, spelled the way tunes spell them */
const MAJOR=["C","F","B♭","E♭","A♭","D♭","G♭","B","E","A","D","G"];
const MINOR=["C","F","B♭","E♭","G♯","C♯","F♯","B","E","A","D","G"];
const accOf=n=>[...n.slice(1)].reduce((x,c)=>x+(c==="♯"?1:c==="♭"?-1:0),0);
const pcOf=n=>((LPC[LETTERS.indexOf(n[0])]+accOf(n))%12+12)%12;
const SIMPLE_SHARP=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"], SIMPLE_FLAT=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
const semis=c=>((SCALE[c.s-1]+c.a+12)%12);
function rootName(id,key){ const c=CH[id], tonic=pcOf(key.n);
  const pc=(tonic+semis(c))%12, li=(LETTERS.indexOf(key.n[0])+c.s-1)%7;
  let d=((pc-LPC[li]+6)%12+12)%12-6; const n=LETTERS[li]+(d>0?"♯".repeat(d):"♭".repeat(-d));
  // double accidentals and white-key oddities (E♯, B♯) read better respelled
  if(Math.abs(d)>1||n==="E♯"||n==="B♯"||n==="F♭"||(n==="C♭"&&id!=="IV")) return (d>0?SIMPLE_SHARP:SIMPLE_FLAT)[pc];
  return n; }
const chordName=(id,key)=>rootName(id,key)+SUFFIX[CH[id].q];
const label=(id,key,mode)=>mode==="names"?chordName(id,key):CH[id].r;
const keyName=k=>k.n+(k.minor?" minor":" major");

/* 12 levels. pool = the answer buttons, news = what's new, seqs = 4-bar progressions (an optional tune that uses it). */
const LEVELS=[
 {name:"Home and away",news:["I","V"],pool:["I","V"],
  intro:"Two feelings: home, and the pull back to home. Follow the bass: is it resting, or does it want to fall?",
  seqs:["I V V I","I I V I","I V I I","V I V I","V V I I","I V I V"]},
 {name:"The ii–V–I",news:["ii"],pool:["I","ii","V"],
  intro:"The most common move in jazz. ii7 is soft, V7 pulls, Imaj7 lands. The bass goes up a 4th, then down a 5th.",
  seqs:["ii V I I|Tune Up, opening bars","I ii V I","ii ii V I","I I ii V","ii V ii V|Satin Doll, opening idea","ii V I V"]},
 {name:"The turnaround",news:["vi"],pool:["I","ii","V","vi"],
  intro:"vi7 is home's sad relative. I–vi–ii–V goes round in a circle, and hundreds of tunes are built on it.",
  seqs:["I vi ii V|Blue Moon, opening","vi ii V I","I vi ii V|Blue Moon, opening","ii V I vi","I I vi vi","I vi V I"]},
 {name:"Starting from iii",news:["iii"],pool:["I","ii","iii","V","vi"],
  intro:"iii7 often stands in for home. Listen to the bass: a major 3rd above home, then it falls round the circle.",
  seqs:["iii vi ii V","I iii vi ii","iii vi ii V","I iii ii V","iii iii vi vi","ii V iii vi"]},
 {name:"The lift to IV",news:["IV"],pool:["I","ii","iii","IV","V","vi"],
  intro:"IVmaj7 is as bright as home but further up. Compare it with ii7, which shares three of its notes over a different bass.",
  seqs:["ii V I IV|Autumn Leaves, opening bars","I IV iii vi","I IV I V","IV iii ii I","I IV ii V","vi ii V I"]},
 {name:"The bright VI",news:["VI7"],pool:["I","ii","iii","V","vi","VI7"],
  intro:"Same bass note as vi7, different third. If the chord brightens and pushes into ii7, it's VI7.",
  seqs:["I VI7 ii V|Rhythm changes","iii VI7 ii V","I vi ii V|Blue Moon, opening","ii V I VI7","iii vi ii V","I VI7 ii V|Rhythm changes"]},
 {name:"The 'A' Train chord",news:["II7"],pool:["I","ii","V","vi","VI7","II7"],
  intro:"II7 has the same bass as ii7 but a major 3rd. It sounds open and a bit surprising, then usually settles into ii7.",
  seqs:["I II7 ii V|Take the 'A' Train and The Girl from Ipanema","II7 II7 ii V|Take the 'A' Train","I I II7 II7|Take the 'A' Train, opening","VI7 II7 ii V","I vi II7 V","I ii V I"]},
 {name:"Off to IV",news:["I7","v"],pool:["I","ii","IV","V","I7","v"],
  intro:"A ii–V aimed at IV instead of home: v7 to I7 to IVmaj7. Home's own bass note starts to pull.",
  seqs:["I v I7 IV|Misty, opening","v I7 IV IV","I I7 IV V","I I7 IV I","IV v I7 IV","ii V I I7"]},
 {name:"The minor ii–V–i",minor:true,news:["i","iio","Vm"],pool:["i","iio","Vm","ivm","bVI"],
  intro:"A darker version of the same journey. iiø7 is hollow, V7♭9 bites, i6 is home. iv7 and ♭VI7 join in too.",
  seqs:["iio Vm i i|Autumn Leaves, bars 5 to 7","i iio Vm i|Alone Together, opening","i i iio Vm","i ivm iio Vm","i bVI Vm i","ivm bVI Vm i"]},
 {name:"The backdoor",news:["iv","bVII"],pool:["I","ii","IV","V","iv","bVII"],
  intro:"Another way home: iv7 to ♭VII7, sliding up a whole step into Imaj7. Warm where V7 is sharp.",
  seqs:["I iv bVII I|Lady Bird, opening","IV iv bVII I|Misty, end of the first phrase","IV iv I I","iv bVII I I","ii V I iv","IV bVII I V"]},
 {name:"The tritone sub",news:["bII"],pool:["I","ii","V","vi","VI7","bII"],
  intro:"♭II7 takes V7's place. The top of the chord hardly changes, but the bass walks down in half steps: 2, ♭2, 1.",
  seqs:["ii bII I I|The Girl from Ipanema","II7 ii bII I|The Girl from Ipanema","ii V I I|Tune Up, opening bars","vi ii bII I","I VI7 ii bII","ii bII I VI7"],extra:["II7"]},
 {name:"Diminished steps",news:["#I","bIII"],pool:["I","ii","iii","V","VI7","bII","#I","bIII"],
  intro:"Tense passing chords that fill the gap in a half-step bass line. ♯I°7 climbs up to ii7, ♭III°7 slips down to it.",
  seqs:["I #I ii V|Have You Met Miss Jones?, opening","iii bIII ii V|Night and Day, second phrase","I bIII ii V","I VI7 ii V|Rhythm changes","iii bIII ii bII","ii V I #I"]}
];
for(const L of LEVELS){ L.pool=[...L.pool,...(L.extra||[])]; L.seqs=L.seqs.map(x=>{ const [c,tune]=x.split("|"); return {c:c.split(" "),tune}; }); }

/* Weighted choice: progressions with chords you often miss come up more; the last one never repeats straight away. */
function pick(level,stats,last,only,rnd=Math.random){ const L=LEVELS[level-1];
  let list=L.seqs.filter(s=>!only||s.c.includes(only)); if(!list.length) list=L.seqs;
  const w=list.map(s=>{ let x=1; for(const id of new Set(s.c)){ const st=stats[id]; const miss=st&&st.n>=3?1-st.ok/st.n:.35; x+=miss*2.5; if(L.news.includes(id)) x+=.6; }
    return last&&list.length>1&&s.c.join()===last?0:x; });
  let t=rnd()*w.reduce((a,b)=>a+b,0); for(let i=0;i<list.length;i++){ t-=w[i]; if(t<0) return list[i]; } return list[list.length-1]; }

/* Piano: the position that moves least from the chord before. */
function voicing(id,key,style,prev){ const c=CH[id], root=(pcOf(key.n)+semis(c))%12, V=VOICE[c.q];
  const shapes=style==="jazz"?V.jazz:[0,1,2,3].map(k=>V.plain.map((x,i)=>x+(i<k?12:0)).sort((a,b)=>a-b));
  let best=null; for(const sh of shapes) for(let o=36;o<=72;o+=12){ const v=sh.map(x=>x+root+o); if(v[0]<52||v[3]>76) continue;
    const mid=v.reduce((a,b)=>a+b)/4, cost=prev?v.reduce((a,n,i)=>a+Math.abs(n-prev[i]),0)+Math.abs(mid-63)*.4:Math.abs(mid-63); if(!best||cost<best.cost) best={v,cost}; }
  return best.v; }
const bassRoot=(id,key)=>{ const pc=(pcOf(key.n)+semis(CH[id]))%12; let m=36+pc; if(m>43) m-=12; return m; }; // A♭1 to G2

/* One bar of rhythm section per chord. Beats are in quarters, sw = where the off-beat falls. */
function arrange(chords,key,o){ const ev=[], sw=2/3; let pv=null;
  chords.forEach((id,i)=>{ const b=i*4, c=CH[id], r=bassRoot(id,key), nxt=chords[i+1], v=pv=voicing(id,key,o.voicing,pv);
    const fif=FIFTH[c.q]||7, last=!nxt;
    if(o.walk&&!last){ const nr=bassRoot(nxt,key), th=THIRD[c.q]||3; const up=nr>=r;
      const line=nxt===id?[r,r+th,r+fif,r+th]:[r,up?r+th:r+fif,up?r+fif:r+th,nr+(nr>=r?-1:1)];
      if(line[3]===line[2]) line[2]=r+(up?th:fif)===line[3]?r:r+(up?th:fif);
      line.forEach((m,k)=>ev.push({k:"bass",m,b:b+k,d:.92,v:k?.8:1,i})); }
    else{ ev.push({k:"bass",m:r,b,d:last?3.9:1.95,v:1,i}); if(!last) ev.push({k:"bass",m:r+fif>45?r+fif-12:r+fif,b:b+2,d:1.9,v:.75,i}); }
    ev.push({k:"piano",ns:v,b,d:last?3.9:1.6,v:.62,i}); if(!last) ev.push({k:"piano",ns:v,b:b+1+sw,d:2.1,v:.5,i});
    for(const [x,vel] of last?[[0,.8]]:[[0,.7],[1,.9],[1+sw,.5],[2,.7],[3,.9],[3+sw,.5]]) ev.push({k:"ride",b:b+x,v:vel,i});
    if(!last) for(const x of [1,3]) ev.push({k:"hh",b:b+x,v:.8,i});
  });
  return ev; }

root.Music={CH,LEVELS,MAJOR,MINOR,pcOf,rootName,chordName,label,keyName,pick,voicing,bassRoot,arrange,semis};
if(typeof module!=="undefined") module.exports=root.Music;
})(typeof window!=="undefined"?window:globalThis);
