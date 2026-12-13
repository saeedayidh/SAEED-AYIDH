import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import {publicSnapshot} from './public-cms.mjs';
const env={MIGRATION_PREVIEW:'true',DB:{prepare:()=>({first:async()=>({ok:1}),all:async()=>({results:[{field:'news',value:'[]'},{field:'submissions',value:'[{"email":"private@example.com"}]'},{field:'admin',value:'{"hash":"private"}'}]})})},ASSETS:{fetch:async()=>new Response('preview') }};
const req=(p,method='GET')=>new Request('https://preview.example'+p,{method});
test('export excludes private and unknown fields',()=>assert.deepEqual(publicSnapshot({news:[],submissions:[{email:'private@example.com'}],admin:{hash:'private'},unknown:1}),{news:[]}));
test('public API excludes private records even if accidentally stored',async()=>{const r=await worker.fetch(req('/api/cms'),env);assert.equal(r.status,200);assert.deepEqual(await r.json(),{data:{news:[]}})});
test('preview never accepts admin changes or submissions',async()=>{for(const [path,method] of [['/api/admin/login','POST'],['/api/admin/cms','PUT'],['/api/submissions','POST'],['/api/admin/media/upload','POST']]) assert.equal((await worker.fetch(req(path,method),env)).status,503)});
test('attachments disabled without scanner',async()=>assert.equal((await (await worker.fetch(req('/api/submissions/attachments/status'),env)).json()).enabled,false));
test('private object keys never read',async()=>{const mock={...env,MEDIA:{get:()=>{throw Error('unexpected read')}}};assert.equal((await worker.fetch(req('/media/private.pdf'),mock)).status,404)});
test('preview disables indexing and fails closed on missing mode',async()=>{const r=await worker.fetch(req('/'),env);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal((await worker.fetch(req('/'),{})).status,503)});

test('KV serves an approved legacy image and refuses unapproved keys',async()=>{
  const name="1789518542185-7112b6f1665e2355.png";
  const png=Uint8Array.from([137,80,78,71,13,10,26,10]).buffer;
  const keys=[];
  const mock={...env,SAEED_MEDIA:{get:async(key,type)=>{keys.push(key);assert.equal(type,'arrayBuffer');return png;}}};
  const r=await worker.fetch(req('/media/'+name),mock);
  assert.equal(r.status,200);
  assert.equal(r.headers.get('Content-Type'),'image/png');
  assert.deepEqual(new Uint8Array(await r.arrayBuffer()),new Uint8Array(png));
  const h=await worker.fetch(req('/media/'+name,'HEAD'),mock);
  assert.equal(h.status,200);assert.equal(h.body,null);
  assert.equal((await worker.fetch(req('/media/1789518491065-bea71efdcba1afc4.png'),mock)).status,404);
  assert.equal((await worker.fetch(req('/media/'+name,'POST'),mock)).status,405);
  assert.deepEqual(keys,['staged-media/'+name,'staged-media/'+name]);
});
test('KV refuses incorrect file signatures',async()=>{
  const mock={...env,SAEED_MEDIA:{get:async()=>Uint8Array.from([1,2,3]).buffer}};
  assert.equal((await worker.fetch(req('/media/1789518542185-7112b6f1665e2355.png'),mock)).status,404);
});

test('public smart-link reads omit edit secrets while writes stay disabled',async()=>{
 const mock={...env,DB:{prepare:()=>({bind:()=>({first:async()=>({value:JSON.stringify({path:'/go/test',name:'Test',editHash:'private'})})})})}};
 const r=await worker.fetch(req('/api/smart-links?path=%2Fgo%2Ftest'),mock);assert.equal(r.status,200);assert.equal((await r.json()).profile.name,'Test');
 const r2=await worker.fetch(req('/api/smart-links?path=%2Fgo%2Ftest'),mock);assert.ok(!JSON.stringify(await r2.json()).includes('private'));
 assert.equal((await worker.fetch(req('/api/smart-links','POST'),mock)).status,503);
 assert.equal((await worker.fetch(req('/api/smart-links?path=invalid'),mock)).status,400);
});

test('official hosts allow indexing but preview and admin stay noindex',async()=>{
 for(const host of ['saeedbinayidh.com','www.saeedbinayidh.com']){
  const r=await worker.fetch(new Request('https://'+host+'/'),env);assert.equal(r.headers.get('X-Robots-Tag'),null);
  const robots=await worker.fetch(new Request('https://'+host+'/robots.txt'),env);assert.equal(robots.headers.get('X-Robots-Tag'),null);assert.match(await robots.text(),/Disallow: \/api\//);
  const admin=await worker.fetch(new Request('https://'+host+'/admin'),env);assert.equal(admin.headers.get('X-Robots-Tag'),'noindex, nofollow');
 }
 const preview=await worker.fetch(req('/robots.txt'),env);assert.equal(await preview.text(),'User-agent: *\nDisallow: /\n');
});
