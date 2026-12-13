import {sameOrigin} from './smart-writes.mjs';
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const err=(status,message)=>Object.assign(new Error(message),{status});
async function body(req,max){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))throw err(415,'invalid_content_type');
 if(!req.body)throw err(400,'invalid_json');
 if(Number(req.headers.get('content-length'))>max)throw err(413,'payload_too_large');
 const reader=req.body.getReader();let n=0,s='';const decoder=new TextDecoder();
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>max){await reader.cancel();throw err(413,'payload_too_large');}s+=decoder.decode(value,{stream:true});}s+=decoder.decode();}finally{reader.releaseLock();}
 let x;try{x=JSON.parse(s);}catch{throw err(400,'invalid_json');}if(!x||typeof x!=='object'||Array.isArray(x))throw err(400,'invalid_json');return x;
}
export function validateSubmission(x,newsletter,now=Date.now()){
 const email=str(x.email,201).toLowerCase();
 if(email.length>200||!/^\S+@[^\s@]+\.[^\s@]{2,}$/.test(email)||email.split('@').length!==2)throw err(400,newsletter?'invalid_subscription':'invalid_submission');
 const item={id:'sub-'+now+'-'+hex(crypto.getRandomValues(new Uint8Array(6))),type:newsletter?'newsletter':['contact','suggestion','complaint'].includes(x.type)?x.type:'contact',email,date:new Date(now).toISOString().slice(0,10),status:'جديد'};
 if(newsletter){if(x.consent!==true)throw err(400,'invalid_subscription');return {...item,name:'تابع سعيد',message:'وافق على استقبال تحديثات سعيد والرسائل الترويجية والإعلانية.',consentAt:new Date(now).toISOString()};}
 if(x.attachments!=null&&(!Array.isArray(x.attachments)||x.attachments.length))throw err(503,'attachments_unavailable');
 const name=str(x.name,120),message=str(x.message,5000);
 if(!name||!message)throw err(400,'invalid_submission');
 return {...item,name,message,phone:str(x.phone,40)||undefined,category:str(x.category,120)||undefined,attachments:[]};
}
async function allowed(req,db){
 const now=Math.floor(Date.now()/600000);
 const ip=req.headers.get('cf-connecting-ip')||'unknown';
 const key=now+':'+hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip)));
 const sql='INSERT INTO inbox_limits(bucket,n,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n';
 const local=await db.prepare(sql).bind(key,now+2).first();
 if(!local||local.n>5)return false;
 const global=await db.prepare(sql).bind('global:'+now,now+2).first();
 if(crypto.getRandomValues(new Uint8Array(1))[0]<16)await db.prepare('DELETE FROM inbox_limits WHERE expires<?').bind(now).run();
 return global&&global.n<=100;
}
export async function submit(req,env,path,json){
 try{
 if(!sameOrigin(req))throw err(403,'cross_site_request_blocked');
 if(!env.INBOX)throw err(503,'storage_unavailable');
 const newsletter=path==='/api/subscriptions';
 const x=await body(req,newsletter?2048:32768);
 const item=validateSubmission(x,newsletter);
 if(!await allowed(req,env.INBOX))throw err(429,'too_many_submissions');
 const insert=newsletter?'INSERT INTO inbox(id,type,email,value,created) VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING':'INSERT INTO inbox(id,type,email,value,created) VALUES (?,?,?,?,?)';
 await env.INBOX.prepare(insert).bind(item.id,item.type,item.email,JSON.stringify(item),Date.now()).run();
 return json(201,newsletter?{ok:true}:{ok:true,item});
 }catch(e){return json(e.status||503,{error:e.status?e.message:'storage_unavailable'});}
}
