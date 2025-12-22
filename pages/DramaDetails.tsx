
import React, { useState, useEffect } from 'react';
import { Drama, Episode, User } from '../types';
import { db } from '../services/db';
import { Icons } from '../components/Icons';

interface DramaDetailsProps {
  dramaId: string;
  user: User | null;
  onBack: () => void;
  onLogin: () => void;
  onUpgrade: () => void;
}

const DramaDetails: React.FC<DramaDetailsProps> = ({ dramaId, user, onBack, onLogin, onUpgrade }) => {
  const [drama, setDrama] = useState<Drama | null>(null);
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    const d = db.getDramas().find(x => x.id === dramaId);
    if (d) {
      setDrama(d);
      setActiveEpisode(d.episodes[0]);
    }
  }, [dramaId]);

  const handleSelectEpisode = (ep: Episode) => {
    if (ep.isPremium && (!user || !user.isPremium)) {
      setShowPaywall(true);
      return;
    }
    setActiveEpisode(ep);
    setShowPaywall(false);
  };

  if (!drama) return <div className="pt-32 text-center text-slate-400">Loading drama...</div>;

  return (
    <div className="pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2">
          <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors">
            <Icons.ChevronRight className="w-5 h-5 rotate-180" /> Kembali
          </button>

          <div className="relative aspect-[9/16] md:aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
            {showPaywall ? (
              <div className="absolute inset-0 z-10 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center">
                <div className="bg-amber-500/20 p-6 rounded-full mb-6">
                  <Icons.Lock className="w-12 h-12 text-amber-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Konten Premium</h3>
                <p className="text-slate-400 mb-8 max-w-sm">
                  Berlangganan untuk menonton episode ini dan ribuan drama lainnya tanpa iklan.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={onUpgrade}
                    className="bg-rose-600 hover:bg-rose-500 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-rose-600/30 transition-all"
                  >
                    Buka Semua Episode
                  </button>
                  {!user && (
                    <button onClick={onLogin} className="bg-slate-800 text-white px-8 py-3 rounded-full font-bold border border-slate-700">
                      Login Dulu
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <video 
                key={activeEpisode?.id}
                src={activeEpisode?.videoUrl || 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'} 
                controls 
                autoPlay
                className="w-full h-full object-contain"
                poster={drama.thumbnail}
              />
            )}
          </div>

          <div className="mt-8">
            <h1 className="text-3xl font-black text-white mb-2">{drama.title}</h1>
            <div className="flex items-center gap-4 mb-4">
              <span className="text-rose-500 font-bold uppercase text-xs">{(drama.genre || []).join(', ')}</span>
              <span className="text-slate-500 font-bold uppercase text-[10px]">{(drama.region || []).join(', ')}</span>
              <div className="flex items-center gap-1 text-amber-400 text-sm font-bold">
                <Icons.Star className="w-4 h-4 fill-current" /> {drama.rating.toFixed(1)}
              </div>
            </div>
            <p className="text-slate-400 leading-relaxed">{drama.description}</p>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sticky top-24">
            <h2 className="text-xl font-bold text-white mb-6">Daftar Episode</h2>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {drama.episodes.map((ep) => (
                <button
                  key={ep.id}
                  onClick={() => handleSelectEpisode(ep)}
                  className={`w-full flex items-center gap-4 p-3 rounded-2xl transition-all border ${
                    activeEpisode?.id === ep.id
                    ? 'bg-rose-500/10 border-rose-500/50 text-rose-500'
                    : 'bg-slate-800/40 border-transparent text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-sm">
                    {ep.order}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-bold text-sm line-clamp-1">{ep.title}</p>
                    <p className="text-[10px] opacity-60 uppercase">{ep.duration}</p>
                  </div>
                  {ep.isPremium && (!user || !user.isPremium) && <Icons.Lock className="w-4 h-4 text-amber-500" />}
                </button>
              ))}
            </div>

            {!user?.isPremium && (
               <div className="mt-8 p-6 bg-gradient-to-br from-rose-600 to-amber-600 rounded-2xl">
                 <h4 className="font-black text-white mb-2">AKSES UNLIMITED!</h4>
                 <p className="text-xs text-white/80 mb-4">Nonton semua episode tanpa batas hanya Rp 5.000!</p>
                 <button 
                  onClick={onUpgrade}
                  className="w-full bg-white text-rose-600 py-2.5 rounded-xl font-black text-sm hover:bg-slate-100 transition-all"
                 >
                   Upgrade Sekarang
                 </button>
               </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DramaDetails;
