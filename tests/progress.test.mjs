import test from 'node:test';
import assert from 'node:assert/strict';
import {createProgress, missionView} from '../dist/progress-v2.mjs';
function memory(){const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};}
test('missions notify immediately, prevent duplicate snacks, and reach exactly three completions',()=>{
  const p=createProgress(memory()),views=[];p.subscribe((_,v)=>views.push(v));
  assert.equal(views.at(-1).total,0);
  assert.equal(p.collect(0),true);assert.equal(views.at(-1).snacks,1);assert.equal(views.at(-1).total,0);
  assert.equal(p.collect(0),false);assert.equal(views.length,2);
  p.complete('house');assert.equal(views.at(-1).total,1);assert.equal(views.at(-1).rows[1].done,true);
  p.collect(1);p.collect(2);assert.equal(views.at(-1).total,2);assert.equal(views.at(-1).rows[0].status,'3 / 3 · bin, alley & porch');
  p.complete('cat');assert.equal(views.at(-1).total,3);assert.equal(p.complete('cat'),false);
  assert.equal(p.collect(3),false);assert.equal(p.collect(-1),false);
});
test('a reload restores each checked objective, and a new night clears saved progress',()=>{
  const storage=memory(),p=createProgress(storage);p.collect(2);p.complete('cat');
  const reload=createProgress(storage);assert.deepEqual(reload.snapshot(),{bins:[2],house:false,cat:true});
  reload.reset();assert.deepEqual(createProgress(storage).snapshot(),{bins:[],house:false,cat:false});
});
test('unavailable or corrupted storage never prevents playing',()=>{
  const p=createProgress({getItem(){throw Error('blocked')},setItem(){throw Error('full')}});assert.equal(p.collect(0),true);
  const corrupt=createProgress({getItem(){return 'no JSON'}});assert.equal(missionView(corrupt.snapshot()).total,0);
  assert.deepEqual(missionView({bins:[0,0,2,9,'1'],house:'yes',cat:true}).snacks,2);
});
