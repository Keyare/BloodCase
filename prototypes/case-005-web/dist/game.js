"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const stateKey="bloodcase-library-v2";
const legacyKey="bloodcase005-rev4-web-v1";
const L=window.BloodcaseLibrary;
const flags={CA:{src:"flags/ca.svg",alt:"Canada"}};
let data,state,library,catalog=[],cases=[],trainingCaseId=null,trigger=null,storageFailed=false;
function save(){
 if(library){library.active=state||null;try{localStorage.setItem(stateKey,JSON.stringify(library));}catch(_){storageFailed=true;}}
}
function localValue(key){try{return JSON.parse(localStorage.getItem(key));}catch(_){return null;}}
async function readCatalog(){
 const r=await fetch('catalog.json',{cache:"no-store"});if(!r.ok)throw Error('Catalog unavailable');const payload=await r.json();
 const entries=payload.cases.filter(c=>c.included===true);
 if(!entries.length)throw Error('No playable cases available');
 const loaded=await Promise.all(entries.map(async c=>{const f=await fetch(c.path,{cache:"no-store"});if(!f.ok)throw Error('Case unavailable');const d=await f.json();if(d.caseId!==c.caseId||!Array.isArray(d.scenes))throw Error('Invalid case');return d;}));
 catalog=entries;cases=loaded;trainingCaseId=entries.some(c=>c.caseId===payload.trainingCaseId)&&loaded.some(c=>c.caseId===payload.trainingCaseId&&c.training)?payload.trainingCaseId:null;
}
function currentIds(){return catalog.map(c=>c.caseId)}
function startCase(id,replay=false,preserveAttempt=false,training=false){
 data=cases.find(c=>c.caseId===id);if(!data)throw Error("Case unavailable");
 const attempted=!replay&&Boolean(library.records[id]?.firstRecognition);
 state=L.newSession(id,{replay,training:training&&id===trainingCaseId,attempted:attempted||(preserveAttempt&&!!state?.attempted&&state.caseId===id)});
 library.screen="case";save();render();window.scrollTo({top:0,behavior:"auto"});
}
function chooseCase(options={}){return L.choose(library,currentIds(),{trainingCaseId,...options});}
function startSelection(selection){startCase(selection.id,selection.replay,false,selection.training===true);}
function advanceCase(){
 const selection=chooseCase({replay:!!state?.replay});
 if(selection)startSelection(selection);
 else{library.screen="exhausted";save();renderExhausted();}
}
function replayCases(){
 library.replaySeen=[];
 const selection=chooseCase({replay:true});
 if(selection)startSelection(selection);
}
function renderExhausted(){
 $('case-label').textContent='CASE LIBRARY';$('location').textContent='';$('flag').hidden=true;$('role-badge').textContent='';$('progress').hidden=true;$('case-nav').hidden=true;$('recognize').hidden=true;$('restart').hidden=true;
 document.title='Bloodcase — Case library';
 const ids=currentIds();const seen=ids.filter(id=>library.records[id]?.revealedAt).length;const complete=ids.filter(id=>library.records[id]?.fullCompletedAt).length;
 $('game').innerHTML='<h1>You’re all caught up.</h1><p>You’ve reached the end of your available cases. What would you like to do next?</p><p class="library-summary">'+seen+'/'+ids.length+' cases revealed · '+complete+' complete trial'+(complete===1?'':'s')+'</p><div id="actions" class="library-actions"></div><div id="pack-result" class="pack-result" aria-live="polite"></div>';
 button('Replay cases',replayCases,'primary');
 button('Buy another case pack',()=>{trigger=document.activeElement;openDialog('Case packs','CASE LIBRARY','<p>Optional regional case packs will be available for one-time purchase. Purchases are not enabled in this playtest, and nothing will be charged.</p>');},'role-choice');
 button('Check for packs included in my subscription',async()=>{
   const result=$('pack-result');result.textContent='Checking available cases…';
   try{await readCatalog();const pool=L.unseen(library,currentIds());if(pool.length){result.innerHTML='<p>'+pool.length+' new case'+(pool.length===1?' is':'s are')+' available.</p>';button('Play a new case',()=>{const next=chooseCase();if(next)startSelection(next);},'primary',result);}else result.innerHTML='<p>You’re up to date. No additional cases are available in this prototype.</p><p class="notice">Live subscription entitlements are not connected yet.</p>';}
   catch(_){result.textContent='Could not check the case library. Please try again.';}
 },'role-choice');
}
function formatInline(text){
  return esc(text).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[([^\]]+)\]\(#([a-z0-9-]+)\)/g,(m,label,id)=>data.details[id]?'<a class="detail" href="#'+id+'" data-detail="'+id+'">'+label+'</a>':label);
}
function storyHtml(text){
 return text.split(/\n\s*\n/).map(part=>{
  if(/^1\. /m.test(part)&&/^2\. /m.test(part))return '<ol>'+part.split('\n').map(x=>'<li>'+formatInline(x.replace(/^\d+\. /,''))+'</li>').join('')+'</ol>';
  return '<p>'+formatInline(part).replace(/\n/g,' ')+'</p>';
 }).join('');
}
function button(label,fn,cls='primary',parent=$('actions')){
 const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);parent.append(b);return b;
}
function setPage(page,scroll=true){if(!L.visitPage(state,page,data.scenes))return;save();render();if(scroll)window.scrollTo({top:0,behavior:'instant'});}
function next(){setPage(L.reviewNeighbor(state,1)??Math.min(state.page+1,data.scenes.length-1));}
function reviewPage(delta){
 if(!state||!data||library.screen!=='case')return;
 const page=L.reviewNeighbor(state,delta);if(page!==null)setPage(page);
}
$('back-page').addEventListener('click',()=>reviewPage(-1));
$('forward-page').addEventListener('click',()=>reviewPage(1));
function score(){return Object.values(state.answers).reduce((n,v)=>n+v.points,0);}
function choiceForRole(scene){return (state.training?data.training?.[scene.id]?.[state.role]:null)||scene.roles?.[state.role];}
function render(){
 L.ensureHistory(state,data.scenes);
 const s=data.scenes[state.page], isEnd=s.id.startsWith('E'), isBrief=s.id.startsWith('H');
 const hasForward=L.reviewNeighbor(state,1)!==null;
 const finishedStory=L.outcomeReached(state,data.scenes);
 $('case-nav').hidden=false;$('back-page').disabled=L.reviewNeighbor(state,-1)===null;$('forward-page').disabled=!hasForward;
 const mark=isBrief?'BRIEFING '+s.id.slice(1)+' OF 3':isEnd?'HISTORICAL OUTCOME':/^D[1-6]$/.test(s.id)?'DECISION '+s.id.slice(1)+' OF 6':s.id==='FILE'?'CASE FILE':'THE TRIAL';
 $('case-label').textContent='CASE '+data.caseId;$('location').textContent=data.location;
 const flag=flags[data.countryCode],flagImg=$('flag');flagImg.hidden=!flag;if(flag){flagImg.src=flag.src;flagImg.alt=flag.alt;}else{flagImg.removeAttribute('src');flagImg.alt='';}
 $('progress').hidden=false;$('restart').hidden=false;
 document.title='Bloodcase — '+data.title;
 $('role-badge').textContent=state.role?state.role.toUpperCase():'';
 const furthest=state.visited[state.visited.length-1]+1;
 $('progress-bar').style.width=(furthest/data.scenes.length*100)+'%';
 $('progress').setAttribute('aria-valuenow',furthest);
 $('progress').setAttribute('role','progressbar');
 $('progress').setAttribute('aria-valuemax',data.scenes.length);
 $('recognize').hidden=state.attempted||isEnd||finishedStory;
 let story=[s.story,choiceForRole(s)?.prompt].filter(Boolean).join('\n\n');
 if(s.id==='FILE'&&state.training)story+='\n\nThis first case is a guided introduction. Choose the argument you think is strongest; you will get feedback after each decision. Your choices do not rewrite history.';
 if(s.id==='E2'){
  const trialScore=L.fullTrialScore(state);
  story=story.replace('Your legal score: [earned]/12. It measures your decisions, not whether you guessed the verdict.',trialScore===null?'':'Your legal score: '+trialScore+'/12. It measures your decisions, not whether you guessed the verdict.').trim();
 }
 // The illustration is generic, not evidence.
 const art=(s.id==='H1'||s.id==='H2')&&data.artwork?'<figure class="artwork"><img src="'+esc(data.artwork)+'" alt="Original illustrative artwork, not an actual person or case exhibit" onerror="this.parentElement.hidden=true"><figcaption>Illustrative artwork · not evidence</figcaption></figure>':'';
 const dateLine=s.id==='H1'&&data.briefingDate?'<p class="briefing-date"><strong>'+esc(data.briefingDate)+': '+esc(data.location)+'</strong></p>':'';
 $('game').innerHTML='<div class="eyebrow">'+esc(mark)+'</div><h1>'+esc(s.title)+'</h1>'+art+dateLine+'<div class="story">'+storyHtml(story)+'</div><div id="actions"></div>'+(storageFailed?'<p class="notice">This browser could not save progress locally.</p>':'');
 $('game').querySelectorAll('[data-detail]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();trigger=a;showDetail(a.dataset.detail);}));
 if(s.id==='H3'){
  const p=document.createElement('div');p.className='role-picker';$('actions').append(p);
  const locked=Boolean(state.role)||hasForward||finishedStory;
  for(const [role,name] of [['prosecution','Prosecution'],['defence','Defence']]){
   const b=button(name,()=>{if(state.role||hasForward||finishedStory)return;state.role=role;next();},'role-choice',p);
   if(locked){b.disabled=true;b.classList.add('locked-choice');if(state.role===role){b.classList.add('chosen');b.insertAdjacentHTML('beforeend','<span class="chosen-tag">Your choice</span>');}}
  }
  if(locked&&(hasForward||(state.role&&!finishedStory)))button('Continue',next);
 }else if(s.roles){
  if(!choiceForRole(s)){setPage(2,false);return;}
  const r=choiceForRole(s),answered=state.answers[s.id];
  const locked=Boolean(answered)||hasForward||finishedStory;
  $('actions').insertAdjacentHTML('beforeend','<div class="objective"><span class="eyebrow">'+esc(state.role)+' OBJECTIVE</span>'+esc(r.objective)+'</div>');
  const container=document.createElement('div');container.className='choices';$('actions').append(container);
  r.options.forEach(o=>{
   const selected=answered?.letter===o.letter;
   const b=button('',()=>{
    if(locked||state.answers[s.id])return;
    state.answers[s.id]={letter:o.letter,points:o.points};save();const y=window.scrollY;render();window.scrollTo(0,y);const f=document.querySelector('.feedback');if(f)f.scrollIntoView({block:'nearest'});
   },'choice',container);
   b.innerHTML='<span class="letter">'+esc(o.letter)+'</span><span>'+esc(o.text)+(selected?'<span class="chosen-tag">Your choice</span>':'')+'</span>';
   if(locked){b.disabled=true;b.classList.add('locked-choice');if(selected)b.classList.add('chosen');}
  });
  if(answered){
   const opt=r.options.find(o=>o.letter===answered.letter);
   if(opt)$('actions').insertAdjacentHTML('beforeend','<div class="feedback"><span class="eyebrow">FEEDBACK · '+opt.points+'/2</span><p>'+esc(opt.feedback)+'</p></div>');
   button(s.next,next);
  }else if(locked&&hasForward)button('Continue',next);
 }else if(s.id==='E5'){
  L.markRevealed(library,state);save();
  const sources=(data.sources||[]).filter(x=>typeof x.url==='string'&&x.url.startsWith('https://'));
  if(sources.length)$('actions').insertAdjacentHTML('beforeend','<h2>Case sources</h2><ul class="source-list">'+sources.map(x=>'<li><a target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'">'+esc(x.label)+'</a></li>').join('')+'</ul>');
  $('actions').insertAdjacentHTML('beforeend','<p class="notice">Courtroom choices are reconstructed educational arguments, not historical quotations.</p>');
  button('Next case',advanceCase);
 }else button(s.next,next);
}
function openDialog(title,type,body){
 $('detail-title').textContent=title;$('dialog-type').textContent=type;
 $('detail-body').innerHTML=body;
 $('detail-dialog').showModal();
}
function showDetail(id){
 const d=data.details[id];
 openDialog(d.title,'CASE DETAIL',storyHtml(d.story));
}
function recognition(){
 if(state.attempted||L.outcomeReached(state,data.scenes))return;
 trigger=$('recognize');
 if(!state.recognitionOrder){state.recognitionOrder=[...data.recognition];for(let i=state.recognitionOrder.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[state.recognitionOrder[i],state.recognitionOrder[j]]=[state.recognitionOrder[j],state.recognitionOrder[i]]}save();}
 openDialog('Recognize the case?','RECOGNITION CHALLENGE','<p>Choose the real case. You have one guess.</p><div id="recognition-options" class="choices"></div>');
 state.recognitionOrder.forEach(name=>button(name,()=>{
  if(state.attempted)return;
  state.attempted=true;
  state.recognized=name===data.correct;
  const replay=state.replay||Boolean(library.records[data.caseId]?.revealedAt);
  L.markRecognition(library,state,state.recognized);
  if(state.recognized){
   setPage(data.scenes.findIndex(s=>s.id==='E1'));
  }else{save();$('recognize').hidden=true;}
  const stats=L.recognitionStats(library);
  const tally=replay?'Replay memory score: '+stats.memoryCorrect+' correct replay '+(stats.memoryCorrect===1?'guess':'guesses')+'.':'Recognition score: '+stats.correct+'/10 distinct cases recognized.';
  $('detail-title').textContent=state.recognized?'Correct!':'Incorrect';
  $('dialog-type').textContent='RECOGNITION RESULT';
  $('detail-body').innerHTML='<div role="status"><p>'+(state.recognized?(replay?'You remembered the case. Your replay memory score increases by one.':'You recognized the case. One point added to your recognition score.'):'That is not this case. No recognition point was awarded.')+'</p><p class="recognition-tally"><strong>'+esc(tally)+'</strong></p>'+(Object.keys(state.answers).length?'<p class="notice">Trial points so far: '+score()+' (unchanged).</p>':'')+'</div>';
  button(state.recognized?'Continue to the historical outcome':'Return to case',()=>$('detail-dialog').close(),'primary',$('detail-body'));
 },'role-choice',$('recognition-options')));
}
$('close-dialog').addEventListener('click',()=>$('detail-dialog').close());
$('detail-dialog').addEventListener('click',e=>{if(e.target===$('detail-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
$('detail-dialog').addEventListener('close',()=>{if(state?.attempted)$('recognize').hidden=true;if(trigger?.isConnected&&!trigger.hidden)trigger.focus({preventScroll:true});});
$('recognize').addEventListener('click',recognition);
$('restart').addEventListener('click',()=>{
 if(!state||!data)return;
 trigger=$('restart');
 openDialog('Restart this case?','RESTART CASE','<p>Start again from the first briefing. Your current trial decisions will be cleared, but your completed-case history and recognition scores will stay saved.</p><div id="restart-options" class="role-picker"></div>');
 button('Restart case',()=>{
  const id=data.caseId,revealed=Boolean(library.records[id]?.revealedAt),replay=state.replay||revealed,preserveAttempt=state.replay||!revealed;
  $('detail-dialog').close();startCase(id,replay,preserveAttempt,state.training&&!revealed);
 },'primary',$('restart-options'));
 button('Keep playing',()=>$('detail-dialog').close(),'role-choice',$('restart-options'));
});
async function init(){
 await readCatalog();
 library=L.validateSaved(localValue(stateKey))||L.migrateLegacy(localValue(legacyKey),cases);
 if(library.screen==='exhausted'){
  if(L.unseen(library,currentIds()).length){const n=chooseCase();startSelection(n);}
  else renderExhausted();
  return;
 }
 state=library.active;
 data=state&&cases.find(c=>c.caseId===state.caseId);
 if(data&&Number.isInteger(state.page)&&state.page>=0&&state.page<data.scenes.length&&[null,"prosecution","defence"].includes(state.role)&&state.answers){L.ensureHistory(state,data.scenes);save();render();}
 else {const n=chooseCase();if(n)startSelection(n);else{library.screen="exhausted";save();renderExhausted();}}
}
init().catch(e=>{$('game').textContent='Unable to open the case library. Refresh this page to retry.';console.error(e)});
