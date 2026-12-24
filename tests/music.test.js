// node tests/music.test.js
const M=require("../music.js"), A=require("assert");
const T={maj7:[0,2,4,7,11],m7:[0,2,3,7,10],"7":[0,2,4,7,9,10],"7b9":[0,1,4,7,10],"7alt":[0,1,4,7,8,10],m7b5:[0,3,6,10],dim7:[0,3,6,9],m6:[0,2,3,7,9]};
let n=0;
M.LEVELS.forEach((L,li)=>{ const keys=(L.minor?M.MINOR:M.MAJOR).map(x=>({n:x,minor:!!L.minor})); A.equal(new Set(keys.map(k=>M.pcOf(k.n))).size,12);
  for(const s of L.seqs){ A.equal(s.c.length,4); s.c.forEach(c=>{ A(M.CH[c],c); A(L.pool.includes(c),`${c} not in pool ${li+1}`); });
    for(const k of keys) for(const voicing of ["jazz","plain"]) for(const walk of [true,false]) for(const e of M.arrange(s.c,k,{voicing,walk})){ n++;
      const c=M.CH[s.c[e.i]], root=(M.pcOf(k.n)+M.semis(c))%12;
      if(e.k==="piano"){ A(e.ns[0]>=52&&e.ns[3]<=76); e.ns.forEach(m=>A(T[c.q].includes((m-root+120)%12),`${s.c[e.i]} ${m}`)); }
      if(e.k==="bass"){ A(e.m>=27&&e.m<=52,"bass "+e.m); if(e.b%4===0) A.equal(e.m%12,root); } } }
  L.news.forEach(c=>A(L.seqs.some(s=>s.c.includes(c)))); L.pool.forEach(c=>L.seqs.some(s=>s.c.includes(c))||console.log("decoy only:",li+1,c));
  const labs=L.pool.map(c=>M.CH[c].r); A.equal(new Set(labs).size,labs.length); });
const nm=(id,k)=>M.chordName(id,{n:k});
A.equal(nm("ii","E♭"),"Fm7"); A.equal(nm("bII","F"),"G♭7"); A.equal(nm("bVII","C"),"B♭7"); A.equal(nm("IV","G♭"),"C♭maj7"); A.equal(nm("#I","F"),"F♯°7"); A.equal(nm("VI7","B"),"G♯7♭9");A.equal(nm("iio","C♯"),"D♯ø7");
for(const k of M.MAJOR) console.log(k.padEnd(3),Object.keys(M.CH).slice(0,15).map(c=>nm(c,k)).join(" "));
console.log("ok",n,"events");
