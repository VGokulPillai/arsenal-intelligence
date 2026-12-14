import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
} from "recharts";
import {
  Search, Users, Shield, ChevronRight, AlertTriangle,
  TrendingUp, TrendingDown, Star, Crown, Zap, Eye, Heart,
  CreditCard, ShoppingCart, Smartphone, Mail, Filter,
  Sparkles, Activity, Target, UsersRound,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  TYPES                                                                     */
/* ═══════════════════════════════════════════════════════════════════════════ */

interface Supporter {
  golden_supporter_id: string;
  name: string;
  email: string;
  membership_tier: string;
  member_since: number;
  lifetime_spend: number;
  renewal_due_days: number;
  attendance_last_12: number;
  attendance_trend: string;
  retail_spend_season: number;
  digital_engagement: string;
  email_consent: boolean;
  sms_consent: boolean;
  unresolved_cases: number;
  risk_score: number;
  segment: string;
  fan_group?: string;
  stand?: string;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  DESIGN TOKENS                                                             */
/* ═══════════════════════════════════════════════════════════════════════════ */

const GLASS = "bg-white/[0.04] backdrop-blur-2xl border border-white/[0.07] rounded-2xl shadow-glass";
const GLASS_SM = "bg-white/[0.04] backdrop-blur-xl border border-white/[0.07] rounded-xl shadow-glass-sm";
const GLASS_HOVER = "hover:bg-white/[0.08] hover:border-white/[0.12] hover:shadow-glass-lg transition-all duration-300";
const GLOW_LINE = "absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-arsenal-red/30 to-transparent";
const GOLD_LINE = "absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/40 to-transparent";

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  CONSTANTS                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */

const SEGMENT_META: Record<string, { color: string; icon: typeof Shield; label: string; description: string }> = {
  Loyalist: { color: "#10B981", icon: Crown, label: "Loyalist", description: "High tenure, consistent attendance, low churn risk. The backbone of match-day atmosphere." },
  Engaged: { color: "#3B82F6", icon: Zap, label: "Engaged", description: "Active digitally and in retail, moderate attendance. High growth potential." },
  Lapsing: { color: "#F59E0B", icon: TrendingDown, label: "Lapsing", description: "Previously engaged but declining activity. Intervention window open." },
  "At-Risk": { color: "#EF4444", icon: AlertTriangle, label: "At-Risk", description: "High churn probability, lapsed renewals, unresolved issues. Priority action needed." },
  New: { color: "#8B5CF6", icon: Star, label: "New", description: "Joined within last 2 seasons. Critical onboarding phase for lifetime value." },
};

const TIER_META: Record<string, { color: string; bg: string }> = {
  Platinum: { color: "#C5A55A", bg: "bg-[#C5A55A]/10 border-[#C5A55A]/20" },
  Gold: { color: "#9C824A", bg: "bg-[#9C824A]/10 border-[#9C824A]/20" },
  Silver: { color: "#A0A0A0", bg: "bg-gray-400/10 border-gray-400/20" },
  Red: { color: "#EF0107", bg: "bg-red-500/10 border-red-500/20" },
  Bronze: { color: "#CD7F32", bg: "bg-amber-700/10 border-amber-700/20" },
  Digital: { color: "#3B82F6", bg: "bg-blue-500/10 border-blue-500/20" },
};

const STAND_GROUPS = [
  { name: "North Bank Loyal", icon: "🏟️", description: "Blocks 5-12 · The vocal heart of Emirates", color: "#EF0107" },
  { name: "East Stand Family", icon: "👨‍👩‍👧‍👦", description: "Blocks 13-20 · Family and junior supporters", color: "#3B82F6" },
  { name: "Clock End Ultras", icon: "⚡", description: "Blocks 21-28 · Die-hard match-goers", color: "#F59E0B" },
  { name: "West Stand Corporate", icon: "💎", description: "Blocks 1-4, 29-32 · Premium & hospitality", color: "#C5A55A" },
  { name: "Club Level Members", icon: "🎩", description: "B41-B84 · Exclusive club-level experience", color: "#B84060" },
  { name: "Global Gunners", icon: "🌍", description: "International digital members worldwide", color: "#8B5CF6" },
];

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } };
const stagger = { animate: { transition: { staggerChildren: 0.06 } } };

function fmt(n: number) { return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `£${n.toLocaleString("en-GB")}` : `${n}`; }

function riskColor(r: number) { return r > 70 ? "#EF4444" : r > 40 ? "#F59E0B" : "#10B981"; }

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                                            */
/* ═══════════════════════════════════════════════════════════════════════════ */

export default function SupporterHub() {
  const navigate = useNavigate();
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState<string | null>(null);
  const [tierFilter, setTierFilter] = useState<string | null>(null);
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"risk" | "spend" | "name" | "tenure">("risk");

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/supporter/all");
        if (r.ok) {
          const d = await r.json();
          if (d.supporters?.length) { setSupporters(d.supporters); setLoading(false); return; }
        }
      } catch { /* fallback */ }
      try {
        const r = await fetch("/api/supporter/at-risk?threshold=0");
        if (r.ok) {
          const d = await r.json();
          if (d.supporters?.length) { setSupporters(d.supporters); setLoading(false); return; }
        }
      } catch { /* fallback */ }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    let list = [...supporters];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.golden_supporter_id.toLowerCase().includes(q) || s.membership_tier.toLowerCase().includes(q));
    }
    if (segmentFilter) list = list.filter(s => s.segment === segmentFilter);
    if (tierFilter) list = list.filter(s => s.membership_tier === tierFilter);
    if (groupFilter) list = list.filter(s => s.fan_group === groupFilter);
    list.sort((a, b) => {
      if (sortBy === "risk") return b.risk_score - a.risk_score;
      if (sortBy === "spend") return b.lifetime_spend - a.lifetime_spend;
      if (sortBy === "tenure") return a.member_since - b.member_since;
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [supporters, search, segmentFilter, tierFilter, groupFilter, sortBy]);

  const segmentCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    supporters.forEach(s => { counts[s.segment] = (counts[s.segment] || 0) + 1; });
    return counts;
  }, [supporters]);

  const tierCounts = useMemo(() => {
    const counts: Record<string, { count: number; totalSpend: number }> = {};
    supporters.forEach(s => {
      if (!counts[s.membership_tier]) counts[s.membership_tier] = { count: 0, totalSpend: 0 };
      counts[s.membership_tier].count++;
      counts[s.membership_tier].totalSpend += s.lifetime_spend;
    });
    return counts;
  }, [supporters]);

  const tierPieData = useMemo(() =>
    Object.entries(tierCounts).map(([tier, data]) => ({
      name: tier, value: data.count, color: TIER_META[tier]?.color || "#666",
    })).sort((a, b) => b.value - a.value), [tierCounts]);

  const riskDistribution = useMemo(() => {
    const bins = [
      { label: "Low (0-30)", count: 0, color: "#10B981" },
      { label: "Med (31-60)", count: 0, color: "#F59E0B" },
      { label: "High (61-80)", count: 0, color: "#F97316" },
      { label: "Critical (81+)", count: 0, color: "#EF4444" },
    ];
    supporters.forEach(s => {
      if (s.risk_score <= 30) bins[0].count++;
      else if (s.risk_score <= 60) bins[1].count++;
      else if (s.risk_score <= 80) bins[2].count++;
      else bins[3].count++;
    });
    return bins;
  }, [supporters]);

  const totalSpend = useMemo(() => supporters.reduce((s, c) => s + c.lifetime_spend, 0), [supporters]);
  const avgRisk = useMemo(() => supporters.length ? Math.round(supporters.reduce((s, c) => s + c.risk_score, 0) / supporters.length) : 0, [supporters]);
  const totalCases = useMemo(() => supporters.reduce((s, c) => s + c.unresolved_cases, 0), [supporters]);

  if (loading) return (
    <div className="max-w-[1440px] mx-auto space-y-5 animate-pulse">
      <div className="h-8 w-80 bg-white/5 rounded-lg" />
      <div className="grid grid-cols-5 gap-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-32 bg-white/[0.03] rounded-2xl" />)}</div>
      <div className="grid grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-48 bg-white/[0.03] rounded-2xl" />)}</div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto space-y-5">

      {/* ═══ HEADER ═══ */}
      <motion.div {...fadeUp} className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#9C824A] to-amber-800 flex items-center justify-center shadow-lg shadow-[#9C824A]/20">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Supporter Intelligence Hub</h1>
            <p className="text-[11px] text-white/30">250,000+ Unified Supporters · Identity Resolved · AI-Enriched Profiles</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {[
            { label: "Total Supporters", val: `${supporters.length}`, icon: <Users className="w-3 h-3" />, color: "text-white" },
            { label: "Lifetime Value", val: fmt(totalSpend), icon: <CreditCard className="w-3 h-3" />, color: "text-emerald-400" },
            { label: "Avg Risk", val: `${avgRisk}`, icon: <Activity className="w-3 h-3" />, color: avgRisk > 50 ? "text-amber-400" : "text-emerald-400" },
            { label: "Open Cases", val: `${totalCases}`, icon: <AlertTriangle className="w-3 h-3" />, color: totalCases > 0 ? "text-rose-400" : "text-emerald-400" },
          ].map(s => (
            <div key={s.label} className={`${GLASS_SM} px-3 py-2 flex items-center gap-2`}>
              <span className={s.color}>{s.icon}</span>
              <div>
                <p className="text-[7px] text-white/25 uppercase tracking-wider">{s.label}</p>
                <p className={`text-sm font-mono font-bold ${s.color}`}>{s.val}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ═══ SEGMENT CARDS ═══ */}
      <motion.div initial="initial" animate="animate" variants={stagger} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {Object.entries(SEGMENT_META).map(([key, meta]) => {
          const count = segmentCounts[key] || 0;
          const isActive = segmentFilter === key;
          const Icon = meta.icon;
          return (
            <motion.div key={key} variants={fadeUp}
              className={`${GLASS_SM} p-4 cursor-pointer relative overflow-hidden group transition-all duration-300 ${isActive ? "ring-2 bg-white/[0.08]" : ""}`}
              style={isActive ? { outline: `2px solid ${meta.color}` } : {}}
              onClick={() => setSegmentFilter(isActive ? null : key)}>
              <div className={GLOW_LINE} style={{ background: `linear-gradient(90deg, transparent, ${meta.color}40, transparent)` }} />
              <div className="flex items-center justify-between mb-2">
                <div className="p-1.5 rounded-lg" style={{ background: `${meta.color}15` }}>
                  <Icon className="w-4 h-4" style={{ color: meta.color }} />
                </div>
                <span className="text-2xl font-mono font-bold" style={{ color: meta.color }}>{count}</span>
              </div>
              <p className="text-xs font-semibold text-white mb-0.5">{meta.label}</p>
              <p className="text-[9px] text-white/30 leading-relaxed">{meta.description}</p>
              {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: meta.color }} />}
            </motion.div>
          );
        })}
      </motion.div>

      {/* ═══ FAN GROUPS + TIER BREAKDOWN + RISK DISTRIBUTION ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Fan Groups by Stand */}
        <motion.div {...fadeUp} className={`lg:col-span-5 ${GLASS} p-4 relative overflow-hidden`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest mb-3">
            <UsersRound className="w-3.5 h-3.5 text-arsenal-gold" /> Fan Groups — Emirates Stadium
          </div>
          <div className="grid grid-cols-2 gap-2">
            {STAND_GROUPS.map((g) => {
              const count = supporters.filter(s => s.fan_group === g.name).length;
              const isActive = groupFilter === g.name;
              const avgRiskGroup = count > 0 ? Math.round(supporters.filter(s => s.fan_group === g.name).reduce((a, s) => a + s.risk_score, 0) / count) : 0;
              return (
                <div key={g.name}
                  className={`p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] ${GLASS_HOVER} cursor-pointer group`}
                  style={isActive ? { outline: `2px solid ${g.color}`, background: "rgba(255,255,255,0.06)" } : {}}
                  onClick={() => setGroupFilter(isActive ? null : g.name)}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{g.icon}</span>
                    <span className="text-[11px] font-semibold text-white flex-1">{g.name}</span>
                    <span className="text-sm font-mono font-bold" style={{ color: g.color }}>{count}</span>
                  </div>
                  <p className="text-[8px] text-white/25 leading-relaxed">{g.description}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 h-0.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(count * 4, 100)}%`, background: g.color, opacity: 0.5 }} />
                    </div>
                    <span className="text-[7px] text-white/20">risk {avgRiskGroup}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Tier Breakdown */}
        <motion.div {...fadeUp} className={`lg:col-span-4 ${GLASS} p-4 relative overflow-hidden`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest mb-3">
            <Crown className="w-3.5 h-3.5 text-arsenal-gold" /> Membership Tiers
          </div>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={110} height={110}>
              <PieChart>
                <Pie data={tierPieData} dataKey="value" cx="50%" cy="50%" innerRadius={30} outerRadius={50} strokeWidth={0} paddingAngle={2}>
                  {tierPieData.map((d, i) => <Cell key={i} fill={d.color} fillOpacity={0.6} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1.5">
              {Object.entries(tierCounts).sort(([, a], [, b]) => b.totalSpend - a.totalSpend).map(([tier, data]) => {
                const meta = TIER_META[tier];
                const isActive = tierFilter === tier;
                return (
                  <div key={tier}
                    className={`flex items-center justify-between p-1.5 rounded-lg cursor-pointer transition-all ${isActive ? "bg-white/[0.08]" : "hover:bg-white/[0.03]"}`}
                    style={isActive ? { outline: `1px solid ${meta?.color}` } : {}}
                    onClick={() => setTierFilter(isActive ? null : tier)}>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: meta?.color || "#666" }} />
                      <span className="text-[10px] text-white/50">{tier}</span>
                      <span className="text-[9px] font-mono text-white/25">({data.count})</span>
                    </div>
                    <span className="text-[10px] font-mono text-white/40">{fmt(data.totalSpend)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Risk Distribution */}
        <motion.div {...fadeUp} className={`lg:col-span-3 ${GLASS} p-4 relative overflow-hidden`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest mb-3">
            <Activity className="w-3.5 h-3.5" /> Churn Risk
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={riskDistribution} margin={{ top: 0, right: 0, left: -15, bottom: 0 }}>
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 8 }} />
              <YAxis hide />
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div className="bg-black/92 backdrop-blur border border-white/10 rounded-lg px-3 py-2 text-[10px] text-white">{payload[0].payload.label}: {payload[0].value}</div>
              ) : null} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={24}>
                {riskDistribution.map((d, i) => <Cell key={i} fill={d.color} fillOpacity={0.5} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 text-center">
            <span className="text-[9px] text-white/25">Average risk score: </span>
            <span className="text-sm font-mono font-bold" style={{ color: riskColor(avgRisk) }}>{avgRisk}</span>
          </div>
        </motion.div>
      </div>

      {/* ═══ SEARCH + FILTER BAR ═══ */}
      <motion.div {...fadeUp} className={`${GLASS} p-3 relative overflow-hidden`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/15" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, ID, or tier..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-[11px] placeholder-white/15 focus:outline-none focus:border-[#9C824A]/30 transition-all backdrop-blur-xl" />
          </div>
          <div className="flex items-center gap-1.5">
            <Filter className="w-3 h-3 text-white/20" />
            <span className="text-[9px] text-white/20 mr-1">Sort:</span>
            {(["risk", "spend", "tenure", "name"] as const).map(s => (
              <button key={s} onClick={() => setSortBy(s)}
                className={`px-2 py-1 rounded-md text-[9px] transition-all ${sortBy === s ? "bg-arsenal-red/20 text-white border border-arsenal-red/30" : "text-white/30 hover:text-white/50 border border-transparent"}`}>
                {s === "risk" ? "Risk ↓" : s === "spend" ? "Spend ↓" : s === "tenure" ? "Tenure ↓" : "A-Z"}
              </button>
            ))}
          </div>
          {(segmentFilter || tierFilter || groupFilter) && (
            <button onClick={() => { setSegmentFilter(null); setTierFilter(null); setGroupFilter(null); }}
              className="text-[9px] text-rose-400/60 hover:text-rose-400 flex items-center gap-1 transition-colors">
              Clear filters ✕
            </button>
          )}
          <span className="text-[9px] text-white/15 ml-auto">{filtered.length} of {supporters.length} supporters</span>
        </div>
      </motion.div>

      {/* ═══ SUPPORTER GRID ═══ */}
      <motion.div initial="initial" animate="animate" variants={stagger}>
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((s) => {
              const segMeta = SEGMENT_META[s.segment];
              const tierMeta = TIER_META[s.membership_tier];
              const initials = s.name.split(" ").map(w => w[0]).join("").slice(0, 2);
              const tenure = new Date().getFullYear() - s.member_since;
              return (
                <motion.div key={s.golden_supporter_id} layout
                  variants={fadeUp}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`${GLASS_SM} p-4 cursor-pointer group relative overflow-hidden ${GLASS_HOVER}`}
                  onClick={() => navigate(`/supporter/${s.golden_supporter_id}`)}>
                  <div className={GLOW_LINE} />

                  {/* Header: Avatar + Name */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ background: `${tierMeta?.color || "#666"}15`, border: `1.5px solid ${tierMeta?.color || "#666"}30`, color: tierMeta?.color || "#fff" }}>
                        {initials}
                      </div>
                      {s.unresolved_cases > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-[#0d0d1a] flex items-center justify-center">
                          <span className="text-[6px] font-bold text-white">{s.unresolved_cases}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-white truncate group-hover:text-arsenal-gold transition-colors">{s.name}</p>
                      <p className="text-[8px] text-white/25 font-mono">{s.golden_supporter_id}</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/10 group-hover:text-white/30 transition-colors" />
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    <span className="text-[7px] px-1.5 py-0.5 rounded-full border font-semibold"
                      style={{ color: tierMeta?.color, background: `${tierMeta?.color}10`, borderColor: `${tierMeta?.color}25` }}>
                      {s.membership_tier}
                    </span>
                    <span className="text-[7px] px-1.5 py-0.5 rounded-full border"
                      style={{ color: segMeta?.color, background: `${segMeta?.color}10`, borderColor: `${segMeta?.color}25` }}>
                      {s.segment}
                    </span>
                    {s.fan_group && (
                      <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/30">
                        {s.fan_group}
                      </span>
                    )}
                    <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/30">
                      {tenure}yr
                    </span>
                  </div>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-4 gap-1 text-center">
                    <div>
                      <p className="text-[7px] text-white/20">Risk</p>
                      <p className="text-[11px] font-mono font-bold" style={{ color: riskColor(s.risk_score) }}>{s.risk_score}</p>
                    </div>
                    <div>
                      <p className="text-[7px] text-white/20">Att.</p>
                      <p className="text-[11px] font-mono text-white/60">{s.attendance_last_12}/12</p>
                    </div>
                    <div>
                      <p className="text-[7px] text-white/20">Lifetime</p>
                      <p className="text-[11px] font-mono text-white/60">£{(s.lifetime_spend / 1000).toFixed(1)}k</p>
                    </div>
                    <div>
                      <p className="text-[7px] text-white/20">Renewal</p>
                      <p className={`text-[11px] font-mono ${s.renewal_due_days < 0 ? "text-rose-400" : s.renewal_due_days < 30 ? "text-amber-400" : "text-white/40"}`}>
                        {s.renewal_due_days < 0 ? `${Math.abs(s.renewal_due_days)}d late` : `${s.renewal_due_days}d`}
                      </p>
                    </div>
                  </div>

                  {/* Risk bar */}
                  <div className="mt-2.5 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${s.risk_score}%`, background: riskColor(s.risk_score) }} />
                  </div>

                  {/* Engagement indicators */}
                  <div className="mt-2 flex items-center gap-2 text-[8px] text-white/20">
                    <span className="flex items-center gap-0.5">
                      <Smartphone className="w-2.5 h-2.5" />
                      <span className={s.digital_engagement === "High" ? "text-emerald-400" : s.digital_engagement === "Medium" ? "text-amber-400" : "text-rose-400"}>
                        {s.digital_engagement}
                      </span>
                    </span>
                    <span className="flex items-center gap-0.5">
                      {s.attendance_trend === "improving" ? <TrendingUp className="w-2.5 h-2.5 text-emerald-400" /> :
                       s.attendance_trend === "declining" ? <TrendingDown className="w-2.5 h-2.5 text-rose-400" /> :
                       <Activity className="w-2.5 h-2.5 text-white/20" />}
                      {s.attendance_trend}
                    </span>
                    {s.email_consent && <Mail className="w-2.5 h-2.5 text-emerald-400/40" />}
                    {s.retail_spend_season > 0 && (
                      <span className="flex items-center gap-0.5 ml-auto">
                        <ShoppingCart className="w-2.5 h-2.5" /> £{s.retail_spend_season}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <Eye className="w-8 h-8 text-white/10 mx-auto mb-3" />
          <p className="text-sm text-white/30">No supporters match the current filters</p>
          <button onClick={() => { setSearch(""); setSegmentFilter(null); setTierFilter(null); setGroupFilter(null); }}
            className="text-[11px] text-arsenal-gold mt-2 hover:underline">Clear all filters</button>
        </div>
      )}

      {/* ═══ AI INSIGHT BAR ═══ */}
      <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
        <div className="absolute -right-24 -top-24 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className={GLOW_LINE} />
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-purple-500/10 shrink-0">
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-white mb-1 flex items-center gap-2">
              Genie Supporter Insight
              <span className="text-[8px] text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded-full">AI Generated</span>
            </h3>
            <p className="text-[11px] text-white/40 leading-relaxed">
              {supporters.filter(s => s.risk_score > 70).length} supporters are in the critical churn zone (risk &gt; 70).
              {supporters.filter(s => s.renewal_due_days < 0).length > 0 && ` ${supporters.filter(s => s.renewal_due_days < 0).length} have overdue renewals requiring immediate outreach.`}
              {" "}Platinum and Gold members account for {fmt(supporters.filter(s => ["Platinum", "Gold"].includes(s.membership_tier)).reduce((a, s) => a + s.lifetime_spend, 0))} in lifetime value.
              {" "}Recommend prioritising the {supporters.filter(s => s.segment === "Lapsing").length} lapsing supporters for retention campaigns before the next home fixture.
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button onClick={() => navigate("/ask-arsenal")} className="px-3 py-1.5 rounded-lg bg-arsenal-red/20 hover:bg-arsenal-red/30 border border-arsenal-red/20 text-white text-[10px] font-semibold transition-all flex items-center gap-1">
            <Target className="w-3 h-3" /> Ask Genie for Actions
          </button>
          <button onClick={() => navigate("/supporter-engagement")} className="px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-white/50 text-[10px] transition-all flex items-center gap-1">
            <Heart className="w-3 h-3" /> Engagement Opportunities
          </button>
        </div>
      </motion.div>
    </div>
  );
}
