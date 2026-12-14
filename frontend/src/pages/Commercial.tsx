import { useState } from "react";
import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from "recharts";
import {
  Megaphone, Mail, MessageSquare, Smartphone, Monitor, Globe, Tv,
  Target, Users, Zap, TrendingUp, Sparkles, ShieldCheck,
  Calendar, Trophy, ShoppingBag, Plane, BarChart3,
  CheckCircle2, Play, Send, ExternalLink, Database,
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
/*  TYPES                                                                     */
/* ═══════════════════════════════════════════════════════════════════════════ */
type CampaignType = "Email" | "SMS" | "Push" | "In-App" | "Social" | "Stadium Screen";
type CampaignStatus = "Ready" | "Scheduled" | "Live";
interface Campaign {
  id: string;
  name: string;
  type: CampaignType;
  targetAudience: string;
  mlModel: string;
  confidence: number;
  estimatedReach: number;
  conversionRate: number;
  revenueImpact: number;
  creativePreview: string;
  status: CampaignStatus;
  customerLakeUrl?: string;
  campaignId?: string;
}

/* The featured campaign — synced to Databricks Customer Lake decisioning tables */
const FEATURED_CAMPAIGN = {
  id: "CAMP_CHELSEA_RIVALRY",
  name: "Chelsea Rivalry — Title Race Momentum",
  type: "Email" as CampaignType,
  targetAudience: "All High-Propensity Supporters",
  mlModel: "ChurnPredictor v3.2 + AffinityEngine v2.1",
  confidence: 0.94,
  estimatedReach: 48500,
  conversionRate: 15.8,
  revenueImpact: 1040000,
  creativePreview: "\"The London derby that could define the title race. Arsenal vs Chelsea, Dec 20. Exclusive merch drops, hospitality upgrades, F&B pre-orders, and travel bundles — all powered by your Customer 360.\"",
  status: "Live" as CampaignStatus,
  customerLakeUrl: "https://fevm-serverless-stable-1acr1x.cloud.databricks.com/customerlake?o=7474651167448568",
  campaignId: "CAMP_CHELSEA_RIVALRY",
  channels: { email: 208, push: 196, sms: 85, inApp: 11 },
  audienceSize: 3534,
  audienceId: "AUD_CHELSEA_RIVALRY",
  audienceView: "audiences.chelsea_rivalry_title_race",
  tables: {
    candidates: "arsenal_decisioning.campaign_candidates",
    promotions: "arsenal_gold.active_promotions",
    audience: "audiences.chelsea_rivalry_title_race",
    supporter360: "arsenal_gold.supporter_360",
  },
};

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  STATIC DATA                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */
const TYPE_ICONS: Record<CampaignType, typeof Mail> = {
  Email: Mail, SMS: MessageSquare, Push: Smartphone,
  "In-App": Monitor, Social: Globe, "Stadium Screen": Tv,
};
const STATUS_STYLES: Record<CampaignStatus, string> = {
  Ready: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  Scheduled: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  Live: "bg-arsenal-red/20 text-arsenal-red border-arsenal-red/40",
};

const CAMPAIGNS: Campaign[] = [
  { id: "c1", name: "Title Race Momentum — 'Believe'", type: "Email", targetAudience: "Lapsing Members", mlModel: "ChurnPredictor v3.2", confidence: 0.92, estimatedReach: 48500, conversionRate: 12.4, revenueImpact: 285000, creativePreview: "\"The Emirates is calling you back. 🏟️ Secure your seat for the title charge — exclusive member pricing inside.\"", status: "Ready" },
  { id: "c2", name: "Chelsea Rivalry Pack — Limited Edition", type: "Push", targetAudience: "Platinum Tier", mlModel: "AffinityEngine v2.1", confidence: 0.88, estimatedReach: 12400, conversionRate: 18.7, revenueImpact: 420000, creativePreview: "\"Arsenal vs Chelsea. Dec 20. Rivalry merch drop — only 500 pieces. Platinum members get 2hr early access.\"", status: "Live", customerLakeUrl: "https://fevm-serverless-stable-1acr1x.cloud.databricks.com/customerlake?o=7474651167448568" },
  { id: "c3", name: "F&B Pre-Order — Match Day Boost", type: "In-App", targetAudience: "Season Ticket Holders", mlModel: "F&BOptimizer v1.4", confidence: 0.85, estimatedReach: 38200, conversionRate: 24.1, revenueImpact: 156000, creativePreview: "\"Skip the queue! Pre-order your half-time pint + pie combo and save 15%. Ready at your stand kiosk.\"", status: "Scheduled" },
  { id: "c4", name: "Youth Academy Sponsorship", type: "Social", targetAudience: "New Supporters", mlModel: "AcquisitionNet v4.0", confidence: 0.79, estimatedReach: 220000, conversionRate: 3.2, revenueImpact: 92000, creativePreview: "\"Meet the future Gunners. Follow our Hale End stars and get exclusive behind-the-scenes content.\"", status: "Ready" },
  { id: "c5", name: "Hospitality Upsell — Boxing Day", type: "Email", targetAudience: "Gold Tier", mlModel: "UpsellPredictor v2.8", confidence: 0.91, estimatedReach: 45800, conversionRate: 8.6, revenueImpact: 380000, creativePreview: "\"Upgrade your Boxing Day experience. Diamond Club packages from £399 — includes 3-course meal + champagne.\"", status: "Scheduled" },
  { id: "c6", name: "Away Day Travel Bundle", type: "SMS", targetAudience: "Active Away Fans", mlModel: "TravelAffinity v1.2", confidence: 0.83, estimatedReach: 8900, conversionRate: 15.3, revenueImpact: 210000, creativePreview: "\"✈️ Chelsea away? Coach + match ticket + pub stop bundle for £89. Book now — 23 seats left.\"", status: "Ready" },
  { id: "c7", name: "Win-Triggered Flash Sale", type: "Push", targetAudience: "All Supporters", mlModel: "MomentumEngine v3.0", confidence: 0.87, estimatedReach: 180000, conversionRate: 6.8, revenueImpact: 175000, creativePreview: "\"GUNNERS WIN! 🎉 Celebrate with 20% off all home kits for the next 2 hours. Victory deserves a kit.\"", status: "Ready" },
  { id: "c8", name: "Lapsed Member Re-engagement", type: "Email", targetAudience: "At-Risk", mlModel: "ChurnPredictor v3.2", confidence: 0.94, estimatedReach: 15200, conversionRate: 9.8, revenueImpact: 340000, creativePreview: "\"We miss you at the Emirates. Come back with 30% off your first match — plus a free scarf.\"", status: "Live" },
  { id: "c9", name: "Stadium Screen — Sponsor Activation", type: "Stadium Screen", targetAudience: "In-Stadium Fans", mlModel: "EngagementPredictor v2.5", confidence: 0.76, estimatedReach: 60000, conversionRate: 4.5, revenueImpact: 125000, creativePreview: "\"Half-time screen CTA: Scan QR for Adidas x Arsenal collab — exclusive colourway, stadium-only pricing.\"", status: "Scheduled" },
  { id: "c10", name: "International Fanbase — Asia Push", type: "Social", targetAudience: "International Fans", mlModel: "GeoTargeting v1.8", confidence: 0.81, estimatedReach: 450000, conversionRate: 2.1, revenueImpact: 198000, creativePreview: "\"Arsenal is coming to you. Watch parties, local merch drops, and exclusive content for SE Asia Gooners.\"", status: "Ready" },
];

const MATCH_CAMPAIGNS = [
  { name: "Chelsea Rivalry Merch Collection", desc: "Limited-edition London derby capsule — scarves, pins, retro tees featuring iconic Arsenal vs Chelsea moments.", revenue: "£320K", channel: "Email + Push + In-App", icon: ShoppingBag },
  { name: "Hospitality Premium Upsell", desc: "Diamond Club & Woolwich packages with exclusive pre-match Q&A with legends. Dynamic pricing +20% for rivalry premium.", revenue: "£480K", channel: "Email + SMS", icon: Trophy },
  { name: "Away Fan Travel Packages", desc: "Official coach + match ticket bundles for Chelsea fans. Cross-promoted via partnership channels.", revenue: "£95K", channel: "Partner API", icon: Plane },
  { name: "In-App Match Day Experience", desc: "Live prediction game, AR seat upgrade offers, half-time challenges. Gamified engagement for 60K in-stadium.", revenue: "£145K", channel: "In-App + Stadium Screen", icon: Zap },
];

const AUDIENCE_SEGMENTS = [
  { name: "Season Ticket", value: 38200, color: "#EF0107" },
  { name: "Platinum", value: 12400, color: "#C5A55A" },
  { name: "Gold", value: 45800, color: "#9C824A" },
  { name: "Silver", value: 78200, color: "#A0A0A0" },
  { name: "Digital Only", value: 28000, color: "#3B82F6" },
  { name: "Lapsed/At-Risk", value: 15200, color: "#F59E0B" },
];

const TIER_BREAKDOWN = [
  { name: "VIP/Hospitality", value: 4200, color: "#C5A55A" },
  { name: "Premium", value: 18600, color: "#9C824A" },
  { name: "Standard", value: 125000, color: "#EF0107" },
  { name: "Free/Digital", value: 70000, color: "#6366F1" },
];

const PAST_CAMPAIGNS = [
  { name: "Wolves Home Push", openRate: 42, conversion: 8.2, revenue: 185 },
  { name: "NLD Hospitality", openRate: 56, conversion: 14.5, revenue: 420 },
  { name: "Kit Launch Email", openRate: 48, conversion: 11.3, revenue: 310 },
  { name: "Season Renewal", openRate: 61, conversion: 22.8, revenue: 890 },
  { name: "Boxing Day Bundle", openRate: 38, conversion: 6.1, revenue: 145 },
];

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  COMPONENT                                                                 */
/* ═══════════════════════════════════════════════════════════════════════════ */
export default function CommercialCampaigns() {
  const [activatedIds, setActivatedIds] = useState<Set<string>>(new Set());

  const activate = (id: string) => setActivatedIds((prev) => new Set(prev).add(id));

  const totalReach = CAMPAIGNS.reduce((s, c) => s + c.estimatedReach, 0);
  const avgConversion = CAMPAIGNS.reduce((s, c) => s + c.conversionRate, 0) / CAMPAIGNS.length;
  const totalRevenue = CAMPAIGNS.reduce((s, c) => s + c.revenueImpact, 0);
  const liveCt = CAMPAIGNS.filter((c) => c.status === "Live").length;

  return (
    <motion.div className="space-y-8" initial="hidden" animate="visible" variants={stagger}>
      {/* Header */}
      <motion.div variants={fadeUp} className="border-l-4 border-arsenal-gold pl-5">
        <div className="flex items-center gap-3">
          <Megaphone className="w-8 h-8 text-arsenal-red" />
          <div>
            <h1 className="text-3xl font-display tracking-widest text-white uppercase">
              Commercial & Campaigns
            </h1>
            <p className="text-white/60 mt-1">
              AI-powered campaign recommendations · Next match: <span className="text-arsenal-gold font-semibold">Arsenal vs Chelsea — Dec 20</span>
            </p>
          </div>
        </div>
      </motion.div>

      {/* KPI Strip */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Campaign Reach", value: `${(totalReach / 1000).toFixed(0)}K`, sub: `${CAMPAIGNS.length} campaigns`, icon: Users, color: "text-blue-400" },
          { label: "Avg Conversion Rate", value: `${avgConversion.toFixed(1)}%`, sub: "ML-optimized", icon: Target, color: "text-emerald-400" },
          { label: "Projected Revenue Impact", value: `£${(totalRevenue / 1000000).toFixed(2)}M`, sub: "All campaigns combined", icon: TrendingUp, color: "text-arsenal-gold" },
          { label: "Live Campaigns", value: String(liveCt), sub: `${CAMPAIGNS.filter((c) => c.status === "Scheduled").length} scheduled`, icon: Zap, color: "text-arsenal-red" },
        ].map((kpi) => (
          <div key={kpi.label} className={`${GLASS_SM} relative overflow-hidden p-4 ${GLASS_HOVER}`}>
            <div className={GOLD_LINE} />
            <div className="flex items-center justify-between">
              <p className="text-xs text-white/50 uppercase tracking-wider">{kpi.label}</p>
              <kpi.icon className={`w-4 h-4 ${kpi.color} opacity-60`} />
            </div>
            <p className={`text-2xl font-bold mt-2 ${kpi.color}`}>{kpi.value}</p>
            <p className="text-xs text-white/40 mt-1">{kpi.sub}</p>
          </div>
        ))}
      </motion.div>

      {/* ── FEATURED CAMPAIGN — Customer Lake Connected ───────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-0`}>
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-arsenal-red to-transparent" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-arsenal-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

        <div className="p-6 pb-0">
          <div className="flex items-center gap-3 mb-1">
            <div className="relative">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-arsenal-red/30 to-arsenal-red/10 border border-arsenal-red/40">
                <Megaphone className="w-6 h-6 text-arsenal-red" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-arsenal-red animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white tracking-wide">🎯 Featured Campaign</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-arsenal-red/20 text-arsenal-red border border-arsenal-red/30 animate-pulse">LIVE</span>
              </div>
              <p className="text-xs text-white/50 mt-0.5">Connected to Databricks Customer Lake · Real-time decisioning</p>
            </div>
          </div>
        </div>

        <div className="p-6 pt-4">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Campaign Info */}
            <div className="xl:col-span-2 space-y-4">
              <div>
                <h3 className="text-2xl font-display text-white tracking-wide">{FEATURED_CAMPAIGN.name}</h3>
                <p className="text-sm text-white/60 mt-2 leading-relaxed italic">{FEATURED_CAMPAIGN.creativePreview}</p>
              </div>

              {/* Channel distribution */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { ch: "Email", count: FEATURED_CAMPAIGN.channels.email, icon: Mail, color: "#3B82F6" },
                  { ch: "Push", count: FEATURED_CAMPAIGN.channels.push, icon: Smartphone, color: "#F59E0B" },
                  { ch: "SMS", count: FEATURED_CAMPAIGN.channels.sms, icon: MessageSquare, color: "#10B981" },
                  { ch: "In-App", count: FEATURED_CAMPAIGN.channels.inApp, icon: Monitor, color: "#8B5CF6" },
                ].map(c => (
                  <div key={c.ch} className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <c.icon className="w-3 h-3" style={{ color: c.color }} />
                      <span className="text-[10px] text-white/40 uppercase">{c.ch}</span>
                    </div>
                    <p className="text-lg font-bold text-white">{c.count}</p>
                    <p className="text-[9px] text-white/30">candidates</p>
                  </div>
                ))}
              </div>

              {/* Customer Lake Audience */}
              <div className="bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-xl p-4 border border-blue-500/15">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-blue-500/15 border border-blue-500/25">
                      <Database className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <span className="text-xs text-white font-semibold">Customer Lake Audience</span>
                      <p className="text-[10px] text-white/40">{FEATURED_CAMPAIGN.audienceView}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-blue-400">{FEATURED_CAMPAIGN.audienceSize.toLocaleString()}</p>
                    <p className="text-[9px] text-white/40">qualified profiles</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(FEATURED_CAMPAIGN.tables).map(([key, table]) => (
                    <span key={key} className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[9px] text-white/50 font-mono">
                      {table}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right side — metrics + CTA */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Total Reach", value: `${(FEATURED_CAMPAIGN.estimatedReach / 1000).toFixed(1)}K`, color: "text-blue-400" },
                  { label: "Conv. Rate", value: `${FEATURED_CAMPAIGN.conversionRate}%`, color: "text-emerald-400" },
                  { label: "Revenue Impact", value: `£${(FEATURED_CAMPAIGN.revenueImpact / 1000000).toFixed(2)}M`, color: "text-arsenal-gold" },
                  { label: "ML Confidence", value: `${(FEATURED_CAMPAIGN.confidence * 100).toFixed(0)}%`, color: "text-blue-400" },
                ].map(m => (
                  <div key={m.label} className="bg-white/[0.03] rounded-xl p-3 border border-white/5 text-center">
                    <p className="text-[9px] text-white/40 uppercase">{m.label}</p>
                    <p className={`text-lg font-bold ${m.color} mt-1`}>{m.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-3 h-3 text-blue-400" />
                  <span className="text-[10px] text-white/50">{FEATURED_CAMPAIGN.mlModel}</span>
                </div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-arsenal-red" style={{ width: `${FEATURED_CAMPAIGN.confidence * 100}%` }} />
                </div>
              </div>

              {/* Customer Lake CTA */}
              <a
                href={FEATURED_CAMPAIGN.customerLakeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-3.5 rounded-xl text-sm font-bold text-center transition-all duration-300 bg-gradient-to-r from-arsenal-red/30 to-arsenal-red/10 border border-arsenal-red/40 text-white hover:from-arsenal-red/50 hover:to-arsenal-red/20 hover:border-arsenal-red/60 hover:shadow-[0_0_30px_rgba(239,1,7,0.3)] group"
              >
                <span className="flex items-center justify-center gap-2">
                  <Database className="w-4 h-4 text-arsenal-gold" />
                  View in Customer Lake
                  <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                </span>
                <span className="text-[10px] text-white/40 mt-0.5 block">Databricks Customer Lake · Audience · Decisioning</span>
              </a>

              <button
                onClick={() => activate(FEATURED_CAMPAIGN.id)}
                disabled={activatedIds.has(FEATURED_CAMPAIGN.id)}
                className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
                  activatedIds.has(FEATURED_CAMPAIGN.id)
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-white/[0.06] text-white border border-white/10 hover:bg-white/[0.12] hover:border-white/20"
                }`}
              >
                {activatedIds.has(FEATURED_CAMPAIGN.id)
                  ? <><CheckCircle2 className="w-4 h-4" /> Campaign Activated</>
                  : <><Send className="w-4 h-4" /> Activate All Channels</>}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Next Match Campaign Brief ─────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GLOW_LINE} />
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-arsenal-red/15 border border-arsenal-red/25">
            <Trophy className="w-5 h-5 text-arsenal-red" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Arsenal vs Chelsea — Match Campaign Brief</h2>
            <p className="text-sm text-white/50">Dec 20, 2026 · Emirates Stadium · Premier League · London Derby</p>
          </div>
          <span className="ml-auto px-3 py-1 rounded-full text-xs font-semibold bg-arsenal-red/20 text-arsenal-red border border-arsenal-red/30">
            HIGH PRIORITY
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {MATCH_CAMPAIGNS.map((mc, idx) => (
            <motion.div
              key={mc.name}
              variants={fadeUp}
              className={`${GLASS_SM} relative overflow-hidden p-4 ${GLASS_HOVER} group`}
            >
              <div className={GOLD_LINE} />
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-lg bg-arsenal-gold/10 border border-arsenal-gold/20">
                  <mc.icon className="w-4 h-4 text-arsenal-gold" />
                </div>
                <span className="text-xs text-white/40">Campaign {idx + 1}</span>
              </div>
              <h3 className="text-sm font-semibold text-white leading-snug">{mc.name}</h3>
              <p className="text-xs text-white/50 mt-2 line-clamp-3">{mc.desc}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-400">{mc.revenue}</span>
                <span className="text-[10px] text-white/40">{mc.channel}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Campaign Recommendations Grid ─────────────────────────────── */}
      <motion.div variants={fadeUp}>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-arsenal-gold" />
          <h2 className="text-lg font-semibold text-white">AI Campaign Recommendations</h2>
          <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] bg-arsenal-gold/10 text-arsenal-gold border border-arsenal-gold/20">
            ML-GENERATED
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CAMPAIGNS.map((camp) => {
            const Icon = TYPE_ICONS[camp.type];
            const isActivated = activatedIds.has(camp.id);
            return (
              <motion.div
                key={camp.id}
                variants={fadeUp}
                className={`${GLASS_SM} relative overflow-hidden p-5 ${GLASS_HOVER} group`}
              >
                <div className={GLOW_LINE} />
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-white/[0.06] border border-white/10">
                      <Icon className="w-4 h-4 text-white/70" />
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${STATUS_STYLES[camp.status]}`}>
                      {camp.status === "Live" && <span className="inline-block w-1.5 h-1.5 rounded-full bg-arsenal-red mr-1 animate-pulse" />}
                      {camp.status}
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-white/40 border border-white/10">
                    {camp.type}
                  </span>
                </div>

                {/* Name & Audience */}
                <h3 className="text-sm font-semibold text-white leading-snug">{camp.name}</h3>
                <p className="text-xs text-arsenal-gold/80 mt-1 flex items-center gap-1">
                  <Users className="w-3 h-3" /> {camp.targetAudience}
                </p>

                {/* ML Model */}
                <div className="mt-3 flex items-center gap-2">
                  <ShieldCheck className="w-3 h-3 text-blue-400" />
                  <span className="text-[10px] text-white/50">{camp.mlModel}</span>
                  <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full rounded-full bg-blue-400/60" style={{ width: `${camp.confidence * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-blue-400 font-semibold">{(camp.confidence * 100).toFixed(0)}%</span>
                </div>

                {/* Creative Preview */}
                <div className="mt-3 p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                  <p className="text-[11px] text-white/60 italic line-clamp-2">{camp.creativePreview}</p>
                </div>

                {/* Metrics */}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-[9px] text-white/40 uppercase">Reach</p>
                    <p className="text-xs font-semibold text-white">{(camp.estimatedReach / 1000).toFixed(1)}K</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-white/40 uppercase">Conv. Rate</p>
                    <p className="text-xs font-semibold text-emerald-400">{camp.conversionRate}%</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-white/40 uppercase">Revenue</p>
                    <p className="text-xs font-semibold text-arsenal-gold">£{(camp.revenueImpact / 1000).toFixed(0)}K</p>
                  </div>
                </div>

                {/* Activate Button */}
                <button
                  onClick={() => activate(camp.id)}
                  disabled={isActivated}
                  className={`mt-4 w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
                    isActivated
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default"
                      : "bg-arsenal-red/20 text-white border border-arsenal-red/30 hover:bg-arsenal-red/40 hover:border-arsenal-red/50"
                  }`}
                >
                  {isActivated ? (
                    <><CheckCircle2 className="w-3.5 h-3.5" /> Activated</>
                  ) : camp.status === "Live" ? (
                    <><Play className="w-3.5 h-3.5" /> Campaign Live</>
                  ) : (
                    <><Send className="w-3.5 h-3.5" /> Activate Campaign</>
                  )}
                </button>
                {camp.customerLakeUrl && (
                  <a
                    href={camp.customerLakeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 w-full py-1.5 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1.5 bg-white/[0.03] text-white/60 border border-white/10 hover:bg-arsenal-gold/10 hover:text-arsenal-gold hover:border-arsenal-gold/30 transition-all duration-300"
                  >
                    <Database className="w-3 h-3" /> View in Customer Lake <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Audience Insights + Campaign Performance ──────────────────── */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Audience Segments Pie */}
        <div className={`${GLASS} relative overflow-hidden p-6`}>
          <div className={GOLD_LINE} />
          <h2 className="text-base font-semibold text-white mb-1">Audience Segments</h2>
          <p className="text-xs text-white/40 mb-4">Supporter base by membership type</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={AUDIENCE_SEGMENTS}
                cx="50%" cy="50%"
                outerRadius={85} innerRadius={50}
                dataKey="value" paddingAngle={2}
                stroke="none"
              >
                {AUDIENCE_SEGMENTS.map((s, i) => (
                  <Cell key={i} fill={s.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "rgba(10,10,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
                formatter={(v: number) => [`${(v / 1000).toFixed(1)}K`, "Members"]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {AUDIENCE_SEGMENTS.map((s) => (
              <div key={s.name} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-white/60">{s.name}</span>
                <span className="ml-auto text-white/80 font-medium">{(s.value / 1000).toFixed(1)}K</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tier Breakdown Pie */}
        <div className={`${GLASS} relative overflow-hidden p-6`}>
          <div className={GOLD_LINE} />
          <h2 className="text-base font-semibold text-white mb-1">Revenue Tier</h2>
          <p className="text-xs text-white/40 mb-4">Supporters by commercial value tier</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={TIER_BREAKDOWN}
                cx="50%" cy="50%"
                outerRadius={85} innerRadius={50}
                dataKey="value" paddingAngle={2}
                stroke="none"
              >
                {TIER_BREAKDOWN.map((s, i) => (
                  <Cell key={i} fill={s.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "rgba(10,10,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
                formatter={(v: number) => [`${(v / 1000).toFixed(1)}K`, "Supporters"]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {TIER_BREAKDOWN.map((s) => (
              <div key={s.name} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-white/60">{s.name}</span>
                <span className="ml-auto text-white/80 font-medium">{(s.value / 1000).toFixed(1)}K</span>
              </div>
            ))}
          </div>
        </div>

        {/* Campaign Performance History */}
        <div className={`${GLASS} relative overflow-hidden p-6`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-arsenal-red" />
            <h2 className="text-base font-semibold text-white">Past Campaign Performance</h2>
          </div>
          <p className="text-xs text-white/40 mb-4">Last 5 campaigns — open rate, conversion & revenue</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={PAST_CAMPAIGNS} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 9 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: "rgba(10,10,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="openRate" name="Open %" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="conversion" name="Conv %" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="revenue" name="Revenue £K" fill="#C5A55A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-between mt-3 text-[10px] text-white/40">
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded bg-blue-500" /> Open Rate</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded bg-emerald-500" /> Conversion</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded bg-arsenal-gold" /> Revenue £K</span>
          </div>
        </div>
      </motion.div>

      {/* ── Campaign Calendar Strip ───────────────────────────────────── */}
      <motion.div variants={fadeUp} className={`${GLASS} relative overflow-hidden p-6`}>
        <div className={GOLD_LINE} />
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-arsenal-gold" />
          <h2 className="text-lg font-semibold text-white">Campaign Activation Timeline</h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {[
            { date: "Dec 14", label: "Lapsed Re-engage", status: "Live" as CampaignStatus },
            { date: "Dec 16", label: "Chelsea Rivalry Pack", status: "Live" as CampaignStatus },
            { date: "Dec 18", label: "F&B Pre-Order", status: "Scheduled" as CampaignStatus },
            { date: "Dec 19", label: "Stadium Screen Setup", status: "Scheduled" as CampaignStatus },
            { date: "Dec 20", label: "Match Day Activation", status: "Ready" as CampaignStatus },
            { date: "Dec 22", label: "Post-Match Flash Sale", status: "Ready" as CampaignStatus },
            { date: "Dec 25", label: "Boxing Day Hospitality", status: "Scheduled" as CampaignStatus },
            { date: "Dec 28", label: "Asia Push Campaign", status: "Ready" as CampaignStatus },
          ].map((item, i) => (
            <div key={i} className={`flex-shrink-0 w-36 p-3 rounded-xl border ${
              item.status === "Live" ? "border-arsenal-red/30 bg-arsenal-red/5" :
              item.status === "Scheduled" ? "border-amber-500/20 bg-amber-500/5" :
              "border-white/10 bg-white/[0.03]"
            }`}>
              <p className="text-[10px] text-white/40 uppercase">{item.date}</p>
              <p className="text-xs font-medium text-white mt-1">{item.label}</p>
              <span className={`mt-2 inline-block text-[9px] px-1.5 py-0.5 rounded-full border font-medium ${STATUS_STYLES[item.status]}`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
