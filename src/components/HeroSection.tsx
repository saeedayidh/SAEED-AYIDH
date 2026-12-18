import {displayImage} from '../lib/displayImages';
import React,{useEffect,useState}from'react';import{useCMS}from'../context/CMSContext';import{useLanguage}from'../context/LanguageContext';import{getVisibleServices}from'./ServicesSection';
import{products}from'./ProductsSection';
import{featuredWorks}from'../data/worksData';
import{getVisibleWorkFields}from'./WorkFieldsSection';
const officialBrandIcons:Record<string,string>={
snapchat:'https://cdn.simpleicons.org/snapchat/D51F2B',
tiktok:'https://cdn.simpleicons.org/tiktok/D51F2B',
instagram:'https://cdn.simpleicons.org/instagram/D51F2B',
x:'https://cdn.simpleicons.org/x/D51F2B',
threads:'https://cdn.simpleicons.org/threads/D51F2B',
facebook:'https://cdn.simpleicons.org/facebook/D51F2B',
linkedin:'/assets/linkedin-sba.svg',
whatsapp:'https://cdn.simpleicons.org/whatsapp/D51F2B',
youtube:'https://cdn.simpleicons.org/youtube/D51F2B',
telegram:'https://cdn.simpleicons.org/telegram/D51F2B'
};
const BrandIcon=({name}:{name:string})=>{const n=String(name||'').toLowerCase(),src=officialBrandIcons[n];return src?<img src={src} alt="" aria-hidden="true" className="h-5 w-5 object-contain"/>:null};
const IconRow=({items}:{items:any[]})=>items.length?<div className="flex flex-wrap items-center justify-center gap-2.5">{items.map((a:any)=><a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" aria-label={a.platform||a.name||'Social'} title={a.platform||a.name||''} className="sba-social-control flex h-11 w-11 items-center justify-center rounded-xl bg-[#191919] transition hover:bg-[#2A2021]"><BrandIcon name={a.platform||a.name}/></a>)}</div>:null;
const AnimatedNumber=({value,label}:{value:number;label:string})=>{const[n,setN]=useState(0);useEffect(()=>{let raf=0;const start=performance.now(),duration=900;const tick=(now:number)=>{const p=Math.min(1,(now-start)/duration);setN(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[value]);return <div className="min-w-0 flex-1 px-2 py-2 text-center"><div className="text-lg font-black leading-none tabular-nums text-white">{n}</div><div className="mt-1 text-[10px] font-semibold leading-relaxed text-gray-300 sm:text-xs">{label}</div></div>};
const SaeedNumbers=({services,products,works,fields,isArabic}:{services:number;products:number;works:number;fields:number;isArabic:boolean})=><div className="sba-hero-metrics mx-auto grid w-full max-w-[480px] grid-cols-4 items-stretch overflow-hidden rounded-2xl bg-[#191919]" dir={isArabic?'rtl':'ltr'}><AnimatedNumber value={services} label={isArabic?'خدمات سعيد':'Saeed Services'}/><AnimatedNumber value={products} label={isArabic?'منتجات سعيد':'Saeed Products'}/><AnimatedNumber value={works} label={isArabic?'أعمال سعيد':'Saeed Works'}/><AnimatedNumber value={fields} label={isArabic?'مجالات سعيد':'Saeed Fields'}/></div>;
export const HeroSection:React.FC=()=>{const{data}=useCMS();const{language,isArabic}=useLanguage();const g:any=data.global;const accounts:any[]=[
{id:'snapchat',platform:'Snapchat',url:'https://snapchat.com/t/3nSldj5H'},
{id:'tiktok',platform:'TikTok',url:'https://www.tiktok.com/@saeedbinayidh?_r=1&_t=ZS-9A7lzCWCL7l'},
{id:'instagram',platform:'Instagram',url:'https://www.instagram.com/saeed.ayidh?stkn=ZnFnN3g2aTh5ZHVk&utm_source=qr'},
{id:'x',platform:'X',url:'https://x.com/saeedbinayidh?s=11&t=o5zhmgF9bZG_mQ47HMhFEg'},
{id:'threads',platform:'Threads',url:'https://www.threads.com/@saeed.ayidh?igshid=NTc4MTIwNjQ2YQ=='},
{id:'facebook',platform:'Facebook',url:'https://www.facebook.com/share/1ByHdx5BC4/?mibextid=wwXIfr'}
];const channels:any[]=[
{id:'whatsapp-channel',platform:'WhatsApp',url:'https://whatsapp.com/channel/0029Vb7qd6O2phHPutLJoC0t'},
{id:'youtube-channel',platform:'YouTube',url:'https://youtube.com/@saeedayidh?si=Hd4R8mpoGNNFVNU9'},
{id:'telegram-channel',platform:'Telegram',url:'https://t.me/saeedbinayidh'},
{id:'linkedin-channel',platform:'LinkedIn',url:'https://www.linkedin.com/company/saeedbinayidh/'}
];const serviceCount=getVisibleServices().length;const productCount=products.length;const workCount=featuredWorks.length;const fieldCount=getVisibleWorkFields(g.workFields||[]).length;const heroEn:any=g.heroEnglish||{};if(!data.hero.isVisible)return null;const heading=language==='en'?(heroEn.heading||g.nameEnglish||'SAEED BIN AYIDH'):data.hero.heading;const description=language==='en'?(heroEn.description||g.descriptionEn||'Content creator and business developer working across content, digital marketing, artificial intelligence, and digital experiences.'):(data.hero.description||g.description);return <section className="sba-hero relative w-full flex items-center justify-center pt-24 sm:pt-28 pb-10 sm:pb-16 overflow-hidden bg-[#050505]"><div className="absolute inset-0 z-0 bg-[#080808]" aria-hidden="true"/><div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10 w-full"><div className={`flex flex-col lg:flex-row items-center justify-between gap-8 sm:gap-12 lg:min-h-[70vh] ${isArabic?'':'lg:flex-row-reverse'}`}><div className={`w-full lg:w-[50%] flex flex-col space-y-5 sm:space-y-6 z-20 ${isArabic?'items-start text-right':'items-start text-left'}`} dir={isArabic?'rtl':'ltr'}><h1 className="sba-hero-title font-black text-white">{heading}</h1><p className="sba-hero-copy text-gray-200 max-w-xl">{description}</p>{(accounts.length>0||channels.length>0)&&<div className="sba-hero-links w-full max-w-xl space-y-3 pt-3"><SaeedNumbers services={serviceCount} products={productCount} works={workCount} fields={fieldCount} isArabic={isArabic}/><IconRow items={accounts}/><IconRow items={channels}/></div>}</div><div className="w-full lg:w-[44%] flex justify-center lg:justify-end"><div className="sba-hero-portrait relative w-full max-w-[520px] rounded-[24px] overflow-hidden bg-[#151515]"><img fetchPriority="high" decoding="async" width={1000} height={1000} src={displayImage(data.hero.portraitUrl)} alt={isArabic?g.nameArabic:g.nameEnglish} className="w-full aspect-square object-cover"/></div></div></div></div></section>};