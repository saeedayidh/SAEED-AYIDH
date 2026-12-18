import {test} from 'node:test';
import assert from 'node:assert/strict';
import {anticipatePublicNavigation,beginPublicRoute,publicRouteReady,isPublicPageNavigation,showRestoredPublicRoute} from '../src/lib/siteLoading.ts';

test('boot drawing, page transitions, history restore and interrupted navigation',()=>{
 let now=0,id=0,reduced=false;
 const timers=new Map();
 const screen={hidden:false,dataset:{mode:'draw',phase:'running',started:'0'},setAttribute(){},offsetWidth:100};
 Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now}});
 globalThis.document={getElementById:()=>screen};
 globalThis.location={pathname:'/'};
 globalThis.localStorage={getItem:()=>null};
 globalThis.window={
  setTimeout(fn,ms){const token=++id;timers.set(token,{time:now+ms,fn});return token},
  clearTimeout(token){timers.delete(token)},
  matchMedia:()=>({matches:reduced})
 };
 const tick=ms=>{
  const end=now+ms;
  while(true){
   const next=[...timers].sort((a,b)=>a[1].time-b[1].time)[0];
   if(!next||next[1].time>end)break;
   timers.delete(next[0]);now=next[1].time;next[1].fn();
  }
  now=end;
 };
 beginPublicRoute('/');publicRouteReady('/');
 assert.equal(screen.dataset.mode,'draw');
 tick(1619);assert.equal(screen.dataset.phase,'running');
 tick(1);assert.equal(screen.dataset.phase,'complete');
 tick(295);assert.equal(screen.hidden,true);

 anticipatePublicNavigation('/services');
 assert.equal(screen.dataset.mode,'progress');assert.equal(screen.hidden,false);
 globalThis.location.pathname='/services';beginPublicRoute('/services');
 tick(800);assert.equal(screen.hidden,false,'stay visible until lazy content commits');
 publicRouteReady('/services');tick(295);assert.equal(screen.hidden,true);

 anticipatePublicNavigation('/blog');tick(900);assert.equal(screen.hidden,true,'canceled link must not leave overlay');
 anticipatePublicNavigation('/');
 globalThis.location.pathname='/';beginPublicRoute('/');publicRouteReady('/');
 tick(715);assert.equal(screen.hidden,true,'back navigation finishes');
 reduced=true;showRestoredPublicRoute('/');
 tick(80);assert.equal(screen.hidden,true,'reduced motion shortens the loader');

 anticipatePublicNavigation('/blog');globalThis.location.pathname='/blog';tick(7000);
 assert.equal(screen.hidden,true,'interrupted route has a failsafe');
 assert.equal(isPublicPageNavigation(new URL('https://example.com/'),new URL('https://example.com/#a')),false);
 assert.equal(isPublicPageNavigation(new URL('https://example.com/'),new URL('https://elsewhere.com/a')),false);
 assert.equal(isPublicPageNavigation(new URL('https://example.com/'),new URL('https://example.com/admin')),false);
 assert.equal(isPublicPageNavigation(new URL('https://example.com/'),new URL('https://example.com/services')),true);
});
