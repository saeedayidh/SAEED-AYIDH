import { BackArrowIcon } from './SiteIcons';
import { Link } from 'react-router-dom';

import { useLanguage } from '../context/LanguageContext';
export function EventsBackButton({detail=false}:{detail?:boolean}){
 const {isArabic}=useLanguage(),Icon=BackArrowIcon;
 return <Link to={detail?'/events':'/#events-section'} className="sba-back-button mb-6"><Icon className="h-4 w-4" aria-hidden="true"/>{isArabic?'الرجوع':'Back'}</Link>;
}
