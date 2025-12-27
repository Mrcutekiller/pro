
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, History, BookOpen, Settings, LogOut, 
  TrendingUp, TrendingDown, Wallet, BarChart3, Upload, 
  RefreshCw, Zap, CheckCircle2, XCircle, AlertTriangle, 
  Plus, Save, Target, Globe, ArrowUpRight, Edit3, ShieldAlert,
  Camera, Lock, Crown, Trash2
} from 'lucide-react';
import { PlanType, UserProfile, Signal, JournalEntry, NewsArticle } from '../types';
import { analyzeChart, fetchMarketNews } from '../services/geminiService';
import { ASSET_PAIRS, TELEGRAM_USERNAME } from '../constants';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'analyze' | 'history' | 'journal' | 'news' | 'settings'>('overview');
  
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem('TVP_JOURNAL');
    return saved ? JSON.parse(saved) : [];
  });

  const [signals, setSignals] = useState<Signal[]>(() => {
    const saved = localStorage.getItem('TVP_SIGNALS');
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('TVP_CURRENT_USER');
    return saved ? JSON.parse(saved) : {
      name: 'Trader',
      email: 'user@example.com',
      plan: PlanType.FREE,
      totalSignalsUsed: 0,
      dailySignalsUsed: 0,
      dailyLimit: 2,
      balance: 1000,
      riskPercentage: 1,
      licenseKey: ''
    };
  });

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [currentSymbol, setCurrentSymbol] = useState("OANDA:EURUSD");
  const [currentTF, setCurrentTF] = useState("15");

  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [newEntry, setNewEntry] = useState<Partial<JournalEntry>>({
    pair: ASSET_PAIRS.FOREX[0],
    assetClass: 'FOREX',
    type: 'BUY',
    result: 'WIN',
    pnl: 0,
    note: ''
  });

  const [drawings, setDrawings] = useState<any[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync state to local storage and global user list
  useEffect(() => {
    localStorage.setItem('TVP_CURRENT_USER', JSON.stringify(user));
    const allUsers = JSON.parse(localStorage.getItem('TVP_USERS') || '[]');
    const updatedUsers = allUsers.map((u: any) => u.email === user.email ? user : u);
    localStorage.setItem('TVP_USERS', JSON.stringify(updatedUsers));
  }, [user]);

  useEffect(() => localStorage.setItem('TVP_JOURNAL', JSON.stringify(journalEntries)), [journalEntries]);
  useEffect(() => localStorage.setItem('TVP_SIGNALS', JSON.stringify(signals)), [signals]);

  // License Key Logic
  useEffect(() => {
    const key = user.licenseKey.toLowerCase().trim();
    if (key.startsWith('pro-')) {
      setUser(p => ({ ...p, plan: PlanType.PRO, dailyLimit: 999999 }));
    } else if (key.startsWith('adv-')) {
      setUser(p => ({ ...p, plan: PlanType.ADVANCED, dailyLimit: 25 }));
    } else {
      setUser(p => ({ ...p, plan: PlanType.FREE, dailyLimit: 2 }));
    }
  }, [user.licenseKey]);

  useEffect(() => {
    if (activeTab === 'news' && news.length === 0) {
      loadNews();
    }
  }, [activeTab]);

  const signalStats = useMemo(() => {
    const total = signals.length;
    const wins = signals.filter(s => s.status.includes('TP')).length;
    return { total, wins, winRate: total > 0 ? (wins / total) * 100 : 0 };
  }, [signals]);

  const journalStats = useMemo(() => {
    const total = journalEntries.length;
    const totalPnL = journalEntries.reduce((sum, e) => sum + e.pnl, 0);
    return { total, totalPnL };
  }, [journalEntries]);

  // Canvas Logic for display
  useEffect(() => {
    if (!selectedImage || !canvasRef.current || !containerRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.src = selectedImage;
    img.onload = () => {
      const canvas = canvasRef.current!;
      const container = containerRef.current!;
      const ratio = img.width / img.height;
      canvas.width = container.clientWidth;
      canvas.height = container.clientWidth / ratio;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Draw lines for Signal visualization
      drawings.forEach(draw => {
        ctx.beginPath();
        ctx.strokeStyle = draw.color;
        ctx.setLineDash(draw.dash || []);
        ctx.lineWidth = 2;
        ctx.moveTo(0, draw.y);
        ctx.lineTo(canvas.width, draw.y);
        ctx.stroke();
        
        ctx.fillStyle = draw.color;
        ctx.font = '10px Inter';
        ctx.fillText(draw.label, 10, draw.y - 5);
      });
    };
  }, [selectedImage, drawings]);

  const loadNews = async () => {
    setIsLoadingNews(true);
    try {
      const articles = await fetchMarketNews();
      setNews(articles);
    } catch (error) {
      console.error("Failed to load market news:", error);
    } finally {
      setIsLoadingNews(false);
    }
  };

  const runAnalysis = async () => {
    if (!selectedImage || !canvasRef.current) return;
    if (user.plan === PlanType.FREE && user.totalSignalsUsed >= 2) {
      alert("FREE LIFETIME LIMIT REACHED. Upgrade to access further analysis.");
      setActiveTab('settings');
      return;
    }
    setIsAnalyzing(true);
    try {
      const base64 = canvasRef.current.toDataURL('image/jpeg', 0.8).split(',')[1];
      const res = await analyzeChart(base64, user.balance, user.riskPercentage);
      
      const newSignal: Signal = {
        id: Math.random().toString(36).substr(2, 9),
        pair: res.detectedPair,
        timeframe: res.detectedTimeframe,
        type: res.type,
        entry: res.entry,
        tp1: res.tp1,
        tp2: res.tp2,
        tp3: res.tp3,
        sl: res.sl,
        lotSize: res.lotSize,
        strategy: res.strategy,
        rationale: res.rationale,
        timestamp: new Date().toISOString(),
        status: 'OPEN'
      };

      setSignals(prev => [newSignal, ...prev]);
      setUser(prev => ({ ...prev, totalSignalsUsed: prev.totalSignalsUsed + 1 }));
      
      // Sync TradingView symbol and timeframe
      // Clean pair for TradingView (remove slashes, handle common indices)
      let cleanSymbol = res.detectedPair.replace(/[\/\-]/g, "").toUpperCase();
      if (cleanSymbol.includes("NAS100")) cleanSymbol = "NAS100USD";
      if (cleanSymbol.includes("US30")) cleanSymbol = "US30USD";
      if (cleanSymbol.includes("GOLD") || cleanSymbol.includes("XAUUSD")) cleanSymbol = "XAUUSD";
      
      setCurrentSymbol(`OANDA:${cleanSymbol}`);
      setCurrentTF(res.detectedTimeframe.replace(/[^\d]/g, "") || "15");
      
      // Visualize signal on the uploaded chart
      const rect = canvasRef.current.getBoundingClientRect();
      const h = rect.height;
      // Rough mapping for visuals (mock placement)
      setDrawings([
        { label: `ENTRY: ${res.entry}`, y: h * 0.5, color: '#3b82f6' },
        { label: `TP1: ${res.tp1}`, y: res.type === 'BUY' ? h * 0.4 : h * 0.6, color: '#10b981' },
        { label: `TP2: ${res.tp2}`, y: res.type === 'BUY' ? h * 0.3 : h * 0.7, color: '#10b981', dash: [5, 5] },
        { label: `SL: ${res.sl}`, y: res.type === 'BUY' ? h * 0.6 : h * 0.4, color: '#ef4444' }
      ]);

    } catch (err) { alert("Institutional analysis error. Please verify your connection."); }
    finally { setIsAnalyzing(false); }
  };

  const isLocked = (tab: string) => {
    if (user.plan === PlanType.FREE && ['history', 'journal', 'news'].includes(tab)) return true;
    return false;
  };

  const SidebarItem = ({ id, icon, label }: { id: typeof activeTab, icon: React.ReactNode, label: string }) => (
    <div className="relative">
      <button 
        onClick={() => !isLocked(id) ? setActiveTab(id) : null}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === id ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'} ${isLocked(id) ? 'opacity-40 cursor-not-allowed' : ''}`}
      >
        {icon} <span className="font-medium">{label}</span>
        {isLocked(id) && <Lock size={12} className="ml-auto text-slate-500" />}
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#020617] text-slate-200">
      {/* Sidebar */}
      <aside className="w-72 glass border-r border-white/5 flex flex-col p-6 fixed h-full z-50">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-xl shadow-blue-500/20">V</div>
          <span className="font-bold text-xl tracking-tighter uppercase">Vision<span className="text-blue-500">Pro</span></span>
        </div>
        <nav className="flex-grow space-y-1.5">
          <SidebarItem id="overview" icon={<LayoutDashboard size={20} />} label="Overview" />
          <SidebarItem id="analyze" icon={<BarChart3 size={20} />} label="Analyze Charts" />
          <SidebarItem id="history" icon={<History size={20} />} label="Signal History" />
          <SidebarItem id="journal" icon={<BookOpen size={20} />} label="Trading Journey" />
          <SidebarItem id="news" icon={<Globe size={20} />} label="Market Intel" />
          <SidebarItem id="settings" icon={<Settings size={20} />} label="Settings" />
        </nav>
        <div className="mt-auto space-y-4">
          <div className="p-4 bg-blue-500/5 rounded-2xl border border-white/5">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-black uppercase text-blue-500">{user.plan}</span>
              {user.plan === PlanType.FREE ? <Lock size={10} className="text-slate-500" /> : <Crown size={10} className="text-blue-500" />}
            </div>
            <div className="text-xs font-bold text-slate-300">
              {user.totalSignalsUsed}/{user.dailyLimit} 
              <span className="text-slate-500 ml-1">LIFETIME</span>
            </div>
          </div>
          <button onClick={() => { localStorage.removeItem('TVP_CURRENT_USER'); window.location.href = '#/'; }} className="w-full flex items-center gap-3 px-4 py-3 text-rose-400 hover:bg-rose-400/5 rounded-xl transition-all font-semibold">
            <LogOut size={20} /> Terminate Session
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="ml-72 flex-grow p-10 max-w-7xl mx-auto w-full">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass p-8 rounded-3xl border-white/5">
                <div className="text-[10px] text-slate-500 font-black uppercase mb-4 tracking-widest">Operator Equity</div>
                <div className="text-4xl font-bold font-mono tracking-tighter text-emerald-400">${(user.balance + journalStats.totalPnL).toLocaleString()}</div>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400">P/L: <span className={journalStats.totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}>${journalStats.totalPnL.toLocaleString()}</span></div>
              </div>
              <div className="glass p-8 rounded-3xl border-white/5">
                <div className="text-[10px] text-slate-500 font-black uppercase mb-4 tracking-widest">Neural Precision</div>
                <div className="text-4xl font-bold text-blue-400">{signalStats.winRate.toFixed(1)}%</div>
                <div className="mt-4 text-xs font-medium text-slate-400">Accuracy across {signalStats.total} scans</div>
              </div>
              <div className="glass p-8 rounded-3xl border-white/5">
                <div className="text-[10px] text-slate-500 font-black uppercase mb-4 tracking-widest">Protocol Status</div>
                <div className="text-xl font-bold flex items-center gap-2 text-blue-500"><RefreshCw size={20} className="animate-spin" /> ACTIVE & SCANNING</div>
                <div className="mt-4 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[85%] animate-pulse" />
                </div>
              </div>
            </div>
            
            <div className="glass p-10 rounded-[3rem] border-white/5">
              <h3 className="text-xl font-bold mb-8 uppercase tracking-tighter flex items-center gap-3 text-slate-100">
                <Target size={22} className="text-blue-500" /> Recent Market Extractions
              </h3>
              <div className="space-y-4">
                {signals.slice(0, 5).map(s => (
                  <div key={s.id} className="p-5 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center group hover:bg-white/10 transition-all cursor-default">
                    <div className="flex items-center gap-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg ${s.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>{s.type}</div>
                      <div>
                        <div className="font-black text-lg tracking-tight">{s.pair} <span className="text-xs text-slate-500 font-mono ml-2 uppercase">{s.timeframe}</span></div>
                        <div className="text-[10px] text-blue-400 font-black uppercase tracking-widest">{s.strategy}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold font-mono text-slate-300">ENTRY: {s.entry}</div>
                      <div className="text-[10px] text-slate-600 font-mono mt-1">{new Date(s.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
                {signals.length === 0 && <div className="py-20 text-center text-slate-600 uppercase font-black tracking-widest text-xs">Waiting for first scan...</div>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analyze' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="glass p-8 rounded-[3rem] border-white/5">
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Live Chart Section */}
                <div className="flex-grow space-y-4">
                  <div className="h-[550px] glass rounded-[2.5rem] border-white/10 relative overflow-hidden">
                    <iframe 
                      title="TradingView" 
                      className="w-full h-full grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-1000" 
                      src={`https://s.tradingview.com/widgetembed/?symbol=${currentSymbol}&interval=${currentTF}&theme=dark`} 
                    />
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#020617] via-transparent" />
                  </div>
                  
                  <div className="flex justify-between items-center bg-white/5 p-5 rounded-[2rem] border border-white/5">
                    <div className="flex items-center gap-3 px-6 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full">
                      <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase text-blue-400 tracking-[0.2em]">{currentSymbol} • TF: {currentTF}M</span>
                    </div>
                    <div className="flex gap-3">
                      <input 
                        type="file" 
                        id="chart-upload" 
                        className="hidden" 
                        onChange={(e) => { 
                          const file = e.target.files?.[0]; 
                          if (file) { 
                            const reader = new FileReader(); 
                            reader.onload = () => { setSelectedImage(reader.result as string); setDrawings([]); }; 
                            reader.readAsDataURL(file); 
                          } 
                        }} 
                      />
                      <label htmlFor="chart-upload" className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl cursor-pointer text-sm font-black uppercase tracking-tighter flex items-center gap-3 transition-all">
                        <Upload size={18} /> Upload Viewport
                      </label>
                    </div>
                  </div>
                </div>

                {/* AI Analyzer Panel */}
                <div className="w-full lg:w-96 flex flex-col">
                  <div className="glass p-8 rounded-[2.5rem] border-white/5 flex-grow flex flex-col h-full">
                    <h3 className="text-lg font-black mb-8 uppercase tracking-tighter text-blue-400 flex items-center gap-3"><ShieldAlert size={20} /> Extraction Mode</h3>
                    
                    {selectedImage ? (
                      <div className="flex flex-col flex-grow space-y-6">
                        <div ref={containerRef} className="relative flex-grow bg-slate-950 rounded-3xl overflow-hidden border border-white/10">
                          <canvas ref={canvasRef} className="w-full h-full" />
                        </div>
                        
                        <button 
                          onClick={runAnalysis} 
                          disabled={isAnalyzing} 
                          className="w-full py-6 bg-blue-600 hover:bg-blue-500 rounded-[2rem] font-black text-lg uppercase tracking-widest flex items-center justify-center gap-4 transition-all shadow-2xl shadow-blue-500/30 disabled:opacity-50"
                        >
                          {isAnalyzing ? <RefreshCw className="animate-spin" size={24} /> : <Zap size={24} />} 
                          {isAnalyzing ? 'SYNCHRONIZING...' : 'START ANALYSIS'}
                        </button>
                      </div>
                    ) : (
                      <div className="flex-grow flex flex-col items-center justify-center text-center p-12 text-slate-700 border-2 border-dashed border-white/10 rounded-3xl">
                        <Camera size={64} className="mb-6 opacity-10" />
                        <p className="text-sm font-black uppercase tracking-widest leading-loose">Provide market evidence.<br/>AI auto-detects Pair & Timeframe.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Extraction Results */}
              {signals.length > 0 && (
                <div className="mt-10 p-10 glass border border-white/10 rounded-[3.5rem] animate-in slide-in-from-bottom-8 duration-700">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-8 space-y-10">
                      <div className="flex flex-wrap items-center gap-6">
                        <div className={`px-8 py-3 rounded-2xl font-black text-2xl tracking-tighter border-2 ${signals[0].type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'}`}>
                          {signals[0].type} {signals[0].pair}
                        </div>
                        <div className="px-5 py-2 bg-blue-500/10 text-blue-400 rounded-xl font-black uppercase text-xs tracking-[0.2em] border border-blue-500/20">
                          Strategy: {signals[0].strategy}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="p-6 bg-slate-950/50 rounded-2xl border border-white/5">
                          <div className="text-[10px] text-slate-500 font-black uppercase mb-1 tracking-widest">Entry</div>
                          <div className="text-2xl font-black font-mono text-blue-400">{signals[0].entry}</div>
                        </div>
                        <div className="p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                          <div className="text-[10px] text-emerald-500/50 font-black uppercase mb-1 tracking-widest">TP 1</div>
                          <div className="text-2xl font-black font-mono text-emerald-400">{signals[0].tp1}</div>
                        </div>
                        <div className="p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 relative overflow-hidden">
                          <div className="text-[10px] text-emerald-500/50 font-black uppercase mb-1 tracking-widest">TP 2</div>
                          <div className="text-2xl font-black font-mono text-emerald-400">
                            {user.plan === PlanType.FREE ? '••••••' : signals[0].tp2}
                          </div>
                          {user.plan === PlanType.FREE && <Lock className="absolute top-3 right-3 text-slate-600" size={12} />}
                        </div>
                        <div className="p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 relative overflow-hidden">
                          <div className="text-[10px] text-emerald-500/50 font-black uppercase mb-1 tracking-widest">TP 3</div>
                          <div className="text-2xl font-black font-mono text-emerald-400">
                            {user.plan === PlanType.FREE ? '••••••' : signals[0].tp3}
                          </div>
                          {user.plan === PlanType.FREE && <Lock className="absolute top-3 right-3 text-slate-600" size={12} />}
                        </div>
                        <div className="p-6 bg-rose-500/5 rounded-2xl border border-rose-500/10">
                          <div className="text-[10px] text-rose-500/50 font-black uppercase mb-1 tracking-widest">SL</div>
                          <div className="text-2xl font-black font-mono text-rose-400">{signals[0].sl}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="lg:col-span-4 space-y-6">
                      <div className="p-8 bg-blue-600/5 border border-blue-500/10 rounded-[2.5rem]">
                        <div className="text-[10px] text-blue-400 font-black uppercase mb-4 tracking-[0.3em]">Institutional Rationale</div>
                        <p className="text-sm font-medium italic text-slate-400 leading-relaxed">"{signals[0].rationale}"</p>
                      </div>
                      <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-slate-500 font-black uppercase mb-1 tracking-widest">Position Size</div>
                          <div className="text-2xl font-black text-blue-400">{signals[0].lotSize}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-600 font-black uppercase mb-1">Risk per trade</div>
                          <div className="text-xs font-bold text-slate-400">{user.riskPercentage}% Equity</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-black uppercase tracking-tighter">Extraction Vault</h2>
              <div className="px-6 py-2 glass rounded-full text-xs font-bold text-slate-500">
                {signals.length} PROTOCOL RECORDS
              </div>
            </div>
            <div className="glass rounded-[3rem] border-white/5 overflow-hidden shadow-2xl">
              <table className="w-full text-left text-sm">
                <thead className="text-[10px] text-slate-500 font-black uppercase tracking-widest border-b border-white/5">
                  <tr>
                    <th className="p-8">Symbol</th>
                    <th className="p-8">Timeframe</th>
                    <th className="p-8">Type</th>
                    <th className="p-8">Entry</th>
                    <th className="p-8">Status</th>
                    <th className="p-8">Archive Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {signals.map(s => (
                    <tr key={s.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-8 font-black text-lg">{s.pair}</td>
                      <td className="p-8 text-slate-500 font-mono text-xs">{s.timeframe}</td>
                      <td className="p-8">
                        <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black tracking-widest ${s.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>{s.type}</span>
                      </td>
                      <td className="p-8 font-mono font-bold">{s.entry}</td>
                      <td className="p-8">
                        <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-[10px] font-black uppercase">LIVE</span>
                      </td>
                      <td className="p-8 text-slate-600 font-mono text-xs">{new Date(s.timestamp).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {signals.length === 0 && <div className="py-32 text-center text-slate-700 uppercase font-black tracking-[0.3em] text-[10px]">Vault Empty</div>}
            </div>
          </div>
        )}

        {activeTab === 'journal' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center bg-white/5 p-10 rounded-[3rem] border border-white/5">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter">Trading Journey</h2>
                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mt-1">Operational performance tracking.</p>
              </div>
              <button 
                onClick={() => { setEditingEntry(null); setIsJournalModalOpen(true); }}
                className="px-10 py-5 bg-blue-600 hover:bg-blue-500 rounded-[2rem] font-black text-sm uppercase tracking-widest transition-all shadow-xl shadow-blue-500/30 flex items-center gap-3"
              >
                <Plus size={22} /> Log Operation
              </button>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {journalEntries.map(e => (
                <div key={e.id} className="glass p-8 rounded-[3rem] border-white/5 flex flex-col md:flex-row justify-between gap-8 group hover:border-blue-500/40 transition-all shadow-xl">
                  <div className="flex gap-8">
                    <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center font-black text-3xl ${e.result === 'WIN' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                      {e.result === 'WIN' ? 'W' : e.result === 'LOSS' ? 'L' : 'B'}
                    </div>
                    <div>
                      <div className="flex items-center gap-4 mb-3">
                        <h4 className="text-2xl font-black tracking-tighter">{e.pair}</h4>
                        <span className={`text-[10px] font-black px-3 py-1 rounded-lg border ${e.type === 'BUY' ? 'border-emerald-500/30 text-emerald-400' : 'border-rose-500/30 text-rose-400'}`}>{e.type}</span>
                        <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">{e.assetClass}</span>
                      </div>
                      <p className="text-sm text-slate-400 italic leading-relaxed max-w-2xl font-medium">"{e.note}"</p>
                    </div>
                  </div>
                  <div className="flex flex-row md:flex-col justify-between items-end gap-4">
                    <div className={`text-3xl font-mono font-bold tracking-tighter ${e.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {e.pnl >= 0 ? '+' : ''}${e.pnl.toLocaleString()}
                    </div>
                    <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => { setEditingEntry(e); setNewEntry(e); setIsJournalModalOpen(true); }} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-500 hover:text-white transition-all"><Edit3 size={18} /></button>
                      <button onClick={() => { if(confirm("Purge record?")) setJournalEntries(p => p.filter(x => x.id !== e.id)); }} className="p-3 bg-white/5 hover:bg-rose-500/10 rounded-xl text-slate-500 hover:text-rose-400 transition-all"><Trash2 size={18} /></button>
                    </div>
                  </div>
                </div>
              ))}
              {journalEntries.length === 0 && <div className="py-40 text-center text-slate-700 uppercase font-black tracking-[0.3em] text-[10px]">The journey begins with the first trade.</div>}
            </div>
          </div>
        )}

        {activeTab === 'news' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center bg-white/5 p-10 rounded-[3rem] border border-white/5">
              <h2 className="text-3xl font-black uppercase tracking-tighter">Market Intelligence</h2>
              <button 
                onClick={loadNews} 
                disabled={isLoadingNews} 
                className="p-4 glass hover:bg-white/10 rounded-2xl transition-all"
              >
                <RefreshCw className={isLoadingNews ? 'animate-spin' : ''} size={24} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {news.map((n, i) => (
                <a key={i} href={n.url} target="_blank" rel="noopener noreferrer" className="glass p-10 rounded-[3.5rem] border-white/5 hover:border-blue-500/40 transition-all flex flex-col group shadow-2xl">
                  <div className="flex justify-between items-start mb-6">
                    <div className="px-4 py-1 bg-blue-600/10 text-blue-400 rounded-lg text-[10px] font-black uppercase tracking-widest">{n.time}</div>
                    <ArrowUpRight className="text-slate-700 group-hover:text-blue-400 transition-colors" size={24} />
                  </div>
                  <h3 className="text-2xl font-black mb-6 tracking-tight group-hover:text-blue-400 transition-colors">{n.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed font-medium flex-grow">{n.summary}</p>
                  <div className="mt-8 pt-6 border-t border-white/5 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                    Source: Neural Network Search
                  </div>
                </a>
              ))}
              {news.length === 0 && !isLoadingNews && <div className="col-span-full py-40 text-center text-slate-700 uppercase font-black tracking-[0.3em] text-[10px]">Scanning global feeds...</div>}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-10 animate-in fade-in duration-500">
            <div className="glass p-12 rounded-[4rem] border-white/5 shadow-2xl">
              <h3 className="text-3xl font-black mb-12 flex items-center gap-5 tracking-tighter uppercase">
                <Settings className="text-blue-500" size={32} /> Operator Profile
              </h3>
              <div className="space-y-10">
                <div className="grid grid-cols-2 gap-10">
                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Operator Handle</label>
                    <input type="text" value={user.name} onChange={(e) => setUser(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 focus:border-blue-500 transition-all outline-none font-bold text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Capital ($)</label>
                    <input type="number" value={user.balance} onChange={(e) => setUser(p => ({ ...p, balance: Number(e.target.value) }))} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 focus:border-blue-500 transition-all outline-none font-mono font-bold text-emerald-400" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-10">
                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">Risk Exposure (%)</label>
                    <input type="number" value={user.riskPercentage} onChange={(e) => setUser(p => ({ ...p, riskPercentage: Number(e.target.value) }))} className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 focus:border-blue-500 transition-all outline-none font-mono font-bold text-blue-400" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4">License Protocol Key</label>
                    <input 
                      type="text" 
                      value={user.licenseKey} 
                      onChange={(e) => setUser(p => ({ ...p, licenseKey: e.target.value }))} 
                      placeholder="pro-XXXXXXXXXX or adv-XXXXXXXXXX" 
                      className="w-full bg-slate-950 border border-white/10 rounded-2xl px-6 py-5 focus:border-blue-500 transition-all outline-none font-mono text-blue-400 uppercase placeholder:text-slate-800" 
                    />
                  </div>
                </div>
                
                <div className="p-10 bg-blue-600/5 border border-blue-500/10 rounded-[3rem] flex flex-col sm:flex-row items-center justify-between gap-8">
                  <div className="text-center sm:text-left">
                    <div className="font-black text-xl tracking-tighter text-slate-100 uppercase mb-1">Upgrade Capabilities</div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-loose">Acquire Advanced or Pro licenses via command direct.</div>
                  </div>
                  <a 
                    href={`https://t.me/${TELEGRAM_USERNAME}?text=Protocol%20Access%20Request:%20Plan%20Upgrade`} 
                    className="px-10 py-5 bg-blue-600 hover:bg-blue-500 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-blue-500/30 whitespace-nowrap"
                  >
                    UPGRADE NOW
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Journal Modal */}
      {isJournalModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/85 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="glass w-full max-w-3xl rounded-[4rem] p-16 relative shadow-[0_0_100px_rgba(37,99,235,0.15)] border-white/10">
            <h3 className="text-4xl font-black tracking-tighter uppercase mb-12">{editingEntry ? 'Refine Entry' : 'Log Operation'}</h3>
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                 <select 
                  value={newEntry.assetClass} 
                  onChange={(e) => setNewEntry({...newEntry, assetClass: e.target.value as any, pair: ASSET_PAIRS[e.target.value as keyof typeof ASSET_PAIRS][0]})} 
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-8 py-5 outline-none font-black text-xs uppercase tracking-widest"
                >
                  <option value="FOREX">FOREX</option>
                  <option value="CRYPTO">CRYPTO</option>
                  <option value="INDICES">INDICES</option>
                </select>
                <select 
                  value={newEntry.pair} 
                  onChange={(e) => setNewEntry({...newEntry, pair: e.target.value})} 
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-8 py-5 outline-none font-black text-xs uppercase tracking-widest"
                >
                   {ASSET_PAIRS[newEntry.assetClass as keyof typeof ASSET_PAIRS].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <div className="flex bg-slate-950 rounded-2xl p-1.5 border border-white/10">
                  <button onClick={() => setNewEntry({...newEntry, type: 'BUY'})} className={`flex-1 py-4 rounded-xl text-[10px] font-black transition-all tracking-widest uppercase ${newEntry.type === 'BUY' ? 'bg-emerald-500 text-white' : 'text-slate-600'}`}>BUY</button>
                  <button onClick={() => setNewEntry({...newEntry, type: 'SELL'})} className={`flex-1 py-4 rounded-xl text-[10px] font-black transition-all tracking-widest uppercase ${newEntry.type === 'SELL' ? 'bg-rose-500 text-white' : 'text-slate-600'}`}>SELL</button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <select 
                  value={newEntry.result} 
                  onChange={(e) => setNewEntry({...newEntry, result: e.target.value as any})} 
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-8 py-5 outline-none font-black text-xs uppercase tracking-widest"
                >
                  <option value="WIN">WIN</option>
                  <option value="LOSS">LOSS</option>
                  <option value="BREAK-EVEN">B.E.</option>
                </select>
                <input 
                  type="number" 
                  value={newEntry.pnl} 
                  onChange={(e) => setNewEntry({...newEntry, pnl: Number(e.target.value)})} 
                  placeholder="P/L Amount ($)" 
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-8 py-5 outline-none font-mono font-bold text-slate-100" 
                />
              </div>
              <textarea 
                value={newEntry.note} 
                onChange={(e) => setNewEntry({...newEntry, note: e.target.value})} 
                placeholder="INTEL: What market triggers were observed?" 
                rows={5} 
                className="w-full bg-slate-950 border border-white/10 rounded-[2.5rem] px-8 py-6 outline-none focus:border-blue-500 resize-none italic text-sm text-slate-300 leading-relaxed" 
              />
              <button 
                onClick={() => { 
                  if (editingEntry) { 
                    setJournalEntries(prev => prev.map(e => e.id === editingEntry.id ? { ...editingEntry, ...newEntry } as JournalEntry : e)); 
                  } else { 
                    const entry: JournalEntry = { 
                      id: Math.random().toString(36).substr(2, 9), 
                      pair: newEntry.pair!, 
                      assetClass: newEntry.assetClass!, 
                      type: newEntry.type as any, 
                      result: newEntry.result as any, 
                      pnl: Number(newEntry.pnl), 
                      note: newEntry.note || '', 
                      timestamp: new Date().toISOString() 
                    }; 
                    setJournalEntries(prev => [entry, ...prev]); 
                  } 
                  setIsJournalModalOpen(false); 
                  setEditingEntry(null); 
                }} 
                className="w-full py-6 bg-blue-600 hover:bg-blue-500 rounded-[2.5rem] font-black text-xl uppercase tracking-widest flex items-center justify-center gap-5 transition-all shadow-2xl shadow-blue-500/40"
              >
                <Save size={28} /> SAVE PROTOCOL
              </button>
            </div>
            <button onClick={() => setIsJournalModalOpen(false)} className="absolute top-12 right-12 text-slate-600 hover:text-white transition-colors"><XCircle size={40} /></button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
