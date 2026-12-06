import{createRandom as cr}from'./random.js';
import{ANAGRAM_BONUS as AB,ANAGRAM_ROUNDS as AR,BASE_POINTS as BP,BLITZ_BONUS_TIME as BBT,BLITZ_PENALTY_TIME as BPT,BLITZ_ROUNDS as BR,BLITZ_TIME as BT,CHAIN_BONUS as CB,DAILY_ROUNDS as DR,DIFFICULTY,DOUBLE_RESCUE_BONUS as DRB,ENDLESS_BLOCK as EB,ENDLESS_ROUNDS as ER,GOLDEN_BONUS as GB,GOLDEN_JACKPOT as GJ,HINT_COST as HC,LETTER_POINTS as LP,LIVES,ROCCO_BONUS as RB2,ROCCO_TIME as RT,ROCCO_VANISH_EVERY as RVE,ROUNDS,TIME_BONUS as TB,TIME_LIMIT as TL,VOWELS,WORDS,chainSetsFor as CF,dailySeed as ds,isVowel as iv,limitForWord as lf,morphLaddersFor as ML,MORPH_BONUS as MB,pickWords as pw,skeleton,trapSetsFor as TF,THIEF_RANSOM as TR,THIEF_RANSOM_TIME as TRT,RESCUE_BONUS as RB,STREAK_BONUS as SB,VAULT_BONUS as VB,VAULT_LETTERS as VL,VAULT_TIME as VT,MEGA_VAULT_BONUS as MVB,MEGA_VAULT_LETTERS as MVL,WANTED_BONUS as WB,}from'./words.js';
export const PHASE_TITLE='title',PHASE_PLAY='play',PHASE_OVER='over';
export const EVENT_NONE=0,EVENT_CORRECT=1,EVENT_WRONG=2,EVENT_TIMEOUT=4,EVENT_HINT=8,EVENT_OVER=16;
export const gradeFor=(solved,score,mo='classic')=>{const i=(mo==='endless'?[30,20,12,6]:mo==='anagram'?[7,5,4,2]:[10,8,6,4]).findIndex((b)=>solved>=b);return i>=0?['S — Master','A — Expert','B — Skilled','C — Apprentice'][i]+' Thief':score>0?'D — Pickpocket':'— No loot this time';}
const bm=(c,b,e,d)=>({classic:c,blitz:b,endless:e,daily:d});
export const TRAP_ROUNDS=bm([3,7],[3,9],[5,25,45],[4]);
export const DOUBLE_TRAP_ROUNDS=bm([7],[9],[45],[4]);
export const CHAIN_ROUNDS=bm([5],[6],[15,35],[7]);
export const CHAIN_LINKS=5;
// Wanted Word 2 (r61): last chain word (Endless 35); else the thief's last round neither golden nor morph.
export const WANTED_ROUND2=bm(10,12,35,5);
// Rocco Chase (r64): round 1 in every mode — the reverse reveal: word fully shown, vowels stolen one by one; +300 if caught.
// Round 1 is the only round free in every mode, so the chase never collides with another system.
export const ROCCO_ROUNDS=bm([1],[1],[1],[1]);
// Score Ledger (r62): end-screen breakdown — one row per bonus source that paid (zero rows hidden). Vault/mega pay per word solved.
// Rescue is +25 hand-rescues + +50 streak (+100 double rides inside rescueBonus); jackpot pays once. Rows never sum to the score.
export const ledgerRows=(s)=>{
 const rows=[];
 if(s.wantedPaid)rows.push(['⭐ KATA BURONAN',WB]);
 if(s.wantedPaid2)rows.push(['⭐ KATA BURONAN KE-2',WB]);
 if(s.vaultBonus>0)rows.push(['🔒 VAULT',s.vaultBonus]);
 if(s.megaBonus>0)rows.push(['🔒 MEGA VAULT',s.megaBonus]);
 if(s.roccoBonus>0)rows.push(['🦹 ROCCO',s.roccoBonus]);
 if(s.anagramBonus>0)rows.push(['🔀 ANAGRAM',s.anagramBonus]);
 const rb=s.rescueBonus+s.streakBonus;
 if(rb>0)rows.push(['🛡 RESCUE',rb]);
 if(s.goldenJackpot>0)rows.push(['✦ JACKPOT',s.goldenJackpot]);
 return rows;
};
export const MORPH_ROUNDS=bm([8],[8],[30,50],[9]);
const EP={[EB+1]:'⬆ The words get longer now — Medium tier!',[2*EB+1]:'⬆ Hard tier — 8 to 10 letters. Good luck, thief!'};
export const GOLDEN_ROUNDS=bm([4,6,9],[5,7,10],[10,20,40],[6,8,10]);
export const THIEF_ROUNDS=bm([2,5,8,9,10],[2,6,8,10,11,12],[2,12,15,22,30,32,40,52],[2,5,7,9,10]);
// Double thief (r56–57): doubles hit the LAST thief round of every mode + a mid-game double (Classic 5, Blitz 6); Daily stays one double.
// Mega Vault (r57): Blitz reaches 8 rescues (doubles pay 2), so it OPENS after round 12; Classic max 7, Daily max 6.
export const DOUBLE_THIEF_ROUNDS=bm([5,10],[6,12],[40,52],[10]);
const ss=(sTs,r)=>{const c=sTs.slice();for(let i=c.length;i-->1;){const j=r()*(i+1)|0;[c[i],c[j]]=[c[j],c[i]];}return c;}
const vl=w=>[...w].flatMap((c,i)=>iv(c)?[i]:[]);
const sf=(en,l)=>l<2?{target:en.target,alternatives:en.alternatives}:en.queue[l-2];
export const aS=(wds,md,df,r)=>{const trapMap={},chainMap={},morphMap={},goldenMap={},us=new Set(),uw=new Set(),uW=(w)=>uw.has(w)||wds.some(([x])=>x===w);
 const al=(sT,w)=>sT.words.filter(([x])=>x!==w).map(([x])=>x);
 const tt=rd=>md==='endless'?(rd<=EB?'easy':rd<=2*EB?'medium':'hard'):df;
 const pt=(sTs,wholeSet=!1)=>{for(const sT of sTs){if(us.has(sT))continue;if(wholeSet&&sT.words.some(([w])=>uW(w)))continue;const [w,c]=sT.words[(r()*sT.words.length)|0];if(uW(w))continue;return {target:w,clue:c,alternatives:al(sT,w),sT};}return null;}
 const dl=(rd,sTsFor,wholeSet)=>{const ix=rd-1;if(ix>=wds.length)return null;const sTs=ss(sTsFor(tt(rd)),r),f1=pt(sTs,wholeSet);if(!f1)return null;us.add(f1.sT),uw.add(f1.target),wds[ix]=[f1.target,f1.clue];return {f1,sTs};}
 const pm=(ld)=>{for(const la of ld){if(la.words.some(([w])=>uW(w)))continue;return {words:r()<.5?la.words:[...la.words].reverse()};}return null;}
 for(const rd of TRAP_ROUNDS[md]){const dt=dl(rd,TF);if(!dt)continue;const {f1,sTs}=dt,en={target:f1.target,alternatives:f1.alternatives,second:null,double:!1};if(DOUBLE_TRAP_ROUNDS[md].includes(rd)){const sd=pt(sTs);if(sd)us.add(sd.sT),uw.add(sd.target),en.second={target:sd.target,clue:sd.clue,alternatives:sd.alternatives},en.double=!0;}trapMap[rd]=en;}
 for(const rd of CHAIN_ROUNDS[md]){const dt=dl(rd,CF,!0);if(!dt)continue;const {f1}=dt,rs=f1.sT.words.filter(([w])=>w!==f1.target).map(([w,c])=>({target:w,clue:c,alternatives:al(f1.sT,w)})),q=ss(rs,r).slice(0,CHAIN_LINKS-1);q.forEach((l)=>uw.add(l.target));chainMap[rd]={target:f1.target,alternatives:f1.alternatives,queue:q,length:1+q.length};}
 for(const rd of MORPH_ROUNDS[md]){const ix=rd-1;if(ix>=wds.length)continue;const tier=tt(rd),ld=ss(ML(tier),r),f1=pm(ld);if(!f1)continue;const ws=f1.words;ws.forEach(([w])=>uw.add(w));const [[t0,c0]]=ws;wds[ix]=[t0,c0];morphMap[rd]={target:t0,queue:ws.slice(1).map(([w,c])=>({target:w,clue:c})),length:ws.length};}
 for(const rd of GOLDEN_ROUNDS[md]){const ix=rd-1;if(ix>=wds.length)continue;const sl=vl(wds[ix][0]);if(!sl.length)continue;goldenMap[rd]={slot:sl[(r()*sl.length)|0]};}
 return {trapMap,chainMap,morphMap,goldenMap};
}
const tm=(t,kind,secs)=>{const jp=t.jackpot?' and the jackpot':'';const rk=(on,n,v,p,g)=>on?` The ${n} ${kind==='escape'?`${p} — no more ${g}`:`${v} if he escapes`}!`:'';const mh=rk(t.morph,'morph ladder','freezes','froze','steps');const ch=rk(t.chain,'chain','breaks','broke','links');
 const both=t.double?`'${t.letter}' and '${t.letter2}'`:`'${t.letter}'`;
 if(kind==='escape'){const got=t.double?(t.lost&&t.lost2?both:t.lost?`'${t.letter}'`:`'${t.letter2}'`):both;const price=(t.double?(t.lost?1:0)+(t.lost2?1:0):1)*TR;return `🦹 The thief escaped${t.again?' again':''} with ${price} pts${jp}!${mh}${ch} Type ${got} to finish the word.`;}
 const hd=t.double?`🦹🦹 PENCURI GANDA!`:t.again?`🦹 HE'S BACK!`:`🦹 PENCURI VOKAL!`,so=t.double?`stole your '${t.letter}' and '${t.letter2}'`:`stole your '${t.letter}'`,vb=kind==='strike'?(t.double?`He struck twice — ${so}`:t.again?`PENCURI VOKAL struck again — ${so}`:`A rival thief ${so}`):`He ${so}`;return `${hd} ${vb} — win ${t.double?'them':'it'} back in ${secs}s or lose ${t.double?TR*2:TR} pts${jp}!${mh}${ch}`;};
export const createGame=(r)=>{
 const state={
  phase:PHASE_TITLE,difficulty:'medium',mode:'classic',words:[],roundsTotal:ROUNDS,blitzTime:BT,score:0,lives:LIVES,streak:0,bestStreak:0,solved:0,timeLeft:0,timeLimit:TL.medium,blanks:[],filled:[],focus:0,hintUsed:!1,message:'',messageKind:'',lastGain:0,trap:null,tS:null,tP:1,doubleTrapPending:!1,trapMap:{},chain:null,cL:1,chainPending:!1,chainBroken:!1,
  chainMap:{},morph:null,mL:1,morphPending:!1,morphMap:{},morphFrozen:!1,golden:null,goldenMap:{},thief:null,thiefLost:0,rescueBonus:0,rescueStreak:0,streakBonus:0,vault:0,vaultReady:!1,vaultWord:null,vaultTime:0,vaultBonus:0,mega:0,megaReady:!1,megaBonus:0,thiefStrikes:0,tR:0,// last strike
  goldenStreak:0,bestGoldenStreak:0,goldenWon:0,goldenLost:0,goldenJackpot:0,jackpotStolen:!1,morphSolved:[],lastMorphClimbed:null,maxLives:LIVES,blitzMax:BT,
  // Wanted Word (r59): first chain word pays +150 on a clean solve (no hint, nothing lost); wantedDone marks it resolved either way, wantedPaid the +150.
  // Wanted Word 2 (r61): last chain word — or, where a mode has only one, the thief's last round neither golden nor morph. Same +150, same rule, independent flags.
  wantedRound:0,wantedDone:!1,wantedPaid:!1,
  wantedRound2:0,wantedDone2:!1,wantedPaid2:!1,
  // Rocco (r64): live while round 1 is in play — {start, last, next, stolen, gone, done}; roccoBonus banks the +300 catch for the ledger.
  // start is the chase clock (15s, or Blitz clock); last the last second a vowel vanished at; next the next vowel index; stolen/gone the letters/indices; done once resolved.
  rocco:null,roccoBonus:0,
  // Anagram Rush (r66): the shuffled pool, the placed marks, and the banked payout.
  anagramPool:[],anagramUsed:[],anagramSrc:[],anagramBonus:0,
};
 const s=state,M=Math;
 const N=EVENT_NONE,EC=EVENT_CORRECT,EW=EVENT_WRONG,EO=EVENT_OVER,EH=EVENT_HINT,ET=EVENT_TIMEOUT;
 const dk=n=>s.score=M.max(0,s.score-n);const vc=()=>{if(s.vaultWord?.mega)s.mega=0;else s.vault=0;s.vaultWord=null};const sc=()=>{s.solved++,s.streak++,s.bestStreak=M.max(s.bestStreak,s.streak)};
 const gbr=()=>{const BK=' The golden streak is broken',was=s.goldenStreak,lost=s.goldenWon;if(!s.golden)return was>0?BK+'.':'';s.goldenStreak=0,dk(lost),s.goldenLost+=lost,s.goldenWon=0;if(lost>0)s.rescueStreak=0;return lost>0?`${BK} — +${lost} gold lost!`:was>0?BK+'.':'';}
 const ll=()=>(s.lives--,s.streak=0,gbr());
 // Double steal (r55): per-letter state derives the flags — reclaimed when all won back, paid when all escaped, done when all resolved.
 // A mixed end is done but neither, so the banner still names the escape while the chip clears.
 const fix=(t)=>{t.reclaimed=t.back&&(!t.double||t.back2);t.paid=t.lost&&(!t.double||t.lost2);t.done=(t.back||t.lost)&&(!t.double||(t.back2||t.lost2));};
 // Reclaim: typed back by hand in time, +25 per letter; every 3rd +50. Double: both back pays +100 more. Hint/wrong/post-escape: none.
 // Streak resets on ransom/gold loss. Vault/mega meters cap — a double rescue from 4 never reads 6/5.
 const ck=(rescue)=>{const t=s.thief;if(!t?.struck||t.done)return !1;let got=!1,last='',paidThis=!1,bonusThis=!1;
  for(const k of ['','2']){const sl=t['slot'+k],lt=t['letter'+k];if(sl<0||t['back'+k]||t['lost'+k])continue;if(s.filled[sl]===lt){t['back'+k]=!0,got=!0,last=lt;const [wd]=cw();if(rescue&&lt===wd[vl(wd)[sl]]){s.score+=RB,s.rescueBonus+=RB,t['rescued'+k]=!0,paidThis=!0;if(!t.rescuedRow)t.rescuedRow=t.jackpot?'GOLD':t.morph?'MORPH':t.chain?'CHAIN':'';s.rescueStreak++;if(s.rescueStreak%3===0){s.score+=SB,s.streakBonus+=SB;}if(s.vault<VL&&++s.vault>=VL)s.vaultReady=!0;if(s.mega<MVL&&++s.mega>=MVL)s.megaReady=!0;if(t.double&&t.rescued&&t.rescued2){s.score+=DRB,s.rescueBonus+=DRB,bonusThis=!0;}}}}
  if(!got)return !1;fix(t);sa(`You won your '${last}' back — the thief got nothing!${paidThis?` Rescued! +${RB} pts`:''}${bonusThis?` · Double rescue! +${DRB} pts`:''}`,t.rescued?'rescued':'thief');return !0;}
 const st=()=>{const t=s.thief;if(!t||t.struck)return;if(s.filled.filter(Boolean).length<M.min(2,s.filled.length))return;const sL=s.filled.findIndex(Boolean);t.struck=!0,t.slot=sL,t.letter=s.filled[sL],t.ransom=TRT;
  // Pencuri Ganda (r55–56): on a double round the thief takes a second filled vowel too, if the word has one (one vowel only falls back to single).
  // Both ransoms share the one-second clock: each letter carries its own 10s; rescuing one never frees the other.
  if(DOUBLE_THIEF_ROUNDS[s.mode]?.includes(s.round)){const sL2=s.filled.findIndex((v,i)=>v&&i!==sL);if(sL2>=0){t.double=!0,t.slot2=sL2,t.letter2=s.filled[sL2];s.filled[sL2]='';}}
  t.jackpot=s.golden&&s.goldenStreak===2,t.morph=!!s.morph,t.chain=!!s.chain;s.thiefStrikes+=1,s.tR=s.round;s.filled[sL]='';sa(tm(t,'strike',TRT),'thief');};
 // Rocco (r64): every 2s he steals the next vowel, left to right — skipping any backspaced away; a steal names the letter.
 const cv=()=>{const rc=s.rocco;if(!rc||rc.done)return;const now=s.mode==='blitz'?s.blitzTime:s.timeLeft,el=rc.start-now;if(el<=0||el%RVE!==0||el===rc.last)return;rc.last=el;const [wd]=cw(),vs=vl(wd);let k=rc.next;while(k<s.filled.length&&s.filled[k]==='')k++;if(k>=s.filled.length)return;rc.stolen.push(wd[vs[k]]),rc.gone.push(k),s.filled[k]='',rc.next=k+1;sa(`🦹 Rocco stole your '${wd[vs[k]]}' — catch the word in ${s.mode==='blitz'?s.blitzTime:s.timeLeft}s for +${RB2} pts!`,'rocco');};
 const pa=(i)=>{if(!pl()||s.mode!=='anagram'||s.anagramUsed[i])return N;const k=s.filled.indexOf('');if(k<0)return N;s.filled[k]=s.anagramPool[i],s.anagramUsed[i]=!0,s.anagramSrc[k]=i;return N;};
 const ua=(k)=>{if(!pl()||s.mode!=='anagram'||!s.filled[k])return N;const i=s.anagramSrc[k];if(i>=0)s.anagramUsed[i]=!1;s.filled[k]='',s.anagramSrc[k]=-1;return N;};
 const ta=(le)=>{if(!pl()||s.mode!=='anagram')return N;const i=s.anagramPool.findIndex((L,j)=>L===le&&!s.anagramUsed[j]);return i<0?N:pa(i);};
 const ah=()=>{if(!pl()||s.mode!=='anagram'||s.hintUsed)return N;const [wd]=cw(),k=s.filled.indexOf('');if(k<0)return N;const i=s.anagramPool.findIndex((L,j)=>L===wd[k]&&!s.anagramUsed[j]);if(i>=0)s.anagramUsed[i]=!0,s.anagramSrc[k]=i;s.filled[k]=wd[k],dk(HC),s.hintUsed=!0,sa(`Hint: a letter placed (−${HC} pts)`,'hint');return EH;};
 const asb=()=>{const [wd]=cw();if(s.filled.includes('')){sa('Arrange every letter first!','warn');return N;}const gw=s.filled.join('');if(gw===wd){const gn=AB+M.round((s.timeLeft/s.timeLimit)*TB);s.score+=gn,s.lastGain=gn,s.anagramBonus+=gn,sc(),sa(`Correct! +${gn} pts — unscrambled!`,'good');return rw(),EC;}const suffix=ll();sa(`Not quite — the word was ${wd}.${suffix}`,'bad'),rw();return s.lives<=0?EW|EO:EW;};
 const cw=()=>s.words[s.round-1]??null;
 // Vault: meter full — next advance deals a bonus word: 20s, +200. Mega Vault: 8 rescues — +500. Same rules; the vault always opens first.
 const oV=(mg)=>{const po=WORDS[s.difficulty].filter(([w])=>vl(w).length>0&&!s.words.some(([x])=>x===w));if(!po.length)return !1;const [w,c]=po[(r()*po.length)|0];s.words[s.round-1]=[w,c],s.vaultWord={target:w,clue:c,mega:!!mg},mg?s.megaReady=!1:s.vaultReady=!1,sr();return !0;};
 const at=(map)=>s.vaultWord?null:map[s.round]??null;
 // Wanted Word (r59): live while the current word is the wanted one, unresolved, not a vault word; wq() marks it lost.
 const wl=()=>s.round===s.wantedRound&&!s.wantedDone&&!s.vaultWord;
 const wq=()=>{if(s.round===s.wantedRound&&!s.wantedDone)s.wantedDone=!0;};
 const wl2=()=>s.round===s.wantedRound2&&!s.wantedDone2&&!s.vaultWord;
 const wq2=()=>{if(s.round===s.wantedRound2&&!s.wantedDone2)s.wantedDone2=!0;};
 const lk=(e,l)=>(e?{link:l,length:e.length}:null);
 const sa=(m,k)=>{s.message=m;s.messageKind=k;}
 const bc=n=>s.timeLeft=s.blitzTime=n;
 const pl=()=>s.phase===PHASE_PLAY;
 const sr=()=>{const [wd]=cw();s.blanks=skeleton(wd),s.filled=vl(wd).fill(''),s.focus=0,s.hintUsed=!1;const vw=s.vaultWord;
  const te=at(s.trapMap),sw=s.tP===2&&te?.second;s.trap=sw?{...sw,double:!0}:te;s.tS=sw?null:te?.second??null;
  const ce=at(s.chainMap);if(ce)s.trap={...sf(ce,s.cL),chain:!0},s.tS=null;s.chain=lk(ce,s.cL);
  const me=at(s.morphMap);s.morph=lk(me,s.mL);s.golden=at(s.goldenMap);
  // Thief: 1 strike/round, even on morph steps; never in vault. Double (r55–56): slot2/letter2 carry the second vowel.
  s.thief=vw?null:THIEF_ROUNDS[s.mode]?.includes(s.round)&&s.tR!==s.round?{struck:!1,slot:-1,letter:'',ransom:0,paid:!1,reclaimed:!1,rescued:!1,rescuedRow:'',again:s.thiefStrikes>0,double:!1,slot2:-1,letter2:'',back:!1,back2:!1,lost:!1,lost2:!1,done:!1,rescued2:!1}:null;
  // Rocco (r64): round 1 in every mode — word fully shown, clock is the 15s chase clock (Blitz clock in Blitz), bounty pays only once he has stolen ≥1 vowel.
  const rc=!vw&&ROCCO_ROUNDS[s.mode]?.includes(s.round);
  if(s.mode==='endless')s.timeLimit=rc?RT:lf(wd);else s.timeLimit=rc&&s.mode!=='blitz'?RT:TL[s.difficulty];
  s.timeLeft=vw?VT:s.mode==='blitz'?s.blitzTime:s.timeLimit;if(vw)s.vaultTime=VT;
  if(rc)s.filled=vl(wd).map((i)=>wd[i]);
  s.rocco=rc?{start:s.mode==='blitz'?s.blitzTime:RT,last:0,next:0,stolen:[],gone:[],done:!1}:null;
  // Anagram Rush (r66): the pool is the word's letters shuffled — never the word itself.
  if(s.mode==='anagram'){const pl=ss([...wd],r);if(pl.join('')===wd){let j=1;while(j<pl.length&&pl[j]===pl[0])j++;if(j<pl.length)[pl[0],pl[j]]=[pl[j],pl[0]];}s.anagramPool=pl,s.anagramUsed=pl.map(()=>!1),s.anagramSrc=new Array(wd.length).fill(-1),s.filled=new Array(wd.length).fill(''),s.blanks=[...wd];}
  const tip=vw?`🔒 ${vw.mega?'MEGA ':''}VAULT WORD — solve it in ${VT}s for +${vw.mega?MVB:VB} pts!`:rc?`🦹 ROCCO IS RUNNING! The vowels vanish one by one — catch the word in ${s.mode==='blitz'?'the Blitz clock':RT+'s'} for +${RB2} pts!`:s.mode==='anagram'?`🔀 ANAGRAM RUSH — unscramble the letters! Solve in ${s.timeLimit}s for +${AB} pts!`:s.mode==='endless'?EP[s.round]??'':'';
  sa(tip,vw?'vault':rc?'rocco':s.mode==='anagram'?'anagram':tip&&'info'||''),s.lastGain=0;
}
 const rw=()=>{const [wd]=cw();if(s.mode==='anagram'){s.filled=[...wd],s.anagramUsed=s.anagramPool.map(()=>!0);return;}s.filled=(s.blanks=[...wd]).filter(iv);};
 const eg=()=>(s.phase=PHASE_OVER,s.message='',EO);
 const nr=()=>{s.round++;if(s.round>s.roundsTotal)return eg();s.tP=s.cL=s.mL=1,s.morphFrozen=s.chainBroken=!1,s.morphSolved=[],sr();return N;}
 const av=(nx,aL,ms)=>{if(!nx)return !1;s.words[s.round-1]=[nx.target,nx.clue],aL(),sr(),sa(ms(),'info');return !0;}
 return {
  state,
  currentWord:cw,
  start(df,mo='classic',dt=new Date()){s.difficulty=df,s.mode=['blitz','endless','daily','anagram'].includes(mo)?mo:'classic',s.timeLimit=TL[df];
   const dr=s.mode==='daily'?cr(ds(dt)):r,d=DIFFICULTY[df];
   s.maxLives=d.lives,s.blitzMax=d.blitzTime,s.roundsTotal=s.mode==='anagram'?AR:bm(ROUNDS,BR,ER,DR)[s.mode],s.mode==='blitz'&&(s.blitzTime=s.blitzMax),s.mode==='daily'&&(s.difficulty='medium',s.timeLimit=TL.medium);
   s.words=s.mode==='endless'?['easy','medium','hard'].flatMap((t)=>pw(WORDS[t],EB,r)):pw(WORDS[s.difficulty],s.roundsTotal,dr);
   // Rocco (r64): the chase word needs two vowels — a one-vowel word (HILL in Endless) would end the chase after a single steal.
   // Swap it for the first unused word of the same length with ≥2 vowels, before the sets are dealt; same length keeps points and clock; deterministic, so Daily never shifts.
   for(const rd of ROCCO_ROUNDS[s.mode]??[]){const ix=rd-1;if(ix>=s.words.length)continue;const [w]=s.words[ix];if(vl(w).length>=2)continue;const pool=s.mode==='endless'?WORDS[rd<=EB?'easy':rd<=2*EB?'medium':'hard']:WORDS[s.difficulty],used=new Set(s.words.map(([x])=>x)),cand=pool.find(([x])=>x.length===w.length&&vl(x).length>=2&&!used.has(x));if(cand)s.words[ix]=cand;}
   Object.assign(s,s.mode==='anagram'?{trapMap:{},chainMap:{},morphMap:{},goldenMap:{}}:aS(s.words,s.mode,s.difficulty,dr));
   s.chainPending=s.morphPending=s.jackpotStolen=!1,s.lastMorphClimbed=null,s.phase=PHASE_PLAY,s.lives=s.maxLives;
   s.round=s.score=s.streak=s.bestStreak=s.solved=s.goldenStreak=s.bestGoldenStreak=s.goldenWon=s.goldenLost=s.goldenJackpot=s.thiefLost=s.rescueBonus=s.rescueStreak=s.streakBonus=s.thiefStrikes=s.tR=0,s.vault=0,s.vaultReady=!1,s.vaultWord=null,s.vaultTime=0,s.vaultBonus=0,s.mega=0,s.megaReady=!1,s.megaBonus=0,s.rocco=null,s.roccoBonus=0,s.anagramBonus=0,s.wantedRound=CHAIN_ROUNDS[s.mode]?.[0]??0,s.wantedDone=!1,s.wantedPaid=!1,s.wantedRound2=WANTED_ROUND2[s.mode]??0,s.wantedDone2=!1,s.wantedPaid2=!1;nr();return N;
},
  // Thief: 2 filled → snatches 1st; 1/round. Anagram Rush (r66): any letter goes to the pool instead.
  typeVowel(le){if(s.mode==='anagram')return ta(le);if(!pl()||!VOWELS.includes(le))return N;const sL=s.filled.indexOf('');if(sL===-1)return N;s.filled[sL]=le,s.focus=M.min(sL+1,s.filled.length-1);st(),ck(!0);return N;},
  pickAnagram:pa,unpickAnagram:ua,typeAnagram:ta,
  backspace(){if(s.mode==='anagram'){if(!pl())return N;const i=s.filled.findLastIndex(Boolean);return i<0?N:ua(i);}if(!pl())return N;const i=s.filled.findLastIndex(Boolean);if(i<0)return N;s.filled[i]='',s.focus=i;return N;},
  hint(){if(s.mode==='anagram')return ah();if(!pl()||s.hintUsed)return N;const [wd]=cw(),sL=s.filled.indexOf(''),vs=vl(wd);if(sL===-1)return N;s.filled[sL]=wd[vs[sL]];dk(HC),s.hintUsed=!0,sa(`Hint: a vowel revealed (−${HC} pts)`,'hint'),ck();return EH;},
  skip(){if(!pl())return N;const [wd]=cw();wq(),wq2();if(s.rocco)s.rocco.done=!0;if(s.vaultWord){const mg=s.vaultWord.mega;vc(),sa(`Skipped — the ${mg?'mega ':''}vault word was ${wd}. +0 pts.`,'info'),rw();return EW;}s.streak=0,sa(`Skipped — the word was ${wd}.${gbr()}`,'info'),rw();return EW;},
  submit(){
   if(!pl())return N;
   // Anagram Rush (r66): its own submit.
   if(s.mode==='anagram')return asb();
   const bz=s.mode==='blitz';
   if(s.filled.includes('')){sa('Fill every blank first!','warn');return N;}
   const [wd,clue]=cw(),sl=vl(wd),gw=[...wd].map((l,i)=>(iv(l)?s.filled[sl.indexOf(i)]:l)).join('');
   // Vault word: +200 solve, 0 miss, no life lost. Mega Vault: +500, same rules.
   if(s.vaultWord){const mg=s.vaultWord.mega,bn=mg?MVB:VB;if(gw===wd){s.score+=bn,mg?s.megaBonus+=bn:s.vaultBonus+=bn,s.lastGain=bn,sc(),vc(),sa(`🔒 ${mg?'MEGA ':''}VAULT WORD solved! +${bn} pts — the ${mg?'mega ':''}vault is open!`,'good');return rw(),EC;}sa(`🔒 ${mg?'Mega Vault':'Vault'} word missed — the ${mg?'mega ':''}vault closes. +0 pts.`,'bad'),vc();return rw(),EW;}
   const th=s.trap&&s.trap.alternatives.includes(gw),sk=wd.replace(/[AEIOU]/g,'_');
   if(gw===wd){
    // Rocco (r64): +300 pays only once he has stolen ≥1 vowel — solve it before he starts running and the word pays normal points only.
    const rc=s.rocco&&!s.rocco.done&&s.rocco.stolen.length>0;
    const {morph:m,chain:c,golden:g}=s,tb=bz?0:M.round((s.timeLeft/s.timeLimit)*TB),sb=1+M.min(s.streak,10)*.1,cb=c?CB*(c.link-1):0,mb=m?MB*(m.link-1):0,ng=g?s.goldenStreak+1:0,gb=GB*ng,jk=g&&ng===3&&!s.jackpotStolen?GJ:0,wn=wl()&&!s.hintUsed&&!(s.thief?.lost||s.thief?.lost2),wn2=wl2()&&!s.hintUsed&&!(s.thief?.lost||s.thief?.lost2),gn=M.round((BP+wd.length*LP+tb)*sb)+cb+mb+gb+jk+(wn?WB:0)+(wn2?WB:0)+(rc?RB2:0);
    s.score+=gn,s.lastGain=gn,sc();
    if(rc){s.roccoBonus+=RB2;s.rocco.done=!0;}
    if(wl()){s.wantedDone=!0;if(wn)s.wantedPaid=!0;}
    if(wl2()){s.wantedDone2=!0;if(wn2)s.wantedPaid2=!0;}
    if(bz)bc(M.min(s.blitzMax,s.blitzTime+BBT));
    sa(`Correct! +${gn} pts${s.streak>1?` — streak ×${sb.toFixed(1)}`:''}${bz?` · +${BBT}s`:''}${g?` — ✦ golden vowel! +${gb}${ng>1?` — golden streak ×${ng}!`:''}`:''}${jk>0?` — ✦ GOLDEN JACKPOT +${jk} — all three golden rounds solved!`:g&&ng===3&&s.jackpotStolen?` — 🦹 the thief stole the +${GJ} jackpot!`:''}${m?` — morph step ${m.link}/${m.length} solved!${mb?` +${mb} morph bonus`:''}${m.link<m.length?(s.morphFrozen?' — 🦹 the thief froze the ladder! No more morph steps.':' The word morphs…'):' — ladder complete!'}`:s.trap?(s.tS?' — trap dodged! One more trap word coming…':c?` — chain link ${c.link}/${c.length} dodged!${cb?` +${cb} chain bonus`:''}${c.link<c.length?(s.chainBroken?' — 🦹 the thief broke the chain! No more links.':' Another link coming…'):' — chain complete!'}`:' — trap dodged!'):''}${wn||wn2?` — ⭐ KATA BURONAN ${wn2?'KE-2 ':''}+${WB} — solved clean!`:''}${rc?` — 🦹 ROCCO CAUGHT! +${RB2} pts`:''}`,'good');
    if(g){s.goldenStreak=ng,s.bestGoldenStreak=M.max(s.bestGoldenStreak,s.goldenStreak),s.goldenWon+=gb;if(jk>0)s.goldenJackpot=jk;}
    s.doubleTrapPending||=!!s.tS;
    if(c&&c.link<c.length&&!s.chainBroken)s.chainPending=!0;
    if(m){s.morphSolved.push(wd),m.link<m.length&&!s.morphFrozen?s.morphPending=!0:m.link===m.length&&(s.lastMorphClimbed=[...s.morphSolved]);}
    if(s.streak===5)s.message+=' 🔥 5 in a row — Master Thief pace!';
    return rw(),EC;
 }
   const suffix=ll();wq(),wq2();if(s.rocco)s.rocco.done=!0;
   if(bz){bc(M.max(0,s.blitzTime-BPT));if(s.blitzTime<=0)return sa(`Not quite — the word was ${wd}. Out of time!${suffix}`,'bad'),rw(),EW|EO;}
   sa(th?`Trap! ${sk} also spells ${gw} — the clue said "${clue}".${suffix}`:`Not quite — the word was ${wd}.${suffix}`,'bad'),rw();return s.lives<=0?EW|EO:EW;
},
  advance(){
   if(!pl())return N;if(s.lives<=0)return eg();
   // Vault: open the bonus word now — vault first, then Mega Vault. Both can never be ready at once: vault fills at 5, mega at 8.
   // The vault is always consumed at the next advance, so the Mega Vault queues behind it, never beside it. Endless: 30/40; Classic: 9/never; Blitz: 10/12.
   if(s.vaultReady&&!s.vaultWord){s.vaultReady=!1;if(oV())return N;}
   if(s.megaReady&&!s.vaultWord){s.megaReady=!1;if(oV(!0))return N;}
   for(const [f,n,b,m] of [['doubleTrapPending',at(s.trapMap)?.second,()=>s.tP=2,()=>'Double trap! A second trap word — same round, same clue rule.'],['chainPending',at(s.chainMap)?.queue[s.cL-1],()=>s.cL++,()=>`⛓ Chain continues! Same skeleton, new clue — link ${s.cL}/${at(s.chainMap).length}.`],['morphPending',at(s.morphMap)?.queue[s.mL-1],()=>s.mL++,()=>`🔀 The word morphs! One letter changed — step ${s.mL}/${at(s.morphMap).length}.`],]) if(s[f]&&(s[f]=!1,av(n,b,m)))return N;
   return nr();
},
  quit(){s.phase=PHASE_TITLE;return N;},
  tick(){
   if(!pl())return N;
   // Ransom: at 0 he escapes; letter stays stolen. Double: every outstanding letter escapes at once, −100 each.
   const t=s.thief;if(t&&t.struck&&!t.done){ck();
    if(!t.done){
     if((--t.ransom)<=0){let n=0;if(!t.back&&!t.lost){t.lost=!0,n++;}if(t.double&&!t.back2&&!t.lost2){t.lost2=!0,n++;}fix(t);dk(TR*n),s.thiefLost+=TR*n,s.jackpotStolen||=t.jackpot,s.rescueStreak=0;s.morphFrozen||=!!s.morph,s.chainBroken||=!!s.chain;sa(tm(t,'escape'),'thief');}else sa(tm(t,'tick',t.ransom),'thief');}}
   if(s.vaultWord){if(--s.vaultTime>0){s.timeLeft=s.vaultTime;return N;}sa(`🔒 Time's up — the ${s.vaultWord.mega?'mega ':''}vault word got away. +0 pts.`,'bad'),rw(),vc();wq(),wq2();return ET;}
   if(s.mode==='blitz'){bc(s.blitzTime-1);if(s.blitzTime>0){cv();return N;}if(s.rocco)s.rocco.done=!0;s.lives=s.streak=0,sa(`Time's up — the heist is over!${gbr()}`,'bad');wq(),wq2();return ET|EO;}
   s.timeLeft--;if(s.timeLeft>0){cv();return N;}const [wd]=cw();if(s.rocco)s.rocco.done=!0;sa(s.rocco?`Time's up — Rocco got away with ${wd}!${ll()}`:`Time's up — the word was ${wd}.${ll()}`,'bad'),rw();wq(),wq2();return s.lives<=0?ET|EO:ET;
},
};
}
