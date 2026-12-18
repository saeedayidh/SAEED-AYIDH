import { ExploreIcon, ExploreRightIcon } from './SiteIcons';
import { SearchIcon as Search } from './SiteIcons';
import {ResourceCount} from './ResourceCount';
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useLanguage } from '../context/LanguageContext';
import { imagePrompts, selectImagePrompts } from '../data/imagePromptsData';
import { ImagePromptCarousel } from './ImagePromptCarousel';
export function ImagePromptsResource() {
  const { isArabic } = useLanguage(), navigate = useNavigate();
  const [query, setQuery] = useState('');
  const items = useMemo(() => selectImagePrompts('all', query, 'featured'), [query]);
  return <div className="mt-14 border-t border-white/5 pt-12">
    <Link to="/resources/image-prompts" className="relative mb-3 flex w-full items-center justify-center rounded-xl border border-[#D51F2B]/55 bg-[#D51F2B]/[0.06] h-10 px-24 text-sm font-black text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:text-base">{isArabic ? 'برومبت صور' : 'Image Prompts'}<ResourceCount count={imagePrompts.length} unit="برومبت" unitEn="prompts" isArabic={isArabic}/></Link>
    <div className="mb-7 flex w-full items-stretch gap-2 sm:gap-3"><label className="sba-section-search flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#111] h-10 px-3 focus-within:border-[#D51F2B]/60 sm:px-4"><Search className="h-5 w-5 shrink-0 text-gray-400"/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={isArabic ? 'ابحث عن برومبت صور...' : 'Search image prompts...'} className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"/></label><Link to="/resources/image-prompts" className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D51F2B]/45 h-10 px-3 text-xs font-bold text-[#ED1C2E] transition hover:bg-[#D51F2B] hover:text-white sm:px-4 sm:text-sm">{isArabic ? 'استكشف الكل' : 'Explore All'}{isArabic?<ExploreIcon className="h-4 w-4"/>:<ExploreRightIcon className="h-4 w-4"/>}</Link></div>
    <ImagePromptCarousel items={items} isArabic={isArabic} onSelect={item => navigate(`/resources/image-prompts#image-prompt-${item.id}`)}/>
    {!items.length && <p className="py-12 text-center text-sm text-gray-500">{isArabic ? 'ما لقينا برومبتات مطابقة.' : 'No matching prompts.'}</p>}
  </div>;
}
