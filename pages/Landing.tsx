
import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { AppState } from '../types';

const Landing: React.FC = () => {
  const [data, setData] = useState<AppState | null>(null);

  useEffect(() => {
    setData(db.get());
  }, []);

  if (!data) return null;
  const { settings } = data;

  return (
    <div className="animate-fadeIn">
      {/* Hero Section */}
      <section className="relative bg-[#2B3990] py-24 px-6 overflow-hidden">
        {/* Visual elements from the logo */}
        <div className="absolute top-10 right-10 w-64 h-64 bg-[#ED1C24] rounded-full blur-[100px] opacity-20"></div>
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-white rounded-full blur-[120px] opacity-10"></div>
        
        <div className="container mx-auto text-center relative z-10">
          <div className="inline-block bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-1 rounded-full text-white text-xs font-bold tracking-[0.3em] uppercase mb-6">
            Since {settings.establishedYear}
          </div>
          <h1 className="text-5xl md:text-8xl font-black text-white mb-6 tracking-tighter uppercase">
            {settings.heroTitle}
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto mb-10 font-medium leading-relaxed">
            {settings.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <button className="bg-[#ED1C24] text-white px-10 py-4 rounded-xl font-black text-lg hover:shadow-[0_0_30px_rgba(237,28,36,0.4)] hover:-translate-y-1 transition-all active:translate-y-0">
              ADMISSION OPEN
            </button>
            <button className="bg-transparent border-2 border-white text-white px-10 py-4 rounded-xl font-black text-lg hover:bg-white hover:text-[#2B3990] transition-all">
              LEARN MORE
            </button>
          </div>
        </div>
      </section>

      {/* Stats/Features */}
      <section className="bg-white py-12 border-b border-slate-100">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-black text-[#2B3990]">2000+</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Students</div>
            </div>
            <div>
              <div className="text-4xl font-black text-[#ED1C24]">98%</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Success Rate</div>
            </div>
            <div>
              <div className="text-4xl font-black text-[#2B3990]">15+</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Expert Mentors</div>
            </div>
            <div>
              <div className="text-4xl font-black text-[#ED1C24]">{settings.establishedYear}</div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Established</div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-20">
          <section>
            <h2 className="text-4xl font-black mb-8 text-slate-900 uppercase flex items-center gap-4">
              <span className="w-12 h-3 bg-[#ED1C24] rounded-full"></span>
              {settings.aboutTitle}
            </h2>
            <div className="prose prose-lg text-slate-600">
              {settings.aboutContent.split('\n').map((para, i) => (
                <p key={i} className="mb-4">{para}</p>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-4xl font-black mb-8 text-slate-900 uppercase flex items-center gap-4">
              <span className="w-12 h-3 bg-[#2B3990] rounded-full"></span>
              FIND US
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="bg-slate-50 p-8 rounded-3xl border-2 border-slate-100 group hover:border-[#2B3990] transition-colors">
                <div className="w-14 h-14 bg-[#2B3990] text-white flex items-center justify-center rounded-2xl mb-6 shadow-lg shadow-blue-200">
                  <i className="fas fa-map-marked-alt text-2xl"></i>
                </div>
                <h4 className="text-xl font-bold text-slate-800 mb-2">Main Campus</h4>
                <p className="text-slate-500">{settings.mainCampusAddress}</p>
              </div>
              <div className="bg-slate-50 p-8 rounded-3xl border-2 border-slate-100 group hover:border-[#ED1C24] transition-colors">
                <div className="w-14 h-14 bg-[#ED1C24] text-white flex items-center justify-center rounded-2xl mb-6 shadow-lg shadow-red-200">
                  <i className="fas fa-phone-alt text-2xl"></i>
                </div>
                <h4 className="text-xl font-bold text-slate-800 mb-2">Call Support</h4>
                <p className="text-slate-500">{settings.callSupportPhone}</p>
                <p className="text-slate-500">Available 9 AM - 9 PM</p>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar Notices */}
        <aside>
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100 sticky top-28 ring-8 ring-slate-50">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-3 h-3 bg-[#ED1C24] rounded-full animate-pulse"></div>
              <h2 className="text-2xl font-black text-[#2B3990] uppercase tracking-tighter">
                Live Notices
              </h2>
            </div>
            
            <div className="space-y-10">
              {data.notices.length > 0 ? data.notices.map(notice => (
                <div key={notice.id} className="relative pl-6 border-l-2 border-slate-100 hover:border-[#2B3990] transition-colors group">
                  <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-slate-200 group-hover:bg-[#2B3990] transition-colors"></div>
                  <span className="text-[10px] font-black text-[#ED1C24] uppercase tracking-widest block mb-2">{notice.date}</span>
                  <h3 className="font-bold text-lg text-slate-800 leading-tight mb-2 group-hover:text-[#2B3990] transition-colors">{notice.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{notice.content}</p>
                </div>
              )) : (
                <p className="text-slate-400 italic text-sm">No active notices at the moment.</p>
              )}
            </div>
            
            <button className="w-full mt-10 py-3 text-xs font-bold text-slate-400 uppercase tracking-widest border-t border-slate-50 hover:text-[#2B3990] transition-colors">
              Archive <i className="fas fa-arrow-right ml-1"></i>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Landing;
