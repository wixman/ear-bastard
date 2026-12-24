/* Ear Bastard: the course. Lessons in order, what each new sound is, and what to listen for.
   kind s = a scale step heard against home, c = a chord colour on its own, h = a chord heard in a key. */
"use strict";
(function(root){
const M=root.Music||require("./music.js");
const STEP={
  1:{r:"1",sub:"do", why:"Home. It feels finished: nothing needs to happen next."},
  2:{r:"2",sub:"re", why:"One step above home. It leans gently back down to 1."},
  3:{r:"3",sub:"mi", why:"Sweet and settled, but lighter than home. This is the note that makes the key major."},
  4:{r:"4",sub:"fa", why:"Restless. It wants to sink a half step down to 3."},
  5:{r:"5",sub:"sol",why:"Strong and open. It's stable, but clearly not home. 1 to 5 is the first leap in Twinkle Twinkle."},
  6:{r:"6",sub:"la", why:"Warm and a little wistful. It leans down to 5."},
  7:{r:"7",sub:"ti", why:"The itch. It sits a half step under home and badly wants to go up."}
};
const COLOUR={
  maj7:{r:"Major 7",sub:"maj7",why:"Bright and dreamy. There's a soft glow at the top: the 7th rubs gently against the root."},
  m7:  {r:"Minor 7",sub:"m7",  why:"Mellow and dark, but relaxed. The lower 3rd takes the brightness away."},
  "7": {r:"Dominant 7",sub:"7",why:"Bright at the bottom, restless at the top. It's the sound of the blues, and it wants to move."},
  m7b5:{r:"Half-dim",sub:"ø7", why:"Like minor 7 with the floor taken out. The flat 5 makes it hollow and unsure."},
  dim7:{r:"Diminished",sub:"°7",why:"Pure suspense: every note is the same distance apart, so nothing sounds like the bottom. Think silent-film villain."}
};
const L=[], U=[];
const unit=(name,blurb)=>U.push({name,blurb,lessons:[]});
const add=o=>{ o.i=L.length; o.u=U.length-1; L.push(o); U[U.length-1].lessons.push(o); };

unit("FIND HOME","Before chords: hear where home is, and how far away a note is.");
const st=(id,name,news,pool,vs,intro,tip)=>add({id,kind:"s",name,news,pool,vs,intro,tip});
st("s1","HOME OR AWAY",[1,5],[1,5],{1:5,5:1},"Three chords set up a key, then you hear one note. Does it feel finished, or is it hanging in the air?","Hum the home note before you answer. If your hum matches, it's 1.");
st("s2","THE SWEET ONE",[3],[1,3,5],{3:5},"1, 3 and 5 are the notes of the home chord. All three are stable, so listen for how bright or bare each one feels.","Sing 1, then walk up 1, 2, 3. Did you land on it?");
st("s3","ONE STEP UP",[2],[1,2,3,5],{2:3},"2 is the first note that leans. Notice how it wants to slide back down.","Let the note resolve in your head. If it falls one step to home, it was 2.");
st("s4","THE LEANING 4",[4],[1,2,3,4,5],{4:3},"4 and 3 are only a half step apart. 3 sits still, while 4 wants to drop.","Hold the note in your head. Does it want to sink a tiny bit? That's 4.");
st("s5","THE TOP HALF",[6,7],[1,2,3,4,5,6,7],{6:5,7:1},"The last two. 6 leans down to 5, and 7 pushes up into home. Now you have the whole scale.","For anything high, go up to the next home. 7 gets there in one tiny step, 6 takes two.");

unit("CHORD COLOURS","What each chord type sounds like by itself.");
const co=(id,name,news,pool,vs,intro,tip)=>add({id,kind:"c",name,news,pool,vs,intro,tip});
co("c1","BRIGHT OR DARK",["maj7","m7"],["maj7","m7"],{maj7:"m7",m7:"maj7"},"Start with the biggest difference in harmony. Don't count notes, go with the mood.","Your first reaction is usually right. Answer within a breath.");
co("c2","THE RESTLESS ONE",["7"],["maj7","m7","7"],{"7":"maj7"},"Dominant 7 is bright like major 7, but it isn't at peace. One note at the top is a half step lower.","Bright and settled is major 7. Bright and itchy is dominant 7.");
co("c3","THE HOLLOW ONE",["m7b5"],["maj7","m7","7","m7b5"],{m7b5:"m7"},"Half-diminished differs from minor 7 by a single note: the 5th drops a half step.","If a dark chord feels unsafe, not relaxed, it's half-dim.");
co("c4","THE VILLAIN",["dim7"],["maj7","m7","7","m7b5","dim7"],{dim7:"m7b5"},"Diminished 7 is the tensest of the five. Next to it, half-dim sounds almost gentle.","Half-dim is sad and hollow. Diminished is a warning.");

const TIPS=["Follow the bass, not the piano. Is it resting, or does it want to fall?","ii and V often arrive as a pair. If the bass jumps up a 4th, that's ii going to V.","If it sounds like a sad version of home, it's vi.","iii sounds close to home, but the bass is higher and nothing has landed.","Bright and floating is IV. Darker, over a nearby bass note, is ii.","Listen to the middle of the chord. If it brightens over the 6 bass, it's VI7.","If the chord sounds surprised and a bit sunny over the 2 bass, it's II7.","If home suddenly sounds bluesy, it's I7 and it's off to IV.","Everything is darker here, so listen for the bite: V7♭9 has the most, i6 the least.","If a dominant steps up into home, not down a 5th, it came through the backdoor.","Bass walking down in half steps: 2, ♭2, 1. That's the tritone sub.","A tense chord in the middle of a creeping bass line. Up is ♯I°, down is ♭III°."];
const VS=[{I:"V",V:"I"},{ii:"V"},{vi:"I"},{iii:"I"},{IV:"ii"},{VI7:"vi"},{II7:"ii"},{I7:"I",v:"V"},{i:"iio",iio:"Vm",Vm:"iio"},{iv:"IV",bVII:"V"},{bII:"V"},{"#I":"VI7",bIII:"iii"}];
M.LEVELS.forEach((lv,k)=>{
  if(k===0) unit("FIRST CHANGES","Chords in a key, then four bars with the band.");
  if(k===4) unit("COLOUR THE KEY","Brighter, bluesier chords that lean away from home.");
  if(k===8) unit("DEEP CHANGES","Minor keys, the backdoor, tritone subs and diminished chords.");
  add({id:"h"+(k+1),kind:"h",level:k+1,minor:!!lv.minor,name:lv.name.toUpperCase(),news:lv.news,pool:lv.pool,vs:VS[k],intro:lv.intro,tip:TIPS[k],plain:k<4});
});
const stages=l=>l.kind==="h"?["meet","one","bars"]:["meet","one"];
const info=(kind,id)=>kind==="s"?STEP[id]:kind==="c"?COLOUR[id]:{r:M.CH[id].r,why:M.CH[id].why};

/* Choosing the next question: sounds you miss come up more, a miss returns soon, and nothing comes three times running. */
function choose(pool,rateOf,hist,again,rnd=Math.random){
  const l=hist.length, twice=l>1&&hist[l-1]===hist[l-2]?hist[l-1]:null;
  if(again&&again!==twice&&hist[l-1]!==again) return again;
  const w=pool.map(id=>id===twice?0:1+(1-(rateOf(id)??.6))*2.5);
  let t=rnd()*w.reduce((a,b)=>a+b,0); for(let i=0;i<pool.length;i++){ t-=w[i]; if(t<0) return pool[i]; } return pool.find(x=>x!==twice); }

/* Review: right answers push a sound further away, a miss brings it back tomorrow. */
const GAPS=[1,2,4,8,16,30];
const later=(b,ok,today)=>{ const n=ok?Math.min((b?b.b:0)+1,GAPS.length-1):0; return {b:n,due:today+GAPS[n]}; };

root.Course={LESSONS:L,UNITS:U,stages,info,choose,later,GAPS};
if(typeof module!=="undefined") module.exports=root.Course;
})(typeof window!=="undefined"?window:globalThis);
