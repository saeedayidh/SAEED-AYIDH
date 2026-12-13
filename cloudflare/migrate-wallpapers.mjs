// Download the 25 original public wallpapers, validate, then upload only those files to KV.
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const sources=JSON.parse(readFileSync(new URL('../lib/wallpaper-sources.json',import.meta.url),'utf8'));
const dir=join(homedir(),'saeed-migration','wallpapers');
mkdirSync(dir,{recursive:true,mode:0o700});
const max=12*1024*1024;
const config='wrangler.preview.jsonc';
const conf=JSON.parse(readFileSync(config,'utf8'));
const namespace=conf.kv_namespaces.find(k=>k.binding==='SAEED_MEDIA')?.id;
if(namespace!=='34d591d1a4714a88a09f7dc54e716580')throw Error('Unexpected storage namespace');
function valid(b){return b.length>=4&&b.length<=max&&b[0]===255&&b[1]===216&&b[2]===255;}
for(let i=1;i<=sources.length;i++){
 const file=join(dir,i+'.jpg');
 let b;
 try{b=readFileSync(file);}catch{}
 if(!b||!valid(b)){
  const url='https://www.saeedbinayidh.com/api/wallpapers/'+i+'/download';
  const r=await fetch(url,{signal:AbortSignal.timeout(45000),redirect:'follow'});
  const final=new URL(r.url);
  if(!r.ok||final.protocol!=='https:'||!['www.saeedbinayidh.com','saeedbinayidh.com'].includes(final.hostname)||!r.headers.get('content-type')?.startsWith('image/jpeg')||!r.body)throw Error('Original wallpaper unavailable: '+i+' ('+r.status+')');
  const reader=r.body.getReader(),chunks=[];let length=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>max){await reader.cancel();throw Error('Wallpaper too large: '+i);}chunks.push(value);}}finally{reader.releaseLock();}
  b=Buffer.concat(chunks,length);
  if(!valid(b))throw Error('Invalid original JPEG: '+i);
  writeFileSync(file+'.tmp',b,{mode:0o600});renameSync(file+'.tmp',file);
 }
 console.log('Verified wallpaper '+i+'/'+sources.length);
}
for(let i=1;i<=sources.length;i+=4){
 const rows=[];
 for(let j=i;j<Math.min(i+4,sources.length+1);j++){
  const b=readFileSync(join(dir,j+'.jpg'));
  if(!valid(b))throw Error('Invalid staged image '+j);
  rows.push({key:'wallpaper-v1/'+j+'.jpg',value:b.toString('base64'),base64:true,metadata:{size:b.length,sha256:createHash('sha256').update(b).digest('hex')}});
 }
 const file=join(dir,'bulk-'+i+'.json');
 writeFileSync(file,JSON.stringify(rows),{mode:0o600});
 const r=spawnSync('npx',['wrangler','kv','bulk','put',file,'--namespace-id',namespace,'--remote','--config',config],{stdio:'inherit'});
 if(r.status!==0)throw Error('KV upload failed at batch '+i);
}
console.log('Uploaded '+sources.length+' verified wallpapers.');
