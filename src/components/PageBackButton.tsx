import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { BackArrowIcon } from './SiteIcons';
export function PageBackButton({ fallback = '/', className = '' }: {fallback?:string;className?:string}) {
  const navigate=useNavigate(),{isArabic}=useLanguage();
  return <div className={`sba-page-back-row ${className}`}><button type="button" className="sba-back-button" onClick={()=>typeof window.history.state?.idx==='number'&&window.history.state.idx>0?navigate(-1):navigate(fallback)}><BackArrowIcon className="h-4 w-4" />{isArabic?'الرجوع':'Back'}</button></div>;
}
