const BASE = 'https://www.saeedbinayidh.com';
const NAME = 'سعيد بن عايض';
const DEFAULT_DESC = 'الموقع الرسمي لسعيد بن عايض، صانع محتوى ومهتم بالتسويق الرقمي وتطوير الأعمال والذكاء الاصطناعي. اكتشف أعماله وخدماته وأدواته ومحتواه.';
const DEFAULT_IMAGE = BASE + '/assets/saeed_banner_new.png';
const STATIC = {
  '/': ['سعيد بن عايض | الموقع الرسمي - Saeed Bin Ayidh', DEFAULT_DESC],
  '/about': ['عن سعيد بن عايض', 'تعرف على سعيد بن عايض ومجالات عمله في صناعة المحتوى والتسويق الرقمي وتطوير الأعمال والذكاء الاصطناعي.'],
  '/services': ['خدمات سعيد', 'استكشف خدمات سعيد بن عايض في التصميم الرقمي وتطوير الأعمال والمشاريع الرقمية.'],
  '/works': ['أعمال سعيد', 'استكشف أعمال ومشاريع سعيد بن عايض والتعاونات الرقمية.'],
  '/resources': ['موارد سعيد', 'استكشف الموارد الرقمية والخلفيات والفلاتر والأدوات لصناعة المحتوى.'],
  '/tools': ['أدوات سعيد', 'اكتشف الأدوات الرقمية والروابط الذكية من سعيد.'],
  '/tools/smart-link': ['الروابط الذكية', 'أنشئ رابطًا يجمع حساباتك وروابطك في مكان واحد.'],
  '/tools/username-generator': ['مولد أسماء المستخدمين', 'أنشئ اقتراحات لأسماء المستخدمين لحساباتك الرقمية.'],
  '/tools/hashtag-generator': ['مولد الهاشتاقات', 'أداة للاقتراح والاستلهام عند اختيار الهاشتاقات لمحتواك.'],
  '/tools/image-compressor': ['ضاغط الصور', 'أداة لضغط الصور وتقليل حجم ملفاتها.'],
  '/tools/qr-generator': ['مولد QR', 'أداة لإنشاء رموز الاستجابة السريعة للروابط والنصوص.'],
  '/resources/watch-faces': ['واجهات الساعة', 'استكشف واجهات الساعة ضمن موارد سعيد الرقمية.'],
  '/resources/filters': ['الفلاتر المميزة', 'استكشف الفلاتر المميزة ضمن موارد سعيد.'],
  '/resources/image-prompts': ['أوامر توليد الصور', 'استكشف أوامر توليد الصور بالذكاء الاصطناعي ضمن موارد سعيد.'],
  '/resources/wallpapers': ['خلفيات سعيد', 'استكشف الخلفيات والموارد البصرية لأجهزتك.'],
  '/ads': ['سعيد ادز', 'اكتشف الإعلانات والرعايات والتعاونات التي يعرضها سعيد بن عايض.'],
  '/events': ['سعيد ايفنتس', 'تابع الفعاليات والمسابقات والإعلانات المتعلقة بها.'],
  '/news': ['أخبار سعيد', 'تابع آخر الأخبار والمستجدات المتعلقة بسعيد بن عايض.'],
  '/blog': ['بلوق سعيد', 'مقالات وأفكار وتجارب سعيد بن عايض.'],
  '/contact': ['تواصل مع سعيد', 'تواصل مع سعيد بن عايض للاستفسارات وفرص التعاون والمشاريع.'],
  '/centerhelp': ['سنتر هلب سعيد', 'مركز المساعدة والأسئلة الشائعة ودعم زوار موقع سعيد.'],
  '/saeed-map': ['خريطة سعيد', 'استكشف أقسام الموقع والروابط المتاحة عبر خريطة سعيد.'],
  '/work/ardr-service': ['اردر سيرفس', 'متجر خدمات رقمية يقدم حلولاً للمتاجر والمؤسسات والشركات وصناع المحتوى والستريمرز، إلى جانب الخدمات العامة.', 'https://gcdn.picsart.com/editing-temp/08d018f9-b6d5-414e-b346-ea270f3ebaa9.jpeg'],
  '/work/ardr-naos': ['اردر ناوس', 'منصة متخصصة في أخبار الألعاب وأحد عوالم اردر، تجمع مستجدات عالم الألعاب وتقدمها للمهتمين عبر حساباتها وقنواتها الرقمية.', 'https://gcdn.picsart.com/editing-temp/5c006f77-bed6-45ff-9932-c653c1c85174.jpeg'],
  '/work/athar': ['أثر', 'موقع للقصص التي تلامس الفكر والقلب، يجمع حكايات الغموض والجريمة والرعب والتاريخ والقصص الإنسانية.', 'https://athar.saeedbinayidh1.workers.dev/assets/banner.webp'],
  '/work/odysseys': ['أوديسي', 'منصة وساطة رقمية لبيع وشراء حسابات الألعاب، تتيح عرض الحسابات وتصفح العروض وإتمام عمليات الشراء.', '/assets/odysseys-sponsorship-banner.webp'],
  '/resources/social-sizes': ['مقاسات السوشال', 'اختر المنصة ونوع المحتوى، وانسخ المقاس أو نزّل مساحة تصميم جاهزة.'],
  '/resources/desktop-wallpapers': ['خلفيات الكمبيوتر', 'صور طبيعة عالية الدقة من جبال وغابات وبحار وصحارى، جاهزة للتنزيل.'],
  '/resources/ipad-wallpapers': ['خلفيات الآيباد', 'صور طبيعة عالية الدقة للآيباد، جاهزة للتنزيل.'],
  '/resources/app-icons': ['أيقونات التطبيقات', 'شعارات التطبيقات المعروفة بصيغ SVG وPNG، بأشكالها الأصلية.'],
  '/resources/font-packs': ['خطوط احترافية', 'استكشف الخطوط العربية والإنجليزية مع ملفات الخطوط ورخصها.'],
  '/resources/profile-pictures': ['صور بروفايل', 'لقطات عفوية وظلال أشخاص مع السماء والغروب، جاهزة للتنزيل.'],
  '/resources/color-palettes': ['أكواد الألوان', 'انسخ أكواد الألوان أو نزّلها كمتغيرات CSS جاهزة.'],
  '/resources/gradients': ['تدرج لوني', 'تدرجات قابلة لنسخ CSS والتنزيل كصورة أو ملف SVG.'],

};
const CANONICAL_ALIAS = {'/tools':'/tools/smart-link'};
const PRIVATE = /^\/(?:admin(?:\/|$)|favorites(?:\/|$)|notifications(?:\/|$)|suggestion(?:\/|$)|complaint(?:\/|$)|emails(?:\/|$))/;
const DYNAMIC = /^\/(?:content|services|work|products|blog|news|ads|events|page|tools|resources|saeed-wallpapers|saeed|saeed-item|explore)\//;
const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean = (s,n=170) => typeof s === 'string' ? s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,n) : '';
const arr=x=>Array.isArray(x)?x:[];
function segment(v){if(typeof v!=='string'||!v.trim()||v==='.'||v==='..'||v.length>150||/[/?#\\]/.test(v))return '';return encodeURIComponent(v);}
function imageUrl(raw){try{const u=new URL(raw||DEFAULT_IMAGE,BASE);return u.protocol==='https:'?u.href:DEFAULT_IMAGE;}catch{return DEFAULT_IMAGE;}}
function officialAccounts(g){return [...new Set(arr(g?.socialAccounts).filter(x=>x?.enabled!==false).map(x=>{try{const raw=x?.url;if(typeof raw!=='string'||!raw.trim())return '';const u=new URL(/^https:\/\//i.test(raw)?raw:'https://'+raw);return u.protocol==='https:'&&u.pathname.length>1&&/^(?:(?:www\.)?(?:youtube\.com|instagram\.com|tiktok\.com|snapchat\.com|x\.com|twitter\.com|threads\.net|threads\.com|linkedin\.com|facebook\.com|twitch\.tv))$/i.test(u.hostname)?u.href:'';}catch{return '';}}).filter(Boolean))];}
function staticPage(path){const f=STATIC[path];if(!f)return null;return {title:path==='/'?f[0]:f[0]+' | '+NAME,description:f[1],image:imageUrl(f[2]),type:'website'};}
async function publicCMS(env){try{const {results}=await env.DB.prepare("SELECT field,value FROM public_cms WHERE field IN ('global','hero','contentFields','news','blog','tools','services','portfolio','pages')").all();return Object.fromEntries(results.map(r=>[r.field,JSON.parse(r.value)]));}catch{return {};}}
function allPages(cms={}){
 const map=new Map(Object.keys(STATIC).filter(path=>!CANONICAL_ALIAS[path]).map(path=>[path,staticPage(path)]));
 const g=cms.global||{};
 function add(list,prefix,opts={}){for(const x of arr(list)){
   if(!x||x.enabled===false||x.isPublished===false||x.published===false||x.isVisible===false||['draft','hidden','unpublished','archived'].includes(String(x.status||'').toLowerCase()))continue;
   const s=segment(opts.id?x.id:(x.slug||x.id));const name=clean(x.title||x.name,90);if(!s||!name)continue;
   const path=prefix+s;const description=clean(x.description||x.excerpt||x.intro||x.summary||x.teaser||x.content,170)||`${name} — استكشف التفاصيل على الموقع الرسمي لسعيد بن عايض.`;
   map.set(path,{title:name.includes(NAME)?name:name+' | '+NAME,description,image:imageUrl(x.banner||x.image||x.coverImage||x.thumbnail||g.defaultSeoImage),type:opts.type||'website'});
 }}
 add(cms.contentFields,'/content/');add(cms.services,'/services/',{id:true});add(cms.portfolio,'/work/');add(cms.blog,'/blog/',{type:'article'});add(cms.news,'/news/',{type:'article'});add(cms.tools,'/tools/');add(g.saeedAds,'/ads/',{id:true});add(g.saeedEvents,'/events/',{id:true});
 add(arr(cms.pages).filter(x=>x.isPublished===true&&!['about','privacy','terms'].includes(x.slug)),'/page/');
 map.set('/',{...map.get('/'), description:DEFAULT_DESC,image:imageUrl(g.defaultSeoImage),person:{'@context':'https://schema.org','@type':'Person','@id':BASE+'/#person',name:NAME,alternateName:['Saeed Bin Ayidh','SBA'],url:BASE+'/',description:clean(g.description||DEFAULT_DESC,300),image:imageUrl(cms.hero?.portraitUrl||g.defaultSeoImage),sameAs:officialAccounts(g)},website:{'@context':'https://schema.org','@type':'WebSite','@id':BASE+'/#website',name:NAME,alternateName:'Saeed Bin Ayidh',url:BASE+'/',inLanguage:'ar',publisher:{'@id':BASE+'/#person'}}});
 return map;
}
function sitemap(map){return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...map.keys()].map(path=>'  <url><loc>'+escape(BASE+path)+'</loc></url>').join('\n')+'\n</urlset>\n';}
function normalizePath(path){return path==='/'?path:path.replace(/\/+$/,'')||'/';}
function metadata(path, page){const canonical=BASE+path;const attrs=[['name','description',page.description],['property','og:title',page.title],['property','og:description',page.description],['property','og:url',canonical],['property','og:image',page.image],['property','og:type',page.type],['property','og:site_name',NAME],['property','og:locale','ar_SA'],['name','twitter:card','summary_large_image'],['name','twitter:title',page.title],['name','twitter:description',page.description],['name','twitter:image',page.image]];let html='<title>'+escape(page.title)+'</title><link rel="canonical" href="'+escape(canonical)+'">'+attrs.map(([a,k,v])=>'<meta '+a+'="'+escape(k)+'" content="'+escape(v)+'">').join('');for(const obj of [page.person,page.website])if(obj)html+='<script type="application/ld+json">'+JSON.stringify(obj).replace(/</g,'\\u003c')+'</script>';return {html,attrs,canonical};}
function rewrite(resp, path, page){const {html,attrs,canonical}=metadata(path,page);const rm={element(e){e.remove();}};const rewriter=new HTMLRewriter().on('head title',rm).on('head link[rel="canonical"]',rm);for(const [a,k] of attrs)rewriter.on(`head meta[${a}="${k}"]`,rm);rewriter.on('head',{element(e){e.append(html,{html:true});}});const h=new Headers(resp.headers);h.delete('content-length');h.delete('etag');h.set('Link','<'+canonical+'>; rel="canonical"');return rewriter.transform(new Response(resp.body,{status:resp.status,statusText:resp.statusText,headers:h}));}
function noindex(resp){const h=new Headers(resp.headers);h.set('X-Robots-Tag','noindex, nofollow');return new Response(resp.body,{status:resp.status,statusText:resp.statusText,headers:h});}
export function withSEO(original){return {async fetch(req,env,ctx){const url=new URL(req.url);const path=normalizePath(url.pathname);const official=['www.saeedbinayidh.com','saeedbinayidh.com'].includes(url.hostname);if(!official||env.MIGRATION_PREVIEW!=='true'||!['GET','HEAD'].includes(req.method))return original.fetch(req,env,ctx);
 if(path==='/robots.txt'){const r=await original.fetch(req,env,ctx);if(!r.ok)return r;const h=new Headers(r.headers);h.delete('content-length');h.delete('etag');return new Response(req.method==='HEAD'?null:'User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: '+BASE+'/sitemap.xml\n',{status:r.status,headers:h});}
 if(path==='/sitemap.xml'){const map=allPages(await publicCMS(env));return new Response(req.method==='HEAD'?null:sitemap(map),{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});}
 const resp=await original.fetch(req,env,ctx);if(!resp.ok||!resp.headers.get('Content-Type')?.toLowerCase().includes('text/html'))return resp;
 if(PRIVATE.test(path))return noindex(resp);
 if(path.startsWith('/go/')||path.startsWith('/api/')||path.startsWith('/media/'))return resp;
 const canonicalPath=CANONICAL_ALIAS[path]||path;
 let page=staticPage(canonicalPath);if(path==='/'||DYNAMIC.test(path))page=allPages(await publicCMS(env)).get(path)||page;
 if(!page||req.method==='HEAD')return resp;
 try{return rewrite(resp,canonicalPath,page);}catch{return resp;}
 }};}
export { allPages, metadata, sitemap, normalizePath, officialAccounts };
