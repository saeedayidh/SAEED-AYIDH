import { SendIcon as Send } from './SiteIcons';
import React from 'react';
import { Link } from 'react-router-dom';

import { useCMS } from '../context/CMSContext';

export const FinalContactCta: React.FC = () => {
  const { data } = useCMS();
  const cta = (data.global as any).cta || {
    badge: 'فرص التعاون والشراكة',
    title: 'لنصنع شيئاً مميزاً معاً',
    description: 'إذا كان لديك مشروع أو فكرة أو تعاون، يسعدنا التواصل معك وتحويل الرؤية إلى واقع استثنائي.',
    buttonLabel: 'تواصل معنا',
    buttonUrl: '/contact',
    bannerUrl: '/assets/saeed_banner_new.png'
  };

  return (
    <section className="py-16 sm:py-20 relative overflow-hidden bg-[#080808] border-t border-white/5">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        <div className="relative w-full aspect-[1536/514] min-h-[190px] rounded-[28px] overflow-hidden border border-white/15 shadow-2xl flex items-center justify-center text-center">
          <img src={cta.bannerUrl} alt={cta.badge || cta.title} className="absolute inset-0 w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-6 sm:py-8 space-y-2 sm:space-y-3">
            <span className="text-[9px] sm:text-[10px] font-extrabold text-white bg-black/55 px-4 py-1.5 rounded-full inline-block border border-white/25 backdrop-blur-sm">{cta.badge || 'فرص التعاون والشراكة'}</span>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">{cta.title}</h2>
            <p className="text-[11px] sm:text-sm lg:text-base text-white max-w-2xl mx-auto leading-relaxed">{cta.description}</p>
            <Link to={cta.buttonUrl || '/contact'} className="inline-flex items-center gap-2 px-6 sm:px-7 py-2.5 sm:py-3 rounded-full bg-white text-[#B5121B] font-extrabold text-xs sm:text-sm hover:bg-gray-100 transition-all shadow-2xl"><Send className="w-3.5 h-3.5" /><span>{cta.buttonLabel || 'تواصل معنا'}</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
};
