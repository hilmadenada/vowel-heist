import{ANAGRAM_BONUS,BLITZ_TIME,GOLDEN_BONUS,GOLDEN_JACKPOT,MEGA_VAULT_BONUS,MEGA_VAULT_LETTERS,RESCUE_BONUS,ROCCO_BONUS,STREAK_BONUS,THIEF_RANSOM,VAULT_BONUS,VAULT_LETTERS,VOWELS,WANTED_BONUS,isVowel,tierForWord} from './words.js';
import{gradeFor,ledgerRows} from './game.js';
import{lootSVG,mascotSVG,vaultSVG} from './art.js';
export const SCREEN_TITLE='title',SCREEN_PLAY='play',SCREEN_OVER='over';
const gw=(s)=>s.words.length?s.words[s.round-1]:[''];
const tk=(s)=>s.thief?.struck&&!s.thief.done;
const rn=(s)=>{const t=s.thief;return t?.double?((!t.back&&!t.lost)?1:0)+((!t.back2&&!t.lost2)?1:0):1;};
/** Changed letter of the last solved morph step; null otherwise. */
export function morphChange(s){
 if(!s.morph||s.morph.link<2||!s.morphSolved.length)return null;
 const [wd]=gw(s),pv=s.morphSolved[s.morphSolved.length-1];
 if(!wd||!pv||pv.length!==wd.length)return null;
 const ix=[...wd].findIndex((L,i)=>L!==pv[i]);if(ix===-1)return null;
 return {index:ix,note:`${wd[ix]} was ${pv[ix]}`};
}
/** Morph ladder strip: solved as words, current as skeleton, future '?'. */
export function morphLadder(s){
 if(!s.morph)return null;
 const [wd]=gw(s);
 if(!wd)return null;
 const ch=morphChange(s),steps=[];
 for(let i=0;i<s.morph.length;i++){
  const link=i+1;
  if(link<s.morph.link){
   const sv=s.morphSolved[i];if(!sv)return null;
   const pv=i===0?null:s.morphSolved[i-1];const changed=pv?[...sv].findIndex((L,j)=>L!==pv[j]):-1;
   steps.push({link,status:'done',text:sv,changed});
 }else if(link===s.morph.link){
   const changed=ch?ch.index:-1;const text=[...wd].map((L,j)=>(isVowel(L)&&j!==changed?'·':L)).join('');
   const fr=!!s.morphFrozen;const threat=!fr&&tk(s);steps.push({link,status:fr?'frozen':'current',text,changed,threat});
 }else{
   steps.push({link,status:'next',text:'?',changed:-1});
 }
}
 return steps;
}
/** Chain strip: solved as words, current as skeleton, future '?'. */
export function chainLadder(s){
 if(!s.chain)return null;
 const et=s.chainMap?.[s.round];
 if(!et)return null;
 const [wd]=gw(s);if(!wd)return null;const steps=[];
 for(let i=0;i<s.chain.length;i++){
  const link=i+1;
  if(link<s.chain.link){
   const sv=link===1?et.target:et.queue[link-2]?.target;if(!sv)return null;
   steps.push({link,status:'done',text:sv,changed:-1});
 }else if(link===s.chain.link){
   const text=[...wd].map((L)=>(isVowel(L)?'·':L)).join('');const broken=!!s.chainBroken;
   const threat=!broken&&tk(s);steps.push({link,status:broken?'broken':'current',text,changed:-1,threat});
 }else{
   steps.push({link,status:'next',text:'?',changed:-1});
 }
}
 return steps;
}
/** Stakes panel: one row per system the thief can take. */
export function stakesRows(state){
 const s=state;
 const nx=(m)=>{const r=Object.keys(m||{}).map(Number).filter(x=>x>s.round);return r.length?Math.min(...r):0;};
 const row=(icon,label,steps,map)=>{
  if(steps){
   const lv=tk(s),ransom=lv&&steps.some((s)=>s.threat)?s.thief.ransom:0;
   const rescued=!!s.thief?.reclaimed&&s.thief.rescuedRow===label;
   return {icon,label,steps,ransom,rescued};
 }
  const n=nx(map);
  return {icon,label,text:n?`next · round ${n}`:'done'};
};
 const rows=[row('⛓','CHAIN',chainLadder(state),s.chainMap),row('🔀','MORPH',morphLadder(state),s.morphMap)];
 const mu=s.goldenStreak+1;
 let go;
 let hot=false;
 if(s.goldenJackpot>0){go=`★ JACKPOT +${s.goldenJackpot} won`;hot=true;}
 else if(s.jackpotStolen&&s.bestGoldenStreak>=3) go='🦹 jackpot stolen';
 else if(s.golden){go=`this gold pays +${GOLDEN_BONUS*mu}`;if(s.goldenStreak>=1) go+=` · +${s.goldenWon} banked`;hot=true;}
 else if(s.goldenStreak>=1){go=`×${s.goldenStreak} · +${s.goldenWon} banked`;if(nx(s.goldenMap)) go+=` · jackpot +${GOLDEN_JACKPOT} at stake`;hot=true;}
 else {const n=nx(s.goldenMap);go=n?`next gold · round ${n}`:'done';}
 const lv=tk(s);
 const jackpot=lv&&!!s.thief.jackpot;
 const rescued=!!s.thief?.reclaimed&&s.thief.rescuedRow==='GOLD';
 rows.push({icon:'✦',label:'GOLD',text:go,hot,ransom:jackpot?s.thief.ransom:0,jackpot,rescued});
 return rows;
}
/** Morph ladder climbed this game, for the end screen. */
export function morphClimbed(s){
 const words=s.lastMorphClimbed;
 if(!words||!words.length)return null;
 return words.map((wd,i)=>{const pv=i===0?null:words[i-1];const changed=pv?[...wd].findIndex((L,j)=>L!==pv[j]):-1;return {link:i+1,status:'done',text:wd,changed};});
}
export function createRenderer(d){
 const $=(id)=>d.getElementById(id);
 const mk=(t)=>d.createElement(t);
 const elements={
  tS:$('screen-title'),pS:$('screen-play'),oS:$('screen-over'),bT:$('best-title'),sr:$('hud-score'),bP:$('hud-best'),rd:$('hud-round'),dt:$('hud-dots'),
  li:$('hud-lives'),sk:$('hud-streak'),gS:$('hud-golden'),thiefChip:$('hud-thief'),vault:$('hud-vault'),cl:$('clue'),ti:$('tiles'),tF:$('timer-fill'),tT:$('timer-text'),
  message:$('message'),gP:$('gain-pop'),pausedBanner:$('paused-banner'),hintButton:$('btn-hint'),skipButton:$('btn-skip'),submitButton:$('btn-submit'),pauseButton:$('btn-pause'),menuButton:$('btn-menu'),wantedChip:$('wanted-chip'),
  fS:$('final-score'),fL:$('final-ledger'),fV:$('final-solved'),fK:$('final-streak'),fG:$('final-golden'),fJ:$('final-jackpot'),finalThief:$('final-thief'),dS:$('daily-streak'),fR:$('final-grade'),
  nB:$('new-best'),muteButton:$('btn-mute'),hA:$('hero-art'),mP:$('mascot-play'),lA:$('loot-art'),mO:$('mascot-over'),rL:$('rocco-line'),tB:$('trap-banner'),roccoBanner:$('rocco-banner'),anagramBanner:$('anagram-banner'),vowelKeys:$('vowel-keys'),
  gB:$('golden-banner'),thiefBanner:$('thief-banner'),morphLadder: $('morph-ladder'),stakesPanel: $('stakes-panel'),mC:$('morph-climbed'),
};
 const e=elements;
 let lm='';
 let anagramPick=null,anagramUnpick=null;
 if(e.hA) e.hA.innerHTML=vaultSVG()+mascotSVG('idle');
 if(e.lA) e.lA.innerHTML=lootSVG();
 function sw(sc){e.tS.hidden=sc!==SCREEN_TITLE;e.pS.hidden=sc!==SCREEN_PLAY;e.oS.hidden=sc!==SCREEN_OVER;}
 const hr=(lives,maxLives)=>'♥'.repeat(Math.max(0,lives))+'♡'.repeat(Math.max(0,maxLives-lives));
 function pL(ct,steps){
  steps.forEach((st,i)=>{
   if(i>0){const arrow=mk('span');arrow.className='ladder-arrow';arrow.textContent='→';ct.appendChild(arrow);}
   const el=mk('span');
   el.className=`ladder-step ${st.status}`;
   if(st.threat) el.classList.add('threat');
   [...st.text].forEach((L,j)=>{
    const s=mk('span');
    s.textContent=L;
    if(L==='·') s.className='ladder-blank';
    else if(j===st.changed) s.className='ladder-changed';
    el.appendChild(s);
  });
   ct.appendChild(el);
 });
}
 function dA(s,wd){
  [...wd].forEach((L,ix)=>{
   const tl=mk('span');tl.className='tile blank';
   const v=s.filled[ix]??'';
   tl.textContent=v;
   if(v!==''){tl.classList.add('filled');tl.addEventListener('click',()=>anagramUnpick&&anagramUnpick(ix));}
   else{tl.classList.add('empty');if(ix===s.filled.indexOf(''))tl.classList.add('active');}
   if(s.messageKind==='good')tl.classList.add('good');
   if(s.messageKind==='bad')tl.classList.add('bad');
   e.ti.appendChild(tl);
  });
  const pool=mk('div');pool.className='anagram-pool';
  s.anagramPool.forEach((L,i)=>{
   const tl=mk('span');tl.className='tile pool';
   tl.textContent=s.anagramUsed[i]?'':L;
   if(s.anagramUsed[i])tl.classList.add('used');
   else tl.addEventListener('click',()=>anagramPick&&anagramPick(i));
   pool.appendChild(tl);
  });
  e.ti.appendChild(pool);
 }
 function dT(s){
  const [wd]=gw(s);
  e.ti.innerHTML='';
  e.ti.classList.toggle('wanted',(s.round===s.wantedRound&&!s.wantedDone||s.round===s.wantedRound2&&!s.wantedDone2)&&!s.vaultWord);
  e.ti.classList.toggle('shake',s.messageKind==='bad');
  e.ti.classList.toggle('bounce',s.messageKind==='good');
  if(s.mode==='anagram')return dA(s,wd);
  if(!wd)return;
  const ch=morphChange(s);
  const gd=s.golden;
  let so=-1;
  [...wd].forEach((L,ix)=>{
   const tl=mk('span');tl.className='tile';
   if(ch&&ix===ch.index) tl.classList.add('changed');
   if(gd&&ix===gd.slot) tl.classList.add('golden');
   if(isVowel(L)){
    so++;
    const filled=s.filled[so]??'';
    tl.classList.add('blank');
    tl.textContent=filled||'';
    if(filled!=='') tl.classList.add('filled');
    // Thief's mark: stolen blanks stay empty, dark red, until won back.
    if(filled===''&&((s.thief?.struck&&(so===s.thief.slot||so===s.thief.slot2))||s.rocco?.gone.includes(so))) tl.classList.add('stolen');
    if(filled==='') tl.classList.add(s.messageKind==='good'||s.messageKind==='bad'?'revealed':'empty');
    if(s.messageKind==='good') tl.classList.add('good');
    if(s.messageKind==='bad') tl.classList.add('bad');
    if(filled===''&&s.messageKind===''){const fe=s.filled.findIndex((v)=>v==='');if(so===fe) tl.classList.add('active');}
  }else{
    tl.classList.add('consonant');
    tl.textContent=L;
  }
   e.ti.appendChild(tl);
 });
}
 function dP(state,b){
  const s=state;
  const [wd,cl]=s.words[s.round-1];
  const bz=s.mode==='blitz',en=s.mode==='endless',dy=s.mode==='daily',an=s.mode==='anagram';
  e.sr.textContent=s.score;
  e.bP.textContent=b;
  e.rd.textContent=bz?`Word ${s.round} · ${s.solved} solved`:en?`Word ${s.round} · ${s.solved} solved · ${tierForWord(wd)} tier`:dy?`Daily Heist · Round ${s.round} / 10`:an?`🔀 Anagram Rush · Round ${s.round} / ${s.roundsTotal}`:`Round ${s.round} / ${s.roundsTotal}`;
  e.dt.textContent=(bz||en)?'':'●'.repeat(s.round-1)+'○'.repeat(s.roundsTotal-s.round+1);
  e.li.textContent=hr(s.lives,s.maxLives);
  e.li.classList.toggle('low',s.lives===1);
  e.sk.textContent=s.streak>1?`🔥 ${s.streak} in a row`:'';
  e.sk.classList.toggle('hot',s.streak>=3);
  if(e.gS){e.gS.hidden=s.goldenStreak<1;if(s.goldenStreak>=1) e.gS.textContent=`✦ ×${s.goldenStreak} · +${s.goldenWon}`;}
  if(e.thiefChip){const lv=tk(s);e.thiefChip.hidden=!lv;if(lv) e.thiefChip.textContent=`🦹 ${s.thief.ransom}s · −${rn(s)*THIEF_RANSOM} pts`;}
  // Vault meter: full at 5 the vault opens, at 8 the Mega Vault (+500).
  if(e.vault){const vw=s.vaultWord,mg=vw?.mega;
   e.vault.textContent=s.mode==='anagram'?`🔀 ANAGRAM · +${ANAGRAM_BONUS} / word`:vw?`🔒 ${mg?'MEGA ':''}VAULT WORD · +${mg?MEGA_VAULT_BONUS:VAULT_BONUS}`:s.megaReady?`🔒 MEGA VAULT OPEN!`:s.vault>=VAULT_LETTERS?`🔒 ${s.vault}/${VAULT_LETTERS} · VAULT OPEN!`:s.mega>=VAULT_LETTERS?`🔒 ${s.vault}/${VAULT_LETTERS} · MEGA ${s.mega}/${MEGA_VAULT_LETTERS}`:`🔒 ${s.vault}/${VAULT_LETTERS}`;
   e.vault.classList.toggle('full',s.mode==='anagram'||s.vault>=VAULT_LETTERS||s.megaReady||!!vw);}
  e.cl.textContent=cl;
  if(e.wantedChip){const w2=s.round===s.wantedRound2&&!s.wantedDone2&&!s.vaultWord,wn=w2||s.round===s.wantedRound&&!s.wantedDone&&!s.vaultWord;e.wantedChip.hidden=!wn;if(wn)e.wantedChip.textContent=`⭐ KATA BURONAN ${w2?'KE-2 ':''}+${WANTED_BONUS}`;}
  const md=s.messageKind==='good'?'happy':s.messageKind==='bad'?'sad':'idle';
  if(e.mP&&md!==lm){e.mP.innerHTML=mascotSVG(md);lm=md;}
  if(e.tB){
   e.tB.hidden=!(s.trap||s.morph);
   if(s.morph){
    e.tB.classList.toggle('chain',false);
    e.tB.classList.toggle('morph',true);
    e.tB.textContent=s.morphFrozen?`🔀 MORPH — the ladder is frozen! The thief escaped — no more steps.`:`🔀 MORPH — step ${s.morph.link}/${s.morph.length}! One letter changed, a new word.`;
  }else if(s.trap){
    e.tB.classList.toggle('chain',!!s.chain);
    e.tB.classList.toggle('morph',false);
    e.tB.textContent=s.chain?s.chainBroken?`⛓ CHAIN TRAP — the chain is broken! The thief escaped — no more links.`:`⛓ CHAIN TRAP — link ${s.chain.link}/${s.chain.length}! Same skeleton, new clue — the clue decides each word.`:s.trap.double?'⚠⚠ DOUBLE TRAP — two trap words in this round! The clue decides each one.':'⚠ Trap word — this skeleton fits more than one word. The clue decides!';
  }else{
    e.tB.classList.toggle('chain',false);
    e.tB.classList.toggle('morph',false);
  }
 }
  if(e.gB){
   e.gB.hidden=!s.golden;
   if(s.golden){const mu=s.goldenStreak+1;e.gB.textContent=s.goldenStreak>=2?`✦ GOLDEN STREAK ×${mu} — this gold pays +${GOLDEN_BONUS*mu}! Win the +${GOLDEN_JACKPOT} JACKPOT — or lose +${s.goldenWon} gold.`:s.goldenStreak>=1?`✦ GOLDEN STREAK ×${mu} — this gold pays +${GOLDEN_BONUS*mu}! Miss it and you lose +${s.goldenWon} gold.`:`✦ GOLDEN VOWEL — one golden blank pays +${GOLDEN_BONUS} if you solve this word!`;}
 }
  if(e.thiefBanner){
   e.thiefBanner.hidden=!s.thief||s.thief.reclaimed;
   if(s.thief&&!s.thief.reclaimed){
    const t=s.thief;
    const jp=s.thief.jackpot?' AND THE JACKPOT':'';const jpPaid=s.thief.jackpot?' and the jackpot':'';
    const morphRisk=s.morph?' The ladder freezes if he escapes!':'';const morphFrozen=s.morphFrozen?' The morph ladder is frozen!':'';
    const chainRisk=s.chain?' The chain breaks if he escapes!':'';const chainBroken=s.chainBroken?' The chain is broken!':'';
    // Double steal (r55): names what is still at risk, each at −100.
    const out=[];if(!t.back&&!t.lost)out.push(`'${t.letter}'`);if(t.double&&!t.back2&&!t.lost2)out.push(`'${t.letter2}'`);
    const lost=[];if(t.lost)lost.push(`'${t.letter}'`);if(t.double&&t.lost2)lost.push(`'${t.letter2}'`);
    const outL=out.join(' and '),lostL=lost.join(' and ');
    e.thiefBanner.textContent=!s.thief.struck?s.thief.again?`🦹 HE'S BACK! PENCURI VOKAL is lurking again — the rival thief is back for more!`:`🦹 PENCURI VOKAL is lurking — a rival thief haunts this round!`:t.double?(t.done&&lost.length?`🦹 PENCURI VOKAL got away with ${lost.length*THIEF_RANSOM} pts${t.again?' again':''}${jpPaid}!${morphFrozen}${chainBroken} Type ${lostL} to finish the word.`:`🦹🦹 PENCURI GANDA! Stole ${outL} — ${out.length>1?'save both':'win it back'} in ${t.ransom}s or lose ${rn(s)*THIEF_RANSOM} pts${jp}!${morphRisk}${chainRisk}`):s.thief.paid?s.thief.again?`🦹 PENCURI VOKAL got away with ${THIEF_RANSOM} pts again${jpPaid}!${morphFrozen}${chainBroken} Type '${s.thief.letter}' to finish the word.`:`🦹 PENCURI VOKAL got away with ${THIEF_RANSOM} pts${jpPaid}!${morphFrozen}${chainBroken} Type '${s.thief.letter}' to finish the word.`:s.thief.again?`🦹 HE'S BACK! PENCURI VOKAL struck again — stole your '${s.thief.letter}' — win it back in ${s.thief.ransom}s or lose ${THIEF_RANSOM} pts${jp}!${morphRisk}${chainRisk}`:`🦹 PENCURI VOKAL! He stole your '${s.thief.letter}' — win it back in ${s.thief.ransom}s or lose ${THIEF_RANSOM} pts${jp}!${morphRisk}${chainRisk}`;
  }
 }
  // Rocco Chase banner (r64): live while the chase runs — names the vowels stolen and the countdown.
  if(e.roccoBanner){
   const rc=s.rocco;
   e.roccoBanner.hidden=!rc||rc.done;
   if(rc&&!rc.done){
    const secs=s.mode==='blitz'?s.blitzTime:s.timeLeft;
    const when=s.mode==='blitz'?'before the clock runs out':`in ${secs}s`;
    const took=rc.stolen.length?`He stole your ${rc.stolen.map((l)=>`'${l}'`).join(' and ')} — `:'The vowels vanish one by one — ';
    e.roccoBanner.textContent=`🦹 ROCCO IS RUNNING! ${took}catch the word ${when} for +${ROCCO_BONUS} pts!`;
  }
 }
  if(e.morphLadder){
   const ld=morphLadder(state);e.morphLadder.hidden=!ld;
   if(ld){e.morphLadder.innerHTML='';pL(e.morphLadder,ld);}
 }
  if(e.anagramBanner){
   const an=s.mode==='anagram';
   e.anagramBanner.hidden=!an;
   if(an)e.anagramBanner.textContent=`🔀 ANAGRAM RUSH — unscramble the letters! ${s.anagramPool.length} letters · +${ANAGRAM_BONUS} pts a word · ${s.timeLeft}s left`;
 }
  // The stakes panel gathers everything the thief can take. Anagram Rush has no thief systems.
  if(e.stakesPanel)e.stakesPanel.hidden=s.mode==='anagram';
  if(e.stakesPanel&&s.mode!=='anagram'){
   const rows=stakesRows(state);
   e.stakesPanel.innerHTML='';
   const hd=mk('p');
   hd.className='stakes-title';
   hd.textContent=`⚠ WHAT'S AT STAKE`;
   e.stakesPanel.appendChild(hd);
   if(s.rescueStreak>0){
    const bonus=s.rescueStreak % 3===0&&!!s.thief?.rescued;
    const badge=mk('span');
    badge.className = 'stakes-streak' + (bonus ? ' bonus' : '');
    badge.textContent=`🛡 PENYELAMAT ×${s.rescueStreak}`+(bonus?` · +${STREAK_BONUS} pts`:'');
    hd.appendChild(badge);
  }
   rows.forEach((row)=>{
    const div=mk('div');div.className='stakes-row';
    const la=mk('span');la.className='stakes-label';la.textContent=`${row.icon} ${row.label}`;div.appendChild(la);
    if(row.steps){
     const sp=mk('div');
     sp.className=row.label === 'CHAIN' ? 'morph-ladder stakes-strip chain-ladder':'morph-ladder stakes-strip';
     pL(sp,row.steps);
     div.appendChild(sp);
   }else{
     const t=mk('span');
     t.className=row.hot?'stakes-text gold':'stakes-text';
     t.textContent=row.text;
     div.appendChild(t);
   }
    if(row.ransom){
     div.classList.add('ransom-live');
     const cd=mk('span');
     cd.className = 'stakes-ransom';
     cd.textContent=`🦹 ${row.ransom}s · −${rn(s)*THIEF_RANSOM} pts`+(row.jackpot?` · jackpot +${GOLDEN_JACKPOT}`:'');
     div.appendChild(cd);
   }
    if(row.rescued){
     div.classList.add('rescued');
     const rs=mk('span');
     rs.className = 'stakes-rescued';
     rs.textContent=`✓ DISELAMATKAN +${RESCUE_BONUS} pts`;
     div.appendChild(rs);
   }
    e.stakesPanel.appendChild(div);
  });
 }
  const bm=s.blitzMax||BLITZ_TIME;
  const pct=bz?Math.max(0,Math.round((s.timeLeft/bm)*100)):Math.max(0,Math.round((s.timeLeft/s.timeLimit)*100));
  e.tF.style.width=`${pct}%`;
  e.tF.classList.toggle('low',s.timeLeft<=5);
  e.tT.textContent=`${s.timeLeft}s`;
  e.message.hidden = (s.messageKind === 'thief' && !s.thief?.reclaimed) || (s.messageKind === 'rocco' && !!s.rocco && !s.rocco.done) || s.messageKind === 'anagram';
  e.message.textContent=s.message;
  e.message.className=`message ${s.messageKind}`;
  if(s.messageKind==='good'&&s.lastGain>0){
   e.gP.textContent=`+${s.lastGain}`;
   e.gP.classList.remove('show');
   void e.gP.offsetWidth;
   e.gP.classList.add('show');
 }else{e.gP.classList.remove('show');}
  e.hintButton.disabled=s.hintUsed;
  if(e.vowelKeys)e.vowelKeys.hidden=s.mode==='anagram';
  dT(state);
}
 function dO(s,b,nb){
  e.fS.textContent=s.score;
  if(e.fL){const rows=ledgerRows(s);e.fL.hidden=!rows.length;
   if(rows.length){e.fL.innerHTML='';
    const hd=mk('span');hd.textContent='📒 ';e.fL.appendChild(hd);
    rows.forEach(([label,amount],i)=>{if(i){const sep=mk('span');sep.textContent=' · ';e.fL.appendChild(sep);}
     const chip=mk('span');chip.className='lg-chip';chip.textContent=`${label} +${amount}`;e.fL.appendChild(chip);});}}
  if(e.mC){const climbed=morphClimbed(s);e.mC.hidden=!climbed;
   if(climbed){
    e.mC.innerHTML='';
    const label=mk('span');label.className='title-ladder-label';label.textContent='🔀 Ladder climbed:';e.mC.appendChild(label);
    pL(e.mC,climbed);
  }
 }
  const ew=Object.values(s.trapMap).reduce((n,t)=>n+(t.double?1:0),0)+Object.values(s.chainMap).reduce((n,c)=>n+(c.length-1),0)+Object.values(s.morphMap).reduce((n,m)=>n+(m.length-1),0);
  const tw=s.roundsTotal+ew;
  e.fV.textContent=s.mode==='blitz'?`${s.solved} words solved in Blitz`:s.mode==='endless'?`${s.solved} words solved in Endless`:s.mode==='daily'?`${s.solved} / ${tw} words · Daily Heist`:`${s.solved} / ${tw} words`;
  e.fK.textContent=`Best streak: ${s.bestStreak}`;
  if(e.fG){const sw=s.bestGoldenStreak>=2||s.goldenLost>0;e.fG.hidden=!sw;
   if(sw) e.fG.textContent=s.goldenLost>0?`✦ Golden streak ×${s.bestGoldenStreak} · +${s.goldenWon} gold kept · −${s.goldenLost} gold lost`:`✦ Golden streak ×${s.bestGoldenStreak} · +${s.goldenWon} gold`;}
  if(e.fJ){const stolen=s.jackpotStolen&&s.bestGoldenStreak>=3;e.fJ.hidden=s.goldenJackpot<=0&&!stolen;
   if(s.goldenJackpot>0) e.fJ.textContent=`✦ Golden jackpot +${s.goldenJackpot} · all three golden rounds solved`;
   else if(stolen) e.fJ.textContent=`🦹 Thief stole the +${GOLDEN_JACKPOT} jackpot!`;
 }
  if(e.finalThief){e.finalThief.hidden=s.thiefLost<=0;if(s.thiefLost>0) e.finalThief.textContent=`🦹 Thief ransom paid: −${s.thiefLost} pts`;}
  if(e.dS){const sw=s.mode==='daily'&&s.dailyStreak;e.dS.hidden=!sw;
   if(sw) e.dS.textContent=`🔥 Daily streak: ${s.dailyStreak} day${s.dailyStreak===1?'':'s'}${s.dailyStreakBonus?` · +${s.dailyStreakBonus} pts streak bonus`:''}`;}
  const gr=gradeFor(s.solved,s.score,s.mode);e.fR.textContent=gr;
  const md=gr.startsWith('S')||gr.startsWith('A')?'happy':gr.startsWith('D')||gr.startsWith('—')?'sad':'idle';
  const line=md==='happy'?'“The vault is ours — every vowel recovered!”':md==='sad'?'“The vault got away this time… but the vowels are still out there.”':'“Not a bad haul. The vault is still out there — come back for it.”';
  if(e.mO) e.mO.innerHTML=mascotSVG(md);
  if(e.rL) e.rL.textContent=`Rocco: ${line}`;
  e.nB.hidden=!nb;
  e.bT.textContent=b;
}
 return {
  elements,
  show:sw,
  draw(s,b,sc,nb){
   sw(sc);if(sc===SCREEN_TITLE) e.bT.textContent=b;if(sc===SCREEN_PLAY) dP(s,b);if(sc===SCREEN_OVER) dO(s,b,nb);
 },
  bindAnagramPick(fn){anagramPick=fn;},
  bindAnagramUnpick(fn){anagramUnpick=fn;},
  selectDifficulty(df){
   for(const button of d.querySelectorAll('.diff-btn')) button.classList.toggle('selected',button.dataset.difficulty===df);
 },
  selectMode(mode){
   for(const button of d.querySelectorAll('.mode-btn')) button.classList.toggle('selected',button.dataset.mode===mode);
 },
  buildKeys(ov){
   const row=$('vowel-keys');
   row.innerHTML='';
   for(const L of VOWELS){
    const key=mk('button');key.type='button';key.className='vowel-key';key.textContent=L;key.addEventListener('click',()=>ov(L));row.appendChild(key);
  }
 },
};
}
