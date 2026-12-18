import { ExploreIcon, ExploreRightIcon } from './SiteIcons';
import { SearchIcon as Search } from './SiteIcons';
import {displayImage} from '../lib/displayImages';
import {ResourceCount} from './ResourceCount';
import {useVisibleAutoplay} from '../hooks/useVisibleAutoplay';
import{ExtraResourcesSection}from'./ExtraResourcesSection';
import{ImagePromptsResource}from'./ImagePromptsResource';
import React,{useCallback,useEffect,useMemo,useRef,useState}from'react';
import{Link,useNavigate}from'react-router-dom';

import{useLanguage}from'../context/LanguageContext';
import{wallpapers}from'../data/resourcesData';
import{watchFaces}from'../data/watchFacesData';
import{WatchFaceCarousel}from'./WatchFaceCarousel';
import{featuredFilters}from'../data/featuredFiltersData';
import{FeaturedFilterCarousel}from'./FeaturedFilterCarousel';

const resourceCategories=[
 ['mobile-wallpapers','خلفية جوال','Mobile Wallpaper'],
 ['ipad-wallpapers','خلفية ايباد','iPad Wallpaper'],
 ['desktop-wallpapers','خلفية كمبيوتر','Desktop Wallpaper'],
 ['profile-pictures','صور بروفايل','Profile Pictures'],
 ['image-prompts','برومبت صور','Image Prompts'],
 ['filters','فلتر مميز','Featured Filters'],
 ['watch-faces','واجهة الساعة','Watch Face'],
 ['color-palettes','كود ألوان','Color Codes'],
 ['gradients','تدرج لوني','Color Gradient'],
 ['font-packs','خطوط احترافية','Professional Fonts'],
 ['app-icons','ايقونة التطبيق','App Icon'],
 ['social-sizes','مقاس سوشال','Social Media Size'],
] as const;
const extraCategoryIds=['ipad-wallpapers','desktop-wallpapers','profile-pictures','color-palettes','gradients','font-packs','app-icons','social-sizes'];

export const ResourcesSection:React.FC=()=>{
 const{isArabic}=useLanguage();
 const navigate=useNavigate();
 const [selected,setSelected]=useState<string|null>(resourceCategories[0][0]);
 const[q,setQ]=useState('');
 const[watchQ,setWatchQ]=useState('');
 const[filterQ,setFilterQ]=useState('');
 const[active,setActive]=useState(0);
 const[startX,setStartX]=useState<number|null>(null);
 const[direction,setDirection]=useState<'next'|'prev'>('next');
 const[animKey,setAnimKey]=useState(0);
 const dragged=useRef(false);
 const featured=useMemo(()=>wallpapers.filter(x=>!q.trim()||x.title.includes(q.trim())||x.category.includes(q.trim())).slice(0,12),[q]);
 const move=useCallback((dir:'next'|'prev')=>{
  if(featured.length<2)return;
  setDirection(dir);setAnimKey(k=>k+1);
  setActive(v=>dir==='next'?(v+1)%featured.length:(v-1+featured.length)%featured.length);
 },[featured.length]);
 useEffect(()=>{setActive(0)},[q]);
 const autoplay=useVisibleAutoplay(()=>{if(startX===null)move('next')},selected==='mobile-wallpapers'&&featured.length>1);
 const offsets=featured.length===1?[0]:featured.length===2?[0,1]:featured.length===3?[-1,0,1]:featured.length===4?[-1,0,1,2]:[-2,-1,0,1,2];
 const cards=featured.length?offsets.map(offset=>({offset,w:featured[(active+offset+featured.length)%featured.length]})):[];
 const watchFeatured=useMemo(()=>watchFaces.filter(x=>!watchQ.trim()||x.title.includes(watchQ.trim())||x.englishTitle.toLowerCase().includes(watchQ.trim().toLowerCase())||String(x.id).includes(watchQ.trim())),[watchQ]);
 const filterFeatured=useMemo(()=>featuredFilters.filter(x=>`${x.title} ${x.titleEn}`.toLowerCase().includes(filterQ.trim().toLowerCase())),[filterQ]);
 const endDrag=(x:number)=>{if(startX===null)return;const d=x-startX;dragged.current=Math.abs(d)>20;if(d<-35)move('next');else if(d>35)move('prev');setStartX(null)};
 return <section id="resources-section" className="relative overflow-hidden border-t border-white/5 bg-[#0B0B0B] py-20" dir={isArabic?'rtl':'ltr'}>
  <style>{`
   @keyframes resourceNext{0%{opacity:.72;transform:translateX(28px)}100%{opacity:1;transform:translateX(0)}}
   @keyframes resourcePrev{0%{opacity:.72;transform:translateX(-28px)}100%{opacity:1;transform:translateX(0)}}
   .resource-carousel-next{animation:resourceNext 1.1s cubic-bezier(.22,.75,.25,1)}
   .resource-carousel-prev{animation:resourcePrev 1.1s cubic-bezier(.22,.75,.25,1)}
  `}</style>
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
   <div className="mb-8">
    
    <h2 className="text-3xl font-black text-white sm:text-5xl">{isArabic?'موارد سعيد':'Saeed Resources'}</h2>
   </div>
   <div className="grid grid-cols-3 auto-rows-fr gap-2" role="group" aria-label={isArabic?'أقسام موارد سعيد':'Saeed resource categories'}>
    {resourceCategories.map(([id,ar,en])=><button key={id} type="button" aria-expanded={selected===id} aria-controls="resource-category-content" onClick={()=>{setSelected(current=>current===id?null:id);setQ('');setWatchQ('');setFilterQ('');setActive(0)}} className={`min-h-12 min-w-0 rounded-xl border px-1.5 py-3 text-xs font-bold leading-tight transition-colors sm:px-3 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D51F2B] ${selected===id?'border-[#D51F2B] bg-[#D51F2B] text-white':'border-white/10 bg-[#111] text-gray-200 hover:border-[#D51F2B]/60 hover:text-white'}`}>{isArabic?ar:en}</button>)}
   </div>
   <div id="resource-category-content" hidden={!selected} key={selected || "closed"} className="sba-category-panel mt-7 text-start [&>div:first-child]:mt-0 [&>div:first-child]:border-0 [&>div:first-child]:pt-0">
   {selected==='mobile-wallpapers'&&<>
   <div className="mb-7">
    <Link to="/resources/wallpapers" className="relative mb-3 flex w-full items-center justify-center rounded-xl border border-[#D51F2B]/55 bg-[#D51F2B]/[0.06] h-10 px-24 text-sm font-black text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:text-base">{isArabic?'خلفية جوال':'Mobile Wallpaper'}<ResourceCount count={wallpapers.length} unit="خلفية" unitEn="wallpapers" isArabic={isArabic}/></Link>
    <div className="flex w-full items-stretch gap-2 sm:gap-3">
     <label className="sba-section-search flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#111] h-10 px-3 focus-within:border-[#D51F2B]/60 sm:px-4">
      <Search className="h-5 w-5 shrink-0 text-gray-400"/><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={isArabic?'ابحث عن خلفية...':'Search wallpapers...'} className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"/>
     </label>
     <Link to="/resources/wallpapers" className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D51F2B]/45 h-10 px-3 text-xs font-bold text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:gap-2 sm:px-4 sm:text-sm"><span>{isArabic?'استكشف الكل':'Explore All'}</span>{isArabic?<ExploreIcon className="h-4 w-4"/>:<ExploreRightIcon className="h-4 w-4"/>}</Link>
    </div>
   </div>
   {cards.length?<div ref={autoplay} className="relative mx-auto h-[330px] w-full max-w-[650px] touch-pan-y select-none overflow-hidden sm:h-[410px]"
    onPointerDown={e=>{dragged.current=false;setStartX(e.clientX)}} onPointerUp={e=>endDrag(e.clientX)} onPointerCancel={()=>setStartX(null)}>
    <div key={animKey} className={`absolute inset-0 ${direction==='next'?'resource-carousel-next':'resource-carousel-prev'}`}>
    {cards.map(({offset,w})=>{
     const abs=Math.abs(offset),scale=offset===0?1:abs===1?.82:.68,shift=offset*88;
     return <Link key={w.id} to="/resources/wallpapers" onClick={e=>{if(dragged.current){e.preventDefault();dragged.current=false}}} className="absolute left-1/2 top-1/2 block w-[158px] transition-[transform,opacity] duration-[1100ms] ease-out sm:w-[205px]" style={{zIndex:10-abs,opacity:abs===2?.28:abs===1?.68:1,transform:`translate3d(calc(-50% + ${shift}px),-50%,0) scale(${scale})`}}>
      <div className={`aspect-[9/16] overflow-hidden rounded-[26px] border bg-[#141414] shadow-2xl ${offset===0?'border-[#D51F2B]/45':'border-white/10'}`}>
       <img src={displayImage(w.image)} alt={w.title} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover"/>
      </div>
     </Link>
    })}
    </div>
   </div>:<div className="grid h-[260px] place-items-center text-sm text-gray-500">{isArabic?'ما لقينا خلفيات مطابقة.':'No matching wallpapers found.'}</div>}

   </>}
   {selected&&extraCategoryIds.includes(selected)&&<ExtraResourcesSection key={selected} ids={[selected]}/>}
   {selected==='image-prompts'&&<ImagePromptsResource/>}
   {selected==='filters'&&<div className="mt-14 border-t border-white/5 pt-12">
    <Link to="/resources/filters" className="relative mb-3 flex w-full items-center justify-center rounded-xl border border-[#D51F2B]/55 bg-[#D51F2B]/[0.06] h-10 px-24 text-sm font-black text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:text-base">{isArabic?'فلتر مميز':'Featured Filters'}<ResourceCount count={featuredFilters.length} unit="فلتر" unitEn="filters" isArabic={isArabic}/></Link>
    <div className="mb-7 flex w-full items-stretch gap-2 sm:gap-3">
     <label className="sba-section-search flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#111] h-10 px-3 focus-within:border-[#D51F2B]/60 sm:px-4"><Search className="h-5 w-5 shrink-0 text-gray-400"/><input type="search" value={filterQ} onChange={e=>setFilterQ(e.target.value)} placeholder={isArabic?'ابحث عن فلتر...':'Search filters...'} className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"/></label>
     <Link to="/resources/filters" className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D51F2B]/45 h-10 px-3 text-xs font-bold text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:gap-2 sm:px-4 sm:text-sm"><span>{isArabic?'استكشف الكل':'Explore All'}</span>{isArabic?<ExploreIcon className="h-4 w-4"/>:<ExploreRightIcon className="h-4 w-4"/>}</Link>
    </div>
    {filterFeatured.length?<FeaturedFilterCarousel items={filterFeatured} isArabic={isArabic} onSelect={item=>navigate(`/resources/filters#featured-filter-${item.id}`)}/>:<div className="grid h-[220px] place-items-center text-sm text-gray-500">{isArabic?'ما لقينا فلاتر مطابقة.':'No matching filters found.'}</div>}
   </div>}
   {selected==='watch-faces'&&<div className="mt-14 border-t border-white/5 pt-12">
    <Link to="/resources/watch-faces" className="relative mb-3 flex w-full items-center justify-center rounded-xl border border-[#D51F2B]/55 bg-[#D51F2B]/[0.06] h-10 px-24 text-sm font-black text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:text-base">{isArabic?'واجهة الساعة':'Watch Face'}<ResourceCount count={watchFaces.length} unit="واجهة" unitEn="faces" isArabic={isArabic}/></Link>
    <div className="mb-7 flex w-full items-stretch gap-2 sm:gap-3">
     <label className="sba-section-search flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#111] h-10 px-3 focus-within:border-[#D51F2B]/60 sm:px-4"><Search className="h-5 w-5 shrink-0 text-gray-400"/><input type="search" value={watchQ} onChange={e=>setWatchQ(e.target.value)} placeholder={isArabic?'ابحث عن واجهة ساعة...':'Search watch faces...'} className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"/></label>
     <Link to="/resources/watch-faces" className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D51F2B]/45 h-10 px-3 text-xs font-bold text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:gap-2 sm:px-4 sm:text-sm"><span>{isArabic?'استكشف الكل':'Explore All'}</span>{isArabic?<ExploreIcon className="h-4 w-4"/>:<ExploreRightIcon className="h-4 w-4"/>}</Link>
    </div>
    {watchFeatured.length?<WatchFaceCarousel faces={watchFeatured} isArabic={isArabic} onSelect={w=>navigate(`/resources/watch-faces#watch-face-${w.id}`)}/>:<div className="grid h-[220px] place-items-center text-sm text-gray-500">{isArabic?'ما لقينا واجهات مطابقة.':'No matching watch faces found.'}</div>}
   </div>}
   </div>
  </div>
 </section>
};
