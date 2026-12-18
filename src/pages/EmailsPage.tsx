import { PageBackButton } from '../components/PageBackButton';
import React from'react';

export const EmailsPage:React.FC=()=>{const emails=[
{title:'من أجل الاعمال والإعلانات يرجى التواصل على ايميل:',email:'saeedbusiness@protonmail.com'},
{title:'للمساعدة والدعم الفني والشكاوي يرجى التواصل على ايميل:',email:'saeedbinayidh@proton.me'}
];return <div className="min-h-[70vh] bg-[#080808] px-5 pb-16 pt-32 sm:pb-20" dir="rtl"><div className="mx-auto max-w-4xl"><PageBackButton fallback="/" className="mb-6"/><div className="sba-page-heading mb-10 text-center"><h1 className="text-3xl font-black text-white sm:text-4xl">ايميلات سعيد</h1></div><div className="grid gap-5 md:grid-cols-2">{emails.map(({title,email})=><div key={email} className="rounded-3xl border border-white/10 bg-[#0b0b0b] p-6 text-center sm:p-8"><p className="mb-4 text-sm font-bold leading-7 text-gray-300">{title}</p><a href={`mailto:${email}`} className="break-all font-mono text-base font-black text-[#D51F2B] transition hover:text-white sm:text-lg">{email}</a></div>)}</div></div></div>};export default EmailsPage;