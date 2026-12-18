import { ExploreIcon, ExploreRightIcon } from './SiteIcons';
import { SearchIcon as Search } from './SiteIcons';
import {ResourceCount,resourceUnits} from './ResourceCount';
import React,{useMemo,useState}from'react';
import{Link,useNavigate}from'react-router-dom';

import{useLanguage}from'../context/LanguageContext';
import{extraResources,type ResourceCollection}from'../features/creator/resourceCatalog';
import{ResourceCarousel}from'../features/creator/ResourceCarousel';
function CollectionSection({collection}:{collection:ResourceCollection}){
 const{isArabic}=useLanguage(),navigate=useNavigate(),[query,setQuery]=useState('');
 const items=useMemo(()=>collection.items.filter(x=>`${x.ar} ${x.en} ${x.category} ${x.categoryEn}`.toLowerCase().includes(query.trim().toLowerCase())),[collection,query]);
 const url=`/resources/${collection.id}`;
 return <div className="mt-14 border-t border-white/5 pt-12"><Link to={url} className="relative mb-3 flex h-10 w-full items-center justify-center rounded-xl border border-[#D51F2B]/55 bg-[#D51F2B]/[.06] px-24 text-sm font-black text-[#ED1C2E] hover:bg-[#D51F2B] hover:text-white">{isArabic?collection.ar:collection.en}<ResourceCount count={collection.items.length} unit={resourceUnits[collection.id]?.[0]||'مورد'} unitEn={resourceUnits[collection.id]?.[1]||'resources'} isArabic={isArabic}/></Link><div className="mb-7 flex gap-2"><label className="sba-section-search flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#111] px-3"><Search className="h-5 w-5 shrink-0 text-gray-400"/><span className="sr-only">{isArabic?'بحث':'Search'}</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={isArabic?`ابحث في ${collection.ar}…`:`Search ${collection.en.toLowerCase()}…`} className="min-w-0 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"/></label><Link to={url} className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-[#D51F2B]/45 px-3 text-xs font-bold text-[#ED1C2E] hover:bg-[#D51F2B] hover:text-white">{isArabic?'استكشف الكل':'Explore All'}{isArabic?<ExploreIcon className="h-4 w-4"/>:<ExploreRightIcon className="h-4 w-4"/>}</Link></div><ResourceCarousel items={items} isArabic={isArabic} onSelect={item=>navigate(`${url}#${item.id}`)}/></div>;
}
export function ExtraResourcesSection({ids}:{ids?:string[]}={}){return <>{extraResources.filter(collection=>!ids||ids.includes(collection.id)).map(collection=><CollectionSection key={collection.id} collection={collection}/>)}</>;}
