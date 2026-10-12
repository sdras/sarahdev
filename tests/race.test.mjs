import test from 'node:test';
import assert from 'node:assert/strict';
import {createRace,formatTime,readChallenge,resultShare,canReachSnack} from '../dist/race-v4.mjs';
const memory=()=>{const values=new Map();return {getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};};
test('timer survives reload and includes time away; finish is frozen and idempotent',()=>{
  const storage=memory();let now=1000;const race=createRace(storage,()=>now);assert.equal(race.elapsed(),null);race.begin();now+=12345;
  const resumed=createRace(storage,()=>now);assert.equal(resumed.elapsed(),12345);now+=4000;assert.equal(resumed.finish(),16345);now+=3000;assert.equal(resumed.finish(),16345);assert.equal(resumed.snapshot().history.length,1);
  resumed.restart();now+=6000;resumed.finish();assert.equal(resumed.snapshot().best,6000);assert.equal(resumed.snapshot().history.length,2);
});
test('an untimed saved exploration cannot claim a timed finish',()=>{const race=createRace(memory());assert.equal(race.finish(),null);assert.equal(race.snapshot().best,null);});
test('share challenge roundtrips a validated duration and route',()=>{const share=resultShare(123456,'https://example.com/?old=1#part');const url=new URL(share.url);assert.equal(readChallenge(url.search),123456);assert.equal(url.hash,'');assert.equal(formatTime(123456),'02:03.4');assert.equal(readChallenge('?beat=NaN&route=neon-nook-4'),null);assert.equal(readChallenge('?beat=12345&route=old'),null);assert.equal(readChallenge('?beat=-1&route=neon-nook-4'),null);});
test('porch food requires both proximity and jump height; ground-level E cannot collect it',()=>{const snack={x:-8.7,z:10.02,kind:'porch'},pos={x:-8.7,z:10.8};assert.equal(canReachSnack(snack,pos,0),false);assert.equal(canReachSnack(snack,pos,.64),false);assert.equal(canReachSnack(snack,pos,.7),true);assert.equal(canReachSnack(snack,{x:0,z:0},1),false);assert.equal(canReachSnack({x:1,z:1,kind:'bin'},{x:1,z:2},0),true);});
