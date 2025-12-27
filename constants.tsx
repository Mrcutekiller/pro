
import { PlanType, Testimonial, Founder } from './types';

export const TELEGRAM_USERNAME = "TradeVisionPro_Admin";
export const TELEGRAM_GROUP = "https://t.me/tradevisionpro_official";
export const TELEGRAM_CHANNEL = "https://t.me/tradevisionpro_signals";

export const TESTIMONIALS: Testimonial[] = [
  { name: "Barakat Ahmed", rating: 4.8, comment: "The accuracy is insane. Best tool for my daily scalping.", avatar: "https://picsum.photos/seed/1/200" },
  { name: "Brooke Bennum", rating: 4.5, comment: "I upgraded to Advanced and the extra signals changed my portfolio.", avatar: "https://picsum.photos/seed/2/200" },
  { name: "Avenizer Kia", rating: 4.9, comment: "The chart analyzer saves me hours of manual markups.", avatar: "https://picsum.photos/seed/3/200" },
  { name: "Selam Abebe", rating: 4.7, comment: "Professional results with a very friendly UI. Love the dashboard.", avatar: "https://picsum.photos/seed/4/200" },
  { name: "Alqadir Mohammed", rating: 4.6, comment: "Trade Vision Pro is my go-to for crypto signals now.", avatar: "https://picsum.photos/seed/5/200" }
];

export const FOUNDERS: Founder[] = [
  { name: "Mercute Killer", role: "Chief Algorithm Architect", bio: "Leading the AI model development for high-frequency trading.", image: "https://picsum.photos/seed/merc/400" },
  { name: "Slash Killer", role: "Head of Strategy", bio: "Former Wall Street analyst specializing in risk mitigation.", image: "https://picsum.photos/seed/slash/400" },
  { name: "Zero", role: "Creative Lead & Visionary", bio: "Driving the user experience and overall ecosystem growth.", image: "https://picsum.photos/seed/zero/400" }
];

export const ASSET_PAIRS = {
  FOREX: ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "EUR/JPY"],
  CRYPTO: ["BTC/USDT", "ETH/USDT", "SOL/USDT", "BNB/USDT", "XRP/USDT"],
  INDICES: ["US30", "NAS100", "GER40", "XAU/USD (Gold)"]
};
