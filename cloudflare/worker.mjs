import { PUBLIC_FIELD_SET } from './public-cms.mjs';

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
const mediaTypes = {jpg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'};
async function media(request,env,pathname) {
  const match=/^\/media\/((?:\d{10,17}-[a-f0-9]{32}|smart-[a-f0-9]{32})\.(jpg|png|webp|gif))$/.exec(pathname);
  if (!match || !env.MEDIA) return json(404,{error:'not_found'});
  const obj = await env.MEDIA.get('public-media/'+match[1]);
  if (!obj) return json(404,{error:'not_found'});
  if (request.method==='HEAD') await obj.body?.cancel();
  return new Response(request.method==='HEAD'?null:obj.body,{headers:{...security,'Content-Type':mediaTypes[match[2]],'Cache-Control':'public, max-age=3600','ETag':obj.httpEtag,'Content-Length':String(obj.size)}});
}
export default {
  async fetch(request, env) {
    const pathname = new URL(request.url).pathname;
    if (env.MIGRATION_PREVIEW !== 'true') return json(503,{error:'preview_configuration_required'});
    try {
      if (pathname === '/api/health' && request.method === 'GET') {
        const result=await env.DB.prepare('SELECT 1 AS ok').first();
        return json(200,{ok:result?.ok===1,mode:'read_only_migration_preview'});
      }
      if (pathname.startsWith('/api/')) {
        if (pathname === '/api/admin/session' && request.method === 'GET') return json(200,{authenticated:false,email:null});
        if (pathname === '/api/submissions/attachments/status' && request.method === 'GET') return json(200,{enabled:false,maxFiles:0,maxFileBytes:0,maxTotalBytes:0});
        if (pathname === '/api/cms' && request.method === 'GET') {
          const {results} = await env.DB.prepare('SELECT field,value FROM public_cms').all();
          const data = Object.fromEntries(results.filter(row=>PUBLIC_FIELD_SET.has(row.field)).map(row=>[row.field,JSON.parse(row.value)]));
          return json(200,{data:Object.keys(data).length?data:null});
        }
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
      return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers});
    } catch {
      return json(503,{error:'preview_storage_unavailable'});
    }
  }
};
