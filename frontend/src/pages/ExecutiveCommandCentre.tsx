import { useEffect, useState, useCallback, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie,
} from "recharts";
import {
  Users, Ticket, PoundSterling, CreditCard, AlertTriangle, Headphones,
  TrendingUp, TrendingDown, ArrowRight, Search, MessageSquare,
  Shield, Calendar, MapPin, Clock, Zap, Eye, ChevronRight,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════ */
/*  TYPES                                                             */
/* ═══════════════════════════════════════════════════════════════════ */

interface KPIData {
  unified_supporters: number; unified_supporters_change: number;
  ticket_utilisation: number; ticket_utilisation_change: number;
  commercial_revenue: number; commercial_revenue_change: number;
  membership_renewal: number; membership_renewal_change: number;
  at_risk_members: number; at_risk_label: string;
  unresolved_cases: number; unresolved_label: string;
}

interface UtilPoint { fixture: string; utilisation: number; }

/* ═══════════════════════════════════════════════════════════════════ */
/*  STADIUM SECTION DATA — Emirates Stadium lower tier                */
/* ═══════════════════════════════════════════════════════════════════ */

const STADIUM_SECTIONS = [
  { name: "North Bank", blocks: [1,2,3,4,5,6,7,8], arc: "top" as const, util: [98,97,96,95,94,93,91,89] },
  { name: "East Stand", blocks: [9,10,11,12,13,14,15,16], arc: "right" as const, util: [92,94,96,97,96,95,93,90] },
  { name: "Clock End", blocks: [17,18,19,20,21,22,23,24], arc: "bottom" as const, util: [88,86,84,72,70,68,85,87] },
  { name: "West Stand", blocks: [25,26,27,28,29,30,31,32], arc: "left" as const, util: [95,93,91,90,89,88,91,94] },
];

const NEXT_MATCH = {
  opponent: "Chelsea", date: "2026-12-19", time: "20:00",
  competition: "Premier League", venue: "Emirates Stadium",
  tickets_sold: 55_840, capacity: 60_704, hospitality_sold: 92,
  away_allocation: 3_000, away_sold: 2_850,
};

const FIXTURE_HISTORY = [
  { opp: "Wolves", score: "3-0", att: 58_920, util: 97.1, rev: "£3.8M" },
  { opp: "Bournemouth", score: "2-1", att: 57_300, util: 94.4, rev: "£3.2M" },
  { opp: "Man Utd", score: "2-0", att: 59_100, util: 97.4, rev: "£4.5M" },
  { opp: "Brighton", score: "4-1", att: 56_800, util: 93.6, rev: "£3.1M" },
  { opp: "Crystal Palace", score: "1-0", att: 55_200, util: 90.9, rev: "£2.9M" },
  { opp: "Spurs", score: "3-2", att: 60_200, util: 99.2, rev: "£5.2M" },
];

const MEMBERSHIP_TIERS = [
  { name: "Platinum", value: 12400, color: "#C0C0C0" },
  { name: "Gold", value: 45800, color: "#9C824A" },
  { name: "Silver", value: 78200, color: "#A0A0A0" },
  { name: "Red", value: 85600, color: "#EF0107" },
  { name: "Digital", value: 28000, color: "#3B82F6" },
];

const REVENUE_BREAKDOWN = [
  { cat: "Matchday", value: 8.2 }, { cat: "Broadcast", value: 5.1 },
  { cat: "Commercial", value: 3.6 }, { cat: "Retail", value: 1.5 },
];

/* ═══════════════════════════════════════════════════════════════════ */
/*  FALLBACK DATA                                                     */
/* ═══════════════════════════════════════════════════════════════════ */

const FALLBACK_KPIS: KPIData = {
  unified_supporters: 250_000, unified_supporters_change: 12.4,
  ticket_utilisation: 92.0, ticket_utilisation_change: -4.0,
  commercial_revenue: 18.4, commercial_revenue_change: 8.2,
  membership_renewal: 87.2, membership_renewal_change: -2.8,
  at_risk_members: 4_820, at_risk_label: "Review required",
  unresolved_cases: 142, unresolved_label: "Operational priority",
};

const FALLBACK_UTIL: UtilPoint[] = [
  { fixture: "M1", utilisation: 97.0 }, { fixture: "M2", utilisation: 96.5 },
  { fixture: "M3", utilisation: 96.0 }, { fixture: "M4", utilisation: 95.5 },
  { fixture: "M5", utilisation: 95.0 }, { fixture: "M6", utilisation: 94.0 },
  { fixture: "M7", utilisation: 93.5 }, { fixture: "M8", utilisation: 93.0 },
  { fixture: "M9", utilisation: 92.5 }, { fixture: "M10", utilisation: 92.0 },
  { fixture: "M11", utilisation: 91.5 }, { fixture: "M12", utilisation: 92.0 },
];

/* ═══════════════════════════════════════════════════════════════════ */
/*  HELPERS                                                           */
/* ═══════════════════════════════════════════════════════════════════ */

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return n.toLocaleString("en-GB");
  return `${n}`;
}

function utilColor(pct: number): string {
  if (pct >= 95) return "rgba(16,185,129,0.8)";
  if (pct >= 85) return "rgba(245,158,11,0.8)";
  if (pct >= 75) return "rgba(239,68,68,0.6)";
  return "rgba(239,68,68,0.4)";
}

function utilBg(pct: number): string {
  if (pct >= 95) return "rgba(16,185,129,0.15)";
  if (pct >= 85) return "rgba(245,158,11,0.12)";
  return "rgba(239,68,68,0.1)";
}

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

/* ═══════════════════════════════════════════════════════════════════ */
/*  STADIUM HEATMAP SVG                                               */
/* ═══════════════════════════════════════════════════════════════════ */

function StadiumHeatmap() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="relative">
      <svg viewBox="0 0 500 400" className="w-full" xmlns="http://www.w3.org/2000/svg">
        {/* Outer stadium shell */}
        <ellipse cx="250" cy="200" rx="240" ry="185" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

        {/* Stand labels */}
        <text x="250" y="22" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10" fontWeight="600" letterSpacing="3">NORTH BANK</text>
        <text x="250" y="393" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10" fontWeight="600" letterSpacing="3">CLOCK END</text>
        <text x="15" y="205" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10" fontWeight="600" letterSpacing="3" transform="rotate(-90, 15, 205)">WEST STAND</text>
        <text x="485" y="205" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10" fontWeight="600" letterSpacing="3" transform="rotate(90, 485, 205)">EAST STAND</text>

        {/* Pitch */}
        <rect x="130" y="110" width="240" height="180" rx="6" fill="rgba(34,139,34,0.12)" stroke="rgba(34,139,34,0.25)" strokeWidth="0.8" />
        <line x1="250" y1="110" x2="250" y2="290" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <circle cx="250" cy="200" r="28" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        {/* Goal boxes */}
        <rect x="200" y="110" width="100" height="25" rx="2" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
        <rect x="200" y="265" width="100" height="25" rx="2" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />

        {/* Match info on pitch */}
        <text x="250" y="175" textAnchor="middle" fill="rgba(255,255,255,0.15)" fontSize="8" fontWeight="500">ARSENAL</text>
        <text x="250" y="195" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="14" fontWeight="700">vs</text>
        <text x="250" y="215" textAnchor="middle" fill="rgba(255,255,255,0.15)" fontSize="8" fontWeight="500">{NEXT_MATCH.opponent.toUpperCase()}</text>
        <text x="250" y="240" textAnchor="middle" fill="rgba(255,255,255,0.1)" fontSize="7">{NEXT_MATCH.date} · {NEXT_MATCH.time}</text>

        {/* Block segments with heatmap coloring */}
        {STADIUM_SECTIONS.map((stand) =>
          stand.blocks.map((block, bi) => {
            const pct = stand.util[bi];
            const isHov = hovered === block;
            const totalBlocks = stand.blocks.length;
            let cx: number, cy: number;
            if (stand.arc === "top") {
              const t = (bi + 0.5) / totalBlocks;
              cx = 250 + 195 * Math.cos(Math.PI + t * Math.PI);
              cy = 200 + 150 * Math.sin(Math.PI + t * Math.PI);
            } else if (stand.arc === "bottom") {
              const t = (bi + 0.5) / totalBlocks;
              cx = 250 + 195 * Math.cos(t * Math.PI);
              cy = 200 + 150 * Math.sin(t * Math.PI);
            } else if (stand.arc === "left") {
              const t = (bi + 0.5) / totalBlocks;
              cx = 250 + 195 * Math.cos(Math.PI / 2 + t * Math.PI);
              cy = 200 + 150 * Math.sin(Math.PI / 2 + t * Math.PI);
            } else {
              const t = (bi + 0.5) / totalBlocks;
              cx = 250 + 195 * Math.cos(-Math.PI / 2 + t * Math.PI);
              cy = 200 + 150 * Math.sin(-Math.PI / 2 + t * Math.PI);
            }
            return (
              <g key={block}
                onMouseEnter={() => setHovered(block)}
                onMouseLeave={() => setHovered(null)}
                style={{ cursor: "pointer" }}
              >
                <circle cx={cx} cy={cy} r={isHov ? 15 : 12} fill={utilBg(pct)} stroke={utilColor(pct)} strokeWidth={isHov ? 2 : 1} />
                <circle cx={cx} cy={cy} r={isHov ? 15 : 12} fill={utilColor(pct)} opacity={0.3} />
                <text x={cx} y={cy + (isHov ? 0 : 3)} textAnchor="middle" fill="white" fontSize={isHov ? "7" : "7"} fontWeight="600" dominantBaseline="middle">
                  {isHov ? `${pct}%` : block}
                </text>
                {isHov && (
                  <text x={cx} y={cy + 10} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="5">
                    Blk {block}
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>

      {/* Legend */}
      <div className="flex items-center justify-center gap-5 mt-2 text-[10px] text-white/40">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "rgba(16,185,129,0.8)" }} /> 95%+</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "rgba(245,158,11,0.8)" }} /> 85-95%</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "rgba(239,68,68,0.6)" }} /> &lt;85%</span>
        <span className="text-white/20">Hover blocks for %</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════ */
/*  CUSTOM TOOLTIP                                                    */
/* ═══════════════════════════════════════════════════════════════════ */

function ChartTip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-[#111]/95 backdrop-blur-xl border border-white/10 rounded-lg px-3 py-2 shadow-2xl">
      <p className="text-[10px] text-white/40">{label}</p>
      <p className={`font-mono text-sm font-bold ${v >= 95 ? "text-emerald-400" : "text-rose-400"}`}>{v.toFixed(1)}%</p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════ */
/*  MAIN                                                              */
/* ═══════════════════════════════════════════════════════════════════ */

export default function ExecutiveCommandCentre() {
  const navigate = useNavigate();
  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [util, setUtil] = useState<UtilPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [kR, uR] = await Promise.allSettled([
        fetch("/api/supporter/executive-kpis").then(r => r.ok ? r.json() : Promise.reject(r)),
        fetch("/api/supporter/utilisation-chart").then(r => r.ok ? r.json() : Promise.reject(r)),
      ]);
      setKpis(kR.status === "fulfilled" ? kR.value : FALLBACK_KPIS);
      setUtil(uR.status === "fulfilled" && Array.isArray(uR.value) ? uR.value : FALLBACK_UTIL);
    } catch { setKpis(FALLBACK_KPIS); setUtil(FALLBACK_UTIL); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const k = kpis ?? FALLBACK_KPIS;
  const handleAsk = (e?: FormEvent) => { e?.preventDefault(); navigate(query.trim() ? `/ask-arsenal?q=${encodeURIComponent(query.trim())}` : "/ask-arsenal"); };
  const utilPct = ((NEXT_MATCH.tickets_sold / NEXT_MATCH.capacity) * 100).toFixed(1);

  if (loading) return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="h-8 w-64 bg-white/10 rounded" />
      <div className="grid grid-cols-3 gap-5">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-32 bg-white/5 rounded-2xl border border-white/10" />)}</div>
      <div className="h-96 bg-white/5 rounded-2xl border border-white/10" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* ═══ HEADER ═══ */}
      <motion.div {...fadeUp} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-arsenal-red to-red-800 flex items-center justify-center shadow-lg shadow-arsenal-red/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Executive Command Centre</h1>
            <p className="text-xs text-white/40">Commercial · Matchday · Supporter Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
          <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative rounded-full h-2 w-2 bg-emerald-500" /></span>
          <span className="text-[10px] text-white/40 uppercase tracking-widest">Live Demo</span>
        </div>
      </motion.div>

      {/* ═══ NEXT MATCH HERO + STADIUM HEATMAP ═══ */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Match info panel */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-arsenal-red/40 to-transparent" />
          <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest mb-4">
            <Calendar className="w-3.5 h-3.5" /> Next Fixture
          </div>

          <div className="text-center mb-5">
            <p className="text-xs text-white/40 mb-1">{NEXT_MATCH.competition}</p>
            <div className="flex items-center justify-center gap-4">
              <span className="text-2xl font-bold text-white">ARSENAL</span>
              <span className="text-lg text-white/30">vs</span>
              <span className="text-2xl font-bold text-white">{NEXT_MATCH.opponent.toUpperCase()}</span>
            </div>
            <div className="flex items-center justify-center gap-3 mt-2 text-xs text-white/50">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {NEXT_MATCH.date}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {NEXT_MATCH.time}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Emirates</span>
            </div>
          </div>

          {/* Ticket stats */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-white/50">General Admission</span>
                <span className="text-white font-mono">{fmt(NEXT_MATCH.tickets_sold)} / {fmt(NEXT_MATCH.capacity)}</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${utilPct}%` }} transition={{ duration: 1.2, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-arsenal-red to-red-500" />
              </div>
              <p className="text-right text-[10px] text-white/30 mt-0.5">{utilPct}% sold</p>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-white/50">Hospitality</span>
                <span className="text-white font-mono">{NEXT_MATCH.hospitality_sold}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${NEXT_MATCH.hospitality_sold}%` }} transition={{ duration: 1, delay: 0.2 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#9C824A] to-amber-600" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-white/50">Away Allocation</span>
                <span className="text-white font-mono">{fmt(NEXT_MATCH.away_sold)} / {fmt(NEXT_MATCH.away_allocation)}</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(NEXT_MATCH.away_sold / NEXT_MATCH.away_allocation * 100)}%` }} transition={{ duration: 1, delay: 0.3 }}
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-400" />
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-[11px] text-rose-300">Clock End blocks 20-23 below 75% — pricing action recommended</span>
          </div>
        </div>

        {/* Stadium heatmap */}
        <div className="lg:col-span-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/40 to-transparent" />
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
              <Eye className="w-3.5 h-3.5" /> Emirates Stadium — Live Occupancy Preview
            </div>
            <span className="text-[10px] text-white/30">32 blocks · Lower Tier</span>
          </div>
          <StadiumHeatmap />
        </div>
      </motion.div>

      {/* ═══ KPI CARDS ═══ */}
      <motion.div initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.06 } } }}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { icon: <Users className="w-4 h-4" />, label: "Unified Supporters", val: fmt(k.unified_supporters), chg: `+${k.unified_supporters_change}%`, s: "g" as const },
          { icon: <Ticket className="w-4 h-4" />, label: "Ticket Utilisation", val: `${k.ticket_utilisation}%`, chg: `${k.ticket_utilisation_change} pp`, s: "r" as const },
          { icon: <PoundSterling className="w-4 h-4" />, label: "Revenue", val: `£${k.commercial_revenue}M`, chg: `+${k.commercial_revenue_change}%`, s: "g" as const },
          { icon: <CreditCard className="w-4 h-4" />, label: "Renewal Rate", val: `${k.membership_renewal}%`, chg: `${k.membership_renewal_change} pp`, s: "r" as const },
          { icon: <AlertTriangle className="w-4 h-4" />, label: "At-Risk", val: fmt(k.at_risk_members), chg: k.at_risk_label, s: "a" as const },
          { icon: <Headphones className="w-4 h-4" />, label: "Open Cases", val: `${k.unresolved_cases}`, chg: k.unresolved_label, s: "a" as const },
        ].map((c, i) => {
          const color = c.s === "g" ? "text-emerald-400" : c.s === "r" ? "text-rose-400" : "text-amber-400";
          const TI = c.s === "g" ? TrendingUp : c.s === "r" ? TrendingDown : Zap;
          return (
            <motion.div key={i} variants={fadeUp} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4 hover:bg-white/[0.08] transition-colors group">
              <div className="flex items-center justify-between mb-2">
                <div className="p-1.5 rounded-lg bg-arsenal-red/15 text-arsenal-gold">{c.icon}</div>
                <div className={`flex items-center gap-1 text-[10px] font-medium ${color}`}><TI className="w-3 h-3" />{c.chg}</div>
              </div>
              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">{c.label}</p>
              <p className="font-mono text-xl font-bold text-white">{c.val}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ═══ MIDDLE ROW: Utilisation Chart + Revenue + Membership ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Utilisation trend */}
        <motion.div {...fadeUp} className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Ticket Utilisation Trend</h3>
              <p className="text-[10px] text-white/35">M1–M12 · Target 95%</p>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/10 border border-rose-500/20">
              <TrendingDown className="w-3 h-3 text-rose-400" />
              <span className="text-[10px] text-rose-300">-5 pp</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={util.length > 0 ? util : FALLBACK_UTIL} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs><linearGradient id="ug" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EF0107" stopOpacity={0.3} /><stop offset="100%" stopColor="#EF0107" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="fixture" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} />
              <YAxis domain={[89, 99]} axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip content={<ChartTip />} />
              <ReferenceLine y={95} stroke="#9C824A" strokeDasharray="4 3" strokeWidth={1} />
              <Area type="monotone" dataKey="utilisation" stroke="#EF0107" strokeWidth={2} fill="url(#ug)" dot={{ r: 3, fill: "#1a1a2e", stroke: "#EF0107", strokeWidth: 1.5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Revenue + Membership stacked */}
        <div className="space-y-5">
          <motion.div {...fadeUp} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Revenue Streams</h3>
            <ResponsiveContainer width="100%" height={90}>
              <BarChart data={REVENUE_BREAKDOWN} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="cat" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} width={75} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                  {REVENUE_BREAKDOWN.map((_, i) => <Cell key={i} fill={["#EF0107","#3B82F6","#9C824A","#10B981"][i]} fillOpacity={0.7} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div {...fadeUp} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Membership Tiers</h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={80} height={80}>
                <PieChart><Pie data={MEMBERSHIP_TIERS} dataKey="value" cx="50%" cy="50%" innerRadius={22} outerRadius={36} strokeWidth={0}>
                  {MEMBERSHIP_TIERS.map((m, i) => <Cell key={i} fill={m.color} fillOpacity={0.7} />)}
                </Pie></PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 flex-1">
                {MEMBERSHIP_TIERS.map(m => (
                  <div key={m.name} className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: m.color }} /><span className="text-white/50">{m.name}</span></span>
                    <span className="text-white/70 font-mono">{fmt(m.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══ RECENT FIXTURES TABLE ═══ */}
      <motion.div {...fadeUp} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white mb-3">Recent Home Fixtures</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="text-white/30 uppercase tracking-wider border-b border-white/5">
              <th className="text-left py-2 px-3">Opponent</th><th className="text-center py-2 px-3">Score</th><th className="text-right py-2 px-3">Attendance</th><th className="text-right py-2 px-3">Utilisation</th><th className="text-right py-2 px-3">Revenue</th>
            </tr></thead>
            <tbody>
              {FIXTURE_HISTORY.map((f, i) => (
                <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.03] transition-colors">
                  <td className="py-2.5 px-3 text-white font-medium">{f.opp}</td>
                  <td className="py-2.5 px-3 text-center text-white/70">{f.score}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-white/70">{fmt(f.att)}</td>
                  <td className="py-2.5 px-3 text-right"><span className={`font-mono ${f.util >= 95 ? "text-emerald-400" : f.util >= 90 ? "text-amber-400" : "text-rose-400"}`}>{f.util}%</span></td>
                  <td className="py-2.5 px-3 text-right font-mono text-white/70">{f.rev}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* ═══ ASK ARSENAL ═══ */}
      <motion.div {...fadeUp} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 relative overflow-hidden group">
        <div className="absolute -right-32 -top-32 w-64 h-64 bg-arsenal-red/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/30 to-transparent" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="p-2 rounded-lg bg-arsenal-red/15"><MessageSquare className="w-4 h-4 text-arsenal-gold" /></div>
            <div>
              <h3 className="text-sm font-semibold text-white">Ask Arsenal</h3>
              <p className="text-[10px] text-white/35">Genie-powered supporter intelligence</p>
            </div>
          </div>
          <form onSubmit={handleAsk} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
              <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Why is ticket utilisation declining?" className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs placeholder-white/20 focus:outline-none focus:border-arsenal-red/50 transition-all" />
            </div>
            <button type="submit" className="px-4 py-2.5 rounded-lg bg-arsenal-red hover:bg-arsenal-red/90 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors">
              Ask <ArrowRight className="w-3 h-3" />
            </button>
          </form>
          <button onClick={() => navigate("/ask-arsenal")} className="text-[10px] text-white/40 hover:text-white/60 flex items-center gap-1 shrink-0 transition-colors">
            Open full <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
