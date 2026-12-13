import sources from '../lib/wallpaper-sources.json' with {type:'json'};
import prompts from '../src/data/imagePrompts.json' with {type:'json'};
import {sameOrigin} from './smart-writes.mjs';
const ids=new Set(prompts.map(p=>p.id));
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
async function sign(secret,id){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(id)));
}
const equal=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;};
async function visitor(req,db){
 const {secret}=await db.prepare('SELECT secret FROM metrics_secret WHERE id=1').first();
 if(!/^[a-f0-9]{64}$/.test(secret))throw Error('Missing secret');
 const raw=/(?:^|;\s*)sba_prompt_visitor=([a-f0-9]{48})\.([a-f0-9]{64})(?:;|$)/.exec(req.headers.get('cookie')||'');
 if(raw&&equal(raw[2],await sign(secret,raw[1])))return {id:raw[1]};
 const id=random(24);
 return {id,cookie:'sba_prompt_visitor='+id+'.'+await sign(secret,id)+'; HttpOnly; Secure; SameSite=Lax; Path=/api/image-prompts; Max-Age=31536000'};
}
function cookie(res,v){if(v.cookie)res.headers.append('Set-Cookie',v.cookie);return res;}
async function limit(req,db,kind,max){
 const now=Math.floor(Date.now()/600000);
 const key=kind+':'+now+':'+await hash(req.headers.get('cf-connecting-ip')||'unknown');
 const row=await db.prepare('INSERT INTO metric_limits(bucket,n,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n').bind(key,now+2).first();
 if(crypto.getRandomValues(new Uint8Array(1))[0]<4)await db.prepare('DELETE FROM metric_limits WHERE expires<?').bind(now).run();
 return row&&row.n<=max;
}
async function stats(db,now){
 const row=await db.prepare('SELECT visits,(SELECT COUNT(*) FROM active_visitors WHERE seen>=?) AS active FROM visitor_stats WHERE id=1').bind(now-120000).first();
 return {visits:row.visits,active:row.active};
}
export async function metrics(req,env,path,json){
 const db=env.DB,now=Date.now();
 if(path==='/api/analytics'&&req.method==='GET')return json(200,await stats(db,now));
 if(['/api/analytics/visit','/api/analytics/heartbeat'].includes(path)&&req.method==='POST'){
  if(!sameOrigin(req))return json(403,{error:'cross_site_request_blocked'});
  if(!await limit(req,db,'analytics',120))return json(429,{error:'too_many_requests'});
  const visit=path.endsWith('/visit');
  let id=(req.headers.get('x-sba-visitor')||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,80);
  if(!id&&visit)id=random(12);
  if(id){
   await db.prepare('INSERT INTO active_visitors(id,seen,visit) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen,visit=excluded.visit').bind(await hash(id),now,visit?1:0).run();
   if(crypto.getRandomValues(new Uint8Array(1))[0]<16)await db.prepare('DELETE FROM active_visitors WHERE seen<?').bind(now-120000).run();
  }
  return json(200,{...await stats(db,now),...(visit?{visitorId:id}:{})});
 }
 if(path==='/api/image-prompts/copies'&&req.method==='GET'){
  const v=await visitor(req,db),{results}=await db.prepare('SELECT prompt,n FROM prompt_copy_counts').all();
  const saved=new Map(results.map(r=>[r.prompt,r.n]));
  return cookie(json(200,{counts:Object.fromEntries([...ids].map(id=>[id,saved.get(id)||0]))}),v);
 }
 if(path.startsWith('/api/image-prompts/copy/')){
  const id=path.slice('/api/image-prompts/copy/'.length);
  if(req.method!=='POST'||!ids.has(id))return json(req.method==='POST'?404:405,{error:'invalid_prompt_request'});
  if(!sameOrigin(req))return json(403,{error:'cross_site_request_blocked'});
  if(!await limit(req,db,'prompt',120))return json(429,{error:'too_many_requests'});
  const v=await visitor(req,db);
  await db.prepare('INSERT OR IGNORE INTO prompt_copy_visitors(prompt,visitor) VALUES (?,?)').bind(id,await hash(v.id)).run();
  const row=await db.prepare('SELECT n FROM prompt_copy_counts WHERE prompt=?').bind(id).first();
  return cookie(json(200,{count:row?.n||0}),v);
 }
 return null;
}
export async function wallpaper(path,json,security,fetcher=fetch){
 const match=/^\/api\/wallpapers\/(\d+)\/download$/.exec(path);
 if(!match)return null;
 const id=Number(match[1]);
 if(!Number.isSafeInteger(id)||id<1||id>100)return json(404,{error:'not_found'});
 try{
  const source=sources[(id-1)%sources.length],url=new URL(source);
  if(url.protocol!=='https:'||url.hostname!=='gcdn.picsart.com')throw Error('source');
  const r=await fetcher(source,{signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!r.ok||!r.headers.get('content-type')?.startsWith('image/')||!r.body||Number(r.headers.get('content-length'))>12*1024*1024)throw Error('source');
  const reader=r.body.getReader(),chunks=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>12*1024*1024){await reader.cancel();throw Error('size');}chunks.push(value);}}finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
  if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)throw Error('signature');
  return new Response(bytes,{headers:{...security,'Content-Type':'image/jpeg','Content-Disposition':'attachment; filename="saeed-wallpaper-'+id+'.jpg"','Content-Length':String(size),'Cache-Control':'public, max-age=3600'}});
 }catch{return json(502,{error:'wallpaper_download_unavailable'});}
}
