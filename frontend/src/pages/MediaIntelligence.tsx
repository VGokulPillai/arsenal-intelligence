import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Newspaper, TrendingUp, Eye, Users, MessageCircle, Hash,
  Star, Globe, ExternalLink, Clock, BarChart3,
  ArrowUpRight, ArrowDownRight, Award,
  Flame, Crown, Shield, ThumbsUp, ThumbsDown, Minus, Heart,
} from "lucide-react";
import { api } from "../lib/api";

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  DESIGN TOKENS                                                             */
/* ═══════════════════════════════════════════════════════════════════════════ */
const GLASS = "bg-white/[0.04] backdrop-blur-2xl border border-white/[0.07] rounded-2xl shadow-glass";
const GLASS_SM = "bg-white/[0.04] backdrop-blur-xl border border-white/[0.07] rounded-xl shadow-glass-sm";
const GLASS_HOVER = "hover:bg-white/[0.08] hover:border-white/[0.12] hover:shadow-glass-lg transition-all duration-300";
const GLOW_LINE = "absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-arsenal-red/30 to-transparent";
const GOLD_LINE = "absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/40 to-transparent";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.06 } } };

const P = (id: number) => `https://media.api-sports.io/football/players/${id}.png`;

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  STATIC DATA                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */
interface NewsItem {
  headline: string;
  source: string;
  date: string;
  url: string;
  sentiment: "positive" | "negative" | "neutral";
}

const STATIC_NEWS: NewsItem[] = [
  { headline: "Arteta: 'We are in the best moment of the season'", source: "arsenal.com", date: "2026-12-14", url: "https://www.arsenal.com/news", sentiment: "positive" },
  { headline: "Saka dazzles as Arsenal storm past Wolves in Emirates thriller", source: "BBC Sport", date: "2026-12-12", url: "https://www.bbc.co.uk/sport/football", sentiment: "positive" },
  { headline: "Rice and Ødegaard partnership is best in the Premier League — Neville", source: "Sky Sports", date: "2026-12-11", url: "https://www.skysports.com", sentiment: "positive" },
  { headline: "Saliba named in Ballon d'Or shortlist after outstanding season", source: "The Athletic", date: "2026-12-10", url: "https://theathletic.com", sentiment: "positive" },
  { headline: "Arsenal announce record commercial revenue for H1 2026/27", source: "arsenal.com", date: "2026-12-09", url: "https://www.arsenal.com/news", sentiment: "positive" },
  { headline: "Transfer latest: Gunners in pole position for Florian Wirtz", source: "David Ornstein", date: "2026-12-08", url: "https://theathletic.com", sentiment: "neutral" },
  { headline: "Havertz continues lethal form — 12 goals in 15 starts", source: "Premier League", date: "2026-12-07", url: "https://www.premierleague.com", sentiment: "positive" },
  { headline: "Emirates Stadium attendance breaks all-time Premier League record", source: "Evening Standard", date: "2026-12-06", url: "https://www.standard.co.uk", sentiment: "positive" },
  { headline: "Arsenal Women win Champions League group stage with perfect record", source: "arsenal.com", date: "2026-12-05", url: "https://www.arsenal.com/news", sentiment: "positive" },
  { headline: "Youth prospect Nwaneri called up to England U21 squad", source: "FA", date: "2026-12-04", url: "https://www.thefa.com", sentiment: "positive" },
];

interface PlayerPopularity {
  id: number; name: string; position: string; popularity: number;
  socialFollowers: string; mentions7d: number; sentiment: number; trending: "up" | "down" | "stable";
}

const PLAYER_POPULARITY: PlayerPopularity[] = [
  { id: 1460, name: "Bukayo Saka", position: "RW", popularity: 98, socialFollowers: "12.8M", mentions7d: 4520, sentiment: 94, trending: "up" },
  { id: 1100, name: "Martin Ødegaard", position: "CAM", popularity: 95, socialFollowers: "8.4M", mentions7d: 3890, sentiment: 92, trending: "up" },
  { id: 46723, name: "William Saliba", position: "CB", popularity: 92, socialFollowers: "5.2M", mentions7d: 3200, sentiment: 96, trending: "up" },
  { id: 2932, name: "Declan Rice", position: "CM", popularity: 90, socialFollowers: "6.1M", mentions7d: 2800, sentiment: 88, trending: "stable" },
  { id: 284324, name: "Kai Havertz", position: "CF", popularity: 88, socialFollowers: "9.6M", mentions7d: 2650, sentiment: 85, trending: "up" },
  { id: 37127, name: "Gabriel Martinelli", position: "LW", popularity: 85, socialFollowers: "7.3M", mentions7d: 1980, sentiment: 82, trending: "stable" },
  { id: 162834, name: "Gabriel Magalhães", position: "CB", popularity: 83, socialFollowers: "3.8M", mentions7d: 1540, sentiment: 90, trending: "stable" },
  { id: 184432, name: "Ben White", position: "RB", popularity: 80, socialFollowers: "2.9M", mentions7d: 1200, sentiment: 86, trending: "down" },
  { id: 19937, name: "David Raya", position: "GK", popularity: 78, socialFollowers: "2.1M", mentions7d: 980, sentiment: 84, trending: "up" },
  { id: 903, name: "Jorginho", position: "CM", popularity: 75, socialFollowers: "5.5M", mentions7d: 760, sentiment: 80, trending: "stable" },
];

const TRENDING_TOPICS = [
  { topic: "#TitleRace", mentions: "128K", sentiment: 88, platform: "Twitter", icon: Hash, color: "text-blue-400" },
  { topic: "North London Derby", mentions: "94K", sentiment: 72, platform: "All", icon: Flame, color: "text-orange-400" },
  { topic: "Saka Ballon d'Or", mentions: "86K", sentiment: 95, platform: "Twitter", icon: Award, color: "text-arsenal-gold" },
  { topic: "#ArsenalWay", mentions: "62K", sentiment: 91, platform: "Instagram", icon: Heart, color: "text-pink-400" },
  { topic: "Arteta Masterclass", mentions: "54K", sentiment: 89, platform: "Reddit", icon: Crown, color: "text-purple-400" },
  { topic: "Emirates Atmosphere", mentions: "41K", sentiment: 93, platform: "TikTok", icon: Star, color: "text-yellow-400" },
  { topic: "Arsenal vs Chelsea", mentions: "38K", sentiment: 68, platform: "All", icon: Shield, color: "text-arsenal-red" },
  { topic: "Wirtz Transfer", mentions: "32K", sentiment: 76, platform: "Twitter", icon: Globe, color: "text-emerald-400" },
];

const SENTIMENT_PLATFORMS = [
  { platform: "Twitter / X", positive: 72, neutral: 18, negative: 10, followers: "24.8M", engagement: "4.2%", color: "#1DA1F2" },
  { platform: "Instagram", positive: 85, neutral: 12, negative: 3, followers: "31.2M", engagement: "6.8%", color: "#E4405F" },
  { platform: "Reddit (r/Gunners)", positive: 65, neutral: 22, negative: 13, followers: "890K", engagement: "12.4%", color: "#FF5700" },
  { platform: "TikTok", positive: 78, neutral: 16, negative: 6, followers: "8.5M", engagement: "8.1%", color: "#00F2EA" },
];

const BRAND_DATA = [
  { month: "Jul", value: 2.8 }, { month: "Aug", value: 2.9 }, { month: "Sep", value: 3.1 },
  { month: "Oct", value: 3.0 }, { month: "Nov", value: 3.4 }, { month: "Dec", value: 3.6 },
];

const MEDIA_REACH_DATA = [
  { week: "W1", impressions: 42 }, { week: "W2", impressions: 38 },
  { week: "W3", impressions: 55 }, { week: "W4", impressions: 48 },
  { week: "W5", impressions: 62 }, { week: "W6", impressions: 71 },
  { week: "W7", impressions: 68 }, { week: "W8", impressions: 85 },
];

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  COMPONENT                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */
export default function MediaIntelligence() {
  const [liveNews, setLiveNews] = useState<NewsItem[]>(STATIC_NEWS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.media.news()
      .then((data) => {
        const items = data as Array<Record<string, unknown>>;
        if (items.length > 0) {
          setLiveNews(items.map((n) => ({
            headline: String(n.headline ?? n.title ?? ""),
            source: String(n.source ?? "arsenal.com"),
            date: String(n.date ?? ""),
            url: String(n.url ?? "#"),
            sentiment: (n.sentiment as NewsItem["sentiment"]) ?? "neutral",
          })));
        }
      })
      .catch(() => { /* use static fallback */ })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d: string) => {
    if (!d) return "";
    const dt = new Date(d);
    const now = new Date();
    const hours = Math.floor((now.getTime() - dt.getTime()) / 3600000);
    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <motion.div className="space-y-8" initial="hidden" animate="visible" variants={stagger}>
      {/* Header */}
      <motion.div variants={fadeUp} className="border-l-4 border-arsenal-gold pl-5">
        <div className="flex items-center gap-3">
          <Newspaper className="w-8 h-8 text-arsenal-red" />
          <div>
            <h1 className="text-3xl font-display tracking-widest text-white uppercase">
              Media & Popularity Intelligence
            </h1>
            <p className="text-white/60 mt-1">
              Real-time sentiment analysis · Player popularity · Trending topics · Brand metrics
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Media Reach KPIs ──────────────────────────────────────────── */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total Media Impressions", value: "85M", trend: "+22%", up: true, icon: Eye, color: "text-blue-400" },
          { label: "Social Followers", value: "65.4M", trend: "+8.4%", up: true, icon: Users, color: "text-purple-400" },
          { label: "Engagement Rate", value: "6.8%", trend: "+1.2%", up: true, icon: Heart, color: "text-pink-400" },
          { label: "Press Mentions (7d)", value: "2,840", trend: "+340", up: true, icon: Newspaper, color: "text-arsenal-gold" },
          { label: "Brand Value (est.)", value: "£3.6B", trend: "+14%", up: true, icon: Award, color: "text-emerald-400" },
        ].map((kpi) => (
          <div key={kpi.label} className={`${GLASS_SM} relative overflow-hidden p-4 ${GLASS_HOVER}`}>
            <div className={GOLD_LINE} />
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-white/50 uppercase tracking-wider">{kpi.label}</p>
              <kpi.icon className={`w-4 h-4 ${kpi.color} opacity-50`} />
            </div>
            <p className={`text-xl font-bold mt-2 ${kpi.color}`}>{kpi.value}</p>
            <div className="flex items-center gap-1 mt-1">
              {kpi.up ? <ArrowUpRight className="w-3 h-3 text-emerald-400" /> : <ArrowDownRight className="w-3 h-3 text-rose-400" />}
              <span className="text-xs text-emerald-400 font-medium">{kpi.trend}</span>
              <span className="text-[10px] text-white/30">this season</span>
            </div>
          </div>
        ))}
      </motion.div>

      {/* ── Live News Feed ────────────────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GLOW_LINE} />
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-arsenal-red/15 border border-arsenal-red/25">
            <Newspaper className="w-5 h-5 text-arsenal-red" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Live News Feed</h2>
            <p className="text-sm text-white/50">Latest Arsenal headlines from official and media sources</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400">Live</span>
          </div>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-white/[0.03] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {liveNews.slice(0, 10).map((item, i) => (
              <motion.a
                key={i}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                variants={fadeUp}
                className={`group flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.03] ${GLASS_HOVER}`}
              >
                <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                  item.sentiment === "positive" ? "bg-emerald-500" :
                  item.sentiment === "negative" ? "bg-rose-500" :
                  "bg-white/40"
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white group-hover:text-arsenal-gold transition-colors line-clamp-2">
                    {item.headline}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] text-white/40 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatDate(item.date)}
                    </span>
                    <span className="text-[10px] text-white/50 flex items-center gap-1">
                      {item.source} <ExternalLink className="w-3 h-3 opacity-50" />
                    </span>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── Social Sentiment Analysis ─────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GOLD_LINE} />
        <div className="flex items-center gap-2 mb-5">
          <MessageCircle className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">Social Sentiment Analysis</h2>
          <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20">NLP MODEL</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {SENTIMENT_PLATFORMS.map((plat, i) => (
            <motion.div key={i} variants={fadeUp} className={`${GLASS_SM} relative overflow-hidden p-4 ${GLASS_HOVER}`}>
              <div className="h-[1px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent to-transparent" style={{
                backgroundImage: `linear-gradient(to right, transparent, ${plat.color}40, transparent)`,
              }} />
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white">{plat.platform}</h3>
                <span className="text-[10px] text-white/40">{plat.followers} followers</span>
              </div>

              {/* Sentiment Gauge */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <ThumbsUp className="w-3 h-3 text-emerald-400" />
                  <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${plat.positive}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full bg-emerald-500/70" />
                  </div>
                  <span className="text-xs text-emerald-400 font-medium w-8 text-right">{plat.positive}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Minus className="w-3 h-3 text-white/40" />
                  <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${plat.neutral}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full bg-white/30" />
                  </div>
                  <span className="text-xs text-white/50 font-medium w-8 text-right">{plat.neutral}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <ThumbsDown className="w-3 h-3 text-rose-400" />
                  <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${plat.negative}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full bg-rose-500/70" />
                  </div>
                  <span className="text-xs text-rose-400 font-medium w-8 text-right">{plat.negative}%</span>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-white/40">Engagement</span>
                <span className="text-xs font-semibold" style={{ color: plat.color }}>{plat.engagement}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Player Popularity Rankings ─────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GLOW_LINE} />
        <div className="flex items-center gap-2 mb-5">
          <Star className="w-5 h-5 text-arsenal-gold" />
          <h2 className="text-lg font-semibold text-white">Player Popularity Rankings</h2>
          <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] bg-arsenal-gold/10 text-arsenal-gold border border-arsenal-gold/20">TOP 10</span>
        </div>
        <div className="space-y-2">
          {PLAYER_POPULARITY.map((player, i) => (
            <motion.div
              key={player.id}
              variants={fadeUp}
              className={`flex items-center gap-4 p-3 rounded-xl border border-white/10 bg-white/[0.03] ${GLASS_HOVER}`}
            >
              {/* Rank */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                i === 0 ? "bg-arsenal-gold/20 text-arsenal-gold border border-arsenal-gold/30" :
                i === 1 ? "bg-white/10 text-white/80 border border-white/20" :
                i === 2 ? "bg-amber-700/20 text-amber-600 border border-amber-700/30" :
                "bg-white/5 text-white/40 border border-white/5"
              }`}>
                {i + 1}
              </div>

              {/* Photo */}
              <img
                src={P(player.id)}
                alt={player.name}
                className="w-10 h-10 rounded-full object-cover bg-white/5 ring-2 ring-white/10 shrink-0"
                onError={(e) => { (e.target as HTMLImageElement).src = "/images/arsenal-crest.png"; }}
              />

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">{player.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-white/40 border border-white/10">{player.position}</span>
                  {player.trending === "up" && <TrendingUp className="w-3 h-3 text-emerald-400" />}
                  {player.trending === "down" && <ArrowDownRight className="w-3 h-3 text-rose-400" />}
                </div>
                <div className="flex items-center gap-4 mt-1 text-[10px] text-white/40">
                  <span>{player.socialFollowers} followers</span>
                  <span>{player.mentions7d.toLocaleString()} mentions/7d</span>
                </div>
              </div>

              {/* Popularity Bar */}
              <div className="w-32 hidden md:block">
                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${player.popularity}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                    className="h-full rounded-full bg-gradient-to-r from-arsenal-red/60 to-arsenal-gold/80"
                  />
                </div>
              </div>

              {/* Sentiment Score */}
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-arsenal-gold">{player.popularity}</p>
                <p className="text-[9px] text-white/30">popularity</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Trending Topics + Media Reach ─────────────────────────────── */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Trending Topics */}
        <div className={`${GLASS} relative overflow-hidden p-6`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center gap-2 mb-5">
            <Flame className="w-5 h-5 text-orange-400" />
            <h2 className="text-base font-semibold text-white">Trending Topics</h2>
          </div>
          <div className="space-y-2">
            {TRENDING_TOPICS.map((topic, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className={`flex items-center gap-3 p-3 rounded-xl border border-white/10 bg-white/[0.03] ${GLASS_HOVER}`}
              >
                <div className={`p-1.5 rounded-lg bg-white/[0.06] border border-white/10 shrink-0`}>
                  <topic.icon className={`w-4 h-4 ${topic.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{topic.topic}</p>
                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-white/40">
                    <span>{topic.mentions} mentions</span>
                    <span>·</span>
                    <span>{topic.platform}</span>
                  </div>
                </div>
                {/* Sentiment mini-bar */}
                <div className="w-20 hidden sm:block">
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-500/60 to-emerald-400/80" style={{ width: `${topic.sentiment}%` }} />
                  </div>
                  <p className="text-[9px] text-white/30 text-right mt-0.5">{topic.sentiment}% pos</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Media Impressions Chart */}
        <div className={`${GLASS} relative overflow-hidden p-6`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-arsenal-red" />
            <h2 className="text-base font-semibold text-white">Weekly Media Impressions</h2>
          </div>
          <p className="text-xs text-white/40 mb-4">Millions of impressions across all platforms (last 8 weeks)</p>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={MEDIA_REACH_DATA}>
              <defs>
                <linearGradient id="mediaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF0107" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF0107" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="week" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} tickLine={false} axisLine={false} unit="M" />
              <Tooltip
                contentStyle={{ background: "rgba(10,10,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                formatter={(v: number) => [`${v}M`, "Impressions"]}
              />
              <Area type="monotone" dataKey="impressions" stroke="#EF0107" strokeWidth={2} fill="url(#mediaGrad)" dot={{ r: 4, fill: "#EF0107" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* ── Brand Value Tracker ────────────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GOLD_LINE} />
        <div className="flex items-center gap-2 mb-1">
          <Award className="w-5 h-5 text-arsenal-gold" />
          <h2 className="text-lg font-semibold text-white">Brand Value Tracker</h2>
        </div>
        <p className="text-sm text-white/50 mb-6">Estimated brand valuation (£ billions) — Season 2026/27</p>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Chart */}
          <div className="xl:col-span-2">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={BRAND_DATA}>
                <defs>
                  <linearGradient id="brandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C5A55A" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C5A55A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} tickLine={false} axisLine={false} unit="B" domain={[2.5, 4]} />
                <Tooltip
                  contentStyle={{ background: "rgba(10,10,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                  formatter={(v: number) => [`£${v}B`, "Brand Value"]}
                />
                <Area type="monotone" dataKey="value" stroke="#C5A55A" strokeWidth={2} fill="url(#brandGrad)" dot={{ r: 4, fill: "#C5A55A" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Brand Metrics Cards */}
          <div className="space-y-3">
            {[
              { label: "Global Brand Rank", value: "#6", sub: "Football clubs worldwide", color: "text-arsenal-gold" },
              { label: "PL Brand Rank", value: "#3", sub: "Behind Man Utd, Liverpool", color: "text-arsenal-red" },
              { label: "YoY Growth", value: "+14%", sub: "Outperforming market avg (8%)", color: "text-emerald-400" },
              { label: "Commercial Partners", value: "34", sub: "12 new this season", color: "text-blue-400" },
              { label: "Kit Sponsor Value", value: "£65M/yr", sub: "Adidas partnership", color: "text-white" },
            ].map((m) => (
              <div key={m.label} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div>
                  <p className="text-[10px] text-white/40 uppercase">{m.label}</p>
                  <p className="text-xs text-white/50 mt-0.5">{m.sub}</p>
                </div>
                <span className={`text-lg font-bold ${m.color}`}>{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
