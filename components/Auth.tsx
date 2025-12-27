
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, ShieldAlert, AlertCircle } from 'lucide-react';
import { PlanType, UserProfile } from '../types';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const allUsers: UserProfile[] = JSON.parse(localStorage.getItem('TVP_USERS') || '[]');

    if (isLogin) {
      const user = allUsers.find(u => u.email === email && u.password === password);
      if (user) {
        localStorage.setItem('TVP_CURRENT_USER', JSON.stringify(user));
        navigate('/dashboard');
      } else {
        setError("Account not found. Please create an account first.");
      }
    } else {
      const exists = allUsers.some(u => u.email === email);
      if (exists) {
        setError("Email already registered. Try logging in.");
        return;
      }
      
      const newUser: UserProfile = {
        name,
        email,
        password, // Mock storage
        plan: PlanType.FREE,
        totalSignalsUsed: 0,
        dailySignalsUsed: 0,
        dailyLimit: 2,
        balance: 1000,
        riskPercentage: 1,
        joinedAt: new Date().toISOString(),
        licenseKey: ''
      };
      
      localStorage.setItem('TVP_USERS', JSON.stringify([...allUsers, newUser]));
      localStorage.setItem('TVP_CURRENT_USER', JSON.stringify(newUser));
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] px-6">
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.08),transparent_50%)]"></div>
      
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-[2rem] shadow-2xl shadow-blue-500/20 mb-8 font-bold text-4xl transform -rotate-12">V</div>
          <h2 className="text-4xl font-black mb-2 tracking-tighter">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="text-slate-500 font-medium">Access the Vision Neural Network.</p>
        </div>

        <div className="glass p-10 rounded-[3rem] border-white/5 shadow-2xl relative overflow-hidden">
          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 text-sm font-bold">
              <AlertCircle size={18} /> {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Identity</label>
                <div className="relative">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input value={name} onChange={e => setName(e.target.value)} type="text" required placeholder="Abebe Bikila" className="w-full bg-slate-950 border border-white/10 rounded-2xl pl-14 pr-6 py-4 focus:outline-none focus:border-blue-500 transition-all font-bold" />
                </div>
              </div>
            )}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Secure Channel (Email)</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder="trader@vision.pro" className="w-full bg-slate-950 border border-white/10 rounded-2xl pl-14 pr-6 py-4 focus:outline-none focus:border-blue-500 transition-all font-bold" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Access Credentials (Pass)</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input value={password} onChange={e => setPassword(e.target.value)} type="password" required placeholder="••••••••" className="w-full bg-slate-950 border border-white/10 rounded-2xl pl-14 pr-6 py-4 focus:outline-none focus:border-blue-500 transition-all font-bold" />
              </div>
            </div>
            
            <button type="submit" className="w-full py-5 bg-blue-600 hover:bg-blue-500 rounded-2xl font-black text-lg tracking-tight transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3">
              {isLogin ? 'Initiate Session' : 'Create Credentials'} <ArrowRight size={22} />
            </button>
          </form>

          <div className="mt-8 text-center text-sm">
            <span className="text-slate-500 font-medium">{isLogin ? "No active credentials?" : "Already a member?"}</span>
            <button onClick={() => setIsLogin(!isLogin)} className="ml-2 text-blue-400 font-bold hover:underline">
              {isLogin ? 'Join Neural Net' : 'Access Center'}
            </button>
          </div>
        </div>

        <div className="mt-12 p-6 bg-amber-500/5 rounded-[2rem] border border-amber-500/10 flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0"><ShieldAlert size={28} /></div>
          <p className="text-xs text-amber-500/60 leading-relaxed italic font-medium">
            "Institutional risk warning: Neural network suggestions are for informational purposes only. Manage your liquidity with extreme caution."
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
