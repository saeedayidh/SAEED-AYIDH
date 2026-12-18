import React from 'react';

/** One responsive banner height for all featured cards on the home page.
 *  Fill the frame edge to edge without stretching; detail pages retain the original artwork.
 */
export function HomeBannerFrame({src,alt,children,className='',emptyLabel}:{
  src?:string; alt:string; children?:React.ReactNode; className?:string; emptyLabel?:string;
}){
  return <div className={`relative isolate h-[152px] w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#080808] sm:h-[168px] xl:h-[176px] ${className}`}>
    {src?<img src={src} alt={alt} loading="lazy" decoding="async" className="block h-full w-full object-cover object-center"/>:<div className="grid h-full place-items-center text-xs text-gray-600">{emptyLabel||alt}</div>}
    {children}
  </div>;
}
