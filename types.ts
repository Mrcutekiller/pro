
export enum PlanType {
  FREE = 'FREE',
  ADVANCED = 'ADVANCED',
  PRO = 'PRO'
}

export interface Signal {
  id: string;
  pair: string;
  timeframe: string;
  type: 'BUY' | 'SELL';
  entry: number;
  tp1: number;
  tp2: number;
  tp3: number;
  sl: number;
  lotSize: string;
  strategy: string;
  rationale: string;
  timestamp: string;
  status: 'OPEN' | 'TP1' | 'TP2' | 'TP3' | 'SL' | 'CLOSED';
}

export interface JournalEntry {
  id: string;
  pair: string;
  assetClass: 'FOREX' | 'CRYPTO' | 'INDEX';
  type: 'BUY' | 'SELL';
  result: 'WIN' | 'LOSS' | 'BREAK-EVEN';
  pnl: number;
  note: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  email: string;
  password?: string; // Stored for mock auth
  plan: PlanType;
  totalSignalsUsed: number;
  dailySignalsUsed: number;
  dailyLimit: number;
  balance: number;
  riskPercentage: number;
  joinedAt: string;
  licenseKey: string;
}

export interface SavedMarkup {
  id: string;
  image: string;
  drawings: any[];
  timestamp: string;
  pair: string;
}

export interface NewsArticle {
  title: string;
  summary: string;
  url: string;
  time: string;
}

export interface Testimonial {
  name: string;
  rating: number;
  comment: string;
  avatar: string;
}

export interface Founder {
  name: string;
  role: string;
  bio: string;
  image: string;
}
