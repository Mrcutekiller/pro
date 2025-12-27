
import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, TrendingUp, Users, ArrowRight, MessageCircle, Star } from 'lucide-react';
import LiveGraphBackground from './LiveGraphBackground';
import { TESTIMONIALS, FOUNDERS, TELEGRAM_CHANNEL, TELEGRAM_GROUP, TELEGRAM_USERNAME } from '../constants';

const LandingPage: React.FC = () => {
  return (
    <div className="relative min-h-screen selection:bg-blue-500/30">
      <LiveGraphBackground />
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/5 px-8 py-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-500/30 group-hover:rotate-12 transition-transform">V</div>
            <span className="text-2xl font-black tracking-tighter">Vision<span className="text-blue-500">Pro</span></span>
          </div>
          <div className="hidden md:flex items-center gap-10 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Neural Net</a>
            <a href="#founders" className="hover:text-white transition-colors">Architects</a>
            <a href="#pricing" className="hover:text-white transition-colors">Licensing</a>
            <Link to="/auth" className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white transition-all shadow-xl shadow-blue-500/20 font-black">Operator Login</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-52 pb-32 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] mb-10 animate-pulse">
            <Zap size={14} /> Neural Liquidity Protocol v3.1
          </div>
          <h1 className="text-6xl md:text-8xl font-black mb-10 leading-[1.0] tracking-tighter">
            SNIPER ENTRIES <br />
            <span className="gradient-text">POWERED BY AI</span>
          </h1>
          <p className="text-xl text-slate-500 mb-14 max-w-2xl mx-auto font-medium leading-relaxed">
            Institutional-grade neural analysis for modern traders. Scan charts, detect patterns, and execute with an AI-calculated edge.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link to="/auth" className="w-full sm:w-auto px-10 py-5 bg-blue-600 hover:bg-blue-500 rounded-[2rem] text-lg font-black uppercase tracking-tighter flex items-center justify-center gap-3 transition-all shadow-2xl shadow-blue-500/40">
              Start Scanning <ArrowRight size={22} />
            </Link>
            <a href={TELEGRAM_CHANNEL} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto px-10 py-5 glass hover:bg-white/10 rounded-[2rem] text-lg font-black uppercase tracking-tighter flex items-center justify-center gap-3 transition-all">
              <MessageCircle size={22} className="text-blue-400" /> Telegram Intel
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-8 bg-slate-950/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-black mb-6 uppercase tracking-tighter">The Visionary Core</h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">A professional terminal designed for absolute precision.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { icon: <Shield size={32} />, title: "Risk Engine", text: "Automated Lot Size calculation based on institutional risk parameters." },
              { icon: <TrendingUp size={32} />, title: "Neural Scanning", text: "Gemini Vision models auto-detect Pair, Timeframe, and Price Action structure." },
              { icon: <Users size={32} />, title: "Liquidity Network", text: "Join 100k+ operators globally syncing their edge in our secure channels." }
            ].map((f, i) => (
              <div key={i} className="glass p-12 rounded-[2.5rem] border-white/5 hover:border-blue-500/30 transition-all group">
                <div className="w-16 h-16 bg-blue-600/10 text-blue-500 rounded-2xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform">{f.icon}</div>
                <h3 className="text-2xl font-black mb-6 uppercase tracking-tighter">{f.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founders Section */}
      <section id="founders" className="py-32 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-black mb-6 uppercase tracking-tighter">The Architects</h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">The minds behind the neural algorithms.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
            {FOUNDERS.map((founder, i) => (
              <div key={i} className="group text-center">
                <div className="relative mb-10 mx-auto w-56 h-56">
                  <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <img src={founder.image} alt={founder.name} className="w-full h-full object-cover rounded-[3rem] border-2 border-white/10 group-hover:border-blue-500/50 transition-all grayscale hover:grayscale-0 shadow-2xl" />
                </div>
                <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">{founder.name}</h3>
                <div className="text-blue-500 font-black mb-6 text-xs tracking-widest uppercase">{founder.role}</div>
                <p className="text-slate-500 text-sm font-medium leading-relaxed italic">"{founder.bio}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 px-8 bg-slate-950/20 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-black mb-6 uppercase tracking-tighter">Verified Operators</h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Real results from the global trading community.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="glass p-8 rounded-[2rem] transition-all hover:-translate-y-3 hover:border-blue-500/20 group cursor-default">
                <div className="flex items-center gap-4 mb-6">
                  <img src={t.avatar} className="w-12 h-12 rounded-xl object-cover grayscale group-hover:grayscale-0" alt={t.name} />
                  <div>
                    <h4 className="font-black text-white text-sm uppercase tracking-tighter">{t.name}</h4>
                    <div className="flex text-yellow-400 gap-0.5">
                      {[...Array(5)].map((_, j) => <Star key={j} size={10} className="fill-current" />)}
                    </div>
                  </div>
                </div>
                <p className="text-slate-500 text-xs italic leading-relaxed">"{t.comment}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="glass p-12 rounded-[3rem] border-white/5 flex flex-col hover:border-blue-500/20 transition-all">
              <h3 className="text-xl font-black uppercase tracking-widest mb-2">Basic Recruit</h3>
              <div className="text-5xl font-black mb-10 tracking-tighter">$0<span className="text-lg text-slate-700 font-bold">/FREE</span></div>
              <ul className="space-y-6 mb-12 text-slate-500 font-bold text-xs uppercase tracking-widest flex-grow">
                <li className="flex items-center gap-3"><Zap size={14} className="text-blue-500" /> 2 Neural Scans (Lifetime)</li>
                <li className="flex items-center gap-3"><Lock size={14} className="text-slate-700" /> Locked TP2 / TP3</li>
                <li className="flex items-center gap-3"><Lock size={14} className="text-slate-700" /> No Journal Access</li>
              </ul>
              <Link to="/auth" className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-black uppercase tracking-widest text-xs transition-all text-center">Begin Recruitment</Link>
            </div>

            <div className="glass p-12 rounded-[3.5rem] border-blue-500/50 flex flex-col scale-110 shadow-[0_0_80px_rgba(37,99,235,0.1)] relative">
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-1 bg-blue-600 rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-white">Elite Standard</div>
              <h3 className="text-xl font-black uppercase tracking-widest mb-2 text-blue-400">Advanced Scout</h3>
              <div className="text-5xl font-black mb-10 tracking-tighter">$29<span className="text-lg text-slate-700 font-bold">/MO</span></div>
              <ul className="space-y-6 mb-12 text-slate-300 font-bold text-xs uppercase tracking-widest flex-grow">
                <li className="flex items-center gap-3"><Zap size={14} className="text-blue-500" /> 25 Neural Scans / Day</li>
                <li className="flex items-center gap-3"><Zap size={14} className="text-blue-500" /> Full Signal Visibility</li>
                <li className="flex items-center gap-3"><Zap size={14} className="text-blue-500" /> Trading Journey</li>
              </ul>
              <a href={`https://t.me/${TELEGRAM_USERNAME}?text=Requesting%20Advanced%20License`} className="w-full py-5 bg-blue-600 hover:bg-blue-500 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-blue-500/30 text-center">Get Advanced Key</a>
            </div>

            <div className="glass p-12 rounded-[3rem] border-purple-500/50 flex flex-col hover:border-purple-500/80 transition-all">
              <h3 className="text-xl font-black uppercase tracking-widest mb-2 text-purple-400">Sniper Master</h3>
              <div className="text-5xl font-black mb-10 tracking-tighter">$199<span className="text-lg text-slate-700 font-bold">/LIFE</span></div>
              <ul className="space-y-6 mb-12 text-slate-300 font-bold text-xs uppercase tracking-widest flex-grow">
                <li className="flex items-center gap-3"><Zap size={14} className="text-purple-500" /> Unlimited Neural Scans</li>
                <li className="flex items-center gap-3"><Zap size={14} className="text-purple-500" /> Institutional Intel</li>
                <li className="flex items-center gap-3"><Zap size={14} className="text-purple-500" /> Mentor Support</li>
              </ul>
              <a href={`https://t.me/${TELEGRAM_USERNAME}?text=Requesting%20Sniper%20Master%20License`} className="w-full py-5 bg-purple-600 hover:bg-purple-500 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-purple-500/30 text-center">Ascend to Master</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-20 px-8 border-t border-white/5 glass">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 text-center md:text-left">
          <div className="max-w-xs">
            <div className="flex items-center gap-3 mb-6 justify-center md:justify-start">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold">V</div>
              <span className="font-black tracking-tighter text-xl uppercase">VisionPro</span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest leading-relaxed">Institutional neural intelligence for the next generation of sniper operators.</p>
          </div>
          <div className="flex flex-col md:flex-row gap-12 font-black uppercase tracking-widest text-[10px]">
            <a href={TELEGRAM_CHANNEL} className="text-slate-400 hover:text-blue-400 transition-colors">Broadcast Channel</a>
            <a href={TELEGRAM_GROUP} className="text-slate-400 hover:text-blue-400 transition-colors">Tactical Support</a>
            <a href={`https://t.me/${TELEGRAM_USERNAME}`} className="text-slate-400 hover:text-blue-400 transition-colors">Command Direct</a>
          </div>
          <div className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">© 2024 VISION PRO PROTOCOL</div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
