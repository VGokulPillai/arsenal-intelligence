import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  RefreshCw,
  TrendingDown,
  AlertCircle,
  Mail,
  Heart,
  Users,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Zap,
  Eye,
  Target,
  MessageSquare,
  BarChart3,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface EngagementKPI {
  label: string;
  value: string;
  raw: number;
  icon: typeof RefreshCw;
  color: string;
  bgColor: string;
  borderColor: string;
}

interface FeaturedSupporter {
  name: string;
  initials: string;
  avatarColor: string;
  avatarBorder: string;
  segment: string;
  description: string;
  action: string;
  goldenId?: string;
  link?: string;
}

interface EngagementOpportunity {
  segment: string;
  count: number;
  action: string;
}

interface AtRiskSupporter {
  name: string;
  golden_id: string;
  risk_score: number;
  reasons: string[];
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const KPIS: EngagementKPI[] = [
  {
    label: "Members renewing in 60 days",
    value: "12,480",
    raw: 12480,
    icon: RefreshCw,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
  },
  {
    label: "Declining attendance",
    value: "3,240",
    raw: 3240,
    icon: TrendingDown,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
  },
  {
    label: "Unresolved service issues",
    value: "386",
    raw: 386,
    icon: AlertCircle,
    color: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/20",
  },
  {
    label: "Email-consented meeting all three conditions",
    value: "214",
    raw: 214,
    icon: Mail,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
  },
];

const SUPPORTERS: FeaturedSupporter[] = [
  {
    name: "Alex Morgan",
    initials: "AM",
    avatarColor: "bg-arsenal-red/20 text-arsenal-red",
    avatarBorder: "border-arsenal-red/40",
    segment: "Longstanding member · Service issue",
    description:
      "27-year season ticket holder with an unresolved duplicate hospitality charge. High lifetime value supporter with declining engagement signals.",
    action: "Resolve service issue before promotional outreach",
    goldenId: "AFC-100482",
    link: "/supporter/AFC-100482",
  },
  {
    name: "Sarah Patel",
    initials: "SP",
    avatarColor: "bg-blue-500/20 text-blue-400",
    avatarBorder: "border-blue-500/40",
    segment: "Family supporter · Lower attendance",
    description:
      "Silver member with family membership. Match attendance has dropped 40% this season — two young children may be influencing scheduling.",
    action: "Explore relevant family matchday experiences",
  },
  {
    name: "James Wilson",
    initials: "JW",
    avatarColor: "bg-emerald-500/20 text-emerald-400",
    avatarBorder: "border-emerald-500/40",
    segment: "Digital supporter · Limited match attendance",
    description:
      "Digital-tier member who engages heavily online but has attended only two matches. Accessibility requirements noted on file.",
    action: "Explore suitable first-match opportunities",
  },
  {
    name: "Emily Roberts",
    initials: "ER",
    avatarColor: "bg-purple-500/20 text-purple-400",
    avatarBorder: "border-purple-500/40",
    segment: "International supporter · High engagement",
    description:
      "International member based in Singapore. Watches every match via streaming, purchases merchandise quarterly, and is active on Arsenal Digital.",
    action: "Explore relevant digital content and experiences",
  },
];

const FLOW_STEPS = [
  { label: "Golden Supporter Records", icon: Users },
  { label: "Profile Agent", icon: Eye },
  { label: "Audience Intelligence", icon: Target },
  { label: "Campaign Agent", icon: MessageSquare },
  { label: "Personalised Engagement", icon: Heart },
];

/* ------------------------------------------------------------------ */
/*  API                                                                */
/* ------------------------------------------------------------------ */

const API = "/api";

async function fetchEngagement(): Promise<EngagementOpportunity[]> {
  const res = await fetch(`${API}/supporter/engagement-opportunities`);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

async function fetchAtRisk(): Promise<AtRiskSupporter[]> {
  const res = await fetch(`${API}/supporter/at-risk`);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

/* ------------------------------------------------------------------ */
/*  Animated counter                                                   */
/* ------------------------------------------------------------------ */

function AnimatedNumber({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let start = 0;
    const startTime = performance.now();
    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        start = requestAnimationFrame(step);
      }
    }
    start = requestAnimationFrame(step);
    return () => cancelAnimationFrame(start);
  }, [value, duration]);

  return <>{display.toLocaleString()}</>;
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function SupporterEngagement() {
  const [opportunities, setOpportunities] = useState<EngagementOpportunity[]>([]);
  const [atRisk, setAtRisk] = useState<AtRiskSupporter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([fetchEngagement(), fetchAtRisk()])
      .then(([opp, risk]) => {
        if (opp.status === "fulfilled") setOpportunities(opp.value);
        if (risk.status === "fulfilled") setAtRisk(risk.value);
      })
      .finally(() => setLoading(false));
  }, []);

  void opportunities;
  void atRisk;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-arsenal-red border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="space-y-10"
    >
      {/* ===== HEADER ===== */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="border-l-4 border-arsenal-gold pl-4"
      >
        <h1 className="text-3xl font-display tracking-widest text-white uppercase">
          From Understanding to Engagement
        </h1>
        <p className="text-white/60 mt-1">
          Illustrative commercial opportunity based on Golden Supporter Records
        </p>
      </motion.div>

      {/* ===== KPI CARDS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5"
            >
              {/* Subtle gradient glow */}
              <div
                className={`absolute -top-8 -right-8 w-24 h-24 rounded-full ${kpi.bgColor} blur-2xl opacity-40`}
              />
              <div className="relative z-10">
                <div
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${kpi.bgColor} border ${kpi.borderColor} mb-3`}
                >
                  <Icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
                <p className={`text-3xl font-bold ${kpi.color}`}>
                  <AnimatedNumber value={kpi.raw} />
                </p>
                <p className="text-xs text-white/50 mt-1 leading-snug">{kpi.label}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ===== FEATURED SUPPORTERS ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-white">
            Different supporters. Different needs.
          </h2>
          <p className="text-sm text-white/40 mt-1">
            Each supporter profile tells a unique story — engagement must be contextual and relevant
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SUPPORTERS.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-5 hover:bg-white/[0.05] hover:border-white/15 transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div
                  className={`w-12 h-12 rounded-full ${s.avatarColor} border-2 ${s.avatarBorder} flex items-center justify-center text-sm font-bold shrink-0`}
                >
                  {s.initials}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-white font-semibold">{s.name}</h3>
                    {s.goldenId && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-white/30">
                        {s.goldenId}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/40 mt-0.5">{s.segment}</p>
                  <p className="text-sm text-white/60 mt-2 leading-relaxed">{s.description}</p>

                  {/* Recommended action */}
                  <div className="mt-3 flex items-start gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5">
                    <Sparkles className="w-4 h-4 text-arsenal-gold shrink-0 mt-0.5" />
                    <p className="text-xs text-arsenal-gold/90 font-medium leading-snug">
                      {s.action}
                    </p>
                  </div>

                  {s.link && (
                    <Link
                      to={s.link}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs text-arsenal-red hover:text-arsenal-red/80 font-medium transition group/link"
                    >
                      View Golden Record
                      <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ===== CUSTOMERLAKE TRANSITION ===== */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
        className="rounded-2xl border border-arsenal-gold/30 bg-white/[0.02] backdrop-blur-xl p-8 lg:p-10"
      >
        <div className="text-center max-w-3xl mx-auto">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="text-2xl md:text-3xl font-display tracking-wide text-white"
          >
            What if Arsenal could do this for{" "}
            <span className="text-arsenal-gold">every</span> supporter?
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
            className="text-white/50 mt-4 text-base leading-relaxed max-w-2xl mx-auto"
          >
            Continuously understand supporter context, identify relevant audiences, respect
            preferences, recommend appropriate engagement and measure the outcomes.
          </motion.p>
        </div>

        {/* CustomerLake hero card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.5, duration: 0.6 }}
          className="mt-10 relative overflow-hidden rounded-2xl"
        >
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-arsenal-red/20 via-[#1a1a2e] to-arsenal-gold/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          {/* Glowing orbs */}
          <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-arsenal-red/10 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-arsenal-gold/10 blur-3xl" />

          <div className="relative z-10 p-8 lg:p-12 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
              <Zap className="w-3.5 h-3.5 text-arsenal-gold" />
              <span className="text-xs text-white/60 font-medium uppercase tracking-wider">
                The Vision
              </span>
            </div>

            <h3 className="text-3xl md:text-4xl font-display tracking-widest text-white uppercase">
              Introducing CustomerLake
            </h3>
            <p className="text-white/50 mt-3 text-lg max-w-xl mx-auto">
              From supporter intelligence to personalised engagement at scale.
            </p>

            {/* Flow diagram */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2 md:gap-0">
              {FLOW_STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.8 + i * 0.15 }}
                    className="flex items-center"
                  >
                    <div className="flex flex-col items-center gap-2 px-3 md:px-4">
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                        <Icon className="w-5 h-5 text-white/70 group-hover:text-arsenal-gold transition-colors" />
                      </div>
                      <span className="text-[10px] md:text-xs text-white/40 font-medium text-center leading-tight max-w-[90px]">
                        {step.label}
                      </span>
                    </div>
                    {i < FLOW_STEPS.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-white/20 shrink-0 hidden md:block" />
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Metric preview */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
              className="mt-10 grid grid-cols-3 gap-4 max-w-md mx-auto"
            >
              {[
                { label: "Understand", stat: "360° profiles", icon: Eye },
                { label: "Identify", stat: "Smart audiences", icon: Target },
                { label: "Engage", stat: "At scale", icon: BarChart3 },
              ].map((m) => {
                const MIcon = m.icon;
                return (
                  <div
                    key={m.label}
                    className="p-3 rounded-xl bg-white/[0.03] border border-white/5"
                  >
                    <MIcon className="w-4 h-4 text-arsenal-gold/60 mx-auto" />
                    <p className="text-xs text-white/70 font-semibold mt-1.5">{m.stat}</p>
                    <p className="text-[10px] text-white/30 mt-0.5">{m.label}</p>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* ===== DISCLAIMER ===== */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.8 }}
        className="text-center text-xs text-white/25 max-w-2xl mx-auto leading-relaxed pb-4"
      >
        All supporters, segment counts and recommendations shown are fictional demo examples, not
        actual Arsenal data or campaign results.
      </motion.p>
    </motion.div>
  );
}
