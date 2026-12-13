import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
import {validate,imageType} from './smart-writes.mjs';
function fixture(){
 const sqlite=new DatabaseSync(':memory:');
 for(const p of ['public-links.sql','smart-writes.sql'])sqlite.exec(readFileSync(new URL(p,import.meta.url),'utf8'));
 const make=(sql,values=[])=>({
  bind:(...v)=>make(sql,v),
  first:async()=>sqlite.prepare(sql).get(...values)||null,
  run:async()=>({meta:{changes:Number(sqlite.prepare(sql).run(...values).changes)}})
 });
 const db={prepare:s=>make(s),batch:async list=>{sqlite.exec('BEGIN');try{const results=[];for(const item of list)results.push(await item.run());sqlite.exec('COMMIT');return results;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 const kv=new Map();
 return {env:{MIGRATION_PREVIEW:'true',SMART_WRITES:'true',DB:db,SAEED_MEDIA:{put:async(k,v)=>kv.set(k,Uint8Array.from(v).buffer),get:async k=>kv.get(k)||null}},sqlite,kv};
}
const base='https://preview.example';
const payload={name:'Example',username:'test123',bio:'Hello',accounts:[{platform:'x',value:'@example'}]};
const req=(method,body,origin=base)=>new Request(base+'/api/smart-links',{method,headers:{origin,'content-type':'application/json','cf-connecting-ip':'192.0.2.1'},body:JSON.stringify(body)});
test('create, lookup, edit, duplicate and wrong-token protection',async()=>{
 const {env,sqlite}=fixture();
 const result=await worker.fetch(req('POST',payload),env);assert.equal(result.status,201);
 const created=await result.json();assert.match(created.editToken,/^[a-f0-9]{64}$/);assert.equal(created.profile.accounts[0].url,'https://x.com/example');
 const path=created.profile.path;
 const get=await worker.fetch(new Request(base+'/api/smart-links?path='+encodeURIComponent(path)),env);assert.equal(get.status,200);
 assert.ok(!JSON.stringify(await get.json()).includes(created.editToken));
 assert.notEqual(sqlite.prepare('SELECT edit_hash FROM smart_edit_credentials WHERE path=?').get(path).edit_hash,created.editToken);
 assert.equal((await worker.fetch(req('POST',payload),env)).status,409);
 assert.equal((await worker.fetch(req('PUT',{...payload,path,editToken:'a'.repeat(64)}),env)).status,403);
 const edit=await worker.fetch(req('PUT',{...payload,path,name:'Updated',editToken:created.editToken}),env);assert.equal(edit.status,200);assert.equal((await edit.json()).profile.name,'Updated');
 assert.equal((await worker.fetch(req('PUT',{...payload,path,username:'different',editToken:created.editToken}),env)).status,400);
 assert.equal((await worker.fetch(req('POST',payload,'https://other.example'),env)).status,403);
 sqlite.close();
});
test('new image upload stays in live prefix and can be served',async()=>{
 const {env,kv,sqlite}=fixture();
 const bytes=Uint8Array.from([137,80,78,71,13,10,26,10,0,0,0,0]);
 const result=await worker.fetch(req('POST',{...payload,avatarData:'data:image/png;base64,'+Buffer.from(bytes).toString('base64')}),env);
 assert.equal(result.status,201);
 const p=(await result.json()).profile;assert.match(p.avatar,/^\/media\/smart-[a-f0-9]{32}\.png$/);
 assert.ok(kv.has('smart-live/'+p.avatar.slice(7)));
 const media=await worker.fetch(new Request(base+p.avatar),env);assert.equal(media.status,200);assert.deepEqual(new Uint8Array(await media.arrayBuffer()),bytes);
 sqlite.close();
});
test('invalid image and invalid account fail before creating records',async()=>{
 const {env,kv,sqlite}=fixture();
 assert.throws(()=>validate({...payload,accounts:[{platform:'x',value:'https://evil.example'}]}));
 assert.equal(imageType(new Uint8Array(20)),null);
 const res=await worker.fetch(req('POST',{...payload,avatarData:'data:image/png;base64,AA=='}),env);
 assert.equal(res.status,400);assert.equal(kv.size,0);assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM public_smart_links').get().n,0);
 sqlite.close();
});
