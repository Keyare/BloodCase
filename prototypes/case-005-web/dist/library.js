/* Browser-local persistence for the private prototype; pure progression functions. */
"use strict";
(function(root){
function newLibrary(){return {version:2,screen:"case",active:null,records:{},replaySeen:[]};}
function newSession(caseId,{page=0,replay=false,attempted=false,training=false}={}){return {caseId,page,visited:[page],role:null,answers:{},recognized:false,attempted,recognitionOrder:null,replay,training:!!training&&!replay,runId:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)};}
// Only pages actually visited during the current run can be reviewed. Older saves
// have no review trail: infer sequential pages, and conservatively reconstruct
// the pre-recognition portion from the role/answered decisions.
function ensureHistory(session,scenes){
 const valid=i=>Number.isInteger(i)&&i>=0&&i<scenes.length;
 if(Array.isArray(session.visited)&&session.visited.every(valid)&&session.visited.includes(session.page)){
  session.visited=[...new Set(session.visited)].sort((a,b)=>a-b);return;
 }
 if(!session.recognized){
  session.visited=Array.from({length:session.page+1},(_,i)=>i);return;
 }
 const end=scenes.findIndex(s=>s.id==='E1');
 let before=session.page<end?session.page:0;
 if(session.role)before=Math.max(before,scenes.findIndex(s=>s.id==='FILE'));
 for(const id of Object.keys(session.answers||{})){
  const i=scenes.findIndex(s=>s.id===id);if(i>=0&&i<end)before=Math.max(before,i);
 }
 const first=Array.from({length:Math.max(0,Math.min(before,end-1))+1},(_,i)=>i);
 const last=end>=0?Array.from({length:Math.max(1,session.page-end+1)},(_,i)=>end+i):[];
 session.visited=[...new Set([...first,...last,session.page].filter(valid))].sort((a,b)=>a-b);
}
function visitPage(session,page,scenes){
 ensureHistory(session,scenes);
 if(!Number.isInteger(page)||page<0||page>=scenes.length)return false;
 session.page=page;
 if(!session.visited.includes(page)){session.visited.push(page);session.visited.sort((a,b)=>a-b);}
 return true;
}
function reviewNeighbor(session,delta){
 const at=session.visited.indexOf(session.page);
 return at>=0?(session.visited[at+delta]??null):null;
}
function outcomeReached(session,scenes){return session.visited.some(i=>scenes[i]?.id.startsWith('E'));}
function validateSaved(value){
 if(!value||value.version!==2||!value.records||!Array.isArray(value.replaySeen)||!["case","exhausted"].includes(value.screen))return null;
 return value;
}
// Owner-only playtest maintenance: replace case history once per reset revision.
function resetPlaytest(lib,ids,revision){
 if(lib.playtestResetRevision===revision)return null;
 const fresh=newLibrary();fresh.playtestResetRevision=revision;
 const id=lib.screen==='case'&&ids.includes(lib.active?.caseId)?lib.active.caseId:choose(fresh,ids)?.id;
 return {library:fresh,caseId:id};
}
function record(lib,id){return lib.records[id]||(lib.records[id]={revealedAt:null,fullCompletedAt:null,legalScore:null,firstRecognition:null,fullPlaythroughs:0,memoryRecognitions:0});}
function unseen(lib,ids){return ids.filter(id=>!lib.records[id]?.revealedAt);}
function replayRemaining(lib,ids){return ids.filter(id=>lib.records[id]?.revealedAt&&!lib.replaySeen.includes(id));}
function randomPick(pool,random=Math.random){return pool.length?pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]:null;}
function choose(lib,ids,{replay=false,random=Math.random,trainingCaseId=null}={}){
 const pool=unseen(lib,ids);
 // A first-time player gets one guided case; subsequent unseen cases remain random.
 if(!replay&&pool.includes(trainingCaseId)&&!ids.some(id=>lib.records[id]?.revealedAt))return {id:trainingCaseId,replay:false,training:true};
 if(pool.length)return {id:randomPick(pool,random),replay:false};
 if(replay){const p=replayRemaining(lib,ids);if(p.length)return {id:randomPick(p,random),replay:true};}
 return null;
}
function markRecognition(lib,session,correct,when=new Date().toISOString()){
 const r=record(lib,session.caseId);
 if(session.replay||r.revealedAt){if(correct)r.memoryRecognitions=(r.memoryRecognitions||0)+1;}
 else if(!r.firstRecognition)r.firstRecognition={correct,at:when};
}
function recognitionStats(lib){
 const records=Object.values(lib.records);
 return {correct:records.filter(r=>r.firstRecognition?.correct===true).length,attempts:records.filter(r=>r.firstRecognition).length,memoryCorrect:records.reduce((n,r)=>n+(r.memoryRecognitions||0),0)};
}
function fullTrialScore(session){
 const keys=Array.from({length:6},(_,i)=>'D'+(i+1));
 return keys.every(k=>[0,1,2].includes(session.answers?.[k]?.points))?keys.reduce((n,k)=>n+session.answers[k].points,0):null;
}
function markRevealed(lib,session,when=new Date().toISOString()){
 const r=record(lib,session.caseId);
 if(!r.revealedAt)r.revealedAt=when;
 if(r.lastFinishedRunId===session.runId)return r;
 r.lastFinishedRunId=session.runId;
 const scored=fullTrialScore(session);
 if(scored!==null){r.fullCompletedAt=r.fullCompletedAt||when;r.legalScore=scored;r.fullPlaythroughs=(r.fullPlaythroughs||0)+1;}
 if(session.replay&&!lib.replaySeen.includes(session.caseId))lib.replaySeen.push(session.caseId);
 return r;
}
function migrateLegacy(old,cases){
 const lib=newLibrary();const d=cases.find(c=>c.caseId==='005');
 if(!d||!old||!Number.isInteger(old.page)||old.page<0||old.page>=d.scenes.length||![null,"prosecution","defence"].includes(old.role)||!old.answers)return lib;
 const session={...newSession('005',{page:old.page}),...old,caseId:'005',replay:false};
 if(!Array.isArray(old.visited))delete session.visited;
 lib.active=session;
 if(old.attempted)markRecognition(lib,session,!!old.recognized);
 if(d.scenes[old.page]?.id==='E5')markRevealed(lib,session);
 return lib;
}
const api={newLibrary,newSession,ensureHistory,visitPage,reviewNeighbor,outcomeReached,validateSaved,resetPlaytest,record,unseen,replayRemaining,choose,markRecognition,recognitionStats,fullTrialScore,markRevealed,migrateLegacy};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BloodcaseLibrary=api;
})(typeof window!=='undefined'?window:this);
