import test from 'node:test';
import assert from 'node:assert/strict';
import {publicLink,readLink,validPath} from './public-links.mjs';
test('public projection removes credentials, nested secrets and forged URLs',()=>{
const p=publicLink('/go/test',{path:'/go/test',name:'Test',editHash:'secret',accounts:[{platform:'x',value:'test',url:'javascript:bad',secret:'hidden'}],theme:{secret:'hidden'},avatar:'https://evil.example/private'});
assert.equal(p.accounts[0].url,'https://x.com/test');assert.equal(p.avatar,'');assert.ok(!JSON.stringify(p).includes('secret'));assert.ok(!JSON.stringify(p).includes('hidden'));
});
test('legacy link has no editing credential and preserves path',()=>{const p=publicLink('/go/legacy',{path:'/go/legacy',name:'Legacy'});assert.equal(p.path,'/go/legacy');assert.equal(p.username,'');assert.ok(!Object.hasOwn(p,'editHash'));});
test('reject invalid routes and parameterize lookup',async()=>{assert.equal(validPath('/go/%2fadmin'),false);let key;const db={prepare:s=>{assert.equal(s,'SELECT value FROM public_smart_links WHERE path=?');return {bind:k=>{key=k;return {first:async()=>({value:JSON.stringify({path:'/go/test',name:'Test',editHash:'secret'})})}}}}};assert.equal((await readLink(db,'/go/test')).name,'Test');assert.equal(key,'/go/test');});
