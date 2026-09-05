import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
let entry;
runInNewContext(readFileSync(new URL('../lib/client.js',import.meta.url),'utf8'),{window:{__ModuleLoader__:{load:p=>entry=p}}});
const api=entry.factory(()=>({}));
test('manufacturer labels do not become provider routes',()=>{
  assert.equal(api.manufacturer('deepseek-v4-flash'),'DeepSeek');
  assert.equal(api.manufacturer('qwen-plus'),'阿里云 Qwen');
  assert.equal(api.manufacturer('constructor'),'其他 / 平台路由');
  assert.equal(api.manufacturer('ark-code-latest'),'其他 / 平台路由');
});
test('aggregation preserves original model objects and IDs',()=>{
  const models=[{id:'deepseek-v4-flash'},{id:'qwen-plus'},{id:'deepseek-v4-pro'}];
  const group={id:'some-gateway',models};const buckets=api.buckets(group);
  assert.equal(buckets.length,2);assert.equal(buckets[0][1][0],models[0]);
  assert.equal(buckets[0][1][1],models[2]);assert.equal(group.id,'some-gateway');
});
