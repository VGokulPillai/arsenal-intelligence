import { useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from "recharts";
import {
  PoundSterling, TrendingUp, TrendingDown, ShoppingCart, Utensils, Ticket,
  Crown, ArrowRight, Zap, BarChart3, ArrowUpRight, ArrowDownRight,
  Sparkles, ShieldCheck, Layers, Gift, Trophy,
  Smartphone, Tag, Store, PartyPopper, DollarSign,
} from "lucide-react";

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

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  STATIC DATA                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */
interface CrossSellItem {
  productA: string; productB: string; affinity: number; revenueUplift: number;
  iconA: typeof ShoppingCart; iconB: typeof ShoppingCart;
}

const CROSS_SELL: CrossSellItem[] = [
  { productA: "Chicken Burger", productB: "Arsenal Scarf", affinity: 72, revenueUplift: 18500, iconA: Utensils, iconB: Gift },
  { productA: "Season Ticket", productB: "Hospitality Package", affinity: 45, revenueUplift: 42000, iconA: Ticket, iconB: Crown },
  { productA: "Home Kit 24/25", productB: "Training Top", affinity: 68, revenueUplift: 24800, iconA: ShoppingCart, iconB: ShoppingCart },
  { productA: "Match Programme", productB: "Stadium Tour", affinity: 55, revenueUplift: 15200, iconA: Layers, iconB: Store },
  { productA: "Half-time Pint", productB: "Pie & Mash", affinity: 82, revenueUplift: 31400, iconA: Utensils, iconB: Utensils },
];

interface PricingRec {
  title: string; desc: string; impact: string; direction: "up" | "down" | "new";
  occupancy?: number; confidence: number;
}

const PRICING_RECS: PricingRec[] = [
  { title: "Clock End Lower Tier — Blocks 26-29", desc: "Currently 72% occupancy. Reduce price by 15% to target 92% fill rate. ML elasticity model predicts +1,440 additional tickets.", impact: "-15% price → +£86K net", direction: "down", occupancy: 72, confidence: 0.89 },
  { title: "Chelsea Match Hospitality Premium", desc: "London derby demand factor 1.8x. Raise Diamond Club & Woolwich packages by 20%. Historical sell-through for rivalry matches: 98%.", impact: "+20% price → +£192K net", direction: "up", occupancy: 94, confidence: 0.93 },
  { title: "East Stand Family 4-Pack Bundle", desc: "Introduce £199 family bundle (2 adults + 2 juniors). Projected conversion from individual to bundle: 34%. Increases family attendance by 850.", impact: "New bundle → +£68K net", direction: "new", confidence: 0.81 },
  { title: "Late-Availability Season Ticket Upgrade", desc: "Offer Gold → Platinum upgrade for £400 (normally £650 delta). 1,200 Gold members flagged as upgrade-likely by propensity model.", impact: "Upgrade offer → +£480K", direction: "up", confidence: 0.87 },
  { title: "Concourse F&B Dynamic Pricing", desc: "Surge pricing on premium items (craft beer, wagyu burger) during high-demand windows. Standard items unchanged.", impact: "+12% F&B margin → +£34K", direction: "up", confidence: 0.78 },
];

interface RevenueLever {
  title: string; desc: string; revenueImpact: number; difficulty: "Easy" | "Medium" | "Hard";
  confidence: number; icon: typeof Smartphone;
}

const REVENUE_LEVERS: RevenueLever[] = [
  { title: "Personalized F&B Push — 30 Min Pre-Kickoff", desc: "AI-curated F&B offers via app push notification 30 min before kickoff based on purchase history. 'Your usual pint + pie combo is waiting at Kiosk 7.'", revenueImpact: 145000, difficulty: "Easy", confidence: 0.91, icon: Smartphone },
  { title: "Dynamic Merchandise Pricing — Form-Based", desc: "Automatically adjust merch pricing based on team performance. After wins: +8% on player-specific items. After losses: targeted bundle discounts to maintain volume.", revenueImpact: 210000, difficulty: "Medium", confidence: 0.84, icon: Tag },
  { title: "VIP Experience Upsell at Turnstile Scan", desc: "When a standard ticket holder scans in, trigger real-time offer: 'Upgrade to Club Level for £75 — includes lounge access + complimentary drink.' Available seats calculated in real-time.", revenueImpact: 320000, difficulty: "Hard", confidence: 0.76, icon: Crown },
  { title: "Post-Match Retail Flash Sale — Win Trigger", desc: "Automated 2-hour flash sale triggered by Arsenal win. 20% off winning player's shirt. Push notification to all in-app users. Last activation saw 340% increase in post-match retail.", revenueImpact: 175000, difficulty: "Easy", confidence: 0.88, icon: PartyPopper },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  Medium: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  Hard: "bg-rose-500/10 text-rose-400 border-rose-500/30",
};

const FORECAST_DATA = [
  { match: "WHU (H)", projected: 4.2, actual: 4.5 },
  { match: "EVE (H)", projected: 3.8, actual: 3.6 },
  { match: "MCI (H)", projected: 5.1, actual: 5.4 },
  { match: "WOL (H)", projected: 3.4, actual: 3.2 },
  { match: "NEW (H)", projected: 4.0, actual: 4.1 },
  { match: "BOU (H)", projected: 3.5, actual: 3.7 },
  { match: "AVL (H)", projected: 4.3, actual: null },
  { match: "CHE (H)", projected: 5.6, actual: null },
];

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  COMPONENT                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */
export default function RevenueOptimization() {
  const [deployedIds, setDeployedIds] = useState<Set<number>>(new Set());

  const deploy = (idx: number) => setDeployedIds((prev) => new Set(prev).add(idx));

  return (
    <motion.div className="space-y-8" initial="hidden" animate="visible" variants={stagger}>
      {/* Header */}
      <motion.div variants={fadeUp} className="border-l-4 border-arsenal-red pl-5">
        <div className="flex items-center gap-3">
          <PoundSterling className="w-8 h-8 text-arsenal-gold" />
          <div>
            <h1 className="text-3xl font-display tracking-widest text-white uppercase">
              Revenue Optimization
            </h1>
            <p className="text-white/60 mt-1">
              Smart match day revenue strategies · Cross-sell intelligence · Dynamic pricing engine
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Match Day Revenue Dashboard ───────────────────────────────── */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total Projected", value: "£5.6M", trend: "+12.4%", up: true, icon: PoundSterling, color: "text-white", accent: "text-arsenal-gold" },
          { label: "Ticket Revenue", value: "£2.8M", trend: "+8.2%", up: true, icon: Ticket, color: "text-blue-400", accent: "text-blue-400" },
          { label: "F&B Revenue", value: "£1.1M", trend: "+15.6%", up: true, icon: Utensils, color: "text-emerald-400", accent: "text-emerald-400" },
          { label: "Merchandise", value: "£890K", trend: "-3.1%", up: false, icon: ShoppingCart, color: "text-purple-400", accent: "text-purple-400" },
          { label: "Hospitality", value: "£820K", trend: "+22.8%", up: true, icon: Crown, color: "text-arsenal-gold", accent: "text-arsenal-gold" },
        ].map((kpi) => (
          <div key={kpi.label} className={`${GLASS_SM} relative overflow-hidden p-4 ${GLASS_HOVER}`}>
            <div className={GOLD_LINE} />
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-white/50 uppercase tracking-wider">{kpi.label}</p>
              <kpi.icon className={`w-4 h-4 ${kpi.accent} opacity-50`} />
            </div>
            <p className={`text-xl font-bold mt-2 ${kpi.color}`}>{kpi.value}</p>
            <div className="flex items-center gap-1 mt-1">
              {kpi.up ? (
                <ArrowUpRight className="w-3 h-3 text-emerald-400" />
              ) : (
                <ArrowDownRight className="w-3 h-3 text-rose-400" />
              )}
              <span className={`text-xs font-medium ${kpi.up ? "text-emerald-400" : "text-rose-400"}`}>{kpi.trend}</span>
              <span className="text-[10px] text-white/30">vs last match</span>
            </div>
          </div>
        ))}
      </motion.div>

      {/* ── Cross-Sell Intelligence ───────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GLOW_LINE} />
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-arsenal-red/15 border border-arsenal-red/25">
            <ShoppingCart className="w-5 h-5 text-arsenal-red" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Cross-Sell Intelligence</h2>
            <p className="text-sm text-white/50">Product affinity analysis — "Supporters who bought X also bought Y"</p>
          </div>
          <span className="ml-auto px-3 py-1 rounded-full text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium">
            MARKET BASKET ML
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CROSS_SELL.map((item, i) => {
            const isDeployed = deployedIds.has(i);
            return (
              <motion.div
                key={i}
                variants={fadeUp}
                className={`${GLASS_SM} relative overflow-hidden p-4 ${GLASS_HOVER}`}
              >
                <div className={GOLD_LINE} />
                {/* Product Pair */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 flex items-center gap-2 p-2 rounded-lg bg-white/[0.03] border border-white/5">
                    <item.iconA className="w-4 h-4 text-white/50 shrink-0" />
                    <span className="text-xs text-white font-medium truncate">{item.productA}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-arsenal-red shrink-0" />
                  <div className="flex-1 flex items-center gap-2 p-2 rounded-lg bg-white/[0.03] border border-white/5">
                    <item.iconB className="w-4 h-4 text-white/50 shrink-0" />
                    <span className="text-xs text-white font-medium truncate">{item.productB}</span>
                  </div>
                </div>

                {/* Affinity Bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-white/40 uppercase">Affinity Score</span>
                    <span className="text-sm font-bold text-arsenal-gold">{item.affinity}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.affinity}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full rounded-full bg-gradient-to-r from-arsenal-red/60 to-arsenal-gold/80"
                    />
                  </div>
                </div>

                {/* Revenue Uplift */}
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                    <span className="text-xs text-white/60">Revenue uplift</span>
                  </div>
                  <span className="text-sm font-semibold text-emerald-400">+£{(item.revenueUplift / 1000).toFixed(1)}K</span>
                </div>

                {/* Deploy Button */}
                <button
                  onClick={() => deploy(i)}
                  disabled={isDeployed}
                  className={`mt-3 w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    isDeployed
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-white/[0.06] text-white border border-white/10 hover:bg-arsenal-red/20 hover:border-arsenal-red/30"
                  }`}
                >
                  {isDeployed ? "✓ Deployed" : "Deploy Recommendation"}
                </button>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Dynamic Pricing Engine + Revenue Levers (side by side) ──── */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Dynamic Pricing Engine */}
        <div className={`${GLASS} relative overflow-hidden p-6`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 mb-5">
            <Tag className="w-5 h-5 text-arsenal-gold" />
            <h2 className="text-base font-semibold text-white">Dynamic Pricing Engine</h2>
            <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-arsenal-gold/10 text-arsenal-gold border border-arsenal-gold/20">
              {PRICING_RECS.length} RECOMMENDATIONS
            </span>
          </div>
          <div className="space-y-3">
            {PRICING_RECS.map((rec, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className={`p-4 rounded-xl border border-white/10 bg-white/[0.03] ${GLASS_HOVER}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    rec.direction === "up" ? "bg-emerald-500/10 border border-emerald-500/20" :
                    rec.direction === "down" ? "bg-blue-500/10 border border-blue-500/20" :
                    "bg-purple-500/10 border border-purple-500/20"
                  }`}>
                    {rec.direction === "up" ? <TrendingUp className="w-4 h-4 text-emerald-400" /> :
                     rec.direction === "down" ? <TrendingDown className="w-4 h-4 text-blue-400" /> :
                     <Sparkles className="w-4 h-4 text-purple-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white">{rec.title}</h3>
                    <p className="text-xs text-white/50 mt-1 line-clamp-2">{rec.desc}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs font-bold text-arsenal-gold">{rec.impact}</span>
                      {rec.occupancy && (
                        <span className="text-[10px] text-white/40">Occupancy: {rec.occupancy}%</span>
                      )}
                      <div className="flex items-center gap-1 ml-auto">
                        <ShieldCheck className="w-3 h-3 text-blue-400" />
                        <span className="text-[10px] text-blue-400">{(rec.confidence * 100).toFixed(0)}% conf</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Revenue Levers */}
        <div className={`${GLASS} relative overflow-hidden p-6`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center gap-2 mb-5">
            <Zap className="w-5 h-5 text-arsenal-red" />
            <h2 className="text-base font-semibold text-white">Revenue Optimization Levers</h2>
          </div>
          <div className="space-y-3">
            {REVENUE_LEVERS.map((lever, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className={`p-4 rounded-xl border border-white/10 bg-white/[0.03] ${GLASS_HOVER}`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-arsenal-red/10 border border-arsenal-red/20 shrink-0">
                    <lever.icon className="w-4 h-4 text-arsenal-red" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">{lever.title}</h3>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full border font-medium ${DIFFICULTY_COLORS[lever.difficulty]}`}>
                        {lever.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-white/50 mt-1 line-clamp-2">{lever.desc}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3 text-emerald-400" />
                        <span className="text-xs font-bold text-emerald-400">+£{(lever.revenueImpact / 1000).toFixed(0)}K</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-blue-400" />
                        <span className="text-[10px] text-blue-400">{(lever.confidence * 100).toFixed(0)}% ML confidence</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Revenue Forecast Chart ────────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GLOW_LINE} />
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 className="w-5 h-5 text-arsenal-red" />
          <h2 className="text-lg font-semibold text-white">Match Day Revenue — Projected vs Actual</h2>
        </div>
        <p className="text-sm text-white/50 mb-6">Last 8 home matches · £M per match day (Chelsea projected: £5.6M)</p>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={FORECAST_DATA}>
            <defs>
              <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF0107" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#EF0107" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C5A55A" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#C5A55A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="match" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} tickLine={false} axisLine={false} unit="M" />
            <Tooltip
              contentStyle={{ background: "rgba(10,10,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
              formatter={(v: unknown) => v != null ? [`£${Number(v).toFixed(1)}M`] : ["—"]}
            />
            <Area type="monotone" dataKey="projected" stroke="#EF0107" strokeWidth={2} fill="url(#projGrad)" name="Projected" dot={{ r: 4, fill: "#EF0107" }} />
            <Area type="monotone" dataKey="actual" stroke="#C5A55A" strokeWidth={2} fill="url(#actGrad)" name="Actual" dot={{ r: 4, fill: "#C5A55A" }} connectNulls={false} />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-6 mt-4 text-xs text-white/50">
          <span className="flex items-center gap-2"><div className="w-3 h-1 rounded bg-arsenal-red" /> Projected Revenue</span>
          <span className="flex items-center gap-2"><div className="w-3 h-1 rounded bg-arsenal-gold" /> Actual Revenue</span>
          <span className="flex items-center gap-2"><div className="w-3 h-1 rounded bg-white/20 border border-dashed border-white/30" /> Future (projected only)</span>
        </div>
      </motion.div>

      {/* ── Revenue Breakdown Bar ─────────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GOLD_LINE} />
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-arsenal-gold" />
          <h2 className="text-lg font-semibold text-white">Chelsea Match — Revenue Breakdown Forecast</h2>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={[
              { category: "General Admission", value: 1.82 },
              { category: "Hospitality", value: 0.82 },
              { category: "F&B", value: 1.1 },
              { category: "Merchandise", value: 0.89 },
              { category: "Parking & Services", value: 0.32 },
              { category: "Sponsor Activation", value: 0.65 },
            ]}
            layout="vertical"
            margin={{ left: 120 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }} unit="M" tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="category" tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 11 }} tickLine={false} axisLine={false} width={110} />
            <Tooltip
              contentStyle={{ background: "rgba(10,10,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
              formatter={(v: number) => [`£${v.toFixed(2)}M`]}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Cell key={i} fill={["#EF0107", "#C5A55A", "#10B981", "#8B5CF6", "#6366F1", "#3B82F6"][i]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </motion.div>
  );
}
