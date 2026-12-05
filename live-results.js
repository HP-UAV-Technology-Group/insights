import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, EmailAuthProvider, reauthenticateWithCredential } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getDatabase, ref, onValue, remove } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
import { firebaseConfig } from './config.js';
const challenges=['Sourcing components','Setting up and scaling production facilities','Dependence on components sourced from China','Labour costs and assembly time','Access to skilled talent','Other'];
const uses=['Prototypes and concept validation','Tooling, jigs and fixtures','Short production runs','High-volume production','Spare parts','We do not currently use additive manufacturing','Other'];
const concerns=['Part quality and repeatability','Production throughput','Cost per part','Part weight','Material properties or availability','Qualification and certification','Other'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let records=[];const el=id=>document.getElementById(id);const day=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};const active=()=>records.filter(r=>(!el('from').value||r.date>=el('from').value)&&(!el('to').value||r.date<=el('to').value));const values=x=>x&&typeof x==='object'?Object.values(x):[];
function bars(id,rows){el(id).innerHTML=rows.map(r=>`<div class="barrow"><div class="barlabel"><span>${esc(r.label)}</span><small>${esc(r.detail)}</small></div><div class="track"><div class="fill" style="width:${Math.max(0,Math.min(100,r.width))}%"></div></div></div>`).join('')}
function render(){
  const a=active(), n=a.length; el('total').textContent=n;
  function rankWinners(target,names,key){
    const factors=names.map((label,i)=>({label,counts:names.map((_,rank)=>a.filter(r=>Number(r[key]?.[i])===rank+1).length)}));
    const compare=(x,y)=>{for(let i=0;i<x.counts.length;i++){if(x.counts[i]!==y.counts[i])return y.counts[i]-x.counts[i]}return 0};
    factors.sort(compare);
    el(target).innerHTML=factors.map((x,i)=>{
      const total=x.counts.reduce((sum,c)=>sum+c,0);
      const position=total===0?'—':i>0&&compare(x,factors[i-1])===0?'='+(factors.findIndex(y=>compare(x,y)===0)+1):String(i+1);
      return `<div class="rank-item ${position==='1'||position==='=1'?'rank-first':''}"><div class="rank-title"><strong>${position}.</strong> ${esc(x.label)}</div><small>${x.counts[0]} first-place ${x.counts[0]===1?'vote':'votes'} · ${total} ranked</small></div>`;
    }).join('');
  }
  rankWinners('challenges',challenges,'challenges');
  const currentUses=uses.map((label,i)=>{const count=a.filter(r=>values(r.uses).some(v=>Number(v)===i)).length;return {label,count}}).sort((a,b)=>b.count-a.count);
  el('uses').innerHTML=currentUses.map(x=>`<div class="barrow"><div class="barlabel"><span>${esc(x.label)}</span> <small>${x.count} ${x.count===1?'selection':'selections'} · ${n?Math.round(x.count/n*100):0}%</small></div><div class="track"><div class="fill" style="width:${n?x.count/n*100:0}%"></div></div></div>`).join('');
  rankWinners('concerns',concerns,'concerns');
  el('already').textContent=`${a.filter(r=>r.alreadyProduction===true).length} respondents already consider additive manufacturing a production technology.`;
  const notes=(fields)=>a.flatMap(r=>fields.map(([label,key])=>{const v=r[key];return typeof v==='string'&&v.trim()?`<div class="comment"><strong>${esc(label)}</strong> · ${esc(r.date)}<br>${esc(v)}</div>`:''})).filter(Boolean).join('');
  el('challengeOther').innerHTML=notes([['Other challenge','challengeOther']]);el('useOther').innerHTML=notes([['Other use','useOther']]);el('concernOther').innerHTML=notes([['Other concern','concernOther']]);el('comments').innerHTML=[['What would you like to learn?','learn'],['What would make the visit valuable?','valuable']].map(([label,key])=>{const answers=a.filter(r=>typeof r[key]==='string'&&r[key].trim()).map(r=>`<div class="comment">${esc(r[key])}<small class="answer-date">${esc(r.date)}</small></div>`).join('');return `<div class="answer-group"><h3>${esc(label)}</h3>${answers||'<p>No answers yet.</p>'}</div>`}).join('');
}
['from','to'].forEach(id=>el(id).addEventListener('change',render));el('csv').onclick=()=>{const cols=['id','date','challenges','challengeOther','uses','useOther','concerns','concernOther','alreadyProduction','learn','valuable'];const quote=x=>'"'+String(x??'').replace(/^([=+\-@\t\r])/,'\u0027$1').replace(/"/g,'""')+'"';const rows=active().map(r=>[r.id,r.date,challenges.map((n,i)=>`${n}: ${r.challenges?.[i]??''}`).join('; '),r.challengeOther,values(r.uses).map(i=>uses[Number(i)]||'').join('; '),r.useOther,concerns.map((n,i)=>`${n}: ${r.concerns?.[i]??''}`).join('; '),r.concernOther,r.alreadyProduction?'Yes':'No',r.learn,r.valuable].map(quote).join(','));const blob=new Blob(['\ufeff'+cols.map(quote).join(',')+'\r\n'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hp-uav-insights.csv';a.click();URL.revokeObjectURL(url)};

const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getDatabase(app);let unsubscribe;
el('login-form').addEventListener('submit',async e=>{e.preventDefault();el('status').textContent='Signing in…';try{await signInWithEmailAndPassword(auth,el('email').value,el('password').value);el('password').value=''}catch{el('status').textContent='Could not sign in. Check your email and password.'}});
el('logout').addEventListener('click',()=>signOut(auth));
onAuthStateChanged(auth,user=>{if(unsubscribe){unsubscribe();unsubscribe=null}records=[];el('dashboard').hidden=true;const authorizedUser=user&&!user.isAnonymous;el('filters').hidden=!authorizedUser;el('login-form').hidden=!!authorizedUser;el('logout').hidden=!authorizedUser;if(!authorizedUser){el('status').textContent='Sign in to see results.';return}el('status').textContent='Connecting to results…';unsubscribe=onValue(ref(db,'insightsResponses'),snapshot=>{const node=snapshot.val()||{};records=Object.entries(node).map(([id,r])=>({...r,id})).filter(r=>r&&typeof r.date==='string'&&r.challenges&&r.uses);el('status').textContent='Live results connected.';el('dashboard').hidden=false;render()},()=>{el('status').textContent='Access denied. Check that the database rules include this account’s UID.';el('dashboard').hidden=true})});

el('delete-data').addEventListener('click',()=>{el('delete-form').hidden=false;el('delete-status').textContent='';el('confirm-text').focus()});
el('cancel-delete').addEventListener('click',()=>{el('delete-form').reset();el('delete-form').hidden=true;el('delete-status').textContent=''});
el('delete-form').addEventListener('submit',async e=>{e.preventDefault();if(el('confirm-text').value!=='acceptdelete'){el('delete-status').textContent='Type acceptdelete exactly to confirm.';return}const user=auth.currentUser;if(!user||!user.email){el('delete-status').textContent='Please sign in again.';return}const button=e.submitter;button.disabled=true;el('delete-status').textContent='Verifying account…';try{const credential=EmailAuthProvider.credential(user.email,el('confirm-password').value);await reauthenticateWithCredential(user,credential);el('confirm-password').value='';await remove(ref(db,'insightsResponses'));el('delete-form').reset();el('delete-form').hidden=true;el('status').textContent='All responses deleted.'}catch(err){console.error(err);el('confirm-password').value='';el('delete-status').textContent='Deletion failed. Check your account password and database permissions.'}finally{button.disabled=false}});
