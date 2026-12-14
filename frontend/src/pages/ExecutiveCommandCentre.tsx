import { useEffect, useState, useCallback, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie,
} from "recharts";
import {
  Users, Ticket, PoundSterling, CreditCard, AlertTriangle, Headphones,
  TrendingUp, TrendingDown, ArrowRight, Search,
  Shield, Calendar, MapPin, Clock, Zap, Eye, ChevronRight, Star,
  Trophy, Activity, UserCircle, Sparkles,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  TYPES                                                                     */
/* ═══════════════════════════════════════════════════════════════════════════ */

interface KPIData {
  unified_supporters: number; unified_supporters_change: number;
  ticket_utilisation: number; ticket_utilisation_change: number;
  commercial_revenue: number; commercial_revenue_change: number;
  membership_renewal: number; membership_renewal_change: number;
  at_risk_members: number; at_risk_label: string;
  unresolved_cases: number; unresolved_label: string;
}
interface UtilPoint { fixture: string; utilisation: number; }
interface FixtureAPI {
  fixture: { id: number; date: string; venue?: { name?: string; city?: string } };
  league: { name: string; logo?: string; round?: string };
  teams: { home: TeamAPI; away: TeamAPI };
  goals?: { home: number | null; away: number | null };
  score?: { fulltime?: { home: number | null; away: number | null } };
}
interface TeamAPI { id: number; name: string; logo: string; winner?: boolean | null; }
interface StandingRow {
  rank: number; team: { id: number; name: string; logo: string };
  points: number; goalsDiff: number; form: string;
  all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
}
interface SquadPlayer { id: number; name: string; position: string; photo: string; number?: number; age?: number; }
interface StadiumSection {
  section_name: string; capacity: number; current_utilisation_pct: number; avg_spend_per_head: number;
}
interface SupporterSeat {
  section: string; block: string; row: string; seat: string; gate: string;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  CONSTANTS                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */

const GLASS = "bg-white/[0.05] backdrop-blur-2xl border border-white/[0.08] rounded-2xl shadow-glass";
const GLASS_HOVER = "hover:bg-white/[0.09] hover:border-white/[0.14] hover:shadow-glass-lg transition-all duration-300";
const GLASS_SM = "bg-white/[0.05] backdrop-blur-xl border border-white/[0.08] rounded-xl shadow-glass-sm";
const GLOW_LINE = "absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-arsenal-red/30 to-transparent";
const GOLD_LINE = "absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#9C824A]/40 to-transparent";

const MEMBERSHIP_TIERS = [
  { name: "Platinum", value: 12400, color: "#C5A55A" },
  { name: "Gold", value: 45800, color: "#9C824A" },
  { name: "Silver", value: 78200, color: "#A0A0A0" },
  { name: "Red", value: 85600, color: "#EF0107" },
  { name: "Digital", value: 28000, color: "#3B82F6" },
];

const REVENUE_BREAKDOWN = [
  { cat: "Matchday", value: 8.2, color: "#EF0107" },
  { cat: "Broadcast", value: 5.1, color: "#3B82F6" },
  { cat: "Commercial", value: 3.6, color: "#9C824A" },
  { cat: "Retail", value: 1.5, color: "#10B981" },
];

const FALLBACK_KPIS: KPIData = {
  unified_supporters: 250_000, unified_supporters_change: 12.4,
  ticket_utilisation: 92.0, ticket_utilisation_change: -4.0,
  commercial_revenue: 18.4, commercial_revenue_change: 8.2,
  membership_renewal: 87.2, membership_renewal_change: -2.8,
  at_risk_members: 4_820, at_risk_label: "Review required",
  unresolved_cases: 142, unresolved_label: "Operational priority",
};
const FALLBACK_UTIL: UtilPoint[] = Array.from({ length: 12 }, (_, i) => ({
  fixture: `M${i + 1}`, utilisation: 97 - i * 0.5,
}));

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  HELPERS                                                                   */
/* ═══════════════════════════════════════════════════════════════════════════ */

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return n.toLocaleString("en-GB");
  return `${n}`;
}
function utilColor(pct: number): string {
  if (pct >= 96) return "#10B981";
  if (pct >= 92) return "#14B8A6";
  if (pct >= 85) return "#F59E0B";
  if (pct >= 80) return "#F97316";
  return "#EF4444";
}
function utilBg(pct: number): string {
  if (pct >= 96) return "rgba(16,185,129,0.15)";
  if (pct >= 92) return "rgba(20,184,166,0.12)";
  if (pct >= 85) return "rgba(245,158,11,0.12)";
  return "rgba(239,68,68,0.10)";
}
const fadeUp = { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } };
const stagger = { animate: { transition: { staggerChildren: 0.07 } } };

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  EMIRATES STADIUM ARCHITECTURAL LAYOUT                                     */
/* ═══════════════════════════════════════════════════════════════════════════ */

interface StadiumProps {
  sections: StadiumSection[];
  supporters: Record<string, SupporterSeat>;
  onSectionClick?: (name: string) => void;
}

const SECTION_MAP: Record<string, { x: number; y: number; w: number; h: number; tier: "lower" | "upper" | "premium" }> = {
  "North Bank Lower":    { x: 165, y: 56,  w: 390, h: 32, tier: "lower" },
  "North Bank Upper":    { x: 140, y: 18,  w: 440, h: 32, tier: "upper" },
  "Clock End Lower":     { x: 165, y: 428, w: 390, h: 32, tier: "lower" },
  "Clock End Upper":     { x: 140, y: 466, w: 440, h: 32, tier: "upper" },
  "East Stand Lower":    { x: 561, y: 95,  w: 32,  h: 326, tier: "lower" },
  "East Stand Upper":    { x: 599, y: 55,  w: 32,  h: 406, tier: "upper" },
  "West Stand Lower":    { x: 127, y: 95,  w: 32,  h: 326, tier: "lower" },
  "West Stand Upper (Club Level)": { x: 89, y: 55, w: 32, h: 406, tier: "upper" },
  "Diamond Club":        { x: 89,  y: 180, w: 24,  h: 60,  tier: "premium" },
  "Box Level":           { x: 89,  y: 270, w: 24,  h: 70,  tier: "premium" },
  "Family Enclosure":    { x: 165, y: 428, w: 120, h: 24,  tier: "lower" },
  "Away Section":        { x: 435, y: 428, w: 120, h: 24,  tier: "lower" },
};

const SUPPORTER_PIN_SECTION: Record<string, string> = {
  "AFC-100482": "East Stand Lower",
  "AFC-100156": "Family Enclosure",
  "AFC-100003": "West Stand Lower",
  "AFC-100047": "North Bank Lower",
  "AFC-100410": "Clock End Lower",
  "AFC-100521": "West Stand Upper (Club Level)",
};

function EmiratesStadium({ sections, supporters, onSectionClick }: StadiumProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const sectionMap = new Map(sections.map(s => [s.section_name, s]));

  const supportersBySection = new Map<string, string[]>();
  Object.entries(SUPPORTER_PIN_SECTION).forEach(([id, sec]) => {
    if (!supportersBySection.has(sec)) supportersBySection.set(sec, []);
    supportersBySection.get(sec)!.push(id);
  });

  const hoveredData = hovered ? sectionMap.get(hovered) : null;
  const hoveredSupporters = hovered ? (supportersBySection.get(hovered) || []) : [];

  return (
    <div className="relative select-none">
      <svg viewBox="0 0 720 520" className="w-full" xmlns="http://www.w3.org/2000/svg"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setTooltipPos({ x: e.clientX - r.left, y: e.clientY - r.top });
        }}>
        <defs>
          <filter id="glow"><feGaussianBlur stdDeviation="4" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="glow-gold"><feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#9C824A" floodOpacity="0.6" /></filter>
          <linearGradient id="pitch-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a6b1a" /><stop offset="100%" stopColor="#145214" /></linearGradient>
          <linearGradient id="gold-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#C5A55A" /><stop offset="100%" stopColor="#9C824A" /></linearGradient>
          <pattern id="grass" patternUnits="userSpaceOnUse" width="10" height="10"><rect width="10" height="10" fill="url(#pitch-g)" /><rect x="0" y="0" width="5" height="10" fill="rgba(255,255,255,0.015)" /></pattern>
        </defs>

        {/* Outer stadium boundary */}
        <rect x="70" y="4" width="580" height="512" rx="28" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

        {/* Stand labels */}
        <text x="360" y="14" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9" fontWeight="700" letterSpacing="4">NORTH BANK</text>
        <text x="360" y="510" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9" fontWeight="700" letterSpacing="4">CLOCK END</text>
        <text x="72" y="260" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9" fontWeight="700" letterSpacing="4" transform="rotate(-90, 72, 260)">WEST STAND</text>
        <text x="648" y="260" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9" fontWeight="700" letterSpacing="4" transform="rotate(90, 648, 260)">EAST STAND</text>

        {/* Render sections */}
        {Object.entries(SECTION_MAP).map(([name, pos]) => {
          const data = sectionMap.get(name);
          const pct = data?.current_utilisation_pct ?? 90;
          const isHov = hovered === name;
          const isPremium = pos.tier === "premium";
          const hasAlexMorgan = name === "East Stand Lower";
          return (
            <g key={name}
              onMouseEnter={() => setHovered(name)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSectionClick?.(name)}
              style={{ cursor: "pointer" }}
            >
              <rect
                x={pos.x} y={pos.y} width={pos.w} height={pos.h}
                rx={isPremium ? 4 : 6}
                fill={isHov ? utilBg(pct) : `${utilColor(pct)}12`}
                stroke={isHov ? utilColor(pct) : `${utilColor(pct)}40`}
                strokeWidth={isHov ? 2 : 0.8}
                opacity={isHov ? 1 : 0.85}
                filter={hasAlexMorgan && !isHov ? "url(#glow-gold)" : undefined}
              />
              {/* Section fill bars */}
              {pos.w > pos.h ? (
                <rect x={pos.x + 1} y={pos.y + 1} width={(pos.w - 2) * pct / 100} height={pos.h - 2}
                  rx={isPremium ? 3 : 5} fill={utilColor(pct)} opacity={0.2} />
              ) : (
                <rect x={pos.x + 1} y={pos.y + (pos.h - 2) * (1 - pct / 100) + 1} width={pos.w - 2} height={(pos.h - 2) * pct / 100}
                  rx={isPremium ? 3 : 5} fill={utilColor(pct)} opacity={0.2} />
              )}
              {/* Section label */}
              {(pos.w > 80 || pos.h > 80) && (
                pos.w > pos.h ? (
                  <text x={pos.x + pos.w / 2} y={pos.y + pos.h / 2 + 3} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontWeight="500">
                    {isHov ? `${pct.toFixed(1)}%` : name.replace(" (Club Level)", "").replace("North Bank", "NB").replace("Clock End", "CE").replace("East Stand", "ES").replace("West Stand", "WS")}
                  </text>
                ) : (
                  <text x={pos.x + pos.w / 2} y={pos.y + pos.h / 2} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8" fontWeight="500" transform={`rotate(-90, ${pos.x + pos.w / 2}, ${pos.y + pos.h / 2})`}>
                    {isHov ? `${pct.toFixed(1)}%` : name.replace(" (Club Level)", "★").replace("North Bank", "NB").replace("Clock End", "CE").replace("East Stand", "ES").replace("West Stand", "WS")}
                  </text>
                )
              )}
              {isPremium && (
                <text x={pos.x + pos.w / 2} y={pos.y + pos.h / 2 + 3} textAnchor="middle" fill="rgba(197,165,90,0.7)" fontSize="7" fontWeight="600">
                  {isHov ? `${pct.toFixed(1)}%` : name === "Diamond Club" ? "💎" : name === "Box Level" ? "🏆" : ""}
                </text>
              )}
            </g>
          );
        })}

        {/* Supporter pins */}
        {Object.entries(SUPPORTER_PIN_SECTION).map(([id, secName]) => {
          const pos = SECTION_MAP[secName];
          if (!pos) return null;
          const seat = supporters[id];
          const isAlex = id === "AFC-100482";
          const pinX = pos.w > pos.h ? pos.x + pos.w * 0.7 : pos.x + pos.w / 2;
          const pinY = pos.h > pos.w ? pos.y + pos.h * 0.4 : pos.y + pos.h / 2;
          return (
            <g key={id}>
              {isAlex && <circle cx={pinX} cy={pinY} r="8" fill="none" stroke="#C5A55A" strokeWidth="1" opacity="0.4"><animate attributeName="r" values="8;14;8" dur="2s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" /></circle>}
              <circle cx={pinX} cy={pinY} r={isAlex ? 5 : 3} fill={isAlex ? "url(#gold-grad)" : "rgba(255,255,255,0.4)"} stroke={isAlex ? "#C5A55A" : "rgba(255,255,255,0.2)"} strokeWidth={isAlex ? 1.5 : 0.5} filter={isAlex ? "url(#glow-gold)" : undefined} />
              {isAlex && <text x={pinX + 8} y={pinY + 3} fill="#C5A55A" fontSize="7" fontWeight="600">{seat?.block || "Block 26"}</text>}
            </g>
          );
        })}

        {/* Pitch */}
        <rect x="166" y="94" width="388" height="328" rx="4" fill="url(#grass)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <line x1="360" y1="94" x2="360" y2="422" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" />
        <circle cx="360" cy="258" r="40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" />
        <circle cx="360" cy="258" r="2" fill="rgba(255,255,255,0.1)" />
        <rect x="290" y="94" width="140" height="45" rx="2" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.4" />
        <rect x="320" y="94" width="80" height="20" rx="1" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
        <rect x="290" y="377" width="140" height="45" rx="2" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.4" />
        <rect x="320" y="402" width="80" height="20" rx="1" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
        {/* Corner arcs */}
        <path d="M 166 94 Q 166 94 176 94" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
        {/* Centre text on pitch */}
        <text x="360" y="250" textAnchor="middle" fill="rgba(255,255,255,0.08)" fontSize="22" fontWeight="800" letterSpacing="8">EMIRATES</text>
        <text x="360" y="272" textAnchor="middle" fill="rgba(255,255,255,0.05)" fontSize="8" letterSpacing="3">CAPACITY 60,704</text>
      </svg>

      {/* Hover tooltip */}
      <AnimatePresence>
        {hovered && hoveredData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 pointer-events-none"
            style={{ left: Math.min(tooltipPos.x + 12, 500), top: tooltipPos.y - 10 }}
          >
            <div className="bg-black/90 backdrop-blur-2xl border border-white/15 rounded-xl px-4 py-3 shadow-2xl min-w-[200px]">
              <p className="text-xs font-semibold text-white mb-1.5">{hovered}</p>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-white/40">Capacity</span>
                  <span className="text-white font-mono">{fmt(hoveredData.capacity)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-white/40">Occupancy</span>
                  <span className="font-mono font-semibold" style={{ color: utilColor(hoveredData.current_utilisation_pct) }}>{hoveredData.current_utilisation_pct}%</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-white/40">Avg Spend</span>
                  <span className="text-white font-mono">£{hoveredData.avg_spend_per_head.toFixed(2)}</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mt-1">
                  <div className="h-full rounded-full" style={{ width: `${hoveredData.current_utilisation_pct}%`, background: utilColor(hoveredData.current_utilisation_pct) }} />
                </div>
              </div>
              {hoveredSupporters.length > 0 && (
                <div className="mt-2 pt-2 border-t border-white/10">
                  <p className="text-[9px] text-[#C5A55A] uppercase tracking-wider mb-1">Notable Supporters</p>
                  {hoveredSupporters.map(id => (
                    <div key={id} className="flex items-center gap-1.5 text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C5A55A]" />
                      <span className="text-white/60">{id}</span>
                      {id === "AFC-100482" && <span className="text-[#C5A55A] font-semibold">Alex Morgan</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-3 text-[10px] text-white/40">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded" style={{ background: "#10B981" }} />96%+</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded" style={{ background: "#14B8A6" }} />92-96%</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded" style={{ background: "#F59E0B" }} />85-92%</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded" style={{ background: "#F97316" }} />80-85%</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded" style={{ background: "#EF4444" }} />&lt;80%</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#C5A55A]" />Golden Supporter</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  CUSTOM CHART TOOLTIP                                                      */
/* ═══════════════════════════════════════════════════════════════════════════ */

function ChartTip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-black/90 backdrop-blur-2xl border border-white/10 rounded-lg px-3 py-2 shadow-2xl">
      <p className="text-[10px] text-white/40">{label}</p>
      <p className={`font-mono text-sm font-bold ${v >= 95 ? "text-emerald-400" : v >= 90 ? "text-amber-400" : "text-rose-400"}`}>{v.toFixed(1)}%</p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                                            */
/* ═══════════════════════════════════════════════════════════════════════════ */

export default function ExecutiveCommandCentre() {
  const navigate = useNavigate();

  // Supporter data
  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [util, setUtil] = useState<UtilPoint[]>([]);
  const [stadiumSections, setStadiumSections] = useState<StadiumSection[]>([]);
  const [supporterSeats, setSupporterSeats] = useState<Record<string, SupporterSeat>>({});

  // API-Football data
  const [nextFixture, setNextFixture] = useState<FixtureAPI | null>(null);
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [squad, setSquad] = useState<SquadPlayer[]>([]);
  const [recentResults, setRecentResults] = useState<FixtureAPI[]>([]);

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    const f = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error(r.statusText); return r.json(); };
    const [kR, uR, sR, nR, stR, sqR, rrR] = await Promise.allSettled([
      f("/api/supporter/executive-kpis"),
      f("/api/supporter/utilisation-chart"),
      f("/api/supporter/stadium-sections"),
      f("/football/arsenal/fixtures?next=1"),
      f("/football/arsenal/standings"),
      f("/football/arsenal/squad"),
      f("/football/fixtures?team=42&last=6"),
    ]);
    setKpis(kR.status === "fulfilled" ? kR.value : FALLBACK_KPIS);
    setUtil(uR.status === "fulfilled" && Array.isArray(uR.value) ? uR.value : FALLBACK_UTIL);
    if (sR.status === "fulfilled") {
      setStadiumSections(sR.value.sections || []);
      setSupporterSeats(sR.value.supporter_seats || {});
    }
    if (nR.status === "fulfilled") {
      const resp = nR.value?.response;
      if (Array.isArray(resp) && resp.length > 0) setNextFixture(resp[0]);
    }
    if (stR.status === "fulfilled") {
      const resp = stR.value?.response;
      if (Array.isArray(resp) && resp.length > 0) {
        const rows = resp[0]?.league?.standings?.[0];
        if (Array.isArray(rows)) setStandings(rows.slice(0, 8));
      }
    }
    if (sqR.status === "fulfilled") {
      const resp = sqR.value?.response;
      if (Array.isArray(resp) && resp.length > 0) {
        setSquad((resp[0]?.players || []).slice(0, 25));
      }
    }
    if (rrR.status === "fulfilled") {
      const resp = rrR.value?.response;
      if (Array.isArray(resp)) setRecentResults(resp.slice(0, 6));
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const k = kpis ?? FALLBACK_KPIS;
  const handleAsk = (e?: FormEvent) => { e?.preventDefault(); navigate(query.trim() ? `/ask-arsenal?q=${encodeURIComponent(query.trim())}` : "/ask-arsenal"); };

  /* — Next fixture derived data — */
  const nf = nextFixture;
  const homeTeam = nf?.teams?.home;
  const awayTeam = nf?.teams?.away;
  const fixtureDate = nf?.fixture?.date ? new Date(nf.fixture.date) : null;
  if (loading) return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-pulse">
      <div className="h-8 w-72 bg-white/5 rounded-lg" />
      <div className="grid grid-cols-5 gap-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-80 bg-white/[0.03] rounded-2xl border border-white/[0.06]" />)}</div>
      <div className="grid grid-cols-6 gap-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-24 bg-white/[0.03] rounded-xl border border-white/[0.06]" />)}</div>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-5">

      {/* ════════════ HEADER ════════════ */}
      <motion.div {...fadeUp} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-arsenal-red to-red-900 flex items-center justify-center shadow-lg shadow-arsenal-red/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Executive Command Centre</h1>
            <p className="text-[11px] text-white/35">Matchday · Ticketing · Supporter Intelligence · Live API Data</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative rounded-full h-2 w-2 bg-emerald-500" /></span>
            <span className="text-[10px] text-white/40 uppercase tracking-widest">Live</span>
          </div>
          {nf?.league?.logo && <img src={nf.league.logo} alt="" className="h-6 w-6 object-contain opacity-60" />}
        </div>
      </motion.div>

      {/* ════════════ TOP ROW: Next Match + Stadium + Standings ════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        {/* — Next Match Hero — */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
          className={`lg:col-span-3 ${GLASS} p-5 relative overflow-hidden`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest mb-4">
            <Calendar className="w-3.5 h-3.5" /> Next Fixture
          </div>

          {nf ? (
            <>
              <div className="text-center space-y-3 mb-5">
                <p className="text-[10px] text-white/40">{nf.league?.name} · {nf.league?.round}</p>
                <div className="flex items-center justify-center gap-5">
                  {homeTeam?.logo && <img src={homeTeam.logo} alt={homeTeam.name} className="w-14 h-14 object-contain drop-shadow-lg" />}
                  <div>
                    <p className="text-xs text-white/30 mb-1">VS</p>
                    {fixtureDate && (
                      <p className="text-lg font-bold text-white font-mono">{fixtureDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</p>
                    )}
                  </div>
                  {awayTeam?.logo && <img src={awayTeam.logo} alt={awayTeam.name} className="w-14 h-14 object-contain drop-shadow-lg" />}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm font-bold text-white">{homeTeam?.name?.toUpperCase()}</span>
                  <span className="text-white/20">v</span>
                  <span className="text-sm font-bold text-white">{awayTeam?.name?.toUpperCase()}</span>
                </div>
                {fixtureDate && (
                  <div className="flex items-center justify-center gap-3 text-[11px] text-white/40">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{fixtureDate.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{nf.fixture?.venue?.name || "Emirates"}</span>
                  </div>
                )}
              </div>

              {/* Ticket progress */}
              <div className="space-y-2.5">
                {[
                  { label: "General", sold: 55840, cap: 60704, color: "from-arsenal-red to-red-500" },
                  { label: "Hospitality", sold: 6532, cap: 7100, color: "from-[#9C824A] to-amber-600" },
                  { label: "Away", sold: 2850, cap: 3000, color: "from-blue-500 to-blue-400" },
                ].map(t => {
                  const pct = (t.sold / t.cap * 100).toFixed(1);
                  return (
                    <div key={t.label}>
                      <div className="flex justify-between text-[10px] mb-0.5">
                        <span className="text-white/40">{t.label}</span>
                        <span className="text-white/60 font-mono">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: "easeOut" }}
                          className={`h-full rounded-full bg-gradient-to-r ${t.color}`} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/15 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="text-[10px] text-rose-300/80">Clock End lower blocks 20-23 below 75%</span>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-white/30 text-sm">No upcoming fixture data</div>
          )}
        </motion.div>

        {/* — Emirates Stadium Layout — */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
          className={`lg:col-span-6 ${GLASS} p-5 relative overflow-hidden`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
              <Eye className="w-3.5 h-3.5" /> Emirates Stadium — Block Occupancy Map
            </div>
            <span className="text-[10px] text-white/25">12 sections · 60,704 capacity</span>
          </div>
          <EmiratesStadium
            sections={stadiumSections}
            supporters={supporterSeats}
            onSectionClick={(name) => { if (name === "East Stand Lower") navigate("/supporter/AFC-100482"); }}
          />
        </motion.div>

        {/* — League Standings Mini — */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
          className={`lg:col-span-3 ${GLASS} p-5 relative overflow-hidden`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest mb-3">
            <Trophy className="w-3.5 h-3.5" /> Premier League
          </div>
          {standings.length > 0 ? (
            <div className="space-y-0">
              <div className="flex items-center text-[9px] text-white/25 uppercase tracking-wider pb-1 border-b border-white/5 mb-1">
                <span className="w-5">#</span><span className="flex-1">Team</span><span className="w-6 text-center">P</span><span className="w-6 text-center">W</span><span className="w-6 text-center">GD</span><span className="w-8 text-right">Pts</span>
              </div>
              {standings.map((row) => {
                const isArsenal = row.team.id === 42;
                return (
                  <div key={row.rank} className={`flex items-center py-1.5 text-[11px] rounded-lg px-1 ${isArsenal ? "bg-arsenal-red/10 border border-arsenal-red/20" : "hover:bg-white/[0.03]"} transition-colors`}>
                    <span className={`w-5 font-mono text-[10px] ${isArsenal ? "text-arsenal-gold font-bold" : "text-white/30"}`}>{row.rank}</span>
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <img src={row.team.logo} alt="" className="w-4 h-4 object-contain" />
                      <span className={`truncate ${isArsenal ? "text-white font-semibold" : "text-white/60"}`}>{row.team.name}</span>
                    </div>
                    <span className="w-6 text-center font-mono text-white/30">{row.all.played}</span>
                    <span className="w-6 text-center font-mono text-white/40">{row.all.win}</span>
                    <span className={`w-6 text-center font-mono ${row.goalsDiff > 0 ? "text-emerald-400" : row.goalsDiff < 0 ? "text-rose-400" : "text-white/30"}`}>{row.goalsDiff > 0 ? `+${row.goalsDiff}` : row.goalsDiff}</span>
                    <span className={`w-8 text-right font-mono font-bold ${isArsenal ? "text-arsenal-gold" : "text-white/70"}`}>{row.points}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-white/30 text-xs">Loading standings…</div>
          )}

          {/* Recent form */}
          {recentResults.length > 0 && (
            <div className="mt-4 pt-3 border-t border-white/5">
              <p className="text-[9px] text-white/30 uppercase tracking-wider mb-2">Recent Results</p>
              <div className="space-y-1.5">
                {recentResults.slice(0, 4).map((r, i) => {
                  const isHome = r.teams.home.id === 42;
                  const opp = isHome ? r.teams.away : r.teams.home;
                  const arsenalGoals = isHome ? r.goals?.home : r.goals?.away;
                  const oppGoals = isHome ? r.goals?.away : r.goals?.home;
                  const won = arsenalGoals != null && oppGoals != null && arsenalGoals > oppGoals;
                  const draw = arsenalGoals != null && oppGoals != null && arsenalGoals === oppGoals;
                  return (
                    <div key={i} className="flex items-center gap-2 text-[10px]">
                      <span className={`w-4 h-4 rounded flex items-center justify-center text-[8px] font-bold ${won ? "bg-emerald-500/20 text-emerald-400" : draw ? "bg-amber-500/20 text-amber-400" : "bg-rose-500/20 text-rose-400"}`}>
                        {won ? "W" : draw ? "D" : "L"}
                      </span>
                      <img src={opp.logo} alt="" className="w-3.5 h-3.5 object-contain" />
                      <span className="text-white/50 truncate flex-1">{opp.name}</span>
                      <span className="font-mono text-white/70">{arsenalGoals ?? "?"}-{oppGoals ?? "?"}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* ════════════ KPI CARDS ════════════ */}
      <motion.div initial="initial" animate="animate" variants={stagger} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { icon: <Users className="w-4 h-4" />, label: "Unified Supporters", val: fmt(k.unified_supporters), chg: `+${k.unified_supporters_change}%`, s: "g" as const },
          { icon: <Ticket className="w-4 h-4" />, label: "Ticket Utilisation", val: `${k.ticket_utilisation}%`, chg: `${k.ticket_utilisation_change} pp`, s: "r" as const },
          { icon: <PoundSterling className="w-4 h-4" />, label: "Revenue (Season)", val: `£${k.commercial_revenue}M`, chg: `+${k.commercial_revenue_change}%`, s: "g" as const },
          { icon: <CreditCard className="w-4 h-4" />, label: "Renewal Rate", val: `${k.membership_renewal}%`, chg: `${k.membership_renewal_change} pp`, s: "r" as const },
          { icon: <AlertTriangle className="w-4 h-4" />, label: "At-Risk Members", val: fmt(k.at_risk_members), chg: k.at_risk_label, s: "a" as const },
          { icon: <Headphones className="w-4 h-4" />, label: "Open Cases", val: `${k.unresolved_cases}`, chg: k.unresolved_label, s: "a" as const },
        ].map((c, i) => {
          const color = c.s === "g" ? "text-emerald-400" : c.s === "r" ? "text-rose-400" : "text-amber-400";
          const TI = c.s === "g" ? TrendingUp : c.s === "r" ? TrendingDown : Zap;
          return (
            <motion.div key={i} variants={fadeUp}
              className={`${GLASS_SM} p-4 ${GLASS_HOVER} group relative overflow-hidden`}>
              <div className={GLOW_LINE} />
              <div className="flex items-center justify-between mb-2">
                <div className="p-1.5 rounded-lg bg-arsenal-red/10 text-arsenal-gold">{c.icon}</div>
                <div className={`flex items-center gap-1 text-[10px] font-medium ${color}`}><TI className="w-3 h-3" />{c.chg}</div>
              </div>
              <p className="text-[9px] text-white/35 uppercase tracking-wider mb-0.5">{c.label}</p>
              <p className="font-mono text-xl font-bold text-white">{c.val}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ════════════ MIDDLE ROW: Squad Strip + Charts ════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        {/* Squad Photo Strip */}
        <motion.div {...fadeUp} className={`lg:col-span-4 ${GLASS} p-5 relative overflow-hidden`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
              <Activity className="w-3.5 h-3.5" /> First Team Squad
            </div>
            <button onClick={() => navigate("/players")} className="text-[10px] text-white/30 hover:text-white/60 flex items-center gap-1 transition-colors">
              View All <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {squad.length > 0 ? (
            <div className="grid grid-cols-5 gap-2">
              {squad.slice(0, 15).map((p) => (
                <div key={p.id} className="flex flex-col items-center gap-1 group/p cursor-pointer" onClick={() => navigate("/players")}>
                  <div className="relative">
                    <img src={p.photo} alt={p.name} className="w-10 h-10 rounded-full object-cover border border-white/10 group-hover/p:border-arsenal-red/50 transition-colors bg-white/5" />
                    {p.number && <span className="absolute -bottom-0.5 -right-0.5 text-[7px] font-mono font-bold text-white bg-arsenal-red/80 rounded-full w-3.5 h-3.5 flex items-center justify-center">{p.number}</span>}
                  </div>
                  <span className="text-[8px] text-white/40 text-center leading-tight truncate w-full group-hover/p:text-white/70 transition-colors">{p.name.split(" ").pop()}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-white/20 text-xs">Loading squad…</div>
          )}
        </motion.div>

        {/* Utilisation Trend */}
        <motion.div {...fadeUp} className={`lg:col-span-5 ${GLASS} p-5 relative overflow-hidden`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Ticket Utilisation Trend</h3>
              <p className="text-[10px] text-white/30">M1–M12 · 95% target</p>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/10 border border-rose-500/15">
              <TrendingDown className="w-3 h-3 text-rose-400" />
              <span className="text-[10px] text-rose-300">-5 pp</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={util.length > 0 ? util : FALLBACK_UTIL} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs><linearGradient id="ug" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EF0107" stopOpacity={0.3} /><stop offset="100%" stopColor="#EF0107" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="fixture" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} />
              <YAxis domain={[88, 99]} axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip content={<ChartTip />} />
              <ReferenceLine y={95} stroke="#9C824A" strokeDasharray="4 3" strokeWidth={1} label={{ value: "Target", position: "right", fill: "#9C824A", fontSize: 8 }} />
              <Area type="monotone" dataKey="utilisation" stroke="#EF0107" strokeWidth={2} fill="url(#ug)" dot={{ r: 2.5, fill: "#1a1a2e", stroke: "#EF0107", strokeWidth: 1.5 }} activeDot={{ r: 5, stroke: "#EF0107", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Revenue + Membership */}
        <div className="lg:col-span-3 space-y-5">
          <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
            <div className={GLOW_LINE} />
            <h3 className="text-xs font-semibold text-white mb-2">Revenue Streams (£M)</h3>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart data={REVENUE_BREAKDOWN} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="cat" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 9 }} width={70} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={10}>
                  {REVENUE_BREAKDOWN.map((d, i) => <Cell key={i} fill={d.color} fillOpacity={0.6} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
            <div className={GOLD_LINE} />
            <h3 className="text-xs font-semibold text-white mb-2">Membership Tiers</h3>
            <div className="flex items-center gap-3">
              <ResponsiveContainer width={70} height={70}>
                <PieChart><Pie data={MEMBERSHIP_TIERS} dataKey="value" cx="50%" cy="50%" innerRadius={20} outerRadius={32} strokeWidth={0}>
                  {MEMBERSHIP_TIERS.map((m, i) => <Cell key={i} fill={m.color} fillOpacity={0.6} />)}
                </Pie></PieChart>
              </ResponsiveContainer>
              <div className="space-y-0.5 flex-1">
                {MEMBERSHIP_TIERS.map(m => (
                  <div key={m.name} className="flex items-center justify-between text-[9px]">
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} /><span className="text-white/40">{m.name}</span></span>
                    <span className="text-white/60 font-mono">{fmt(m.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ════════════ BOTTOM ROW: At-Risk Alert + Ask Arsenal ════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Alex Morgan spotlight */}
        <motion.div {...fadeUp} className={`${GLASS} p-5 relative overflow-hidden cursor-pointer ${GLASS_HOVER}`}
          onClick={() => navigate("/supporter/AFC-100482")}>
          <div className={GOLD_LINE} />
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#C5A55A] to-[#9C824A] flex items-center justify-center shadow-lg shadow-[#9C824A]/20">
                <UserCircle className="w-7 h-7 text-white" />
              </div>
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center"><Star className="w-3 h-3 text-white" /></span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Alex Morgan</h3>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#9C824A]/20 border border-[#9C824A]/30 text-[#C5A55A] font-mono">AFC-100482</span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/20 text-amber-400">At Risk</span>
              </div>
              <p className="text-[11px] text-white/40 mt-0.5">Gold Member · Block 26, East Stand · Attendance declining 12→8</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-[10px] text-white/30">Lifetime: <span className="text-white/60 font-mono">£12,480</span></span>
                <span className="text-[10px] text-white/30">Risk: <span className="text-amber-400 font-mono">68/100</span></span>
                <span className="text-[10px] text-white/30">Cases: <span className="text-rose-400 font-mono">1 open</span></span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white/40" />
          </div>
        </motion.div>

        {/* Ask Arsenal */}
        <motion.div {...fadeUp} className={`${GLASS} p-5 relative overflow-hidden`}>
          <div className="absolute -right-32 -top-32 w-64 h-64 bg-arsenal-red/5 rounded-full blur-3xl pointer-events-none" />
          <div className={GLOW_LINE} />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-3 shrink-0">
              <div className="p-2 rounded-lg bg-arsenal-red/10"><Sparkles className="w-4 h-4 text-arsenal-gold" /></div>
              <div>
                <h3 className="text-sm font-semibold text-white">Ask Arsenal</h3>
                <p className="text-[10px] text-white/30">Genie-powered intelligence</p>
              </div>
            </div>
            <form onSubmit={handleAsk} className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20" />
                <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Why is ticket utilisation declining?" className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-xs placeholder-white/15 focus:outline-none focus:border-arsenal-red/40 transition-all backdrop-blur-xl" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-lg bg-arsenal-red/80 hover:bg-arsenal-red text-white text-xs font-semibold flex items-center gap-1.5 transition-colors backdrop-blur-xl">
                Ask <ArrowRight className="w-3 h-3" />
              </button>
            </form>
          </div>
        </motion.div>
      </div>

    </div>
  );
}
