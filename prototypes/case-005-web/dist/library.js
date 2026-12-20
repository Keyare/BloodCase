/* Browser-local persistence for the private prototype; pure progression functions. */
"use strict";
(function(root){
function newLibrary(){return {version:2,screen:"case",active:null,records:{},replaySeen:[]};}
function newSession(caseId,{page=0,replay=false,attempted=false}={}){return {caseId,page,role:null,answers:{},recognized:false,attempted,recognitionOrder:null,replay,runId:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)};}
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
function choose(lib,ids,{replay=false,random=Math.random}={}){
 const pool=unseen(lib,ids);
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
 lib.active=session;
 if(old.attempted)markRecognition(lib,session,!!old.recognized);
 if(d.scenes[old.page]?.id==='E5')markRevealed(lib,session);
 return lib;
}
const api={newLibrary,newSession,validateSaved,resetPlaytest,record,unseen,replayRemaining,choose,markRecognition,recognitionStats,fullTrialScore,markRevealed,migrateLegacy};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BloodcaseLibrary=api;
})(typeof window!=='undefined'?window:this);
