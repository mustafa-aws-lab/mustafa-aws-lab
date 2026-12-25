const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync('dist/engine.js','utf8');
const {lessons,seed,attempt,run}=Function(src+';return {lessons,seed,attempt,run}')();
for(const [n,m] of lessons.entries()){
 const s=seed(n);
 assert.equal(s.step,0);
 assert.equal(m.steps.length,m.goals.length);
 for(const line of m.steps)attempt(s,n,line);
 assert.equal(s.step,m.steps.length);
 s.step=0;
 assert.deepEqual(s,seed(n+1));
}
let s=seed(4);
assert.throws(()=>attempt(s,4,'git commit -m "empty"'));
assert.equal(s.step,0);
run(s,'git add plan.txt');run(s,'echo later > plan.txt');run(s,'git commit -m "Freeze"');
assert.equal(s.commits[1].files['plan.txt'],'ready');
s=seed(14);
lessons[14].steps.slice(0,4).forEach(l=>run(s,l));
assert.match(s.files['plan.txt'],/<<<<<<< HEAD/);
run(s,'git add .');assert.throws(()=>run(s,'git commit -m "Oops"'));
assert.equal(seed(15).files['plan.txt'],'purple');
assert.equal(seed(30).up,true);
console.log('30 mission paths, snapshots, errors, conflict and recovery passed.');
s=seed(0);
attempt(s,0,'mkdir cloud');
assert.deepEqual(s,seed(0));
