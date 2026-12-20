"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const stateKey="bloodcase005-rev4-web-v1";
let data,state,trigger=null;
const fresh=(start=1)=>({page:start,role:null,answers:{},recognized:false,attempted:false,reflection:null,recognitionOrder:null});
function save(){try{localStorage.setItem(stateKey,JSON.stringify(state));}catch(_){}}
function load(){try{const v=JSON.parse(localStorage.getItem(stateKey));if(v&&Number.isInteger(v.page)&&v.page>=0&&v.page<data.scenes.length&&[null,"prosecution","defence"].includes(v.role)&&v.answers)return v;}catch(_){}return fresh();}
function formatInline(text){
  return esc(text).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[([^\]]+)\]\(#(evidence-[a-z]+)\)/g,(m,label,id)=>data.details[id]?'<a class="detail" href="#'+id+'" data-detail="'+id+'">'+label+'</a>':label);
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
function setPage(page,scroll=true){state.page=page;save();render();if(scroll)window.scrollTo({top:0,behavior:'instant'});}
function next(){setPage(Math.min(state.page+1,data.scenes.length-1));}
function score(){return Object.values(state.answers).reduce((n,v)=>n+v.points,0);}
function choiceForRole(scene){return scene.roles?.[state.role];}
function render(){
 const s=data.scenes[state.page], isEnd=s.id.startsWith('E'), isBrief=s.id.startsWith('H');
 const mark=isBrief?'BRIEFING '+s.id.slice(1)+' OF 3':isEnd?'HISTORICAL OUTCOME':/^D[1-6]$/.test(s.id)?'DECISION '+s.id.slice(1)+' OF 6':s.id==='FILE'?'CASE FILE':'THE TRIAL';
 $('role-badge').textContent=state.role?state.role.toUpperCase():'';
 $('progress-bar').style.width=((state.page+1)/data.scenes.length*100)+'%';
 $('progress').setAttribute('aria-valuenow',state.page+1);
 $('progress').setAttribute('role','progressbar');
 $('progress').setAttribute('aria-valuemax',data.scenes.length);
 $('recognize').hidden=state.attempted||isEnd;
 let story=s.story;
 if(s.id==='E2'){
  story=story.replace('Your legal score: [earned]/12. It measures your decisions, not whether you guessed the verdict.',state.recognized&&Object.keys(state.answers).length<6?'Recognition route — '+Object.keys(state.answers).length+' of 6 decisions completed. No full-case legal score.':'Your legal score: '+score()+'/12. It measures your decisions, not whether you guessed the verdict.');
 }
 if(s.id==='E1')story=story.replace('\n\nOptional reflection: Which argument would you find most persuasive?','');
 // The illustration is generic, not evidence.
 const art=(s.id==='H1'||s.id==='H2')?'<figure class="artwork"><img src="artwork.webp" alt="Original illustrated city street, not a likeness or surveillance photograph" onerror="this.parentElement.hidden=true"><figcaption>Illustrative artwork · not evidence</figcaption></figure>':'';
 $('game').innerHTML='<div class="eyebrow">'+esc(mark)+'</div><h1>'+esc(s.title)+'</h1>'+art+'<div class="story">'+storyHtml(story)+'</div><div id="actions"></div>';
 $('game').querySelectorAll('[data-detail]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();trigger=a;showDetail(a.dataset.detail);}));
 if(s.id==='H3'){
  const p=document.createElement('div');p.className='role-picker';$('actions').append(p);
  for(const [role,name] of [['prosecution','Prosecution'],['defence','Defence']])button(name,()=>{state.role=role;next();},'role-choice',p);
 }else if(s.roles){
  if(!choiceForRole(s)){setPage(2,false);return}
  const r=choiceForRole(s);
  $('actions').insertAdjacentHTML('beforeend','<div class="objective"><span class="eyebrow">'+esc(state.role)+' OBJECTIVE</span>'+esc(r.objective)+'</div>');
  if(state.answers[s.id]){
   const v=state.answers[s.id],opt=r.options.find(o=>o.letter===v.letter);
   $('actions').insertAdjacentHTML('beforeend','<div class="selection">Your choice: <strong>'+esc(opt.letter)+'.</strong> '+esc(opt.text)+'</div><div class="feedback"><span class="eyebrow">FEEDBACK · '+opt.points+'/2</span><p>'+esc(opt.feedback)+'</p></div>');
   button(s.next,next);
  } else {
   const container=document.createElement('div');container.className='choices';$('actions').append(container);
   r.options.forEach(o=>{
    const b=button('',()=>{state.answers[s.id]={letter:o.letter,points:o.points};save();const y=window.scrollY;render();window.scrollTo(0,y);const f=document.querySelector('.feedback');if(f)f.scrollIntoView({block:'nearest'});},'choice',container);
    b.innerHTML='<span class="letter">'+o.letter+'</span><span>'+esc(o.text)+'</span>';
   });
  }
 }else if(s.id==='E1'){
  $('actions').insertAdjacentHTML('beforeend','<p class="notice">Optional reflection: Which argument would you find most persuasive?</p>');
  const p=document.createElement('div');p.className='role-picker';$('actions').append(p);
  for(const role of ['Prosecution','Defence']){let b=button(role,()=>{state.reflection=role;save();render();},'reflect',p);b.setAttribute('aria-pressed',String(state.reflection===role));if(state.reflection===role)b.style.borderColor='var(--blue)';}
  button(s.next,next);
 }else if(s.id==='E5'){
  $('actions').insertAdjacentHTML('beforeend','<h2>Case sources</h2><ul class="source-list"><li><a target="_blank" rel="noopener noreferrer" href="https://decisions.scc-csc.ca/scc-csc/scc-csc/en/19524/1/document.do">Supreme Court judgment</a></li><li><a target="_blank" rel="noopener noreferrer" href="https://www.scc-csc.ca/pdf/case-documents/39559/FM010_Appellant_Her-Majesty-the-Queen.pdf">Prosecution submission</a></li><li><a target="_blank" rel="noopener noreferrer" href="https://www.scc-csc.ca/pdf/case-documents/39559/FM020_Respondent_William-Victor-Schneider.pdf">Defence submission</a></li><li><a target="_blank" rel="noopener noreferrer" href="https://www.scc-csc.ca/cases-dossiers/search-recherche/39559/">Case docket</a></li></ul><p class="notice">Case 005 is the only case included in this private playtest. Courtroom choices are reconstructed educational arguments, not historical quotations.</p>');
  button('Play again',()=>{state=fresh(0);setPage(0);});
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
 if(state.attempted)return;
 trigger=$('recognize');
 if(!state.recognitionOrder){state.recognitionOrder=[...data.recognition];for(let i=state.recognitionOrder.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[state.recognitionOrder[i],state.recognitionOrder[j]]=[state.recognitionOrder[j],state.recognitionOrder[i]]}save();}
 openDialog('Recognize the case?','RECOGNITION CHALLENGE','<p>Choose the real case. You have one guess.</p><div id="recognition-options" class="choices"></div>');
 state.recognitionOrder.forEach(name=>button(name,()=>{state.attempted=true;state.recognized=name===data.correct;save();if(state.recognized){$('detail-dialog').close();setPage(data.scenes.findIndex(s=>s.id==='E1'));}else{$('detail-title').textContent='Not this case';$('detail-body').innerHTML='<p>Your legal score is unchanged. Continue where you left off.</p>';button('Return to case',()=>{$('detail-dialog').close();$('recognize').hidden=true;},'primary',$('detail-body'));}},'role-choice',$('recognition-options')));
}
$('close-dialog').addEventListener('click',()=>$('detail-dialog').close());
$('detail-dialog').addEventListener('click',e=>{if(e.target===$('detail-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
$('detail-dialog').addEventListener('close',()=>{if(state?.attempted)$('recognize').hidden=true;if(trigger?.isConnected&&!trigger.hidden)trigger.focus({preventScroll:true});});
$('recognize').addEventListener('click',recognition);
$('restart').addEventListener('click',()=>{if(confirm('Restart Case 005 from the beginning? Your current decisions will be cleared.')){state=fresh(0);setPage(0);}});
fetch('case.json').then(r=>{if(!r.ok)throw Error('Case file unavailable');return r.json()}).then(d=>{data=d;state=load();render();}).catch(e=>{$('game').textContent='Unable to open the case file. Refresh this page to retry.';console.error(e)});
