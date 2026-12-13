import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
function fixture(){
 const sqlite=new DatabaseSync(':memory:');sqlite.exec(readFileSync(new URL('inbox.sql',import.meta.url),'utf8'));
 const make=(sql,v=[])=>({bind:(...a)=>make(sql,a),first:async()=>sqlite.prepare(sql).get(...v),run:async()=>sqlite.prepare(sql).run(...v)});
 return {sqlite,env:{MIGRATION_PREVIEW:'true',FORMS:'true',INBOX:{prepare:s=>make(s)}}};
}
const base='https://preview.example';
const req=(path,data,origin=base)=>new Request(base+path,{method:'POST',headers:{origin,'content-type':'application/json','cf-connecting-ip':'192.0.2.1'},body:JSON.stringify(data)});
test('newsletter stores consent once and rejects missing consent',async()=>{
 const {sqlite,env}=fixture(),p='/api/subscriptions',data={email:'EXAMPLE@example.com',consent:true};
 for(let i=0;i<2;i++)assert.equal((await worker.fetch(req(p,data),env)).status,201);
 assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM inbox').get().n,1);
 assert.equal((await worker.fetch(req(p,{email:data.email}),env)).status,400);
 sqlite.close();
});
test('contact is private and attachments and cross-origin requests are rejected',async()=>{
 const {sqlite,env}=fixture(),p='/api/submissions',data={name:'Test',email:'test@example.com',message:'Hello',type:'complaint'};
 assert.equal((await worker.fetch(req(p,data),env)).status,201);
 assert.equal((await worker.fetch(req(p,{...data,attachments:[{}]}),env)).status,503);
 assert.equal((await worker.fetch(req(p,data,'https://evil.example'),env)).status,403);
 assert.equal((await worker.fetch(new Request(base+p),env)).status,503);
 assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM inbox').get().n,1);
 sqlite.close();
});
test('reject sixth valid submission within the same window',async()=>{
 const {sqlite,env}=fixture();
 for(let i=0;i<6;i++){const r=await worker.fetch(req('/api/subscriptions',{email:'test'+i+'@example.com',consent:true}),env);assert.equal(r.status,i===5?429:201);}
 sqlite.close();
});
