
import React, { useState, useEffect } from 'react';
import { Drama } from '../types';
import { db } from '../services/db';
import VideoCard from '../components/VideoCard';
import { Icons } from '../components/Icons';

interface HomeProps {
  onSelectDrama: (id: string) => void;
  onFilter: (type: 'genre' | 'region' | 'search', val: string) => void;
}

const Home: React.FC<HomeProps> = ({ onSelectDrama, onFilter }) => {
  const [dramas, setDramas] = useState<Drama[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<'Genre' | 'Region'>('Genre');
  const [siteSettings, setSiteSettings] = useState<any>(() => db.getSiteSettings());

  useEffect(() => {
    setDramas(db.getDramas());
    setGenres(db.getGenres().sort());
    setRegions(db.getRegions().sort());
    db.checkPremiumExpiries();
    setSiteSettings(db.getSiteSettings());
    const handler = () => setSiteSettings(db.getSiteSettings());
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const hotDramas = dramas.filter(d => d.isHot);
  const newDramas = dramas.filter(d => d.isNew);
  const recentDramas = [...dramas].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const featuredDrama = ([...newDramas].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]) || recentDramas[0] || null;

  return (
    <div className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      {/* Hero Section */}
      <section className="relative h-[400px] md:h-[500px] rounded-[3rem] overflow-hidden mb-16 group shadow-2xl">
        <img 
          src={featuredDrama?.thumbnail || "https://picsum.photos/seed/hero/1200/600"} 
          alt={featuredDrama?.title || "Featured Drama"} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center p-8 md:p-16 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-rose-600 text-white text-[9px] font-black px-4 py-1.5 rounded-full flex items-center gap-2 tracking-widest uppercase">
              <Icons.Zap className="w-3 h-3 fill-current" /> TOP SELECTION
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight tracking-tighter">
            {featuredDrama?.title || 'Drama Pilihan'}
          </h1>
          <p className="text-slate-300 text-lg mb-8 line-clamp-2 font-medium opacity-80 max-w-lg">
            {featuredDrama?.description || 'Nikmati tayangan unggulan hari ini.'}
          </p>
          <div className="flex flex-wrap gap-4">
            <button 
              disabled={!featuredDrama}
              onClick={() => featuredDrama && onSelectDrama(featuredDrama.id)}
              className="bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-600 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-3 transition-all transform hover:scale-105 shadow-2xl shadow-rose-600/30"
            >
              <Icons.Play className="w-5 h-5 fill-current" /> WATCH NOW
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <div className="mb-16">
        <div className="flex items-center justify-between mb-8">
           <h2 className="text-xl font-black text-white flex items-center gap-3">
             <div className="w-1.5 h-6 bg-rose-500 rounded-full" />
             EXPLORE DRAMA
           </h2>
           <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button onClick={()=>setFilterType('Genre')} className={`px-4 py-2 rounded-lg text-[10px] font-black tracking-widest transition-all ${filterType === 'Genre' ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>GENRE</button>
              <button onClick={()=>setFilterType('Region')} className={`px-4 py-2 rounded-lg text-[10px] font-black tracking-widest transition-all ${filterType === 'Region' ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>REGION</button>
           </div>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide">
          {(filterType === 'Genre' ? genres : regions).map(item => (
            <button
              key={item}
              onClick={() => onFilter(filterType.toLowerCase() as any, item)}
              className="px-8 py-3.5 bg-slate-900/50 border border-slate-800 text-slate-400 hover:border-rose-500 hover:text-white rounded-2xl font-black text-xs whitespace-nowrap transition-all shadow-xl backdrop-blur-sm"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* New Releases Section */}
      {newDramas.length > 0 && (
        <section className="mb-20">
          <div className="flex items-center justify-between mb-8">
             <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
               <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                 <Icons.Zap className="text-amber-500 w-5 h-5 fill-current" />
               </div>
               New Releases
             </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {newDramas.map(drama => (
              <VideoCard key={drama.id} drama={drama} onClick={onSelectDrama} onFilter={onFilter} />
            ))}
          </div>
        </section>
      )}

      {/* Trending Section */}
      <section className="mb-20">
        <div className="flex items-center justify-between mb-8">
           <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
             <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center">
               <Icons.Flame className="text-rose-500 w-5 h-5 fill-current" />
             </div>
             Most Popular
           </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {hotDramas.slice(0, 5).map(drama => (
            <VideoCard key={drama.id} drama={drama} onClick={onSelectDrama} onFilter={onFilter} />
          ))}
        </div>
      </section>

      {/* All Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
           <h2 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
             <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
               <Icons.Film className="text-blue-500 w-5 h-5" />
             </div>
             Recommended
           </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {recentDramas.map(drama => (
            <VideoCard key={drama.id} drama={drama} onClick={onSelectDrama} onFilter={onFilter} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
