// Explicit public projection of smart links. The private restore DB is never bound to this Worker.
import platforms from '../shared/smart-link-platforms.json' with {type:'json'};
const text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const localMedia=/^\/media\/(?:\d{10,17}-[a-f0-9]{16,32}|smart-[a-f0-9]{32})\.(?:png|jpg|webp|gif)$/;
export function validPath(path) {
  if(typeof path!=='string'||!path.startsWith('/go/')||path.length>2000)return false;
  try{return /^[\p{L}\p{N}_.-]{1,100}$/u.test(decodeURIComponent(path.slice(4)))&&!['.','..'].includes(decodeURIComponent(path.slice(4)));}catch{return false;}
}
export function publicLink(path,p) {
  if(!validPath(path)||!p||typeof p!=='object'||p.path!==path)throw Error('Invalid public link');
  const accounts=[];
  for(const a of Array.isArray(p.accounts)?p.accounts:[]){
    const platform=platforms.find(x=>x.id===a?.platform);
    if(!platform||typeof a.value!=='string'||a.value.length>200)continue;
    const value=a.value;
    const valid=platform.kind==='phone'?/^[1-9]\d{6,14}$/.test(value):platform.kind==='email'?/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(value):platform.kind==='appId'?/^\d{5,20}$/.test(value):platform.kind==='package'?/^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+$/.test(value):/^[\p{L}\p{N}_.-]{1,100}$/u.test(value)&&value!=='.'&&value!=='..';
    if(!valid)continue;
    accounts.push({platform:platform.id,value,url:platform.prefix+(['phone','appId'].includes(platform.kind)?value:encodeURIComponent(value))});
  }
  const theme={background:'#090909',card:'#171717',text:'#ffffff',secondary:'#9ca3af',accent:'#D51F2B',intensity:35};
  for(const k of ['background','card','text','secondary','accent'])if(/^#[a-fA-F0-9]{6}$/.test(p.theme?.[k]||''))theme[k]=p.theme[k];
  if(Number.isFinite(p.theme?.intensity)&&p.theme.intensity>=0&&p.theme.intensity<=100)theme.intensity=p.theme.intensity;
  return {path,name:text(p.name,80),username:text(p.username,40),bio:text(p.bio,180),accounts,theme,avatar:localMedia.test(p.avatar||'')?p.avatar:'',banner:localMedia.test(p.banner||'')?p.banner:'',createdAt:text(p.createdAt,40)};
}
export async function readLink(db,path) {
  if(!validPath(path))return null;
  const row=await db.prepare('SELECT value FROM public_smart_links WHERE path=?').bind(path).first();
  return row?publicLink(path,JSON.parse(row.value)):null;
}
