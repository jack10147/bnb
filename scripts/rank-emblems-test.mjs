import assert from 'node:assert/strict';
import {RANK_FAMILIES,RANK_LEVELS,rankSpec,rankStatus} from '../src/rankEmblems.js';
assert.equal(RANK_FAMILIES.length,10);
assert.equal(RANK_LEVELS.length,100);
assert.equal(new Set(RANK_LEVELS.map(r=>r.level)).size,100);
assert.equal(new Set(RANK_LEVELS.map(r=>r.shell)).size,10);
assert.equal(new Set(RANK_LEVELS.map(r=>r.crest)).size,10);
assert.equal(new Set(RANK_LEVELS.map(r=>r.accent+'|'+r.step+'|'+r.shell)).size,100);
for(let i=1;i<=100;i++){const r=rankSpec(i);assert.equal(r.level,i);assert.equal(r.tier,Math.ceil(i/10));assert.ok(r.step>=1&&r.step<=10);assert.ok(r.accent.startsWith('hsl('));assert.equal(rankStatus(i,i),'current');if(i>1)assert.equal(rankStatus(i-1,i),'unlocked');if(i<100)assert.equal(rankStatus(i+1,i),'locked')}
assert.equal(rankSpec(-1).level,1);assert.equal(rankSpec(101).level,100);
console.log('100 unique rank specifications in 10 distinct families; status and bounds passed');
