import platforms from '../shared/smart-link-platforms.json' with {type:'json'};
import {publicLink,readLink} from './public-links.mjs';
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const err=(status,error)=>Object.assign(new Error(error),{status});
const secureEqual=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;};
export function sameOrigin(req){
 return req.headers.get('origin')===new URL(req.url).origin&&req.headers.get('sec-fetch-site')!=='cross-site';
}
async function body(req,max){
 if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw err(415,'invalid_content_type');
 if(Number(req.headers.get('content-length'))>max)throw err(413,'payload_too_large');
 if(!req.body)throw err(400,'invalid_json');
 const reader=req.body.getReader();let size=0;const decoder=new TextDecoder();let raw='';
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw err(413,'payload_too_large');}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}finally{reader.releaseLock();}
 try{return JSON.parse(raw);}catch{throw err(400,'invalid_json');}
}
export function validate(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw err(400,'invalid_accounts');
 const username=typeof input.username==='string'?input.username.trim().replace(/^@/,'').toLowerCase():'';
 if(!/^[\p{L}\p{N}][\p{L}\p{N}_.-]{2,39}$/u.test(username))throw err(400,'invalid_username');
 const name=typeof input.name==='string'?input.name.trim():'';
 if(!name||name.length>80)throw err(400,'invalid_name');
 if(!Array.isArray(input.accounts)||!input.accounts.length||input.accounts.length>platforms.length)throw err(400,'invalid_accounts');
 const seen=new Set();
 const accounts=input.accounts.map(a=>{
  const p=platforms.find(x=>x.id===a?.platform);
  if(!p||seen.has(p.id))throw err(400,'invalid_platform');seen.add(p.id);
  if(typeof a.value!=='string'||a.value.length>200)throw err(400,'invalid_account');
  let value=a.value.trim();
  if(p.kind==='phone'){value=value.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[\s()+-]/g,'').replace(/^00/,'');}
  else if(p.kind==='appId')value=value.replace(/^id/i,'');
  else if(!['email','package'].includes(p.kind))value=value.replace(/^@/,'');
  return {platform:p.id,value};
 });
 const path='/go/'+encodeURIComponent(username);
 const profile=publicLink(path,{path,name,username,accounts,bio:input.bio,theme:input.theme});
 if(profile.accounts.length!==accounts.length)throw err(400,'invalid_account');
 for(const k of ['background','card','text','secondary','accent'])if(input.theme?.[k]!=null&&!/^#[a-fA-F0-9]{6}$/.test(input.theme[k]))throw err(400,'invalid_theme');
 if(input.theme?.intensity!=null&&(!Number.isFinite(input.theme.intensity)||input.theme.intensity<0||input.theme.intensity>100))throw err(400,'invalid_theme');
 return profile;
}
export function imageType(b){
 if(b.length<12||b.length>1024*1024)return null;
 if([137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return 'png';
 if(b[0]===255&&b[1]===216&&b[2]===255)return 'jpg';
 if(String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP')return 'webp';
 return null;
}
function parseImage(raw){
 const m=typeof raw==='string'&&/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(raw);
 if(!m||m[2].length>1400000)throw err(400,'invalid_image');
 let b;try{b=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));}catch{throw err(400,'invalid_image');}
 const type=imageType(b);if(!type||type!==(m[1]==='jpeg'?'jpg':m[1]))throw err(400,'invalid_image');
 return {b,type};
}
async function image(raw,previous,env){
 if(raw==null)return previous||'';
 if(raw==='')return '';
 const {b,type}=parseImage(raw);
 const name='smart-'+random(16)+'.'+type;
 await env.SAEED_MEDIA.put('smart-live/'+name,b);
 return '/media/'+name;
}
async function limit(req,db,method){
 const now=Math.floor(Date.now()/3600000),ip=req.headers.get('cf-connecting-ip')||'unknown';
 const key=method+':'+now+':'+await hash(ip);
 const row=await db.prepare('INSERT INTO smart_rate(bucket,n,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n').bind(key,now+2).first();
 if(!row||row.n>(method==='PUT'?120:15))throw err(429,'too_many_requests');
 // Bound global write attempts and keep stale counters out of storage.
 const total=await db.prepare('INSERT INTO smart_rate(bucket,n,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n').bind('global:'+now,now+2).first();
 if(!total||total.n>100)throw err(429,'too_many_requests');
 if(crypto.getRandomValues(new Uint8Array(1))[0]<8)await db.prepare('DELETE FROM smart_rate WHERE expires<?').bind(now).run();
}
export async function writeLink(req,env,json){
 try{
 if(!sameOrigin(req))throw err(403,'cross_site_request_blocked');
 const input=await body(req,3*1024*1024);
 const profile=validate(input),path=profile.path,update=req.method==='PUT';
 await limit(req,env.DB,req.method);
 let token=random(32),existing=null;
 if(update){
  if(input.path!==path)throw err(400,'username_locked');
  token=input.editToken;
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))throw err(403,'unauthorized');
  const row=await env.DB.prepare('SELECT edit_hash FROM smart_edit_credentials WHERE path=?').bind(path).first();
  if(!row||!secureEqual(row.edit_hash,await hash(token)))throw err(403,'unauthorized');
  existing=await readLink(env.DB,path);if(!existing)throw err(403,'unauthorized');
 }else{
  if(await readLink(env.DB,path))throw err(409,'username_taken');
  const row=await env.DB.prepare('SELECT COUNT(*) AS n FROM public_smart_links').first();
  if(row.n>=20000)throw err(503,'storage_full');
 }
 // Validate both before performing writes. Keep uploads immutable.
 for(const raw of [input.avatarData,input.bannerData])if(raw!=null&&raw!=='')parseImage(raw);
 profile.avatar=await image(input.avatarData,existing?.avatar,env);
 profile.banner=await image(input.bannerData,existing?.banner,env);
 profile.createdAt=existing?.createdAt||new Date().toISOString();
 const digest=await hash(token);
 if(update){
  const result=await env.DB.prepare('UPDATE public_smart_links SET value=? WHERE path=? AND EXISTS(SELECT 1 FROM smart_edit_credentials WHERE path=? AND edit_hash=?)').bind(JSON.stringify(profile),path,path,digest).run();
  if(result.meta?.changes!==1)throw err(403,'unauthorized');
 }else{
  try{await env.DB.batch([env.DB.prepare('INSERT INTO public_smart_links(path,value) VALUES (?,?)').bind(path,JSON.stringify(profile)),env.DB.prepare('INSERT INTO smart_edit_credentials(path,edit_hash) VALUES (?,?)').bind(path,digest)]);}
  catch(e){if(await readLink(env.DB,path))throw err(409,'username_taken');throw e;}
 }
 return json(update?200:201,{profile,editToken:token,url:new URL(path,req.url).href});
 }catch(e){return json(e.status||503,{error:e.status?e.message:'storage_unavailable'});}
}
