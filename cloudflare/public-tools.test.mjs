import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {metrics,wallpaper} from './public-tools.mjs';
const base='https://preview.example';
const json=(status,data)=>Response.json(data,{status});
function fixture(){
 const sqlite=new DatabaseSync(':memory:');sqlite.exec(readFileSync(new URL('metrics.sql',import.meta.url),'utf8'));
 const make=(sql,values=[])=>({bind:(...v)=>make(sql,v),first:async()=>sqlite.prepare(sql).get(...values)||null,all:async()=>({results:sqlite.prepare(sql).all(...values)}),run:async()=>sqlite.prepare(sql).run(...values)});
 return {sqlite,env:{DB:{prepare:s=>make(s)}}};
}
const request=(p,method='GET',headers={})=>new Request(base+p,{method,headers:{origin:base,'cf-connecting-ip':'192.0.2.1',...headers}});
test('analytics counts one active visit and rejects cross-origin writes',async()=>{
 const {sqlite,env}=fixture();
 sqlite.exec('UPDATE visitor_stats SET visits=41 WHERE id=1');
 const p='/api/analytics/visit';
 const r=await metrics(request(p,'POST',{'x-sba-visitor':'example'}),env,p,json);
 assert.equal((await r.json()).visits,42);
 const again=await metrics(request(p,'POST',{'x-sba-visitor':'example'}),env,p,json);
 assert.equal((await again.json()).visits,42);
 const denied=await metrics(request(p,'POST',{origin:'https://elsewhere.example'}),env,p,json);assert.equal(denied.status,403);
 sqlite.close();
});
test('prompt counts deduplicate signed cookies and refuse invalid ids',async()=>{
 const {sqlite,env}=fixture();
 const get='/api/image-prompts/copies',copy='/api/image-prompts/copy/ember-portrait';
 const r=await metrics(request(get),env,get,json);
 const token=r.headers.get('set-cookie').split(';')[0];
 assert.equal((await r.json()).counts['ember-portrait'],0);
 for(let i=0;i<2;i++){const result=await metrics(request(copy,'POST',{cookie:token}),env,copy,json);assert.equal((await result.json()).count,1);}
 const invalid='/api/image-prompts/copy/not-a-prompt';assert.equal((await metrics(request(invalid,'POST'),env,invalid,json)).status,404);
 sqlite.close();
});
test('wallpaper downloads stream verified KV files and preserve 100 resource IDs',async()=>{
 const bytes=Uint8Array.from([255,216,255,0]);
 const kv={getWithMetadata:async(key,type)=>{assert.equal(key,'wallpaper-v1/1.jpg');assert.equal(type,'stream');return {value:new Response(bytes).body,metadata:{size:4,sha256:'a'.repeat(64)}};}};
 const r=await wallpaper('/api/wallpapers/26/download',json,{},kv);
 assert.equal(r.status,200);assert.equal(r.headers.get('content-disposition'),'attachment; filename="saeed-wallpaper-26.jpg"');
 assert.deepEqual(new Uint8Array(await r.arrayBuffer()),bytes);
 assert.equal((await wallpaper('/api/wallpapers/101/download',json,{},kv)).status,404);
 assert.equal((await wallpaper('/api/wallpapers/1/download',json,{}, {getWithMetadata:async()=>({value:null,metadata:null})})).status,502);
});
