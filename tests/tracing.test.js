import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampleStroke, advanceStroke } from '../src/tracing.js';

test('a continuous trace completes straight and cornered paths', () => {
  for (const points of [[[20,20],[200,20]],[[20,20],[200,20],[200,200]]]) {
    const samples=sampleStroke(points); let progress=0;
    for(const point of samples) progress=advanceStroke(samples,progress,point);
    assert.equal(progress,samples.length-1);
  }
});
test('jumping to the end or scribbling away from the path does not complete it',()=>{
  const samples=sampleStroke([[0,0],[200,0]]);
  assert.equal(advanceStroke(samples,0,[200,0]),0);
  assert.equal(advanceStroke(samples,0,[0,100]),0);
});
test('a child can lift the pencil and resume from saved progress',()=>{
  const samples=sampleStroke([[0,0],[200,0]]);let progress=0;
  for(const point of samples.slice(0,20)) progress=advanceStroke(samples,progress,point);
  const saved=progress;
  assert.ok(saved>0 && saved<samples.length-1);
  for(const point of samples.slice(saved)) progress=advanceStroke(samples,progress,point);
  assert.equal(progress,samples.length-1);
});
