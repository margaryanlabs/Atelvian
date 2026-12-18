// Only the Bun matchers used by the pinned PROMPTENCE tests. No production imports.
import assert from 'node:assert/strict';
export {test,it,describe} from 'node:test';
export function expect(actual){
 return {
  toBe:value=>assert.equal(actual,value),
  toBeNull:()=>assert.equal(actual,null),
  toEqual:value=>assert.deepEqual(actual,value),
  toContain:value=>assert.ok(actual.includes(value)),
  toBeCloseTo:(value,digits=2)=>assert.ok(Math.abs(actual-value)<0.5*10**(-digits)),
  toBeLessThan:value=>assert.ok(actual<value),
  toBeLessThanOrEqual:value=>assert.ok(actual<=value),
  toBeGreaterThan:value=>assert.ok(actual>value),
  toBeGreaterThanOrEqual:value=>assert.ok(actual>=value),
  toThrow:text=>assert.throws(actual,error=>error.message.includes(text)),
  not:{
   toBe:value=>assert.notEqual(actual,value),
   toMatch:pattern=>assert.doesNotMatch(actual,pattern),
   toContain:value=>assert.ok(!actual.includes(value))
  }
 };
}
