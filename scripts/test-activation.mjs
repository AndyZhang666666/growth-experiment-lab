import assert from "node:assert/strict";
import test from "node:test";
import { cohorts,actions,trial,decisionRecord } from "../lib/activation.js";
test("entry context precedes randomisation; identical baselines hide different losses",()=>{
  for(const c of Object.values(cohorts)){
    assert.equal(c.base[3],20);
    c.base.forEach((v,i)=>{if(i) assert.ok(v<=c.base[i-1]);});
  }
  for (const c of Object.keys(cohorts))for(const a of Object.keys(actions)){
    const run=trial(c,a);
    assert.ok(run.design.nControl<=run.perArm);
    assert.equal(run.changes[0], (run.treatment[0]-run.control[0])/run.perArm);
    const expected=a==="reminder"?"blocked":(c==="empty"&&a==="example"||c==="ready"&&a==="export")?"eligible":"review";
    assert.equal(run.readiness.state,expected);
  }
});
test("a positive conversion delta can be blocked; do not export decisions from empty drafts",()=>{
  const r=trial("ready","reminder");assert.ok(r.interval[0]>.01);
  assert.equal(r.readiness.state,"blocked");
  assert.throws(()=>trial("ready","constructor"));assert.throws(()=>decisionRecord(r,"停止这个方案","   "));
  const record=decisionRecord(r,"停止这个方案","投诉率升高");
  assert.equal(record.reason,"投诉率升高");assert.equal(r.reason,undefined);
});
