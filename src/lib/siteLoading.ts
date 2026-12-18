// A document-level screen is present before the React bundle loads, and is reused
// for actual public route changes without replacing the underlying page.
const getScreen=()=>document.getElementById('sba-loading-screen');
const publicPath=(path:string)=>!/^\/(admin|go)(\/|$)/.test(path);
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let activePath:string|null=null;
let committedPath:string|null=null;
let generation=0;
let finishTimer:number|undefined;
let exitTimer:number|undefined;
let failTimer:number|undefined;

function clearTimers(){
 window.clearTimeout(finishTimer);window.clearTimeout(exitTimer);window.clearTimeout(failTimer);
}
function hide(){
 const screen=getScreen();clearTimers();generation++;
 if(screen){screen.hidden=true;screen.dataset.phase='running';}
 activePath=null;
}
function show(path:string,adoptBoot=false){
 const screen=getScreen();
 if(!screen||!publicPath(path)){hide();return;}
 clearTimers();generation++;
 activePath=path;
 // Keep an in-progress boot drawing instead of restarting it on React mount.
 if(!adoptBoot||screen.hidden){
  screen.hidden=true;
  screen.dataset.mode='progress';
  screen.dataset.phase='running';
  screen.dataset.started=String(performance.now());
  // The animation must restart even when the user quickly changes routes.
  void screen.offsetWidth;
  screen.hidden=false;
 }
 screen.dataset.claimed='true';
 try{screen.setAttribute('aria-label',localStorage.getItem('sba_language')==='en'?'Loading':'جارٍ التحميل');}catch{}
 const current=generation;
 // Bound the overlay in the event of app errors or interrupted navigation.
 failTimer=window.setTimeout(()=>{if(current===generation)hide();},7000);
}
function finish(path:string){
 const screen=getScreen();
 if(!screen||screen.hidden||activePath!==path)return;
 const token=generation;
 const minimum=reducedMotion()?80:screen.dataset.mode==='draw'?1620:420;
 const elapsed=performance.now()-Number(screen.dataset.started||performance.now());
 window.clearTimeout(finishTimer);
 finishTimer=window.setTimeout(()=>{
  if(token!==generation)return;
  screen.dataset.phase='complete';
  exitTimer=window.setTimeout(()=>{
   if(token!==generation)return;
   screen.dataset.phase='exit';
   exitTimer=window.setTimeout(()=>{if(token===generation)hide();},reducedMotion()?0:155);
  },reducedMotion()?0:140);
 },Math.max(0,minimum-elapsed));
}

// Called immediately for actual link and history navigation, before lazy routes resolve.
export function anticipatePublicNavigation(path:string){
 if(path===committedPath||path===activePath||!publicPath(path))return;
 show(path);
 // A link handler may cancel navigation. Never block the current page longer than necessary.
 const token=generation;
 window.clearTimeout(failTimer);
 failTimer=window.setTimeout(()=>{
  if(token!==generation)return;
  if(committedPath!==path&&location.pathname!==path)hide();
  else failTimer=window.setTimeout(()=>{if(token===generation)hide();},6100);
 },900);
}
export function beginPublicRoute(path:string){
 if(path===committedPath)return;
 const first=committedPath===null;
 committedPath=path;
 if(activePath===path){
  window.clearTimeout(failTimer);
  const token=generation;
  failTimer=window.setTimeout(()=>{if(token===generation)hide();},7000);
  return;
 }
 if(publicPath(path))show(path,first);
 else hide();
}
export function publicRouteReady(path:string){
 // This is fired only once the Suspense boundary actually commits its content.
 if(committedPath!==path)beginPublicRoute(path);
 finish(path);
}
export function showRestoredPublicRoute(path:string){
 if(!publicPath(path))return;
 show(path);finish(path);
}
export function isPublicPageNavigation(current:URL,target:URL){
 return target.origin===current.origin&&target.pathname!==current.pathname&&publicPath(target.pathname);
}
