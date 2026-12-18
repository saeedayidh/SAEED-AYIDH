import { SaeedSelect } from './SaeedSelect';
import {useLanguage} from '../context/LanguageContext';
import {isSponsorship,type SaeedAd} from '../data/adsData';
export type AdType='all'|'ad'|'sponsorship';
export const matchesAdType=(ad:SaeedAd,type:AdType)=>type==='all'||(type==='sponsorship'?isSponsorship(ad):!isSponsorship(ad));
export function AdTypeFilter({value,onChange,bar=false,className}:{value:AdType;onChange:(value:AdType)=>void;bar?:boolean;className?:string}){
 const {isArabic}=useLanguage();
 return <SaeedSelect className={className||(bar?'mb-3 w-full sm:max-w-xs':'mb-8 mx-auto max-w-xs')} label={isArabic?'نوع الإعلان':'Ad type'} value={value} onChange={v=>onChange(v as AdType)} options={(['all','ad','sponsorship'] as const).map(type=>({value:type,label:isArabic?{all:'الكل',ad:'إعلان',sponsorship:'رعاية'}[type]:{all:'All',ad:'Advertisement',sponsorship:'Sponsorship'}[type]}))}/>;
}
