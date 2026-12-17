import { withSEO } from './seo-edge.mjs';
import { PUBLIC_FIELD_SET } from './public-cms.mjs';
import { readLink, validPath } from './public-links.mjs';
import { writeLink, imageType } from './smart-writes.mjs';
import { metrics, wallpaper } from './public-tools.mjs';
import { submit } from './forms.mjs';

const security = {
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy':'same-origin',
  'Cross-Origin-Resource-Policy':'same-origin',
  'Content-Security-Policy':"default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self'; frame-src 'self' data: blob: https://www.youtube.com https://www.youtube-nocookie.com",
  'X-Robots-Tag':'noindex, nofollow'
};
function json(status, data) {
  return Response.json(data, {status, headers:{...security,'Cache-Control':'no-store'}});
}
// Previously public CMS images and smart-link artwork; other keys stay staged.
const approvedMedia = new Set(["1789518542185-7112b6f1665e2355.png","1789518542278-5aeec0e9ee446651.jpg","1789518542977-e66f403392bf0266.png","1789518543535-8811c889433d2625.png","smart-8e5125ad225d45e2f1272fc1b55861b0.png","smart-cb28669ab415fc935126841ad82561e7.png"]);
async function media(request,env,pathname) {
  const name=pathname.slice('/media/'.length);
  const staged=approvedMedia.has(name);
  const live=env.SMART_WRITES==='true'&&/^smart-[a-f0-9]{32}\.(png|jpg|webp)$/.test(name);
  if ((!staged&&!live) || !env.SAEED_MEDIA) return json(404,{error:'not_found'});
  const bytes=await env.SAEED_MEDIA.get((staged?'staged-media/':'smart-live/')+name,'arrayBuffer');
  if (!bytes) return json(404,{error:'not_found'});
  const b=new Uint8Array(bytes);
  const png=name.endsWith('.png');
  const valid=!staged?imageType(b)===name.split('.').pop():png ? b.length>=8 && [137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v) : b.length>=3 && b[0]===255 && b[1]===216 && b[2]===255;
  if (!valid || b.length>8*1024*1024) return json(404,{error:'invalid_image'});
  return new Response(request.method==='HEAD'?null:bytes,{headers:{...security,'Content-Type':png?'image/png':name.endsWith('.webp')?'image/webp':'image/jpeg','Cache-Control':'public, max-age=3600','Content-Length':String(bytes.byteLength)}});
}
const originalWorker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const official = ['saeedbinayidh.com','www.saeedbinayidh.com'].includes(url.hostname);
    if (env.MIGRATION_PREVIEW !== 'true') return json(503,{error:'preview_configuration_required'});
    try {
      if (pathname === '/robots.txt' && ['GET','HEAD'].includes(request.method)) {
        const robotsHeaders = {...security,'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-cache'};
        if(official)delete robotsHeaders['X-Robots-Tag'];
        return new Response(request.method==='HEAD'?null:official?'User-agent: *\nDisallow: /admin\nDisallow: /api/\n':'User-agent: *\nDisallow: /\n',{headers:robotsHeaders});
      }
      if (pathname === '/api/health' && request.method === 'GET') {
        const result=await env.DB.prepare('SELECT 1 AS ok').first();
        return json(200,{ok:result?.ok===1,mode:env.SMART_WRITES==='true'?'smart_links_migration_preview':'read_only_migration_preview'});
      }
      if (pathname.startsWith('/api/')) {
        if (pathname === '/api/admin/session' && request.method === 'GET') return json(200,{authenticated:false,email:null});
        if (pathname === '/api/submissions/attachments/status' && request.method === 'GET') return json(200,{enabled:false,maxFiles:0,maxFileBytes:0,maxTotalBytes:0});
        if (pathname === '/api/cms' && request.method === 'GET') {
          const {results} = await env.DB.prepare('SELECT field,value FROM public_cms').all();
          const data = Object.fromEntries(results.filter(row=>PUBLIC_FIELD_SET.has(row.field)).map(row=>[row.field,JSON.parse(row.value)]));
          return json(200,{data:Object.keys(data).length?data:null});
        }
        if (pathname === '/api/smart-links' && request.method === 'GET') {
          const path=new URL(request.url).searchParams.get('path');
          if (!validPath(path)) return json(400,{error:'invalid_path'});
          const profile=await readLink(env.DB,path);
          return profile?json(200,{profile}):json(404,{error:'not_found'});
        }
        if (pathname === '/api/smart-links' && ['POST','PUT'].includes(request.method) && env.SMART_WRITES==='true') return await writeLink(request,env,json);
        if (env.PUBLIC_TOOLS==='true') {
          const metric=await metrics(request,env,pathname,json);
          if(metric)return metric;
          if(request.method==='GET'){
            const download=await wallpaper(pathname,json,security,env.SAEED_MEDIA);
            if(download)return download;
          }
        }
        if (env.FORMS==='true' && request.method==='POST' && ['/api/subscriptions','/api/submissions'].includes(pathname)) return await submit(request,env,pathname,json);
        // Never acknowledge mutations until their persistence and security are ported.
        return json(503,{error:'migration_preview_read_only'});
      }
      if (pathname.startsWith('/media/')) {
        if (!['GET','HEAD'].includes(request.method)) return json(405,{error:'method_not_allowed'});
        return await media(request,env,pathname);
      }
      if (!['GET','HEAD'].includes(request.method)) return json(405,{error:'method_not_allowed'});
      const asset = await env.ASSETS.fetch(request);
      const headers=new Headers(asset.headers);
      for (const [key,value] of Object.entries(security)) headers.set(key,value);
      if(official && !/^\/admin(?:\/|$)/.test(pathname))headers.delete('X-Robots-Tag');
      return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers});
    } catch {
      return json(503,{error:'preview_storage_unavailable'});
    }
  }
};
export default withSEO(originalWorker);
