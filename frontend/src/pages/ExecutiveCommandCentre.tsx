import { useEffect, useState, useCallback, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  Ticket,
  PoundSterling,
  CreditCard,
  AlertTriangle,
  Headphones,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Search,
  MessageSquare,
  RefreshCw,
  Shield,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface KPIData {
  unified_supporters: number;
  unified_supporters_change: number;
  ticket_utilisation: number;
  ticket_utilisation_change: number;
  commercial_revenue: number;
  commercial_revenue_change: number;
  membership_renewal: number;
  membership_renewal_change: number;
  at_risk_members: number;
  at_risk_label: string;
  unresolved_cases: number;
  unresolved_label: string;
}

interface UtilisationPoint {
  fixture: string;
  utilisation: number;
}

interface Fixture {
  opponent: string;
  date: string;
  venue: string;
  competition: string;
}

type LoadState = "loading" | "ready" | "error";

/* ------------------------------------------------------------------ */
/*  Fallback / demo data                                               */
/* ------------------------------------------------------------------ */

const FALLBACK_KPIS: KPIData = {
  unified_supporters: 250_000,
  unified_supporters_change: 12.4,
  ticket_utilisation: 92.0,
  ticket_utilisation_change: -4.0,
  commercial_revenue: 18.4,
  commercial_revenue_change: 8.2,
  membership_renewal: 87.2,
  membership_renewal_change: -2.8,
  at_risk_members: 4_820,
  at_risk_label: "Review required",
  unresolved_cases: 142,
  unresolved_label: "Operational priority",
};

const FALLBACK_UTILISATION: UtilisationPoint[] = [
  { fixture: "M1", utilisation: 97.0 },
  { fixture: "M2", utilisation: 96.5 },
  { fixture: "M3", utilisation: 96.0 },
  { fixture: "M4", utilisation: 95.5 },
  { fixture: "M5", utilisation: 95.0 },
  { fixture: "M6", utilisation: 94.0 },
  { fixture: "M7", utilisation: 93.5 },
  { fixture: "M8", utilisation: 93.0 },
  { fixture: "M9", utilisation: 92.5 },
  { fixture: "M10", utilisation: 92.0 },
  { fixture: "M11", utilisation: 91.5 },
  { fixture: "M12", utilisation: 92.0 },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function fmt(n: number, prefix = "", suffix = ""): string {
  if (n >= 1_000_000) return `${prefix}${(n / 1_000_000).toFixed(1)}M${suffix}`;
  if (n >= 1_000) return `${prefix}${n.toLocaleString("en-GB")}${suffix}`;
  return `${prefix}${n}${suffix}`;
}

/* ------------------------------------------------------------------ */
/*  Animations                                                         */
/* ------------------------------------------------------------------ */

const stagger = {
  animate: { transition: { staggerChildren: 0.09 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 28, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

const glowPulse = {
  animate: {
    boxShadow: [
      "0 0 0px rgba(239,1,7,0)",
      "0 0 20px rgba(239,1,7,0.15)",
      "0 0 0px rgba(239,1,7,0)",
    ],
  },
  transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
};

/* ------------------------------------------------------------------ */
/*  Skeleton Loader                                                    */
/* ------------------------------------------------------------------ */

function SkeletonCard() {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-3 flex-1">
          <div className="h-3 w-24 bg-white/10 rounded" />
          <div className="h-9 w-32 bg-white/10 rounded" />
          <div className="h-3 w-20 bg-white/10 rounded" />
        </div>
        <div className="h-11 w-11 bg-white/10 rounded-xl" />
      </div>
    </div>
  );
}

function SkeletonChart() {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-pulse">
      <div className="h-4 w-48 bg-white/10 rounded mb-6" />
      <div className="h-72 bg-white/5 rounded-xl" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  KPI Card Component                                                 */
/* ------------------------------------------------------------------ */

interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  change: string;
  sentiment: "green" | "red" | "amber";
}

function KPICard({ icon, label, value, change, sentiment }: KPICardProps) {
  const sentimentColor = {
    green: "text-emerald-400",
    red: "text-rose-400",
    amber: "text-amber-400",
  }[sentiment];

  const sentimentBg = {
    green: "from-emerald-500/10 to-transparent",
    red: "from-rose-500/10 to-transparent",
    amber: "from-amber-500/10 to-transparent",
  }[sentiment];

  const sentimentGlow = {
    green: "shadow-[inset_0_1px_0_0_rgba(16,185,129,0.2)]",
    red: "shadow-[inset_0_1px_0_0_rgba(244,63,94,0.2)]",
    amber: "shadow-[inset_0_1px_0_0_rgba(245,158,11,0.2)]",
  }[sentiment];

  const TrendIcon =
    sentiment === "green" ? TrendingUp : sentiment === "red" ? TrendingDown : AlertTriangle;

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative"
    >
      {/* Gradient border glow */}
      <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-br from-white/[0.12] via-transparent to-white/[0.06] opacity-100 group-hover:opacity-100 pointer-events-none" />
      <motion.div
        animate={glowPulse.animate}
        transition={glowPulse.transition}
        className={`
          relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6
          bg-gradient-to-br ${sentimentBg} ${sentimentGlow}
          transition-all duration-300
          group-hover:border-white/20 group-hover:bg-white/[0.08]
        `}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-arsenal-red/20 to-arsenal-red/5 border border-arsenal-red/20">
            {icon}
          </div>
          <div className={`flex items-center gap-1 text-xs font-semibold ${sentimentColor}`}>
            <TrendIcon className="w-3.5 h-3.5" />
            <span>{change}</span>
          </div>
        </div>

        <p className="text-xs text-white/50 font-medium uppercase tracking-widest mb-2">
          {label}
        </p>

        <p
          className={`font-mono text-4xl font-bold tracking-tight leading-none ${
            sentiment === "green"
              ? "text-white"
              : sentiment === "red"
              ? "text-rose-100"
              : "text-amber-100"
          }`}
        >
          {value}
        </p>

        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/40 to-transparent" />
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Custom Chart Tooltip                                               */
/* ------------------------------------------------------------------ */

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  return (
    <div className="bg-[#1a1a2e]/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs text-white/50 font-medium mb-1">{label}</p>
      <p className={`font-mono text-lg font-bold ${val >= 95 ? "text-emerald-400" : "text-rose-400"}`}>
        {val.toFixed(1)}%
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Cannon Watermark SVG                                               */
/* ------------------------------------------------------------------ */

function CannonWatermark() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden>
      <svg
        className="absolute -right-20 -top-20 w-[600px] h-[600px] opacity-[0.03]"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M15 55 L85 55 L85 50 Q85 42 78 42 L70 42 L68 35 Q66 28 58 28 L42 28 Q34 28 32 35 L30 42 L22 42 Q15 42 15 50 Z M20 58 L80 58 L78 65 L22 65 Z M10 48 L15 48 L15 52 L10 52 Z"
          fill="white"
        />
        <circle cx="75" cy="48" r="4" fill="white" />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page Component                                                */
/* ------------------------------------------------------------------ */

export default function ExecutiveCommandCentre() {
  const navigate = useNavigate();

  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [utilisation, setUtilisation] = useState<UtilisationPoint[]>([]);
  const [, setFixtures] = useState<Fixture[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [query, setQuery] = useState("");

  const fetchData = useCallback(async () => {
    setState("loading");
    try {
      const [kpiRes, utilRes, fixRes] = await Promise.allSettled([
        fetch("/api/supporter/executive-kpis").then((r) => (r.ok ? r.json() : Promise.reject(r))),
        fetch("/api/supporter/utilisation-chart").then((r) => (r.ok ? r.json() : Promise.reject(r))),
        fetch("/api/supporter/fixtures").then((r) => (r.ok ? r.json() : Promise.reject(r))),
      ]);

      setKpis(kpiRes.status === "fulfilled" ? kpiRes.value : FALLBACK_KPIS);
      setUtilisation(
        utilRes.status === "fulfilled" && Array.isArray(utilRes.value)
          ? utilRes.value
          : FALLBACK_UTILISATION
      );
      setFixtures(fixRes.status === "fulfilled" && Array.isArray(fixRes.value) ? fixRes.value : []);
      setState("ready");
    } catch {
      setKpis(FALLBACK_KPIS);
      setUtilisation(FALLBACK_UTILISATION);
      setState("ready");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAsk = (e?: FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    navigate(q ? `/ask-arsenal?q=${encodeURIComponent(q)}` : "/ask-arsenal");
  };

  const k = kpis ?? FALLBACK_KPIS;

  /* ---------------------------------------------------------------- */
  /*  Error state                                                      */
  /* ---------------------------------------------------------------- */

  if (state === "error") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0d0d1a] via-[#1a1a2e] to-[#0d0d1a] flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
          <p className="text-white/70 text-lg">Unable to load command centre data</p>
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-arsenal-red hover:bg-arsenal-red/90 text-white font-medium transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d0d1a] via-[#1a1a2e] to-[#0d0d1a] relative overflow-hidden">
      <CannonWatermark />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* ── Header ───────────────────────────────────────────── */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            {/* Shield / cannon icon */}
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-arsenal-red to-arsenal-red-dark flex items-center justify-center shadow-lg shadow-arsenal-red/20">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-arsenal-red/30 to-transparent blur-lg -z-10" />
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-none">
                Executive Command Centre
              </h1>
              <p className="text-white/40 text-sm mt-1 tracking-wide">
                Commercial and matchday performance
              </p>
            </div>
          </div>

          {/* Demo data badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl self-start sm:self-auto"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-xs text-white/50 font-medium tracking-wide uppercase">
              Demo data
            </span>
          </motion.div>
        </motion.header>

        {/* Gold divider */}
        <div className="h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/50 to-transparent" />

        {/* ── KPI Cards ────────────────────────────────────────── */}
        {state === "loading" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="initial"
            animate="animate"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <KPICard
              icon={<Users className="w-5 h-5 text-arsenal-gold" />}
              label="Unified Supporters"
              value={fmt(k.unified_supporters)}
              change={`+${k.unified_supporters_change}%`}
              sentiment="green"
            />
            <KPICard
              icon={<Ticket className="w-5 h-5 text-arsenal-gold" />}
              label="Ticket Utilisation"
              value={`${k.ticket_utilisation.toFixed(1)}%`}
              change={`${k.ticket_utilisation_change.toFixed(1)} pp`}
              sentiment="red"
            />
            <KPICard
              icon={<PoundSterling className="w-5 h-5 text-arsenal-gold" />}
              label="Commercial Revenue"
              value={`£${k.commercial_revenue.toFixed(1)}M`}
              change={`+${k.commercial_revenue_change}%`}
              sentiment="green"
            />
            <KPICard
              icon={<CreditCard className="w-5 h-5 text-arsenal-gold" />}
              label="Membership Renewal"
              value={`${k.membership_renewal.toFixed(1)}%`}
              change={`${k.membership_renewal_change.toFixed(1)} pp`}
              sentiment="red"
            />
            <KPICard
              icon={<AlertTriangle className="w-5 h-5 text-arsenal-gold" />}
              label="At-Risk Members"
              value={fmt(k.at_risk_members)}
              change={k.at_risk_label}
              sentiment="amber"
            />
            <KPICard
              icon={<Headphones className="w-5 h-5 text-arsenal-gold" />}
              label="Unresolved Cases"
              value={fmt(k.unresolved_cases)}
              change={k.unresolved_label}
              sentiment="amber"
            />
          </motion.div>
        )}

        {/* ── Utilisation Chart ────────────────────────────────── */}
        {state === "loading" ? (
          <SkeletonChart />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 overflow-hidden"
          >
            {/* Inner glow */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/30 to-transparent" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-semibold text-white tracking-tight">
                  Ticket Utilisation Trend
                </h2>
                <p className="text-xs text-white/40 mt-0.5">
                  Season matchdays M1 – M12 · Target 95%
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-[2px] bg-arsenal-red rounded-full" />
                  <span className="text-white/40">Utilisation</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-[2px] bg-[#9C824A] rounded-full" />
                  <span className="text-white/40">Target</span>
                </span>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <AreaChart
                data={utilisation.length > 0 ? utilisation : FALLBACK_UTILISATION}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="utilisationGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF0107" stopOpacity={0.4} />
                    <stop offset="60%" stopColor="#EF0107" stopOpacity={0.08} />
                    <stop offset="100%" stopColor="#EF0107" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="fixture"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 12 }}
                />
                <YAxis
                  domain={[89, 99]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 12 }}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip content={<ChartTooltip />} />
                <ReferenceLine
                  y={95}
                  stroke="#9C824A"
                  strokeDasharray="6 4"
                  strokeWidth={1.5}
                  label={{
                    value: "95% Target",
                    position: "right",
                    fill: "#9C824A",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="utilisation"
                  stroke="#EF0107"
                  strokeWidth={2.5}
                  fill="url(#utilisationGradient)"
                  dot={{
                    r: 4,
                    fill: "#1a1a2e",
                    stroke: "#EF0107",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: "#EF0107",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>

            {/* Declining trend callout */}
            <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 w-fit">
              <TrendingDown className="w-4 h-4 text-rose-400" />
              <span className="text-xs text-rose-300 font-medium">
                Utilisation has dropped 5 pp since M1 — below 95% target since M6
              </span>
            </div>
          </motion.div>
        )}

        {/* ── Ask Arsenal Teaser ───────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 overflow-hidden group"
        >
          {/* Decorative gradient orb */}
          <div className="absolute -right-32 -top-32 w-64 h-64 bg-arsenal-red/10 rounded-full blur-3xl pointer-events-none group-hover:bg-arsenal-red/15 transition-colors duration-700" />
          <div className="absolute -left-20 -bottom-20 w-48 h-48 bg-[#9C824A]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top gold accent */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/40 to-transparent" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-arsenal-red/20 to-arsenal-red/5 border border-arsenal-red/20">
                <MessageSquare className="w-5 h-5 text-arsenal-gold" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">Ask Arsenal</h2>
            </div>

            <p className="text-white/40 text-sm mb-6 max-w-2xl leading-relaxed">
              Explore ticketing, supporter behaviour, memberships and commercial performance with
              Genie.
            </p>

            <form onSubmit={handleAsk} className="flex gap-3 max-w-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Why is ticket utilisation declining?"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-arsenal-red/50 focus:ring-1 focus:ring-arsenal-red/30 transition-all"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-arsenal-red to-arsenal-red-dark hover:from-arsenal-red/90 hover:to-arsenal-red-dark/90 text-white text-sm font-semibold shadow-lg shadow-arsenal-red/20 transition-all hover:shadow-arsenal-red/30 hover:scale-[1.02] active:scale-[0.98]"
              >
                Ask
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </motion.div>

        {/* Bottom spacing */}
        <div className="h-4" />
      </div>
    </div>
  );
}
