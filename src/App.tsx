import {SiteLoadingController,PublicRouteReady} from './components/SiteLoadingController';



import {BackArrowIcon} from './components/SiteIcons';
import {PageScrollManager} from './components/PageScrollManager';
import {useLanguage} from './context/LanguageContext';



import{SmartLinkProfilePage}from'./pages/SmartLinkProfilePage';
import React,{useEffect,useLayoutEffect,lazy,Suspense}from'react';import{BrowserRouter as Router,Routes,Route,Link,useLocation}from'react-router-dom';import{CMSProvider}from'./context/CMSContext';import{LanguageProvider}from'./context/LanguageContext';import{Navbar}from'./components/Navbar';import{Footer}from'./components/Footer';import{SiteSEO}from'./components/SiteSEO';import{CustomDesignRuntime}from'./components/CustomDesignRuntime';import{SiteTranslationRuntime}from'./components/SiteTranslationRuntime';import{LanguageDirectionRuntime}from'./components/LanguageDirectionRuntime';import{HomePage}from'./pages/HomePage';
const AdsPage=lazy(()=>import('./pages/AdsPage').then(module=>({default:module.AdsPage})));
const AdDetailPage=lazy(()=>import('./pages/AdDetailPage').then(module=>({default:module.AdDetailPage})));
const SaeedWallpapersPage=lazy(()=>import('./pages/SaeedWallpapersPage').then(module=>({default:module.SaeedWallpapersPage})));
const CreatorToolPage=lazy(()=>import('./pages/CreatorToolPage').then(module=>({default:module.CreatorToolPage})));
const ResourceLibraryPage=lazy(()=>import('./pages/ResourceLibraryPage').then(module=>({default:module.ResourceLibraryPage})));
const EventsPage=lazy(()=>import('./pages/EventsPage').then(module=>({default:module.EventsPage})));
const EventDetailPage=lazy(()=>import('./pages/EventDetailPage').then(module=>({default:module.EventDetailPage})));
const ImagePromptsPage=lazy(()=>import('./pages/ImagePromptsPage').then(module=>({default:module.ImagePromptsPage})));
const SmartLinkPage=lazy(()=>import('./pages/SmartLinkPage').then(module=>({default:module.SmartLinkPage})));
const AboutPage=lazy(()=>import('./pages/AboutPage').then(module=>({default:module.AboutPage})));
const ServicesPage=lazy(()=>import('./pages/ServicesPage').then(module=>({default:module.ServicesPage})));
const ServiceDetailPage=lazy(()=>import('./pages/ServiceDetailPage').then(module=>({default:module.ServiceDetailPage})));
const ProductDetailPage=lazy(()=>import('./pages/ProductDetailPage').then(module=>({default:module.ProductDetailPage})));
const NewsPage=lazy(()=>import('./pages/NewsPage').then(module=>({default:module.NewsPage})));
const NewsDetailPage=lazy(()=>import('./pages/NewsDetailPage').then(module=>({default:module.NewsDetailPage})));
const BlogPage=lazy(()=>import('./pages/BlogPage').then(module=>({default:module.BlogPage})));
const BlogDetailPage=lazy(()=>import('./pages/BlogDetailPage').then(module=>({default:module.BlogDetailPage})));
const WorksPage=lazy(()=>import('./pages/WorksPage').then(module=>({default:module.WorksPage})));
const WorkDetailPage=lazy(()=>import('./pages/WorkDetailPage').then(module=>({default:module.WorkDetailPage})));
const CenterHelpPage=lazy(()=>import('./pages/CenterHelpPage').then(module=>({default:module.CenterHelpPage})));
const ResourcesPage=lazy(()=>import('./pages/ResourcesPage').then(module=>({default:module.ResourcesPage})));
const WatchFacesPage=lazy(()=>import('./pages/WatchFacesPage').then(module=>({default:module.WatchFacesPage})));
const FeaturedFiltersPage=lazy(()=>import('./pages/FeaturedFiltersPage').then(module=>({default:module.FeaturedFiltersPage})));
const ToolDetailPage=lazy(()=>import('./pages/ToolDetailPage').then(module=>({default:module.ToolDetailPage})));
const ContentFieldDetailPage=lazy(()=>import('./pages/ContentFieldDetailPage').then(module=>({default:module.ContentFieldDetailPage})));
const ContactPage=lazy(()=>import('./pages/ContactPage').then(module=>({default:module.ContactPage})));
const EmailsPage=lazy(()=>import('./pages/EmailsPage').then(module=>({default:module.EmailsPage})));
const SaeedMapPage=lazy(()=>import('./pages/SaeedMapPage').then(module=>({default:module.SaeedMapPage})));
const SuggestionPage=lazy(()=>import('./pages/SuggestionPage').then(module=>({default:module.SuggestionPage})));
const ComplaintPage=lazy(()=>import('./pages/ComplaintPage').then(module=>({default:module.ComplaintPage})));
const PrivacyPage=lazy(()=>import('./pages/PrivacyPage').then(module=>({default:module.PrivacyPage})));
const TermsPage=lazy(()=>import('./pages/TermsPage').then(module=>({default:module.TermsPage})));
const SaeedPlatformPage=lazy(()=>import('./pages/SaeedPlatformPage').then(module=>({default:module.SaeedPlatformPage})));
const FavoritesPage=lazy(()=>import('./pages/FavoritesPage').then(module=>({default:module.FavoritesPage})));
const NotificationsPage=lazy(()=>import('./pages/NotificationsPage').then(module=>({default:module.NotificationsPage})));
const ExploreDetailPage=lazy(()=>import('./pages/ExploreDetailPage').then(module=>({default:module.ExploreDetailPage})));
const SaeedItemDetailPage=lazy(()=>import('./pages/SaeedItemDetailPage').then(module=>({default:module.SaeedItemDetailPage})));
const CMSPage=lazy(()=>import('./pages/CMSPage').then(module=>({default:module.CMSPage})));
const CMSUploadOptimizer=lazy(()=>import('./components/admin/CMSUploadOptimizer').then(module=>({default:module.CMSUploadOptimizer})));
const AdminLoginPage=lazy(()=>import('./pages/admin/AdminLoginPage').then(module=>({default:module.AdminLoginPage})));
const AdminControlCenterV4=lazy(()=>import('./pages/admin/AdminControlCenterV4').then(module=>({default:module.AdminControlCenterV4})));
const CreatorToolRoute=({slug}:{slug:string})=><CreatorToolPage key={slug} toolSlug={slug}/>;
const MissingPage=()=>{const{isArabic}=useLanguage();return <div className="mx-auto max-w-xl px-5 pb-24 pt-36 text-center"><h1 className="text-2xl font-black">{isArabic?'الصفحة غير موجودة':'Page not found'}</h1><Link className="sba-back-button mt-6" to="/"><BackArrowIcon className="h-4 w-4"/>{isArabic?'الرجوع للرئيسية':'Back to home'}</Link></div>};const MainLayout:React.FC=()=>{const{pathname}=useLocation();const admin=pathname.startsWith('/admin');if(pathname.startsWith('/go/'))return <SmartLinkProfilePage/>;return <div className={`min-h-screen w-full min-w-0 max-w-full bg-[#080808] text-white font-cairo antialiased selection:bg-[#B5121B] selection:text-white flex flex-col justify-between ${admin?'':'sba-public'}`}><SiteSEO/>{admin&&<Suspense fallback={null}><CMSUploadOptimizer/></Suspense>}{!admin&&<><SiteTranslationRuntime/><LanguageDirectionRuntime/><CustomDesignRuntime/><Navbar/></>}<main className={`min-w-0 w-full max-w-full grow ${!admin&&pathname!=="/"?"sba-inner":""}`}><Suspense fallback={<div role="status" className="px-5 py-36 text-center">{pathname.startsWith('/admin')?'جارٍ تحميل لوحة التحكم…':'جارٍ التحميل…'}</div>}><Routes><Route path="/" element={<HomePage/>}/><Route path="/ads" element={<AdsPage/>}/><Route path="/ads/:id" element={<AdDetailPage/>}/><Route path="/events" element={<EventsPage/>}/><Route path="/events/:id" element={<EventDetailPage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/content/:slug" element={<ContentFieldDetailPage/>}/><Route path="/services" element={<ServicesPage/>}/><Route path="/services/:id" element={<ServiceDetailPage/>}/><Route path="/products/:id" element={<ProductDetailPage/>}/><Route path="/news" element={<NewsPage/>}/><Route path="/news/:slug" element={<NewsDetailPage/>}/><Route path="/blog" element={<BlogPage/>}/><Route path="/blog/:slug" element={<BlogDetailPage/>}/><Route path="/works" element={<WorksPage/>}/><Route path="/work/:slug" element={<WorkDetailPage/>}/><Route path="/resources" element={<ResourcesPage/>}/><Route path="/resources/watch-faces" element={<WatchFacesPage/>}/><Route path="/resources/filters" element={<FeaturedFiltersPage/>}/><Route path="/resources/image-prompts" element={<ImagePromptsPage/>}/><Route path="/saeed-wallpapers/:device" element={<SaeedWallpapersPage/>}/><Route path="/resources/wallpapers" element={<ResourcesPage/>}/><Route path="/resources/:collection" element={<ResourceLibraryPage/>}/><Route path="/tools" element={<SmartLinkPage/>}/><Route path="/tools/smart-link" element={<SmartLinkPage/>}/><Route path="/go/*" element={<SmartLinkProfilePage/>}/><Route path="/tools/username-generator" element={<CreatorToolRoute slug="username-generator"/>}/><Route path="/tools/hashtag-generator" element={<CreatorToolRoute slug="hashtag-generator"/>}/><Route path="/tools/image-compressor" element={<CreatorToolRoute slug="image-compressor"/>}/><Route path="/tools/qr-generator" element={<CreatorToolRoute slug="qr-generator"/>}/><Route path="/tools/:slug" element={<ToolDetailPage/>}/><Route path="/saeed/:id" element={<SaeedPlatformPage/>}/><Route path="/saeed-item/:sectionId/:cardId" element={<SaeedItemDetailPage/>}/><Route path="/explore/:type/:id" element={<ExploreDetailPage/>}/><Route path="/favorites" element={<FavoritesPage/>}/><Route path="/notifications" element={<NotificationsPage/>}/><Route path="/centerhelp" element={<CenterHelpPage/>}/><Route path="/contact" element={<ContactPage/>}/><Route path="/emails" element={<EmailsPage/>}/><Route path="/saeed-map" element={<SaeedMapPage/>}/><Route path="/suggestion" element={<SuggestionPage/>}/><Route path="/complaint" element={<ComplaintPage/>}/><Route path="/privacy" element={<PrivacyPage/>}/><Route path="/terms" element={<TermsPage/>}/><Route path="/page/:slug" element={<CMSPage/>}/><Route path="/admin/login" element={<AdminLoginPage/>}/><Route path="/admin/*" element={<AdminControlCenterV4/>}/><Route path="*" element={<MissingPage/>}/></Routes><PublicRouteReady/></Suspense></main>{!admin&&<Footer/>}</div>};export function App(){return <CMSProvider><LanguageProvider><Router><SiteLoadingController/><PageScrollManager/><MainLayout/></Router></LanguageProvider></CMSProvider>}export default App;
