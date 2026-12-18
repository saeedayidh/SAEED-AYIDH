import{ToolPreview}from'../features/creator/ToolPreview';
import{creatorTools}from'../features/creator/toolCatalog';
import React, {useState} from 'react';
import { ArrowUpRight, Link2, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { smartLinkPlatforms } from '../lib/smartLinks';
import { SmartPlatformIcon } from './SmartLinkProfileCard';

export function SmartToolsSection() {
  const { isArabic } = useLanguage();
  const [selected,setSelected]=useState<string|null>(null);
  const [query,setQuery]=useState('');
  const categories=[creatorTools[0],{id:'smart-link',ar:'رابط ذكي',en:'Smart Link',desc:'كل حساباتك في صفحة واحدة',descEn:'All your accounts on one page'},...creatorTools.slice(1)];
  const matching=categories.filter(tool=>`${tool.ar} ${tool.en} ${tool.desc} ${tool.descEn}`.toLowerCase().includes(query.trim().toLowerCase()));
  const activate=(id:string)=>{setSelected(current=>current===id?null:id);setQuery('')};
  const toolCard=(tool:typeof creatorTools[number])=><Link key={tool.id} to={`/tools/${tool.id}`} className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[30px] border border-[#D51F2B]/30 bg-[#111] p-7 sm:p-9`}><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D51F2B]/40 bg-[#D51F2B]/10 font-mono text-3xl font-bold text-[#D51F2B]">{tool.symbol}</div><h3 className="text-2xl font-black text-white">{isArabic?tool.ar:tool.en}</h3><p className="mt-4 text-sm leading-7 text-gray-400">{isArabic?tool.desc:tool.descEn}</p><div className="flex-1"><ToolPreview id={tool.id} isArabic={isArabic}/></div><span className="mt-7 self-start inline-flex items-center gap-2 rounded-xl bg-[#D51F2B] px-6 py-3 text-sm font-bold text-white group-hover:bg-[#b91823]">{isArabic?'استخدم الأداة':'Use tool'}<ArrowUpRight className="h-4 w-4"/></span></Link>;
  return <section id="tools-section" className="border-t border-white/5 bg-[#090909] py-20" dir={isArabic ? 'rtl' : 'ltr'}>
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <p className="mb-2 text-center text-xs font-bold text-[#D51F2B]">{isArabic ? 'أدوات عملية لك' : 'Useful tools for you'}</p>
      <h2 className="mb-9 text-center text-3xl font-black text-white sm:text-5xl">{isArabic ? 'أدوات سعيد' : 'Saeed Tools'}</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" role="group" aria-label={isArabic?'أقسام أدوات سعيد':'Saeed tool categories'}>
        {categories.map(tool=><button key={tool.id} type="button" aria-expanded={selected===tool.id} aria-controls="tool-category-content" onClick={()=>activate(tool.id)} className={`min-h-12 rounded-xl border px-3 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D51F2B] ${selected===tool.id?'border-[#D51F2B] bg-[#D51F2B] text-white':'border-white/10 bg-[#111] text-gray-200 hover:border-[#D51F2B]/60 hover:text-white'}`}>{isArabic?tool.ar:tool.en}</button>)}
      </div>
      <div id="tool-category-content" hidden={!selected} className="mx-auto mt-7 max-w-3xl">
        {selected&&<>
        <label className="mb-4 flex h-10 min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-[#111] px-3 focus-within:border-[#D51F2B]/60">
          <Search className="h-4 w-4 shrink-0 text-gray-500"/><input aria-label={isArabic?'ابحث عن أداة':'Search tools'} value={query} onChange={e=>setQuery(e.target.value)} placeholder={isArabic?'ابحث عن أداة...':'Search tools...'} className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"/>
        </label>
        {query.trim()&&<div className="mb-4 flex flex-wrap gap-2">{matching.length?matching.map(tool=><button type="button" key={tool.id} onClick={()=>{setSelected(tool.id);setQuery('')}} className="rounded-xl border border-white/10 bg-[#111] px-4 py-2 text-sm font-bold text-white hover:border-[#D51F2B]">{isArabic?tool.ar:tool.en}</button>):<p className="py-3 text-sm text-gray-400">{isArabic?'ما لقينا أدوات مطابقة.':'No matching tools found.'}</p>}</div>}
        {(!query.trim()||matching.some(tool=>tool.id===selected))&&<div className="grid gap-5">
        {creatorTools.filter(tool=>tool.id===selected).map(toolCard)}
        {selected==='smart-link'&&<Link to="/tools/smart-link" className="group relative flex min-w-0 flex-col overflow-hidden rounded-[30px] border border-[#D51F2B]/30 bg-[#111] p-7 sm:p-9">
        <div className="pointer-events-none absolute -end-16 -top-28 h-72 w-72 rounded-full bg-[#D51F2B]/10 blur-3xl"/>
        <div className="relative"><div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-[#D51F2B]/40 bg-[#D51F2B]/10"><Link2 className="h-6 w-6 text-[#D51F2B]"/></div><h3 className="text-2xl font-black text-white">{isArabic ? 'رابط ذكي' : 'Smart Link'}</h3><p className="mt-4 max-w-xl text-sm leading-7 text-gray-400">{isArabic ? 'كل حساباتك في صفحة واحدة. اختر التطبيقات وأضف اليوزر، وخذ رابطًا باسمك يبدأ بدومين سعيد.' : 'All your accounts on one page. Choose apps, add usernames, and generate a link on Saeed’s domain.'}</p></div>
        <div className="relative mt-9 flex-1 rounded-3xl border border-white/10 bg-[#080808] p-5"><div className="mb-4 truncate rounded-xl border border-white/10 bg-[#111] px-3 py-3 font-mono text-[10px] text-gray-400" dir="ltr"><span className="text-[#D51F2B]">saeedbinayidh.com</span>/go/username</div><div className="grid grid-cols-4 gap-2">{smartLinkPlatforms.filter(platform => ['whatsapp','snapchat','tiktok','instagram','youtube','telegram','discord','x'].includes(platform.id)).map(platform => <span key={platform.id} className="flex flex-col items-center gap-2 rounded-xl border border-white/5 bg-[#111] px-1 py-3"><SmartPlatformIcon platform={platform}/><span className="text-[8px] text-gray-500">{isArabic ? platform.ar : platform.en}</span></span>)}</div><p className="mt-4 text-center text-[10px] text-gray-600">{isArabic ? '19 تطبيقًا وخدمة · رابط واحد' : '19 apps and services · One link'}</p></div>
        <div className="relative"><span className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#D51F2B] px-6 py-3 text-sm font-bold text-white transition group-hover:bg-[#b91823]">{isArabic ? 'أنشئ رابطك' : 'Create your link'}<ArrowUpRight className="h-4 w-4"/></span></div>
      </Link>}
      </div>}
      </>}
      </div>
    </div>
  </section>;
}
