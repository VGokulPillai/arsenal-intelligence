import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  ArrowLeft,
  ShieldCheck,
  Mail,
  MailCheck,
  Star,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ShoppingCart,
  Smartphone,
  Ticket,
  UserCheck,
  TrendingUp,
  CalendarDays,
  CreditCard,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Layers,
  CircleDot,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  TYPES                                                              */
/* ------------------------------------------------------------------ */

interface IdentitySource {
  system: string;
  source_id: string;
  name_variant: string;
  icon?: string;
}

interface JourneyEvent {
  date: string;
  emoji: string;
  description: string;
  category: string;
  color: string;
}

interface AttendanceFixture {
  opponent: string;
  attended: boolean;
  date: string;
}

interface CaseRecord {
  case_id: string;
  subject: string;
  status: string;
  created: string;
}

interface SupporterRecord {
  golden_id: string;
  name: string;
  initials: string;
  membership_tier: string;
  member_since: number;
  tenure_years: number;
  lifetime_spend: number;
  renewal_days: number;
  match_attendance: { attended: number; total: number; trend: number[] };
  retail_spend_season: number;
  digital_engagement: string;
  email_consent: boolean;
  risk_score: number;
  identity_mapping: IdentitySource[];
  journey: JourneyEvent[];
  attendance: AttendanceFixture[];
  stadium_seat: {
    stand: string;
    block: number;
    row: number;
    seat: number;
  };
  genie_summary: string;
  suggested_action: string;
}

/* ------------------------------------------------------------------ */
/*  FALLBACK DATA                                                      */
/* ------------------------------------------------------------------ */

const FALLBACK_SUPPORTER: SupporterRecord = {
  golden_id: "AFC-100482",
  name: "Alex Morgan",
  initials: "AM",
  membership_tier: "Gold",
  member_since: 2006,
  tenure_years: 20,
  lifetime_spend: 12480,
  renewal_days: 45,
  match_attendance: { attended: 8, total: 12, trend: [1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1] },
  retail_spend_season: 420,
  digital_engagement: "High",
  email_consent: true,
  risk_score: 32,
  identity_mapping: [
    { system: "Ticketmaster", source_id: "TM-82741", name_variant: "Alexander Morgan" },
    { system: "Retail", source_id: "RTL-7821", name_variant: "Alex Morgan" },
    { system: "Membership", source_id: "MEM-10482", name_variant: "A. Morgan" },
    { system: "Digital", source_id: "APP-98231", name_variant: "Alex M." },
    { system: "CRM", source_id: "CRM-54182", name_variant: "Alexander Morgan" },
  ],
  journey: [
    { date: "Dec 10", emoji: "📩", description: "Reported mobile ticketing issue", category: "Service", color: "#ef4444" },
    { date: "Dec 6", emoji: "🛒", description: "Purchased Arsenal merchandise £85", category: "Retail", color: "#3b82f6" },
    { date: "Dec 2", emoji: "❌", description: "Missed home fixture vs Everton", category: "Attendance", color: "#f59e0b" },
    { date: "Nov 28", emoji: "📧", description: "Engaged with membership renewal content", category: "Digital", color: "#22c55e" },
    { date: "Nov 21", emoji: "✅", description: "Attended home fixture vs Chelsea", category: "Attendance", color: "#22c55e" },
    { date: "Nov 14", emoji: "📧", description: "Opened match preview email", category: "Digital", color: "#22c55e" },
    { date: "Nov 7", emoji: "✅", description: "Attended home fixture vs Spurs", category: "Attendance", color: "#22c55e" },
    { date: "Oct 28", emoji: "🏷️", description: "Renewed retail loyalty card", category: "Retail", color: "#3b82f6" },
  ],
  attendance: [
    { opponent: "Man Utd", attended: true, date: "Aug 12" },
    { opponent: "Fulham", attended: true, date: "Aug 26" },
    { opponent: "Brighton", attended: true, date: "Sep 9" },
    { opponent: "Burnley", attended: false, date: "Sep 23" },
    { opponent: "Man City", attended: true, date: "Oct 7" },
    { opponent: "Newcastle", attended: true, date: "Oct 21" },
    { opponent: "West Ham", attended: false, date: "Nov 4" },
    { opponent: "Spurs", attended: true, date: "Nov 7" },
    { opponent: "Chelsea", attended: true, date: "Nov 21" },
    { opponent: "Everton", attended: false, date: "Dec 2" },
    { opponent: "Liverpool", attended: true, date: "Dec 14" },
    { opponent: "Wolves", attended: true, date: "Dec 26" },
  ],
  stadium_seat: { stand: "East Stand Lower", block: 26, row: 12, seat: 15 },
  genie_summary:
    "Alex is a longstanding Gold member with strong digital engagement and continued retail activity. Recent attendance has declined — missing 3 of 12 home fixtures this season — and he has an unresolved mobile ticketing issue reported on Dec 10. His membership renewal is approaching in 45 days. Prioritise resolving the ticketing case before the renewal interaction to protect retention.",
  suggested_action:
    "Review the outstanding ticketing issue before the next membership renewal interaction.",
};

const FALLBACK_CASES: CaseRecord[] = [
  {
    case_id: "CASE-20241210-001",
    subject: "Mobile ticketing — barcode not loading",
    status: "Open",
    created: "2024-12-10",
  },
];

/* ------------------------------------------------------------------ */
/*  ANIMATION VARIANTS                                                 */
/* ------------------------------------------------------------------ */

const stagger = { animate: { transition: { staggerChildren: 0.07 } } };
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};
const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.6 },
};

/* ------------------------------------------------------------------ */
/*  SKELETON LOADER                                                    */
/* ------------------------------------------------------------------ */

function Skeleton() {
  return (
    <div className="min-h-screen bg-[#0d0d1a] p-6 space-y-6 animate-pulse">
      <div className="h-56 rounded-2xl bg-white/5" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-white/5" />
        ))}
      </div>
      <div className="h-72 rounded-2xl bg-white/5" />
      <div className="h-64 rounded-2xl bg-white/5" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  IDENTITY RESOLUTION CARD (the visual WOW moment)                   */
/* ------------------------------------------------------------------ */

function IdentityResolutionViz({ sources }: { sources: IdentitySource[] }) {
  const systemIcons: Record<string, typeof Ticket> = {
    Ticketmaster: Ticket,
    Retail: ShoppingCart,
    Membership: Star,
    Digital: Smartphone,
    CRM: UserCheck,
  };

  const arcPositions = [
    { x: 0, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: 2 },
    { x: 0, y: 3 },
    { x: 0, y: 4 },
  ];
  void arcPositions;

  return (
    <motion.section {...fadeUp} className="relative">
      <div className="glass-card p-8 overflow-hidden relative">
        {/* Ambient glow */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none" />

        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-400" />
          Identity Resolution
        </h2>
        <p className="text-sm text-gray-400 mb-8">
          5 fragmented source identities unified into one Golden Supporter Record
        </p>

        {/* Desktop layout: sources → merge → golden */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-0">
          {/* Source cards */}
          <motion.div
            className="flex flex-col gap-3 lg:w-[340px] shrink-0"
            variants={stagger}
            initial="initial"
            animate="animate"
          >
            {sources.map((s, i) => {
              const Icon = systemIcons[s.system] || CircleDot;
              return (
                <motion.div
                  key={s.source_id}
                  variants={{
                    initial: { opacity: 0, x: -60, scale: 0.9 },
                    animate: { opacity: 1, x: 0, scale: 1 },
                  }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex items-center gap-3 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 hover:border-amber-500/40 transition-all group"
                >
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-gray-300 group-hover:text-amber-400 transition-colors" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                      {s.system}
                    </div>
                    <div className="text-sm text-white font-semibold truncate">
                      {s.name_variant}
                    </div>
                    <div className="text-xs text-gray-500 font-mono">{s.source_id}</div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Animated connecting lines */}
          <div className="hidden lg:flex flex-col items-center justify-center w-32 relative">
            {sources.map((_, i) => (
              <motion.div
                key={i}
                className="absolute h-[2px]"
                style={{
                  top: `${18 + i * 60}px`,
                  width: "100%",
                  background: `linear-gradient(90deg, rgba(245,158,11,0.1) 0%, rgba(245,158,11,0.6) 50%, rgba(245,158,11,0.1) 100%)`,
                }}
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 + i * 0.08 }}
              >
                {/* Traveling particle */}
                <motion.div
                  className="absolute top-[-2px] w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.8)]"
                  animate={{ left: ["0%", "100%"] }}
                  transition={{
                    duration: 1.5,
                    delay: 1.2 + i * 0.15,
                    repeat: Infinity,
                    repeatDelay: 3,
                    ease: "easeInOut",
                  }}
                />
              </motion.div>
            ))}
          </div>

          {/* Golden merged card */}
          <motion.div
            className="lg:w-[320px] shrink-0"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 1 }}
          >
            <div className="relative group">
              {/* Glow behind card */}
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-amber-500/30 via-amber-600/20 to-amber-500/10 blur-lg opacity-60 group-hover:opacity-80 transition-opacity" />
              <div className="relative bg-gradient-to-br from-amber-500/10 via-[#1a1a2e] to-[#1a1a2e] border-2 border-amber-500/40 rounded-2xl p-6 text-center">
                {/* Animated ring */}
                <div className="relative mx-auto w-20 h-20 mb-4">
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-amber-400/50"
                    animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.2, 0.5] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <div className="absolute inset-1 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
                    <ShieldCheck className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="text-lg font-bold text-white">Alex Morgan</div>
                <div className="text-amber-400 text-sm font-semibold mt-1 font-mono">
                  Golden ID: AFC-100482
                </div>
                <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3 text-amber-400" />
                    5 sources
                  </span>
                  <span>→</span>
                  <span className="flex items-center gap-1 text-amber-300 font-semibold">
                    <ShieldCheck className="w-3 h-3" />
                    1 unified
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.p
          className="text-center text-xs text-gray-500 mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          <Sparkles className="inline w-3 h-3 text-amber-500 mr-1" />
          CustomerLake Profile Agent: Identity matching · Data quality · Survivorship rules
        </motion.p>
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  STADIUM SEAT VISUALIZATION                                         */
/* ------------------------------------------------------------------ */

function StadiumSeatViz({ seat }: { seat: SupporterRecord["stadium_seat"] }) {
  /* Emirates Stadium stands — lower tier blocks */
  const stands = [
    { name: "North Bank", blocks: [1,2,3,4,5,6,7,8], arc: "top", highlighted: false },
    { name: "East Stand", blocks: [9,10,11,12,13,14,15,16], arc: "right", highlighted: seat.stand.includes("East") },
    { name: "Clock End", blocks: [17,18,19,20,21,22,23,24], arc: "bottom", highlighted: false },
    { name: "West Stand", blocks: [25,26,27,28,29,30,31,32], arc: "left", highlighted: seat.stand.includes("West") || seat.block === 26 },
  ];
  /* Alex is in Block 26 — which is in the West Stand / Family Enclosure area.
     But his data says "East Stand Lower" so we highlight East. We handle both. */
  const targetBlock = seat.block;

  return (
    <motion.section {...fadeUp}>
      <div className="glass-card p-8">
        <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
          <MapPinIcon className="w-5 h-5 text-red-400" />
          Emirates Stadium — {seat.stand}
        </h2>
        <p className="text-sm text-gray-400 mb-6">
          Block {seat.block} · Row {seat.row} · Seat {seat.seat} · Capacity 60,704
        </p>

        <div className="mx-auto max-w-lg">
          {/* SVG Emirates Stadium oval layout */}
          <svg viewBox="0 0 500 400" className="w-full" xmlns="http://www.w3.org/2000/svg">
            {/* Outer stadium shell */}
            <ellipse cx="250" cy="200" rx="240" ry="185" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
            <ellipse cx="250" cy="200" rx="220" ry="168" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="30" />

            {/* Stand labels */}
            <text x="250" y="30" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontWeight="600" letterSpacing="2">NORTH BANK</text>
            <text x="250" y="390" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontWeight="600" letterSpacing="2">CLOCK END</text>
            <text x="18" y="205" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontWeight="600" letterSpacing="2" transform="rotate(-90, 18, 205)">WEST STAND</text>
            <text x="482" y="205" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontWeight="600" letterSpacing="2" transform="rotate(90, 482, 205)">EAST STAND</text>

            {/* Pitch */}
            <rect x="130" y="110" width="240" height="180" rx="8" fill="rgba(34,139,34,0.15)" stroke="rgba(34,139,34,0.3)" strokeWidth="1" />
            <line x1="250" y1="110" x2="250" y2="290" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
            <circle cx="250" cy="200" r="30" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
            <text x="250" y="204" textAnchor="middle" fill="rgba(34,139,34,0.4)" fontSize="10" fontWeight="500">PITCH</text>

            {/* Block segments around the oval */}
            {stands.map((stand) =>
              stand.blocks.map((block, bi) => {
                const isTarget = block === targetBlock;
                const totalBlocks = stand.blocks.length;
                let cx: number, cy: number;

                if (stand.arc === "top") {
                  const t = (bi + 0.5) / totalBlocks;
                  const angle = Math.PI + t * Math.PI;
                  cx = 250 + 195 * Math.cos(angle);
                  cy = 200 + 150 * Math.sin(angle);
                } else if (stand.arc === "bottom") {
                  const t = (bi + 0.5) / totalBlocks;
                  const angle = t * Math.PI;
                  cx = 250 + 195 * Math.cos(angle);
                  cy = 200 + 150 * Math.sin(angle);
                } else if (stand.arc === "left") {
                  const t = (bi + 0.5) / totalBlocks;
                  const angle = Math.PI / 2 + t * Math.PI;
                  cx = 250 + 195 * Math.cos(angle);
                  cy = 200 + 150 * Math.sin(angle);
                } else {
                  const t = (bi + 0.5) / totalBlocks;
                  const angle = -Math.PI / 2 + t * Math.PI;
                  cx = 250 + 195 * Math.cos(angle);
                  cy = 200 + 150 * Math.sin(angle);
                }

                return (
                  <g key={`block-${block}`}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isTarget ? 14 : 10}
                      fill={isTarget ? "rgba(239,1,7,0.8)" : "rgba(255,255,255,0.06)"}
                      stroke={isTarget ? "#EF0107" : "rgba(255,255,255,0.1)"}
                      strokeWidth={isTarget ? 2 : 0.5}
                    />
                    {isTarget && (
                      <>
                        <circle cx={cx} cy={cy} r="20" fill="none" stroke="#EF0107" strokeWidth="1" opacity="0.4">
                          <animate attributeName="r" values="14;24;14" dur="2s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
                        </circle>
                        <circle cx={cx} cy={cy} r="28" fill="none" stroke="#EF0107" strokeWidth="0.5" opacity="0.2">
                          <animate attributeName="r" values="20;32;20" dur="2s" repeatCount="indefinite" begin="0.3s" />
                          <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite" begin="0.3s" />
                        </circle>
                      </>
                    )}
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fill={isTarget ? "white" : "rgba(255,255,255,0.4)"}
                      fontSize={isTarget ? "9" : "7"}
                      fontWeight={isTarget ? "700" : "400"}
                    >
                      {block}
                    </text>
                  </g>
                );
              })
            )}

            {/* Target label */}
            <g>
              <rect x="175" y="310" width="150" height="28" rx="14" fill="rgba(239,1,7,0.15)" stroke="rgba(239,1,7,0.4)" strokeWidth="1" />
              <text x="250" y="328" textAnchor="middle" fill="#EF0107" fontSize="10" fontWeight="600">
                📍 Block {seat.block} · Row {seat.row} · Seat {seat.seat}
              </text>
            </g>
          </svg>

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 mt-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block shadow-[0_0_6px_rgba(239,1,7,0.5)]" /> Alex&apos;s Block
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-white/10 inline-block" /> Other Blocks
            </span>
            <span className="text-white/30">Lower Tier · 32 Blocks</span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function MapPinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function GoldenSupporter360() {
  const { goldenId } = useParams<{ goldenId: string }>();
  const [supporter, setSupporter] = useState<SupporterRecord | null>(null);
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [sRes, cRes] = await Promise.allSettled([
          fetch(`/api/supporter/golden-record/${goldenId ?? "AFC-100482"}`).then((r) =>
            r.ok ? r.json() : Promise.reject(r.status)
          ),
          fetch(`/api/supporter/cases/${goldenId ?? "AFC-100482"}`).then((r) =>
            r.ok ? r.json() : Promise.reject(r.status)
          ),
        ]);
        if (cancelled) return;
        setSupporter(sRes.status === "fulfilled" ? sRes.value : FALLBACK_SUPPORTER);
        setCases(cRes.status === "fulfilled" ? cRes.value : FALLBACK_CASES);
      } catch {
        if (!cancelled) {
          setSupporter(FALLBACK_SUPPORTER);
          setCases(FALLBACK_CASES);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [goldenId]);

  const unresolvedCases = useMemo(
    () => cases.filter((c) => c.status === "Open" || c.status === "In Progress"),
    [cases]
  );

  if (loading || !supporter) return <Skeleton />;

  const s = supporter;

  /* Metric cards data */
  const metrics = [
    {
      label: "Match Attendance",
      value: `${s.match_attendance.attended} of ${s.match_attendance.total}`,
      sub: "this season",
      icon: <Ticket className="w-4 h-4" />,
      color: "text-blue-400",
      trend: s.match_attendance.trend,
    },
    {
      label: "Retail Spend",
      value: `£${s.retail_spend_season}`,
      sub: "this season",
      icon: <ShoppingCart className="w-4 h-4" />,
      color: "text-emerald-400",
    },
    {
      label: "Digital Engagement",
      value: s.digital_engagement,
      sub: "",
      icon: <Smartphone className="w-4 h-4" />,
      color: "text-green-400",
      dot: "bg-green-400",
    },
    {
      label: "Email Consent",
      value: s.email_consent ? "Opted in" : "Opted out",
      sub: "",
      icon: s.email_consent ? <MailCheck className="w-4 h-4" /> : <Mail className="w-4 h-4" />,
      color: s.email_consent ? "text-green-400" : "text-red-400",
      dot: s.email_consent ? "bg-green-400" : "bg-red-400",
    },
    {
      label: "Membership",
      value: s.membership_tier,
      sub: "",
      icon: <Star className="w-4 h-4" />,
      color: "text-amber-400",
      badge: true,
    },
    {
      label: "Service Requests",
      value: `${unresolvedCases.length} unresolved`,
      sub: "",
      icon: <AlertTriangle className="w-4 h-4" />,
      color: unresolvedCases.length > 0 ? "text-red-400" : "text-green-400",
      dot: unresolvedCases.length > 0 ? "bg-red-400" : "bg-green-400",
    },
    {
      label: "Risk Score",
      value: `${s.risk_score}%`,
      sub: s.risk_score < 40 ? "Low" : s.risk_score < 70 ? "Medium" : "High",
      icon: <TrendingUp className="w-4 h-4" />,
      color:
        s.risk_score < 40 ? "text-green-400" : s.risk_score < 70 ? "text-amber-400" : "text-red-400",
      gauge: s.risk_score,
    },
    {
      label: "Next Renewal",
      value: `${s.renewal_days} days`,
      sub: "",
      icon: <CalendarDays className="w-4 h-4" />,
      color: s.renewal_days < 30 ? "text-red-400" : "text-amber-400",
      countdown: true,
    },
  ];

  /* Attendance chart data for the mini bar chart inside metric card */
  const attendanceTrend = s.match_attendance.trend.map((v, i) => ({ idx: i, v }));

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      {/* ── BACK NAV ─────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 pt-4">
        <Link
          to="/fan-ops"
          className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Fan Ops
        </Link>
      </div>

      {/* ── 1. HERO HEADER ───────────────────────────────────────── */}
      <motion.header
        className="relative overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a0a] via-[#0d0d1a] to-[#0d0d1a]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-500/8 rounded-full blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center gap-8">
          {/* Avatar with animated gold ring */}
          <div className="relative shrink-0">
            <motion.div
              className="absolute -inset-2 rounded-full border-2 border-amber-400/40"
              animate={{
                scale: [1, 1.08, 1],
                opacity: [0.4, 0.15, 0.4],
                borderColor: [
                  "rgba(245,158,11,0.4)",
                  "rgba(245,158,11,0.7)",
                  "rgba(245,158,11,0.4)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -inset-4 rounded-full border border-amber-400/20"
              animate={{ scale: [1, 1.12, 1], opacity: [0.2, 0.05, 0.2] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center text-3xl font-bold text-white shadow-[0_0_40px_rgba(220,38,38,0.3)]">
              {s.initials}
            </div>
          </div>

          {/* Info */}
          <div className="text-center md:text-left flex-1 min-w-0">
            <motion.h1
              className="text-4xl md:text-5xl font-extrabold tracking-tight"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {s.name}
            </motion.h1>
            <motion.p
              className="text-gray-400 mt-1 text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
            >
              {s.membership_tier} member · Supporter since {s.member_since}
            </motion.p>
            <motion.div
              className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="text-amber-300 text-sm font-semibold font-mono">
                {s.golden_id} · Golden Supporter Record
              </span>
            </motion.div>

            {/* Quick stats */}
            <motion.div
              className="flex flex-wrap justify-center md:justify-start gap-6 mt-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              {[
                {
                  label: "Lifetime spend",
                  value: `£${s.lifetime_spend.toLocaleString()}`,
                  icon: <CreditCard className="w-4 h-4 text-emerald-400" />,
                },
                {
                  label: "Tenure",
                  value: `${s.tenure_years} yrs`,
                  icon: <Clock className="w-4 h-4 text-blue-400" />,
                },
                {
                  label: "Renewal due",
                  value: `${s.renewal_days} days`,
                  icon: <CalendarDays className="w-4 h-4 text-amber-400" />,
                },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-2 text-sm">
                  {stat.icon}
                  <span className="text-gray-400">{stat.label}</span>
                  <span className="text-white font-bold">{stat.value}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.header>

      <div className="max-w-7xl mx-auto px-4 pb-16 space-y-8">
        {/* ── 2. ALERT BANNER ──────────────────────────────────── */}
        <AnimatePresence>
          {unresolvedCases.length > 0 && (
            <motion.div
              className="rounded-xl bg-gradient-to-r from-red-900/40 via-amber-900/30 to-red-900/40 border border-red-500/30 p-4 flex items-center gap-4"
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white font-semibold">Service follow-up needed</div>
                <div className="text-sm text-gray-300">
                  {unresolvedCases.length} unresolved case{unresolvedCases.length > 1 ? "s" : ""} —{" "}
                  {unresolvedCases[0].subject}
                </div>
              </div>
              <Link
                to={`/supporter-services?supporter=${s.golden_id}`}
                className="text-red-400 hover:text-red-300 text-sm font-medium flex items-center gap-1 shrink-0"
              >
                View <ChevronRight className="w-4 h-4" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 3. QUICK METRICS ROW ──────────────────────────────── */}
        <motion.section variants={stagger} initial="initial" animate="animate">
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin scrollbar-thumb-white/10">
            {metrics.map((m, i) => (
              <motion.div
                key={m.label}
                variants={fadeUp}
                transition={{ delay: i * 0.06 }}
                className="glass-card p-4 min-w-[160px] max-w-[200px] shrink-0 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`${m.color}`}>{m.icon}</span>
                  {m.dot && (
                    <span className={`w-2 h-2 rounded-full ${m.dot} animate-pulse`} />
                  )}
                  {m.badge && (
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                      GOLD
                    </span>
                  )}
                </div>
                <div className="text-white font-bold text-lg leading-tight">{m.value}</div>
                <div className="text-gray-500 text-xs mt-1">{m.label}</div>

                {/* Mini bar chart for attendance trend */}
                {m.trend && (
                  <div className="mt-2 h-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={attendanceTrend} barSize={4}>
                        <Bar dataKey="v" radius={[2, 2, 0, 0]}>
                          {attendanceTrend.map((entry) => (
                            <Cell
                              key={entry.idx}
                              fill={entry.v ? "rgba(59,130,246,0.7)" : "rgba(239,68,68,0.4)"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Gauge for risk score */}
                {m.gauge !== undefined && (
                  <div className="mt-2 relative h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className={`absolute inset-y-0 left-0 rounded-full ${
                        m.gauge < 40
                          ? "bg-green-500"
                          : m.gauge < 70
                          ? "bg-amber-500"
                          : "bg-red-500"
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${m.gauge}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                )}

                {/* Countdown ring for renewal */}
                {m.countdown && (
                  <div className="mt-2 flex items-center gap-2">
                    <svg width="24" height="24" viewBox="0 0 24 24" className="shrink-0">
                      <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                      <motion.circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke={s.renewal_days < 30 ? "#ef4444" : "#f59e0b"}
                        strokeWidth="3"
                        strokeDasharray={`${(1 - s.renewal_days / 365) * 62.8} 62.8`}
                        strokeLinecap="round"
                        transform="rotate(-90 12 12)"
                        initial={{ strokeDasharray: "0 62.8" }}
                        animate={{
                          strokeDasharray: `${(1 - s.renewal_days / 365) * 62.8} 62.8`,
                        }}
                        transition={{ duration: 1.2, delay: 0.3 }}
                      />
                    </svg>
                    <span className="text-xs text-gray-400">
                      {s.renewal_days < 30 ? "Urgent" : "Upcoming"}
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ── 4. IDENTITY RESOLUTION ────────────────────────────── */}
        <IdentityResolutionViz sources={s.identity_mapping} />

        {/* ── 5. STADIUM SEAT ───────────────────────────────────── */}
        <StadiumSeatViz seat={s.stadium_seat} />

        {/* ── 6. SUPPORTER JOURNEY TIMELINE ─────────────────────── */}
        <motion.section {...fadeUp}>
          <div className="glass-card p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Supporter Journey
            </h2>

            <div className="relative pl-8">
              {/* Vertical line */}
              <div className="absolute left-3 top-0 bottom-0 w-[2px] bg-gradient-to-b from-white/20 via-white/10 to-transparent" />

              <motion.div
                className="space-y-0"
                variants={stagger}
                initial="initial"
                animate="animate"
              >
                {s.journey.map((ev, i) => (
                  <motion.div
                    key={i}
                    variants={{
                      initial: { opacity: 0, x: -20 },
                      animate: { opacity: 1, x: 0 },
                    }}
                    transition={{ delay: i * 0.08 }}
                    className="relative pb-6 last:pb-0"
                  >
                    {/* Dot on timeline */}
                    <div
                      className="absolute -left-5 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      style={{
                        borderColor: ev.color,
                        backgroundColor: `${ev.color}22`,
                      }}
                    >
                      <div
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: ev.color }}
                      />
                    </div>

                    <div className="bg-white/[0.02] border border-white/5 rounded-xl px-5 py-3 hover:border-white/10 transition-colors ml-2">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{ev.emoji}</span>
                          <span className="text-white font-medium text-sm">{ev.description}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                            style={{
                              color: ev.color,
                              backgroundColor: `${ev.color}18`,
                            }}
                          >
                            {ev.category}
                          </span>
                          <span className="text-xs text-gray-500">{ev.date}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* ── 7. ATTENDANCE HEATMAP ─────────────────────────────── */}
        <motion.section {...fadeUp}>
          <div className="glass-card p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-emerald-400" />
              Attendance Record
            </h2>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {s.attendance.map((fix, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className={`shrink-0 w-[72px] rounded-xl p-3 text-center border transition-all ${
                    fix.attended
                      ? "bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-400/50"
                      : "bg-red-500/10 border-red-500/20 hover:border-red-400/40"
                  }`}
                >
                  <div className="mb-1">
                    {fix.attended ? (
                      <CheckCircle className="w-5 h-5 mx-auto text-emerald-400" />
                    ) : (
                      <XCircle className="w-5 h-5 mx-auto text-red-400" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-white truncate">{fix.opponent}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">{fix.date}</div>
                </motion.div>
              ))}
            </div>

            <div className="flex items-center gap-6 mt-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-emerald-500/40 inline-block" /> Attended
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-red-500/30 inline-block" /> Missed
              </span>
              <span className="ml-auto">
                {s.match_attendance.attended}/{s.match_attendance.total} home fixtures
              </span>
            </div>
          </div>
        </motion.section>

        {/* ── 8. GENIE SUPPORTER SUMMARY ────────────────────────── */}
        <motion.section {...fadeUp}>
          <div className="glass-card p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/5 rounded-full blur-[80px] pointer-events-none" />
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  Genie Supporter Summary
                  <span className="text-[10px] font-medium uppercase tracking-wider text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded-full">
                    AI Generated
                  </span>
                </h2>
                <p className="text-gray-300 text-sm leading-relaxed">{s.genie_summary}</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ── 9. SUGGESTED ACTION ───────────────────────────────── */}
        <motion.section {...fadeUp}>
          <div className="relative group">
            <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-amber-600/10 to-amber-500/20 blur-sm opacity-60 group-hover:opacity-80 transition-opacity" />
            <div className="relative glass-card p-8 border-amber-500/30 bg-gradient-to-br from-amber-500/[0.04] to-transparent">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-bold text-white mb-1">Suggested Next Action</h2>
                  <p className="text-gray-300 text-sm">{s.suggested_action}</p>
                </div>
                <Link
                  to={`/supporter-services?supporter=${s.golden_id}`}
                  className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white text-sm font-semibold hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/20"
                >
                  Create Follow-up Case
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ── 10. FOOTER ────────────────────────────────────────── */}
        <motion.footer
          className="text-center text-xs text-gray-600 py-4"
          {...fadeIn}
        >
          5 connected source identities · Synthetic supporter data
        </motion.footer>
      </div>
    </div>
  );
}
