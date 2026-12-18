import {useEffect,useLayoutEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {anticipatePublicNavigation,beginPublicRoute,isPublicPageNavigation,publicRouteReady,showRestoredPublicRoute} from '../lib/siteLoading';

export function SiteLoadingController(){
 const {pathname}=useLocation();
 useLayoutEffect(()=>{beginPublicRoute(pathname);},[pathname]);
 useEffect(()=>{
  const handleClick=(event:MouseEvent)=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const target=event.target instanceof Element?event.target:null;
   if(!target||target.closest('button,input,textarea,select,[role="button"]'))return;
   const link=target.closest('a[href]') as HTMLAnchorElement|null;
   if(!link||link.download||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
   try{
    const url=new URL(link.href,location.href);
    if(isPublicPageNavigation(new URL(location.href),url))anticipatePublicNavigation(url.pathname);
   }catch{}
  };
  const handlePop=()=>anticipatePublicNavigation(location.pathname);
  const handleShow=(event:PageTransitionEvent)=>{if(event.persisted)showRestoredPublicRoute(location.pathname);};
  document.addEventListener('click',handleClick,true);
  window.addEventListener('popstate',handlePop);
  window.addEventListener('pageshow',handleShow);
  return()=>{document.removeEventListener('click',handleClick,true);window.removeEventListener('popstate',handlePop);window.removeEventListener('pageshow',handleShow);};
 },[]);
 return null;
}
export function PublicRouteReady(){
 const {pathname}=useLocation();
 useLayoutEffect(()=>{publicRouteReady(pathname);},[pathname]);
 return null;
}
