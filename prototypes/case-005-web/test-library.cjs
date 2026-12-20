const assert=require('node:assert/strict');
const L=require('./dist/library.js');
const ids=['005','006','007','008'];
const lib=L.newLibrary();
const done=[];
for(let i=0;i<4;i++){
 const pick=L.choose(lib,ids,{random:()=>0.51});assert(pick);assert(!done.includes(pick.id));done.push(pick.id);
 const s=L.newSession(pick.id);
 if(i===0){L.markRecognition(lib,s,true,'2026-12-20');s.recognized=true;}else for(let j=1;j<=6;j++)s.answers['D'+j]={letter:'A',points:2};
 L.markRevealed(lib,s,'2026-12-20');
 const r=lib.records[pick.id];assert(r.revealedAt);assert.equal(Boolean(r.fullCompletedAt),i!==0);assert.equal(r.fullPlaythroughs,i===0?0:1);
 L.markRevealed(lib,s,'2026-12-20');assert.equal(r.fullPlaythroughs,i===0?0:1);
}
assert.equal(L.unseen(lib,ids).length,0);assert.equal(L.choose(lib,ids),null);
assert.equal(L.choose(lib,[...ids,'009']).id,'009');
const original=JSON.stringify(lib.records);
const replayed=[];
for(let i=0;i<4;i++){
 const p=L.choose(lib,ids,{replay:true,random:()=>0.2});assert(p.replay);assert(!replayed.includes(p.id));replayed.push(p.id);
 const s=L.newSession(p.id,{replay:true});const previous=L.record(lib,p.id).firstRecognition;L.markRecognition(lib,s,true,'2026-12-20');L.markRevealed(lib,s);assert.equal(L.record(lib,p.id).firstRecognition,previous);assert.equal(L.record(lib,p.id).memoryRecognitions,1);
}
assert.equal(L.choose(lib,ids,{replay:true}),null);
const old={page:26,role:'defence',answers:Object.fromEntries(Array.from({length:6},(_,i)=>['D'+(i+1),{letter:'A',points:2}])),attempted:false,recognized:false};
const data=require('./dist/case.json');
const migrated=L.migrateLegacy(old,[data]);assert.equal(migrated.active.caseId,'005');assert(migrated.records['005'].fullCompletedAt);assert.equal(migrated.records['005'].legalScore,12);
const fresh=L.migrateLegacy(null,[data]);assert.equal(fresh.active,null);assert.equal(Object.keys(fresh.records).length,0);
assert(L.validateSaved(JSON.parse(JSON.stringify(lib))));
const recognitions=L.newLibrary();
const first=L.newSession('005');L.markRecognition(recognitions,first,false);
assert.deepEqual(L.recognitionStats(recognitions),{correct:0,attempts:1,memoryCorrect:0});
L.markRecognition(recognitions,L.newSession('006'),true);
assert.deepEqual(L.recognitionStats(recognitions),{correct:1,attempts:2,memoryCorrect:0});
L.markRecognition(recognitions,L.newSession('005',{replay:true}),true);
assert.deepEqual(L.recognitionStats(recognitions),{correct:1,attempts:2,memoryCorrect:1});
const beforeReset=L.newLibrary();beforeReset.active=L.newSession('006',{page:6,replay:true,attempted:true});L.markRecognition(beforeReset,beforeReset.active,true);L.markRevealed(beforeReset,beforeReset.active);
const reset=L.resetPlaytest(beforeReset,ids,'test-reset');assert.equal(reset.caseId,'006');assert.equal(reset.library.active,null);assert.deepEqual(reset.library.records,{});assert.deepEqual(reset.library.replaySeen,[]);assert.equal(L.resetPlaytest(reset.library,ids,'test-reset'),null);
const afterResetSession=L.newSession(reset.caseId);L.markRecognition(reset.library,afterResetSession,true);assert.equal(L.recognitionStats(reset.library).correct,1);assert.equal(L.resetPlaytest(reset.library,ids,'test-reset'),null);
assert.equal(L.fullTrialScore(L.newSession('005')),null);
assert.equal(L.fullTrialScore({answers:{D1:{points:2}}}),null);
assert.equal(L.fullTrialScore({answers:Object.fromEntries(Array.from({length:6},(_,i)=>['D'+(i+1),{points:0}]))}),0);
const registry=require('./name-registry.json').cases;const reserved=Object.values(registry).flat().map(n=>n.toLowerCase());assert.equal(new Set(reserved).size,reserved.length);
for(const id of ids){const d=require(id==='005'?'./dist/case.json':'./dist/cases/'+id+'.json');const player=JSON.stringify([d.scenes.filter(s=>s.id!=='E5'),d.details]);for(const alias of registry[id])assert(new RegExp('\\b'+alias+'\\b').test(player),'Missing alias '+alias);for(const [other,names] of Object.entries(registry)){if(other===id)continue;for(const alias of names)assert(!new RegExp('\\b'+alias+'\\b').test(player),'Reused alias '+alias+' in '+id);}}

// Review within a run does not alter recorded decisions and may not unlock
// any pages skipped by the recognition shortcut or an older save migration.
const sample=require('./dist/cases/006.json').scenes;
const historical=sample.findIndex(s=>s.id==='E1');
const firstDecision=sample.findIndex(s=>s.id==='D1');
const review=L.newSession('006');
assert.equal(L.reviewNeighbor(review,-1),null);
assert.equal(L.reviewNeighbor(review,1),null);
for(let i=1;i<=firstDecision;i++)L.visitPage(review,i,sample);
review.role='defence';review.answers.D1={letter:'A',points:2};
const beforeReview=JSON.stringify(review.answers);
assert.equal(L.reviewNeighbor(review,-1),firstDecision-1);
L.visitPage(review,firstDecision-1,sample);assert.equal(L.reviewNeighbor(review,1),firstDecision);
L.visitPage(review,firstDecision,sample);assert.equal(JSON.stringify(review.answers),beforeReview);
assert.equal(L.reviewNeighbor(review,1),null);
review.recognized=true;L.visitPage(review,historical,sample);
assert.equal(L.reviewNeighbor(review,-1),firstDecision);
assert(L.outcomeReached(review,sample));
L.visitPage(review,firstDecision,sample);
assert.equal(L.reviewNeighbor(review,1),historical);
assert(L.outcomeReached(review,sample));
const oldSkip={caseId:'006',page:historical+1,role:null,answers:{},recognized:true};
L.ensureHistory(oldSkip,sample);assert.deepEqual(oldSkip.visited,[0,historical,historical+1]);
const oldNormal={caseId:'006',page:firstDecision,role:'defence',answers:{},recognized:false};
L.ensureHistory(oldNormal,sample);assert.equal(oldNormal.visited.length,firstDecision+1);
assert.equal(L.reviewNeighbor(oldNormal,1),null);
const roundTrip=JSON.parse(JSON.stringify(review));L.ensureHistory(roundTrip,sample);assert.deepEqual(roundTrip.visited,review.visited);assert.deepEqual(roundTrip.answers,review.answers);
console.log('PASS: no-repeat random cycle, recognition-only versus full trial, idempotent completion, replay cycle, new releases, legacy progress migration, separate recognition and replay tallies, one-time owner playtest reset, full-trial score gate and unique alias registry, page-review history, migration and recognition-skip safety.');

// Every scored decision explicitly addresses the role the player accepted.
for(const id of ids){
 const d=require(id==='005'?'./dist/case.json':'./dist/cases/'+id+'.json');
 const decisions=d.scenes.filter(s=>s.roles);
 assert.equal(decisions.length,6);
 for(const scene of decisions){
  const p=scene.roles.prosecution.prompt, q=scene.roles.defence.prompt;
  assert.match(p,/\bprosecutor\b/i, id+':'+scene.id);
  assert.match(q,/\bdefence lawyer\b/i, id+':'+scene.id);
  assert.notEqual(p,q);
  assert.equal(scene.roles.prosecution.options.length,3);
  assert.equal(scene.roles.defence.options.length,3);
 }
}
console.log('PASS: 24 decisions, 48 explicitly role-specific prompts.');
