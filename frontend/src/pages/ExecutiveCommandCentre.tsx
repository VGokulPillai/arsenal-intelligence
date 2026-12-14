import { useEffect, useState, useCallback, useMemo, type FormEvent } from "react";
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
}
interface TeamAPI { id: number; name: string; logo: string; winner?: boolean | null; }
interface StandingRow {
  rank: number; team: { id: number; name: string; logo: string };
  points: number; goalsDiff: number; form: string;
  all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
}
interface SquadPlayer { id: number; name: string; position: string; photo: string; number?: number; }
interface SupporterData {
  golden_supporter_id: string; name: string; membership_tier: string; member_since: number;
  lifetime_spend: number; attendance_last_12: number; attendance_trend: string;
  retail_spend_season: number; digital_engagement: string; risk_score: number;
  segment: string; fan_group?: string; stand?: string; renewal_due_days: number;
  unresolved_cases: number; email_consent: boolean; sms_consent: boolean;
}
interface SupporterDot {
  id: string; name: string; tier: string; segment: string; x: number; y: number;
  color: string; riskScore: number; spend: number; attendance: number;
  fanGroup?: string; stand?: string; _dimmed?: boolean;
}
interface SupporterProfile {
  supporter: SupporterData;
  identity_mapping?: { golden_supporter_id: string; name: string; source_ids: Record<string, { id: string; name_as_stored: string }> };
  retail_transactions?: Array<{ transaction_id: string; date: string; items: Array<{ description: string; price: number }>; total: number; channel: string }>;
  seat_assignment?: { section: string; block: string; row: string; seat: string; gate: string };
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
/*  STATIC DATA                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */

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
const FALLBACK_UTIL: UtilPoint[] = Array.from({ length: 12 }, (_, i) => ({ fixture: `M${i + 1}`, utilisation: 97 - i * 0.5 }));

const FALLBACK_FIXTURE: FixtureAPI = {
  fixture: { id: 0, date: "2026-12-19T20:00:00+00:00", venue: { name: "Emirates Stadium", city: "London" } },
  league: { name: "Premier League", round: "Regular Season - 17" },
  teams: {
    home: { id: 42, name: "Arsenal", logo: "https://media.api-sports.io/football/teams/42.png" },
    away: { id: 49, name: "Chelsea", logo: "https://media.api-sports.io/football/teams/49.png" },
  },
};

const M = "https://media.api-sports.io/football";
const T = (id: number) => `${M}/teams/${id}.png`;
const P = (id: number) => `${M}/players/${id}.png`;

const mkStanding = (rank: number, id: number, name: string, p: number, w: number, d: number, l: number, gf: number, ga: number, pts: number, form: string): StandingRow => ({
  rank, team: { id, name, logo: T(id) }, points: pts, goalsDiff: gf - ga, form,
  all: { played: p, win: w, draw: d, lose: l, goals: { for: gf, against: ga } },
});

const FALLBACK_STANDINGS: StandingRow[] = [
  mkStanding(1, 42, "Arsenal", 16, 13, 2, 1, 42, 12, 41, "WWDWW"),
  mkStanding(2, 40, "Liverpool", 16, 12, 3, 1, 38, 14, 39, "WDWWW"),
  mkStanding(3, 50, "Manchester City", 16, 11, 2, 3, 35, 18, 35, "LWWDW"),
  mkStanding(4, 49, "Chelsea", 16, 10, 3, 3, 33, 19, 33, "WDWLW"),
  mkStanding(5, 66, "Aston Villa", 16, 9, 4, 3, 30, 20, 31, "DWWWL"),
  mkStanding(6, 34, "Newcastle", 16, 9, 3, 4, 28, 18, 30, "WLWDW"),
  mkStanding(7, 47, "Tottenham", 16, 8, 3, 5, 32, 24, 27, "LWWDL"),
  mkStanding(8, 33, "Manchester Utd", 16, 7, 4, 5, 22, 20, 25, "DLWWD"),
];

const FALLBACK_RESULTS: FixtureAPI[] = [
  { fixture: { id: 1, date: "2026-12-07", venue: { name: "Emirates Stadium" } }, league: { name: "PL" }, teams: { home: { id: 42, name: "Arsenal", logo: T(42) }, away: { id: 36, name: "Fulham", logo: T(36) } }, goals: { home: 3, away: 0 } },
  { fixture: { id: 2, date: "2026-11-30", venue: { name: "Goodison Park" } }, league: { name: "PL" }, teams: { home: { id: 45, name: "Everton", logo: T(45) }, away: { id: 42, name: "Arsenal", logo: T(42) } }, goals: { home: 0, away: 2 } },
  { fixture: { id: 3, date: "2026-11-23", venue: { name: "Emirates Stadium" } }, league: { name: "PL" }, teams: { home: { id: 42, name: "Arsenal", logo: T(42) }, away: { id: 34, name: "Newcastle", logo: T(34) } }, goals: { home: 1, away: 1 } },
  { fixture: { id: 4, date: "2026-11-09", venue: { name: "Emirates Stadium" } }, league: { name: "PL" }, teams: { home: { id: 42, name: "Arsenal", logo: T(42) }, away: { id: 47, name: "Tottenham", logo: T(47) } }, goals: { home: 3, away: 2 } },
  { fixture: { id: 5, date: "2026-11-02", venue: { name: "Anfield" } }, league: { name: "PL" }, teams: { home: { id: 40, name: "Liverpool", logo: T(40) }, away: { id: 42, name: "Arsenal", logo: T(42) } }, goals: { home: 1, away: 2 } },
];

const FALLBACK_SQUAD: SquadPlayer[] = [
  { id: 162002, name: "David Raya", position: "Goalkeeper", number: 22, photo: P(162002) },
  { id: 1161, name: "Ben White", position: "Defender", number: 4, photo: P(1161) },
  { id: 46723, name: "William Saliba", position: "Defender", number: 2, photo: P(46723) },
  { id: 46097, name: "Gabriel Magalhães", position: "Defender", number: 6, photo: P(46097) },
  { id: 2933, name: "Jurriën Timber", position: "Defender", number: 12, photo: P(2933) },
  { id: 2932, name: "Declan Rice", position: "Midfielder", number: 41, photo: P(2932) },
  { id: 874, name: "Thomas Partey", position: "Midfielder", number: 5, photo: P(874) },
  { id: 1460, name: "Bukayo Saka", position: "Attacker", number: 7, photo: P(1460) },
  { id: 1100, name: "Martin Ødegaard", position: "Midfielder", number: 8, photo: P(1100) },
  { id: 284324, name: "Kai Havertz", position: "Attacker", number: 29, photo: P(284324) },
  { id: 1826, name: "Gabriel Jesus", position: "Attacker", number: 9, photo: P(1826) },
  { id: 903, name: "Leandro Trossard", position: "Attacker", number: 19, photo: P(903) },
  { id: 180, name: "Jakub Kiwior", position: "Defender", number: 15, photo: P(180) },
  { id: 22220, name: "Oleksandr Zinchenko", position: "Defender", number: 35, photo: P(22220) },
  { id: 290721, name: "Ethan Nwaneri", position: "Midfielder", number: 53, photo: P(290721) },
];

const SEASON_STATS = {
  played: 16, won: 13, drawn: 2, lost: 1, goalsFor: 42, goalsAgainst: 12,
  cleanSheets: 9, possession: 62.3, passAccuracy: 89.1, xG: 38.7, xGA: 14.2,
  topScorer: { name: "Saka", goals: 11, photo: P(1460) },
  topAssist: { name: "Ødegaard", assists: 9, photo: P(1100) },
  topRated: { name: "Saliba", rating: "7.82", photo: P(46723) },
};

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  HELPERS                                                                   */
/* ═══════════════════════════════════════════════════════════════════════════ */

function fmt(n: number) { return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? n.toLocaleString("en-GB") : `${n}`; }

function occColor(pct: number): string {
  if (pct >= 96) return "#10B981";
  if (pct >= 90) return "#14B8A6";
  if (pct >= 85) return "#F59E0B";
  if (pct >= 75) return "#F97316";
  return "#EF4444";
}

const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } };
const stagger = { animate: { transition: { staggerChildren: 0.06 } } };

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  SUPPORTER DOT HELPERS                                                     */
/* ═══════════════════════════════════════════════════════════════════════════ */

function simpleHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
  return Math.abs(h);
}

const TIER_DOT_COLORS: Record<string, string> = {
  Platinum: "#C5A55A", Gold: "#DAA520", Silver: "#C0C0C0",
  Red: "#EF0107", Bronze: "#CD7F32", Digital: "#3B82F6",
};

/* 73 supporters — embedded for guaranteed rendering (no API dependency for dots) */
/* [id, name, tier, segment, stand, fanGroup, risk, spend, attendance] */
const SD: Array<[string,string,string,string,string,string,number,number,number]> = [
["AFC-100482","Alex Morgan","Gold","Lapsing","East Stand","East Stand Family",68,12480,8],
["AFC-100156","Sarah Patel","Gold","Lapsing","East Stand","East Stand Family",72,8640,5],
["AFC-100891","James Wilson","Digital","Engaged","Digital","Global Gunners",45,1240,2],
["AFC-100234","Emily Roberts","Silver","Engaged","Digital","Global Gunners",38,4820,3],
["AFC-100003","David Thompson","Platinum","Loyalist","West Stand","West Stand Corporate",5,42600,12],
["AFC-100047","Priya Sharma","Gold","Loyalist","North Bank","North Bank Loyal",12,11200,10],
["AFC-100112","Michael O'Brien","Silver","At-Risk","Clock End","Clock End Ultras",82,5400,4],
["AFC-100198","Chen Wei","Silver","Engaged","Digital","Global Gunners",30,3100,1],
["AFC-100305","Rachel Green","Bronze","At-Risk","East Stand","East Stand Family",91,860,1],
["AFC-100410","Marcus Johnson","Gold","Loyalist","Clock End","Clock End Ultras",8,9800,11],
["AFC-100521","Fatima Al-Hassan","Platinum","Loyalist","Club Level","Club Level Members",3,36200,12],
["AFC-100634","Tom Clarke","Bronze","New","North Bank","North Bank Loyal",35,480,3],
["AFC-100718","Sophie Turner","Gold","Loyalist","East Stand","East Stand Family",18,10100,9],
["AFC-100799","Daniel Kim","Digital","New","Digital","Global Gunners",22,320,0],
["AFC-100850","Laura Mitchell","Silver","Lapsing","North Bank","North Bank Loyal",65,6200,6],
["AFC-100923","Robert Evans","Platinum","Loyalist","West Stand","West Stand Corporate",10,38900,11],
["AFC-101002","Aisha Okafor","Digital","New","Digital","Global Gunners",20,540,0],
["AFC-101078","Peter Wright","Gold","At-Risk","Clock End","Clock End Ultras",94,13400,3],
["AFC-101145","Hannah Lewis","Silver","Engaged","North Bank","North Bank Loyal",15,5800,7],
["AFC-101210","Oliver Brown","Bronze","New","Clock End","Clock End Ultras",28,220,2],
["AFC-102001","Jack Wilkinson","Gold","Loyalist","North Bank","North Bank Loyal",7,14200,11],
["AFC-102002","Amara Diallo","Gold","Loyalist","North Bank","North Bank Loyal",10,11800,10],
["AFC-102003","Billy Henderson","Red","Loyalist","North Bank","North Bank Loyal",5,6400,12],
["AFC-102004","Zara Hussain","Silver","Engaged","North Bank","North Bank Loyal",18,5100,8],
["AFC-102005","Connor McCarthy","Red","Loyalist","North Bank","North Bank Loyal",12,7200,10],
["AFC-102010","Danny Reeves","Red","Loyalist","Clock End","Clock End Ultras",4,8900,12],
["AFC-102011","Yusuf Ahmed","Gold","Loyalist","Clock End","Clock End Ultras",9,10400,11],
["AFC-102012","Gemma Taylor","Silver","Lapsing","Clock End","Clock End Ultras",55,3800,7],
["AFC-102013","Liam O'Sullivan","Red","At-Risk","Clock End","Clock End Ultras",78,5600,4],
["AFC-102020","Rebecca Adams","Gold","Engaged","East Stand","East Stand Family",20,9200,7],
["AFC-102021","Mohammed Khan","Silver","Engaged","East Stand","East Stand Family",25,4600,6],
["AFC-102022","Karen Phillips","Gold","Loyalist","East Stand","East Stand Family",11,15600,9],
["AFC-102023","Tariq Hassan","Bronze","New","East Stand","East Stand Family",22,680,4],
["AFC-102024","Isla Campbell","Silver","At-Risk","East Stand","East Stand Family",85,3200,3],
["AFC-102030","Victoria Hartley","Platinum","Loyalist","West Stand","West Stand Corporate",6,48200,10],
["AFC-102031","Richard Pemberton","Platinum","Loyalist","West Stand","West Stand Corporate",8,52800,8],
["AFC-102032","Natalie Cheng","Gold","Lapsing","West Stand","West Stand Corporate",42,8400,5],
["AFC-102033","Sebastian Moore","Platinum","Loyalist","West Stand","West Stand Corporate",4,44600,11],
["AFC-102040","Elizabeth Whitmore","Platinum","Loyalist","Club Level","Club Level Members",9,39800,9],
["AFC-102041","Andrew Blackwood","Gold","Lapsing","Club Level","Club Level Members",48,12600,7],
["AFC-102042","Mei Lin Wong","Platinum","Loyalist","Club Level","Club Level Members",14,56200,6],
["AFC-102050","Kenji Tanaka","Digital","Engaged","Digital","Global Gunners",15,820,1],
["AFC-102051","Maria Santos","Digital","New","Digital","Global Gunners",18,440,0],
["AFC-102052","Chris Okonkwo","Digital","Engaged","Digital","Global Gunners",12,960,0],
["AFC-102053","Raj Patel","Silver","Engaged","Digital","Global Gunners",20,2800,2],
["AFC-102054","Park Ji-Yeon","Digital","New","Digital","Global Gunners",16,380,0],
["AFC-102055","Ahmed Al-Rashid","Gold","Engaged","Digital","Global Gunners",25,7800,3],
["AFC-102060","Tanya Brooks","Silver","At-Risk","East Stand","East Stand Family",88,2400,2],
["AFC-102061","Patrick Gallagher","Gold","At-Risk","North Bank","North Bank Loyal",96,16800,1],
["AFC-102062","Nadia Kowalski","Bronze","New","Digital","Global Gunners",30,180,1],
["AFC-102063","Wayne Fletcher","Red","Loyalist","Clock End","Clock End Ultras",14,7400,9],
["AFC-102064","Sophia Nguyen","Digital","New","Digital","Global Gunners",19,520,0],
["AFC-102065","George Papadopoulos","Silver","Lapsing","Digital","Global Gunners",52,5800,5],
["AFC-102066","Fiona MacGregor","Gold","Loyalist","West Stand","West Stand Corporate",11,13200,10],
["AFC-102067","Luis Fernandez","Silver","Engaged","Digital","Global Gunners",28,3400,4],
["AFC-102068","Shaun Bennett","Red","Lapsing","Clock End","Clock End Ultras",58,6100,6],
["AFC-102069","Nina Petrova","Digital","New","Digital","Global Gunners",24,260,0],
["AFC-102070","Tony Moretti","Bronze","New","Digital","Global Gunners",32,120,0],
["AFC-103001","Jake Sullivan","Red","Loyalist","Clock End","Clock End Ultras",25,3200,7],
["AFC-103002","Nadia Petrova","Platinum","Loyalist","West Stand","West Stand Corporate",4,38500,12],
["AFC-103003","Ben Okoye","Gold","Engaged","North Bank","North Bank Loyal",18,10100,9],
["AFC-103004","Isla MacGregor","Silver","Engaged","East Stand","East Stand Family",35,4300,6],
["AFC-103005","Ravi Kapoor","Gold","Loyalist","Clock End","Clock End Ultras",10,14600,11],
["AFC-103006","Emma Johansson","Silver","Lapsing","North Bank","North Bank Loyal",55,3800,5],
["AFC-103007","Carlos Mendes","Red","Engaged","East Stand","East Stand Family",20,2900,8],
["AFC-103008","Sophie Laurent","Platinum","Loyalist","Club Level","Club Level Members",6,35200,12],
["AFC-103009","Ahmed Hassan","Bronze","New","Clock End","Clock End Ultras",42,650,3],
["AFC-103010","Megan O'Connor","Gold","Loyalist","North Bank","North Bank Loyal",12,11800,10],
["AFC-103011","Yuki Suzuki","Silver","Engaged","East Stand","East Stand Family",38,3100,4],
["AFC-103012","Patrick Kelly","Red","Lapsing","Clock End","Clock End Ultras",65,4100,6],
["AFC-103013","Lucia Rossi","Platinum","Loyalist","West Stand","West Stand Corporate",3,41000,12],
["AFC-103014","Tom Blackwell","Gold","Loyalist","North Bank","North Bank Loyal",14,13200,10],
["AFC-103015","Amara Diallo","Bronze","New","East Stand","East Stand Family",48,480,2],
["AFC-104001","Hiroshi Yamamoto","Gold","Loyalist","North Bank","North Bank Loyal",8,13500,11],
["AFC-104002","Chloe Dubois","Red","Engaged","North Bank","North Bank Loyal",14,6800,9],
["AFC-104003","Oscar Lindqvist","Silver","Lapsing","North Bank","North Bank Loyal",52,4200,6],
["AFC-104004","Priya Nair","Platinum","Loyalist","North Bank","North Bank Loyal",5,38200,12],
["AFC-104005","Kwame Asante","Bronze","New","North Bank","North Bank Loyal",33,520,3],
["AFC-104006","Elena Volkov","Red","Engaged","North Bank","North Bank Loyal",19,7100,8],
["AFC-104007","Matteo Bianchi","Gold","Loyalist","East Stand","East Stand Family",11,11400,10],
["AFC-104008","Yui Watanabe","Silver","Engaged","East Stand","East Stand Family",26,4900,7],
["AFC-104009","Ibrahim Diouf","Bronze","New","East Stand","East Stand Family",40,380,2],
["AFC-104010","Sienna O'Reilly","Red","At-Risk","East Stand","East Stand Family",78,5200,4],
["AFC-104011","Nikolai Petrov","Gold","Lapsing","East Stand","East Stand Family",58,9800,5],
["AFC-104012","Fatou Camara","Red","Loyalist","Clock End","Clock End Ultras",7,8200,11],
["AFC-104013","Javier Morales","Gold","Engaged","Clock End","Clock End Ultras",16,10900,9],
["AFC-104014","Anika Larsen","Silver","At-Risk","Clock End","Clock End Ultras",85,3600,3],
["AFC-104015","Tariq Osman","Platinum","Loyalist","Clock End","Clock End Ultras",3,42100,12],
["AFC-104016","Bethany Cross","Bronze","New","Clock End","Clock End Ultras",29,290,2],
["AFC-104017","Luca Ferreira","Red","Lapsing","Clock End","Clock End Ultras",61,5800,6],
["AFC-104018","Charlotte Whitfield","Platinum","Loyalist","West Stand","West Stand Corporate",6,46500,10],
["AFC-104019","Rajan Krishnamurthy","Gold","Engaged","West Stand","West Stand Corporate",22,12200,8],
["AFC-104020","Brigitte Meier","Silver","Lapsing","West Stand","West Stand Corporate",47,5100,5],
["AFC-104021","Douglas Fairbanks","Gold","Loyalist","West Stand","West Stand Corporate",9,14800,11],
["AFC-104022","Anastasia Kuznetsova","Platinum","Loyalist","Club Level","Club Level Members",4,51200,11],
["AFC-104023","Tomás Herrera","Gold","Engaged","Club Level","Club Level Members",18,13600,8],
["AFC-104024","Ingrid Svenson","Silver","Lapsing","Club Level","Club Level Members",55,7200,5],
["AFC-104025","Min-Jun Park","Digital","Engaged","Digital","Global Gunners",15,1100,1],
["AFC-104026","Adaeze Eze","Digital","New","Digital","Global Gunners",21,420,0],
["AFC-104027","Rafael Costa","Silver","Engaged","Digital","Global Gunners",28,3800,3],
["AFC-104028","Sakura Ito","Digital","New","Digital","Global Gunners",18,280,0],
["AFC-104029","Oluwaseun Adeyemi","Gold","Engaged","Digital","Global Gunners",25,8400,4],
["AFC-104030","Freya Hansen","Bronze","At-Risk","Digital","Global Gunners",95,150,0],
];

const STATIC_SUPPORTERS: SupporterData[] = SD.map(([id,name,tier,seg,stand,fg,risk,spend,att]) => ({
  golden_supporter_id: id, name, email: "", membership_tier: tier, member_since: 2015,
  lifetime_spend: spend, renewal_due_days: 60, attendance_last_12: att,
  attendance_trend: "stable", retail_spend_season: Math.round(spend * 0.04),
  digital_engagement: "Medium", risk_score: risk, segment: seg,
  fan_group: fg, stand, unresolved_cases: risk > 80 ? 1 : 0,
  email_consent: true, sms_consent: true,
} as SupporterData));

const FAN_GROUPS_STADIUM = [
  { name: "North Bank Loyal", icon: "🏟️", color: "#EF0107" },
  { name: "East Stand Family", icon: "👨‍👩‍👧‍👦", color: "#3B82F6" },
  { name: "Clock End Ultras", icon: "⚡", color: "#F59E0B" },
  { name: "West Stand Corporate", icon: "💎", color: "#C5A55A" },
  { name: "Club Level Members", icon: "🎩", color: "#B84060" },
  { name: "Global Gunners", icon: "🌍", color: "#8B5CF6" },
];

const SOURCE_ICONS: Record<string, { emoji: string; label: string; color: string }> = {
  ticketmaster: { emoji: "🎫", label: "Ticketmaster", color: "#1DB954" },
  retail: { emoji: "🛍️", label: "Retail POS", color: "#F59E0B" },
  membership: { emoji: "💳", label: "Membership CRM", color: "#3B82F6" },
  digital: { emoji: "📱", label: "Digital App", color: "#8B5CF6" },
  crm: { emoji: "🗂️", label: "Salesforce CRM", color: "#00A1E0" },
};

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  EMIRATES STADIUM — TRUE OVAL LAYOUT (matches official seating plan)       */
/*                                                                            */
/*  4 concentric tiers:                                                       */
/*    Lower Tier (Blue)   — Blocks 1-32                                       */
/*    Club Level (Pink)   — Blocks B41-B84                                    */
/*    Executive Box Level — Gold ring                                         */
/*    Upper Tier (Red)    — Blocks 93-134                                     */
/*                                                                            */
/*  Orientation: North Bank LEFT, Clock End RIGHT,                            */
/*               East Stand TOP, West Stand BOTTOM                            */
/* ═══════════════════════════════════════════════════════════════════════════ */

const CX = 400, CY = 300;
const PITCH     = { rx: 155, ry: 105 };
const LOWER_IN  = { rx: 170, ry: 118 };
const LOWER_OUT = { rx: 252, ry: 192 };
const CLUB_IN   = { rx: 260, ry: 198 };
const CLUB_OUT  = { rx: 300, ry: 230 };
const BOX_IN    = { rx: 305, ry: 234 };
const BOX_OUT   = { rx: 325, ry: 248 };
const UPPER_IN  = { rx: 330, ry: 252 };
const UPPER_OUT = { rx: 382, ry: 290 };

function eP(rx: number, ry: number, deg: number) {
  const r = deg * Math.PI / 180;
  return { x: CX - rx * Math.sin(r), y: CY + ry * Math.cos(r) };
}

function wedge(iRx: number, iRy: number, oRx: number, oRy: number, s: number, e: number, n = 16): string {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) { const p = eP(oRx, oRy, s + (e - s) * i / n); pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`); }
  for (let i = n; i >= 0; i--) { const p = eP(iRx, iRy, s + (e - s) * i / n); pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`); }
  return pts.join(" ");
}

interface BlockDef { block: number | string; stand: string; s: number; e: number; occ: number; tier: "lower" | "club" | "upper"; }

function buildBlocks(): BlockDef[] {
  const blocks: BlockDef[] = [];
  const gap = 0.6;

  const lowerDist = [
    { stand: "West Stand", ids: [1, 2, 3, 4], from: 0, to: 40 },
    { stand: "North Bank", ids: [5, 6, 7, 8, 9, 10, 11, 12], from: 40, to: 140 },
    { stand: "East Stand", ids: [13, 14, 15, 16, 17, 18, 19, 20], from: 140, to: 220 },
    { stand: "Clock End", ids: [21, 22, 23, 24, 25, 26, 27, 28], from: 220, to: 320 },
    { stand: "West Stand", ids: [29, 30, 31, 32], from: 320, to: 360 },
  ];

  const lowerOcc: Record<number, number> = {
    1: 97.8, 2: 97.1, 3: 96.5, 4: 98.2,
    5: 96.8, 6: 97.2, 7: 96.0, 8: 95.5, 9: 96.3, 10: 97.0, 11: 95.8, 12: 96.4,
    13: 95.1, 14: 96.2, 15: 95.8, 16: 96.4, 17: 95.0, 18: 94.5, 19: 95.6, 20: 96.1,
    21: 88.5, 22: 82.3, 23: 72.1, 24: 70.4, 25: 85.2, 26: 95.2, 27: 93.1, 28: 91.6,
    29: 97.0, 30: 96.5, 31: 97.3, 32: 97.6,
  };

  for (const section of lowerDist) {
    const span = (section.to - section.from) / section.ids.length;
    section.ids.forEach((id, i) => {
      blocks.push({ block: id, stand: section.stand, s: section.from + span * i + gap, e: section.from + span * (i + 1) - gap, occ: lowerOcc[id] ?? 92, tier: "lower" });
    });
  }

  const clubIds = Array.from({ length: 44 }, (_, i) => `B${41 + i}`);
  const clubDist = [
    { stand: "West Stand", ids: clubIds.slice(0, 4), from: 355, to: 365 + 40 },
    { stand: "North Bank", ids: clubIds.slice(4, 15), from: 45, to: 140 },
    { stand: "East Stand", ids: clubIds.slice(15, 26), from: 140, to: 220 },
    { stand: "Clock End", ids: clubIds.slice(26, 37), from: 220, to: 315 },
    { stand: "West Stand", ids: clubIds.slice(37, 44), from: 315, to: 355 },
  ];
  for (const section of clubDist) {
    const span = (section.to - section.from) / section.ids.length;
    section.ids.forEach((id, i) => {
      const realS = (section.from + span * i + gap / 2) % 360;
      const realE = (section.from + span * (i + 1) - gap / 2) % 360;
      blocks.push({ block: id, stand: section.stand, s: realS, e: realE > realS ? realE : realE + 360, occ: 85 + Math.sin(i * 0.7) * 8, tier: "club" });
    });
  }

  const upperIds = Array.from({ length: 42 }, (_, i) => 93 + i);
  const perSlice = 360 / upperIds.length;
  upperIds.forEach((id, i) => {
    const st = i === 0 ? "West Stand" : i < 15 ? "North Bank" : i < 22 ? "East Stand" : i < 37 ? "Clock End" : "West Stand";
    blocks.push({ block: id, stand: st, s: perSlice * i + gap / 2, e: perSlice * (i + 1) - gap / 2, occ: 88 + Math.sin(i * 0.5) * 7, tier: "upper" });
  });

  return blocks;
}

const ALL_BLOCKS = buildBlocks();
const LOWER_BLOCKS = ALL_BLOCKS.filter(b => b.tier === "lower");
const CLUB_BLOCKS = ALL_BLOCKS.filter(b => b.tier === "club");
const UPPER_BLOCKS = ALL_BLOCKS.filter(b => b.tier === "upper");
const ALEX_BLOCK = 26;

function tierRadii(tier: "lower" | "club" | "upper") {
  if (tier === "lower") return { iRx: LOWER_IN.rx, iRy: LOWER_IN.ry, oRx: LOWER_OUT.rx, oRy: LOWER_OUT.ry };
  if (tier === "club") return { iRx: CLUB_IN.rx, iRy: CLUB_IN.ry, oRx: CLUB_OUT.rx, oRy: CLUB_OUT.ry };
  return { iRx: UPPER_IN.rx, iRy: UPPER_IN.ry, oRx: UPPER_OUT.rx, oRy: UPPER_OUT.ry };
}

function tierBaseColor(tier: "lower" | "club" | "upper") {
  if (tier === "lower") return "#063672";
  if (tier === "club") return "#B84060";
  return "#C02020";
}

function computeSupporterDots(supporters: SupporterData[]): SupporterDot[] {
  const standAngles: Record<string, { from: number; to: number }> = {
    "North Bank": { from: 55, to: 125 },
    "East Stand": { from: 150, to: 210 },
    "Clock End": { from: 235, to: 305 },
    "West Stand": { from: 5, to: 35 },
  };
  return supporters
    .filter(s => s.stand)
    .map(s => {
      const h = simpleHash(s.golden_supporter_id);
      const isClub = s.fan_group === "Club Level Members";
      const isDigital = s.stand === "Digital";

      let angle: number;
      let tier: "lower" | "club" | "upper";

      if (isDigital) {
        angle = 10 + (h % 1000) / 1000 * 340;
        tier = "upper";
      } else if (isClub) {
        angle = 50 + (h % 1000) / 1000 * 260;
        tier = "club";
      } else {
        const range = standAngles[s.stand!];
        if (!range) return null;
        angle = range.from + (h % 1000) / 1000 * (range.to - range.from);
        tier = (h % 5 === 0) ? "upper" : "lower";
      }

      const { iRx, iRy, oRx, oRy } = tierRadii(tier);
      const rFrac = 0.15 + ((h >> 10) % 100) / 155;
      const rx = iRx + (oRx - iRx) * rFrac;
      const ry = iRy + (oRy - iRy) * rFrac;
      const pos = eP(rx, ry, angle % 360);
      return {
        id: s.golden_supporter_id, name: s.name, tier: s.membership_tier,
        segment: s.segment, x: pos.x, y: pos.y,
        color: TIER_DOT_COLORS[s.membership_tier] || "#666",
        riskScore: s.risk_score, spend: s.lifetime_spend,
        attendance: s.attendance_last_12, fanGroup: s.fan_group, stand: s.stand,
      };
    })
    .filter(Boolean) as SupporterDot[];
}

function EmiratesStadium({ onBlockClick, supporterDots, onSupporterClick, hoveredDot, setHoveredDot, fanGroupFilter }: {
  onBlockClick?: (block: number | string) => void;
  supporterDots?: SupporterDot[];
  onSupporterClick?: (dot: SupporterDot) => void;
  hoveredDot?: SupporterDot | null;
  setHoveredDot?: (dot: SupporterDot | null) => void;
  fanGroupFilter?: string | null;
}) {
  const [hovered, setHovered] = useState<BlockDef | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  return (
    <div className="relative select-none">
      <svg viewBox="0 0 800 600" className="w-full" xmlns="http://www.w3.org/2000/svg"
        onMouseMove={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); setMouse({ x: ev.clientX - r.left, y: ev.clientY - r.top }); }}>
        <defs>
          <filter id="glow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="glow-gold"><feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#C5A55A" floodOpacity="0.7" /></filter>
          <filter id="dot-glow"><feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="white" floodOpacity="0.6" /></filter>
          <filter id="dot-risk"><feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#EF4444" floodOpacity="0.7" /></filter>
          <linearGradient id="pitch-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1e7a1e" /><stop offset="100%" stopColor="#155a15" /></linearGradient>
          <linearGradient id="gold-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#C5A55A" /><stop offset="100%" stopColor="#9C824A" /></linearGradient>
          <pattern id="grass" patternUnits="userSpaceOnUse" width="8" height="8"><rect width="8" height="8" fill="url(#pitch-g)" /><rect x="0" y="0" width="4" height="8" fill="rgba(255,255,255,0.012)" /></pattern>
        </defs>

        {/* Outer stadium boundary */}
        <ellipse cx={CX} cy={CY} rx={UPPER_OUT.rx + 8} ry={UPPER_OUT.ry + 8} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

        {/* Executive Box ring (gold) */}
        {(() => { const pts = wedge(BOX_IN.rx, BOX_IN.ry, BOX_OUT.rx, BOX_OUT.ry, 0, 360, 80); return <polygon points={pts} fill="#9C824A" fillOpacity={0.15} stroke="#9C824A" strokeWidth={0.3} strokeOpacity={0.3} />; })()}

        {/* Upper tier blocks */}
        {UPPER_BLOCKS.map((b) => {
          const { iRx, iRy, oRx, oRy } = tierRadii("upper");
          const pts = wedge(iRx, iRy, oRx, oRy, b.s, b.e);
          const isHov = hovered?.block === b.block;
          return (
            <polygon key={`u-${b.block}`} points={pts}
              fill={isHov ? "#EF0107" : tierBaseColor("upper")} fillOpacity={isHov ? 0.5 : 0.25}
              stroke={isHov ? "#EF0107" : "rgba(239,1,7,0.2)"} strokeWidth={isHov ? 1.2 : 0.3}
              onMouseEnter={() => setHovered(b)} onMouseLeave={() => setHovered(null)}
              style={{ cursor: "pointer" }}
            />
          );
        })}

        {/* Club level blocks */}
        {CLUB_BLOCKS.map((b) => {
          const { iRx, iRy, oRx, oRy } = tierRadii("club");
          const pts = wedge(iRx, iRy, oRx, oRy, b.s, b.e > 360 ? b.e - 360 : b.e);
          const isHov = hovered?.block === b.block;
          return (
            <polygon key={`c-${b.block}`} points={pts}
              fill={isHov ? "#E8577B" : tierBaseColor("club")} fillOpacity={isHov ? 0.5 : 0.22}
              stroke={isHov ? "#E8577B" : "rgba(184,64,96,0.2)"} strokeWidth={isHov ? 1 : 0.3}
              onMouseEnter={() => setHovered(b)} onMouseLeave={() => setHovered(null)}
              style={{ cursor: "pointer" }}
            />
          );
        })}

        {/* Lower tier blocks (the star — occupancy heatmap) */}
        {LOWER_BLOCKS.map((b) => {
          const { iRx, iRy, oRx, oRy } = tierRadii("lower");
          const pts = wedge(iRx, iRy, oRx, oRy, b.s, b.e);
          const isHov = hovered?.block === b.block;
          const isAlex = b.block === ALEX_BLOCK;
          const c = occColor(b.occ);
          const mid = eP((iRx + oRx) / 2, (iRy + oRy) / 2, (b.s + b.e) / 2);
          return (
            <g key={`l-${b.block}`}
              onMouseEnter={() => setHovered(b)} onMouseLeave={() => setHovered(null)}
              onClick={() => { if (isAlex) onBlockClick?.(b.block); }}
              style={{ cursor: isAlex ? "pointer" : "default" }}
            >
              <polygon points={pts}
                fill={isHov ? c : "#063672"} fillOpacity={isHov ? 0.6 : 0.5}
                stroke={isHov ? c : `${c}60`} strokeWidth={isHov ? 1.5 : 0.5}
                filter={isAlex && !isHov ? "url(#glow-gold)" : undefined}
              />
              <polygon points={pts} fill={c} fillOpacity={isHov ? 0.3 : 0.15} />
              {/* Block number */}
              <text x={mid.x} y={mid.y + 1} textAnchor="middle" dominantBaseline="middle"
                fill={isHov ? "white" : "rgba(255,255,255,0.5)"} fontSize={isHov ? "9" : "7"} fontWeight={isHov ? "700" : "500"}>
                {isHov ? `${b.occ.toFixed(0)}%` : b.block}
              </text>
              {isAlex && (
                <>
                  <circle cx={mid.x} cy={mid.y - 14} r="4" fill="url(#gold-g)" stroke="#C5A55A" strokeWidth="1" filter="url(#glow-gold)" />
                  <circle cx={mid.x} cy={mid.y - 14} r="8" fill="none" stroke="#C5A55A" strokeWidth="0.5" opacity="0.4">
                    <animate attributeName="r" values="8;14;8" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" />
                  </circle>
                </>
              )}
            </g>
          );
        })}

        {/* Pitch */}
        <ellipse cx={CX} cy={CY} rx={PITCH.rx} ry={PITCH.ry} fill="url(#grass)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <line x1={CX} y1={CY - PITCH.ry} x2={CX} y2={CY + PITCH.ry} stroke="rgba(255,255,255,0.06)" strokeWidth="0.4" />
        <ellipse cx={CX} cy={CY} rx="30" ry="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.4" />
        <circle cx={CX} cy={CY} r="1.5" fill="rgba(255,255,255,0.08)" />
        <rect x={CX - 50} y={CY - PITCH.ry} width="100" height="30" rx="1" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
        <rect x={CX - 25} y={CY - PITCH.ry} width="50" height="12" rx="1" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.2" />
        <rect x={CX - 50} y={CY + PITCH.ry - 30} width="100" height="30" rx="1" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
        <rect x={CX - 25} y={CY + PITCH.ry - 12} width="50" height="12" rx="1" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.2" />

        {/* Pitch text */}
        <text x={CX} y={CY - 5} textAnchor="middle" fill="rgba(255,255,255,0.06)" fontSize="16" fontWeight="800" letterSpacing="6">EMIRATES</text>
        <text x={CX} y={CY + 10} textAnchor="middle" fill="rgba(255,255,255,0.04)" fontSize="7" letterSpacing="2">60,704 CAPACITY</text>

        {/* ═══ FAN GROUP ARCS — colored stand indicators on outer edge ═══ */}
        {(() => {
          const arcR = { rx: UPPER_OUT.rx + 12, ry: UPPER_OUT.ry + 10 };
          const arcR2 = { rx: UPPER_OUT.rx + 4, ry: UPPER_OUT.ry + 3 };
          const arcs = [
            { name: "North Bank Loyal", stand: "North Bank", s: 40, e: 140, color: "#EF0107", lx: CX - 280, ly: CY + 4 },
            { name: "East Stand Family", stand: "East Stand", s: 140, e: 220, color: "#3B82F6", lx: CX, ly: 42 },
            { name: "Clock End Ultras", stand: "Clock End", s: 220, e: 320, color: "#F59E0B", lx: CX + 280, ly: CY + 4 },
            { name: "West Stand Corporate", stand: "West Stand", s: 320, e: 400, color: "#C5A55A", lx: CX, ly: CY * 2 - 28 },
          ];
          return arcs.map(a => {
            const active = fanGroupFilter === a.name;
            const pts = wedge(arcR2.rx, arcR2.ry, arcR.rx, arcR.ry, a.s, a.e, 24);
            return (
              <g key={`arc-${a.name}`}>
                <polygon points={pts} fill={a.color} fillOpacity={active ? 0.35 : 0.12} stroke={a.color} strokeWidth={active ? 1.2 : 0.4} strokeOpacity={active ? 0.8 : 0.25} />
                {active && <polygon points={pts} fill={a.color} fillOpacity={0.08}>
                  <animate attributeName="fill-opacity" values="0.08;0.2;0.08" dur="2s" repeatCount="indefinite" />
                </polygon>}
              </g>
            );
          });
        })()}

        {/* ═══ FAN GROUP MEMBER COUNT BADGES ═══ */}
        {(() => {
          if (!supporterDots?.length) return null;
          const standCounts: Record<string, number> = {};
          supporterDots.forEach(d => { if (d.stand) standCounts[d.stand] = (standCounts[d.stand] || 0) + 1; });
          const badges = [
            { stand: "North Bank", x: 58, y: CY + 4, anchor: "middle" as const },
            { stand: "East Stand", x: CX, y: 32, anchor: "middle" as const },
            { stand: "Clock End", x: 742, y: CY + 4, anchor: "middle" as const },
            { stand: "West Stand", x: CX, y: CY * 2 - 18, anchor: "middle" as const },
            { stand: "Digital", x: CX + 155, y: 38, anchor: "middle" as const },
          ];
          return badges.map(b => {
            const count = standCounts[b.stand] || 0;
            if (count === 0) return null;
            return (
              <g key={`badge-${b.stand}`}>
                <rect x={b.x - 18} y={b.y - 7} width="36" height="14" rx="7" fill="black" fillOpacity="0.7" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                <text x={b.x} y={b.y + 2} textAnchor={b.anchor} dominantBaseline="middle" fill="rgba(255,255,255,0.65)" fontSize="7" fontWeight="700">
                  {count} fans
                </text>
              </g>
            );
          });
        })()}

        {/* ═══ SUPPORTER DOTS ═══ */}
        {supporterDots?.map((dot: SupporterDot, i: number) => {
          const isHov = hoveredDot?.id === dot.id;
          const isRisk = dot.riskScore > 70;
          const dimmed = dot._dimmed;
          return (
            <g key={dot.id}
              onMouseEnter={() => setHoveredDot?.(dot)}
              onMouseLeave={() => setHoveredDot?.(null)}
              onClick={(e) => { e.stopPropagation(); onSupporterClick?.(dot); }}
              style={{ cursor: "pointer" }}>
              {/* Breathing pulse ring */}
              <circle cx={dot.x} cy={dot.y} r="8" fill="none" stroke={isRisk ? "#EF4444" : dot.color} strokeWidth={isRisk ? 1 : 0.8} opacity="0">
                <animate attributeName="r" values="7;16;7" dur={`${2 + (i % 8) * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;0;0.5" dur={`${2 + (i % 8) * 0.3}s`} repeatCount="indefinite" />
              </circle>
              {/* Outer glow halo */}
              <circle cx={dot.x} cy={dot.y} r={isHov ? 10 : 7} fill={dot.color} fillOpacity={dimmed ? 0.02 : isHov ? 0.15 : 0.08} />
              {/* Core dot — BIG and bright */}
              <circle cx={dot.x} cy={dot.y} r={isHov ? 7 : dimmed ? 3 : 5}
                fill={dot.color} stroke={dimmed ? "transparent" : "white"}
                strokeWidth={isHov ? 2 : 1} fillOpacity={dimmed ? 0.15 : isHov ? 1 : 0.95}
                filter={dimmed ? undefined : isRisk ? "url(#dot-risk)" : "url(#dot-glow)"} />
              {/* Risk rotating dashes */}
              {isRisk && !isHov && (
                <circle cx={dot.x} cy={dot.y} r="9" fill="none" stroke="#EF4444" strokeWidth="1" strokeDasharray="3 3" opacity="0.7">
                  <animateTransform attributeName="transform" type="rotate" values={`0 ${dot.x} ${dot.y};360 ${dot.x} ${dot.y}`} dur="6s" repeatCount="indefinite" />
                </circle>
              )}
              {/* Tier initial inside dot */}
              {!isHov && (
                <text x={dot.x} y={dot.y + 1.5} textAnchor="middle" dominantBaseline="middle"
                  fill="white" fontSize="5" fontWeight="800" style={{ pointerEvents: "none" }}>
                  {dot.name.split(" ").map((w: string) => w[0]).join("").slice(0, 2)}
                </text>
              )}
              {/* Platinum crown indicator */}
              {dot.tier === "Platinum" && !dimmed && (
                <text x={dot.x} y={dot.y - (isHov ? 10 : 8)} textAnchor="middle" dominantBaseline="middle" fontSize="6" style={{ pointerEvents: "none" }}>♦</text>
              )}
              {/* Loyal fan checkmark (attendance >= 10) */}
              {dot.attendance >= 10 && !dimmed && (
                <g style={{ pointerEvents: "none" }}>
                  <circle cx={dot.x + (isHov ? 7 : 5)} cy={dot.y - (isHov ? 5 : 4)} r="3.5" fill="#10B981" fillOpacity="0.9" />
                  <text x={dot.x + (isHov ? 7 : 5)} y={dot.y - (isHov ? 4.2 : 3.2)} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="4.5" fontWeight="800">✓</text>
                </g>
              )}
              {/* Name + details on hover */}
              {isHov && (
                <>
                  <rect x={dot.x - 55} y={dot.y - 28} width="110" height="22" rx="6" fill="black" fillOpacity="0.92" stroke={dot.color} strokeWidth="1" />
                  <text x={dot.x} y={dot.y - 20} textAnchor="middle" fill="white" fontSize="8" fontWeight="700">{dot.name}</text>
                  <text x={dot.x} y={dot.y - 11} textAnchor="middle" fill={dot.color} fontSize="6">{dot.tier} · {dot.segment} · £{(dot.spend / 1000).toFixed(1)}k</text>
                </>
              )}
            </g>
          );
        })}

        {/* Stand labels */}
        <text x={CX} y={18} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="10" fontWeight="700" letterSpacing="5">EAST STAND</text>
        <text x={CX} y={CY * 2 - 8} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="10" fontWeight="700" letterSpacing="5">WEST STAND</text>
        <text x={22} y={CY + 4} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="10" fontWeight="700" letterSpacing="4" transform={`rotate(-90, 22, ${CY})`}>NORTH BANK</text>
        <text x={778} y={CY + 4} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="10" fontWeight="700" letterSpacing="4" transform={`rotate(90, 778, ${CY})`}>CLOCK END</text>

        {/* Diamond Club label */}
        <text x={CX} y={CY + LOWER_OUT.ry + 20} textAnchor="middle" fill="#9C824A" fontSize="6" fontWeight="600" letterSpacing="2" opacity="0.6">DIAMOND CLUB</text>

        {/* Directors' Box marker */}
        <text x={CX - 30} y={CY + LOWER_OUT.ry + 10} textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="5" letterSpacing="1">DIRECTORS' BOX</text>
      </svg>

      {/* Hover tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            className="absolute z-50 pointer-events-none"
            style={{ left: Math.min(mouse.x + 14, 480), top: Math.max(mouse.y - 50, 10) }}
          >
            <div className="bg-black/92 backdrop-blur-2xl border border-white/15 rounded-xl px-4 py-3 shadow-2xl min-w-[180px]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-white">
                  {hovered.tier === "lower" ? `Block ${hovered.block}` : hovered.tier === "club" ? `${hovered.block}` : `Block ${hovered.block}`}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full text-white/60" style={{ background: `${tierBaseColor(hovered.tier)}40` }}>
                  {hovered.tier === "lower" ? "Lower Tier" : hovered.tier === "club" ? "Club Level" : "Upper Tier"}
                </span>
              </div>
              <p className="text-[10px] text-white/40 mb-2">{hovered.stand}</p>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-lg font-mono font-bold" style={{ color: occColor(hovered.occ) }}>{hovered.occ.toFixed(1)}%</span>
                <span className="text-[10px] text-white/35">occupancy</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${hovered.occ}%`, background: occColor(hovered.occ) }} />
              </div>
              {hovered.block === ALEX_BLOCK && (
                <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C5A55A]" />
                  <span className="text-[10px] text-[#C5A55A] font-semibold">Alex Morgan — AFC-100482</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-2 text-[9px] text-white/35">
        <span className="flex items-center gap-1"><span className="w-5 h-2.5 rounded-sm" style={{ background: "#063672", opacity: 0.5 }} />Lower Tier</span>
        <span className="flex items-center gap-1"><span className="w-5 h-2.5 rounded-sm" style={{ background: "#B84060", opacity: 0.4 }} />Club Level</span>
        <span className="flex items-center gap-1"><span className="w-5 h-2.5 rounded-sm" style={{ background: "#9C824A", opacity: 0.3 }} />Executive Boxes</span>
        <span className="flex items-center gap-1"><span className="w-5 h-2.5 rounded-sm" style={{ background: "#C02020", opacity: 0.4 }} />Upper Tier</span>
        <span className="text-white/10">|</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded" style={{ background: "#10B981" }} />96%+</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded" style={{ background: "#F59E0B" }} />85-95%</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded" style={{ background: "#EF4444" }} />&lt;80%</span>
        {(supporterDots?.length ?? 0) > 0 && (
          <>
            <span className="text-white/10">|</span>
            {["Platinum", "Gold", "Silver"].map(t => (
              <span key={t} className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: TIER_DOT_COLORS[t] }} />{t}
              </span>
            ))}
            <span className="text-white/20 ml-1">({supporterDots?.length} supporters)</span>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  CHART TOOLTIP                                                             */
/* ═══════════════════════════════════════════════════════════════════════════ */

function ChartTip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-black/92 backdrop-blur-2xl border border-white/10 rounded-lg px-3 py-2 shadow-2xl">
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
  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [util, setUtil] = useState<UtilPoint[]>([]);
  const [nextFixture, setNextFixture] = useState<FixtureAPI | null>(null);
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [squad, setSquad] = useState<SquadPlayer[]>([]);
  const [recentResults, setRecentResults] = useState<FixtureAPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [allSupporters, setAllSupporters] = useState<SupporterData[]>(STATIC_SUPPORTERS);
  const [supporterDots] = useState<SupporterDot[]>(() => computeSupporterDots(STATIC_SUPPORTERS));
  const [hoveredDot, setHoveredDot] = useState<SupporterDot | null>(null);
  const [selectedDot, setSelectedDot] = useState<SupporterDot | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<SupporterProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [fanGroupFilter, setFanGroupFilter] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const f = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error(r.statusText); return r.json(); };
    const [kR, uR, nR, stR, sqR, rrR, spR] = await Promise.allSettled([
      f("/api/supporter/executive-kpis"),
      f("/api/supporter/utilisation-chart"),
      f("/football/arsenal/fixtures?next=1"),
      f("/football/arsenal/standings"),
      f("/football/arsenal/squad"),
      f("/football/fixtures?team=42&last=6"),
      f("/api/supporter/all"),
    ]);
    setKpis(kR.status === "fulfilled" ? kR.value : FALLBACK_KPIS);
    setUtil(uR.status === "fulfilled" && Array.isArray(uR.value) ? uR.value : FALLBACK_UTIL);

    let gotFixture = false;
    if (nR.status === "fulfilled") { const r = nR.value?.response; if (Array.isArray(r) && r.length) { setNextFixture(r[0]); gotFixture = true; } }
    if (!gotFixture) setNextFixture(FALLBACK_FIXTURE);

    let gotStandings = false;
    if (stR.status === "fulfilled") { const r = stR.value?.response; if (Array.isArray(r) && r.length) { const rows = r[0]?.league?.standings?.[0]; if (Array.isArray(rows) && rows.length) { setStandings(rows.slice(0, 8)); gotStandings = true; } } }
    if (!gotStandings) setStandings(FALLBACK_STANDINGS);

    let gotSquad = false;
    if (sqR.status === "fulfilled") { const r = sqR.value?.response; if (Array.isArray(r) && r.length) { const pl = r[0]?.players; if (Array.isArray(pl) && pl.length) { setSquad(pl.slice(0, 25)); gotSquad = true; } } }
    if (!gotSquad) setSquad(FALLBACK_SQUAD);

    let gotResults = false;
    if (rrR.status === "fulfilled") { const r = rrR.value?.response; if (Array.isArray(r) && r.length) { setRecentResults(r.slice(0, 6)); gotResults = true; } }
    if (!gotResults) setRecentResults(FALLBACK_RESULTS);

    if (spR.status === "fulfilled" && spR.value?.supporters?.length) {
      setAllSupporters(spR.value.supporters as SupporterData[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const k = kpis ?? FALLBACK_KPIS;
  const nf = nextFixture ?? FALLBACK_FIXTURE;
  const homeTeam = nf.teams.home;
  const awayTeam = nf.teams.away;
  const fixtureDate = nf.fixture.date ? new Date(nf.fixture.date) : null;

  const handleAsk = (e?: FormEvent) => { e?.preventDefault(); navigate(query.trim() ? `/ask-arsenal?q=${encodeURIComponent(query.trim())}` : "/ask-arsenal"); };

  const handleSupporterClick = useCallback(async (dot: SupporterDot) => {
    setSelectedDot(dot);
    setProfileLoading(true);
    try {
      const r = await fetch(`/api/supporter/golden-record/${dot.id}`);
      if (r.ok) { const d = await r.json(); setSelectedProfile(d); }
    } catch { /* ignore */ }
    setProfileLoading(false);
  }, []);

  const lowOccBlocks = useMemo(() => LOWER_BLOCKS.filter(b => b.occ < 80).map(b => `Block ${b.block}`), []);

  const filteredDots = useMemo(() => {
    if (!fanGroupFilter) return supporterDots;
    return supporterDots.map(d => ({
      ...d,
      _dimmed: d.fanGroup !== fanGroupFilter,
    }));
  }, [supporterDots, fanGroupFilter]);

  const aiCampaigns = useMemo(() => {
    if (!allSupporters.length) return [];
    const inStadium = allSupporters.filter(s => s.stand && s.stand !== "Digital");
    const lapsing = inStadium.filter(s => s.segment === "Lapsing");
    const _atRisk = inStadium.filter(s => s.segment === "At-Risk"); void _atRisk;
    const goldEligible = inStadium.filter(s => s.membership_tier === "Gold" && s.attendance_last_12 >= 8);
    const declining = inStadium.filter(s => s.attendance_trend === "declining");
    const newMembers = allSupporters.filter(s => s.segment === "New");
    const highValue = inStadium.filter(s => s.lifetime_spend > 15000);
    const noConsent = inStadium.filter(s => !s.email_consent);
    return [
      {
        title: "Churn Prevention — Lapsing Supporters",
        icon: "🎯", color: "#F59E0B", model: "ChurnPrediction v3.2", confidence: 94.2,
        desc: `${lapsing.length} lapsing supporters in stadium zones. ML model predicts ${Math.round(lapsing.length * 0.65)} at high risk of non-renewal within 60 days.`,
        action: "Deploy 'Win-Back' Email Sequence",
        impact: `Save £${((lapsing.reduce((a, s) => a + s.lifetime_spend, 0) * 0.3) / 1000).toFixed(0)}K in churn`,
        targets: lapsing.slice(0, 4).map(s => s.name),
        segment: "Lapsing", urgency: "high" as const,
      },
      {
        title: "Tier Upgrade — Gold → Platinum",
        icon: "💎", color: "#C5A55A", model: "TierPropensity v2.1", confidence: 87.5,
        desc: `${goldEligible.length} Gold members with ≥8 match attendance eligible for Platinum upgrade. High engagement signals detected.`,
        action: "Activate Hospitality Upsell Offer",
        impact: `Expected +£${(goldEligible.length * 2200 / 1000).toFixed(0)}K annual LTV`,
        targets: goldEligible.slice(0, 4).map(s => s.name),
        segment: "Gold → Platinum", urgency: "medium" as const,
      },
      {
        title: "Re-Engagement — Declining Attendance",
        icon: "📉", color: "#EF4444", model: "AttendanceForecaster v1.8", confidence: 91.3,
        desc: `${declining.length} supporters showing declining attendance trend. Personalised re-engagement content ready for deployment.`,
        action: "Send Personalised Match-Day Invite",
        impact: `Recover ${Math.round(declining.length * 0.7)} seats · +£${(declining.length * 65 / 1000).toFixed(0)}K ticket revenue`,
        targets: declining.slice(0, 4).map(s => s.name),
        segment: "Declining", urgency: "high" as const,
      },
      {
        title: "New Member Onboarding Accelerator",
        icon: "🚀", color: "#8B5CF6", model: "OnboardingOptimiser v2.0", confidence: 88.7,
        desc: `${newMembers.length} new members in critical onboarding window. ML model recommends 3-touch welcome journey to maximise 2nd-season retention.`,
        action: "Launch 3-Touch Welcome Campaign",
        impact: `+${Math.round(newMembers.length * 0.82 * 100) / 100}% predicted 2nd-year retention`,
        targets: newMembers.slice(0, 4).map(s => s.name),
        segment: "New Members", urgency: "medium" as const,
      },
      {
        title: "VIP Experience — High-Value Nurture",
        icon: "👑", color: "#10B981", model: "LTVMaximiser v3.0", confidence: 92.8,
        desc: `${highValue.length} high-value supporters (£15K+ LTV) in stadium. Opportunity to deepen engagement via exclusive access and hospitality upgrades.`,
        action: "Trigger VIP Concierge Outreach",
        impact: `Protect £${(highValue.reduce((a, s) => a + s.lifetime_spend, 0) / 1000).toFixed(0)}K in LTV`,
        targets: highValue.slice(0, 4).map(s => s.name),
        segment: "High Value", urgency: "low" as const,
      },
      {
        title: "Consent Recovery — GDPR Gap",
        icon: "📧", color: "#3B82F6", model: "ConsentRecovery v1.2", confidence: 85.4,
        desc: `${noConsent.length} in-stadium supporters lack email consent. Match-day is optimal moment for opt-in with 3.2x higher conversion rate.`,
        action: "Push In-App Consent Request",
        impact: `Unlock ${noConsent.length} new marketing-reachable profiles`,
        targets: noConsent.slice(0, 4).map(s => s.name),
        segment: "No Consent", urgency: "medium" as const,
      },
    ];
  }, [allSupporters]);

  if (loading) return (
    <div className="max-w-[1440px] mx-auto space-y-5 animate-pulse">
      <div className="h-8 w-80 bg-white/5 rounded-lg" />
      <div className="grid grid-cols-12 gap-4"><div className="col-span-3 h-96 bg-white/[0.03] rounded-2xl" /><div className="col-span-6 h-96 bg-white/[0.03] rounded-2xl" /><div className="col-span-3 h-96 bg-white/[0.03] rounded-2xl" /></div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto space-y-5">

      {/* ═══ HEADER ═══ */}
      <motion.div {...fadeUp} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-arsenal-red to-red-900 flex items-center justify-center shadow-lg shadow-arsenal-red/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Executive Command Centre</h1>
            <p className="text-[11px] text-white/30">Matchday · Ticketing · Supporter Intelligence · Live Data</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] backdrop-blur-xl">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative rounded-full h-2 w-2 bg-emerald-500" /></span>
            <span className="text-[10px] text-white/35 uppercase tracking-widest">Live</span>
          </div>
          {nf.league?.logo && <img src={nf.league.logo} alt="" className="h-6 w-6 object-contain opacity-50" />}
        </div>
      </motion.div>

      {/* ═══ TOP ROW: Next Match + Stadium + Standings ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Next Match */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1, duration: 0.5 }}
          className={`lg:col-span-3 ${GLASS} p-5 relative overflow-hidden`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest mb-4">
            <Calendar className="w-3.5 h-3.5" /> Next Fixture
          </div>

          <div className="text-center space-y-3 mb-5">
            <p className="text-[10px] text-white/35">{nf.league?.name}{nf.league?.round ? ` · ${nf.league.round}` : ""}</p>
            <div className="flex items-center justify-center gap-5">
              <img src={homeTeam.logo} alt={homeTeam.name} className="w-14 h-14 object-contain drop-shadow-lg" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              <div>
                <p className="text-[10px] text-white/25 mb-0.5">VS</p>
                {fixtureDate && <p className="text-lg font-bold text-white font-mono">{fixtureDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</p>}
              </div>
              <img src={awayTeam.logo} alt={awayTeam.name} className="w-14 h-14 object-contain drop-shadow-lg" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
            <div className="flex items-center justify-center gap-2 text-xs">
              <span className="font-bold text-white">{homeTeam.name?.toUpperCase()}</span>
              <span className="text-white/15">v</span>
              <span className="font-bold text-white">{awayTeam.name?.toUpperCase()}</span>
            </div>
            {fixtureDate && (
              <div className="flex items-center justify-center gap-3 text-[10px] text-white/35">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{fixtureDate.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{nf.fixture?.venue?.name || "Emirates"}</span>
              </div>
            )}
          </div>

          {/* Ticket progress */}
          <div className="space-y-2">
            {[
              { l: "General", pct: 92.0, c: "from-arsenal-red to-red-500" },
              { l: "Hospitality", pct: 88.6, c: "from-[#9C824A] to-amber-600" },
              { l: "Away", pct: 95.0, c: "from-blue-500 to-blue-400" },
            ].map(t => (
              <div key={t.l}>
                <div className="flex justify-between text-[9px] mb-0.5">
                  <span className="text-white/35">{t.l}</span>
                  <span className="text-white/50 font-mono">{t.pct}%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${t.pct}%` }} transition={{ duration: 1.2, ease: "easeOut" }}
                    className={`h-full rounded-full bg-gradient-to-r ${t.c}`} />
                </div>
              </div>
            ))}
          </div>

          {lowOccBlocks.length > 0 && (
            <div className="mt-3 p-2 rounded-lg bg-rose-500/8 border border-rose-500/12 flex items-start gap-2">
              <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0 mt-0.5" />
              <span className="text-[9px] text-rose-300/70 leading-relaxed">
                {lowOccBlocks.join(", ")} below 80% — dynamic pricing action recommended
              </span>
            </div>
          )}
        </motion.div>

        {/* Emirates Stadium */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }}
          className={`lg:col-span-6 ${GLASS} p-4 relative overflow-hidden`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest">
              <Eye className="w-3.5 h-3.5" /> Emirates Stadium — {supporterDots.length} Supporters Tracked
            </div>
            <span className="text-[9px] text-arsenal-gold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-arsenal-gold animate-pulse" />
              Click any dot to explore
            </span>
          </div>

          {/* Fan Group Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span className="text-[8px] text-white/20 uppercase tracking-wider mr-1">Fan Groups:</span>
            {FAN_GROUPS_STADIUM.map(g => {
              const count = supporterDots.filter(d => d.fanGroup === g.name).length;
              const active = fanGroupFilter === g.name;
              return (
                <button key={g.name}
                  onClick={() => setFanGroupFilter(active ? null : g.name)}
                  className="flex items-center gap-1 px-2 py-1 rounded-full text-[8px] transition-all"
                  style={{
                    background: active ? `${g.color}25` : "rgba(255,255,255,0.03)",
                    border: `1px solid ${active ? g.color : "rgba(255,255,255,0.06)"}`,
                    color: active ? g.color : "rgba(255,255,255,0.35)",
                  }}>
                  <span>{g.icon}</span>
                  <span className="font-semibold">{g.name}</span>
                  <span className="font-mono" style={{ color: active ? g.color : "rgba(255,255,255,0.2)" }}>{count}</span>
                </button>
              );
            })}
            {fanGroupFilter && (
              <button onClick={() => setFanGroupFilter(null)}
                className="text-[8px] text-rose-400/50 hover:text-rose-400 ml-1 transition-colors">✕ Clear</button>
            )}
          </div>

          <EmiratesStadium
            onBlockClick={(block) => { if (block === 26) navigate("/supporter/AFC-100482"); }}
            supporterDots={filteredDots}
            onSupporterClick={handleSupporterClick}
            hoveredDot={hoveredDot}
            setHoveredDot={setHoveredDot}
            fanGroupFilter={fanGroupFilter}
          />

          {/* ═══ SUPPORTER PROFILE POPUP ═══ */}
          <AnimatePresence>
            {selectedDot && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-2xl"
                onClick={() => { setSelectedDot(null); setSelectedProfile(null); }}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="bg-[#0d0d1a]/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-5 shadow-2xl max-w-[380px] w-full mx-4"
                  onClick={e => e.stopPropagation()}>

                  {profileLoading ? (
                    <div className="flex items-center justify-center py-8 gap-3">
                      <div className="w-5 h-5 border-2 border-arsenal-gold border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs text-white/40">Loading profile…</span>
                    </div>
                  ) : (
                    <>
                      {/* Header */}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold"
                          style={{ background: `${selectedDot.color}20`, border: `2px solid ${selectedDot.color}60`, color: selectedDot.color }}>
                          {selectedDot.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate">{selectedDot.name}</p>
                          <p className="text-[9px] text-white/30 font-mono">{selectedDot.id}</p>
                        </div>
                        <button onClick={() => { setSelectedDot(null); setSelectedProfile(null); }} className="text-white/20 hover:text-white/60 text-lg">✕</button>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        <span className="text-[8px] px-2 py-0.5 rounded-full font-bold" style={{ background: `${selectedDot.color}20`, color: selectedDot.color, border: `1px solid ${selectedDot.color}30` }}>{selectedDot.tier}</span>
                        <span className="text-[8px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/50">{selectedDot.segment}</span>
                        {selectedDot.fanGroup && <span className="text-[8px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40">{selectedDot.fanGroup}</span>}
                        {selectedProfile?.seat_assignment && <span className="text-[8px] px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">{selectedProfile.seat_assignment.block} · {selectedProfile.seat_assignment.row}</span>}
                      </div>

                      {/* Identity Resolution */}
                      {selectedProfile?.identity_mapping?.source_ids && (
                        <div className="mb-4 p-3 rounded-xl bg-gradient-to-br from-[#9C824A]/8 to-transparent border border-[#9C824A]/15">
                          <p className="text-[8px] text-[#9C824A] uppercase tracking-widest font-bold mb-2 flex items-center gap-1.5">
                            🔗 Identity Resolution — {Object.keys(selectedProfile.identity_mapping.source_ids).length} Sources → 1 Golden Record
                          </p>
                          <div className="grid grid-cols-5 gap-1">
                            {Object.entries(selectedProfile.identity_mapping.source_ids).map(([key, val]) => {
                              const src = SOURCE_ICONS[key];
                              return (
                                <div key={key} className="text-center group/src">
                                  <div className="w-8 h-8 mx-auto rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-sm mb-0.5 group-hover/src:bg-white/[0.08] transition-all">
                                    {src?.emoji || "📋"}
                                  </div>
                                  <p className="text-[6px] text-white/30 leading-tight">{src?.label || key}</p>
                                  <p className="text-[6px] font-mono text-white/15">{val.id}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Recent Purchases */}
                      {selectedProfile?.retail_transactions && selectedProfile.retail_transactions.length > 0 && (
                        <div className="mb-4">
                          <p className="text-[8px] text-white/30 uppercase tracking-widest font-bold mb-2 flex items-center gap-1.5">
                            🛒 Recent Purchases
                          </p>
                          <div className="space-y-1.5">
                            {selectedProfile.retail_transactions.slice(0, 3).map((tx) => (
                              <div key={tx.transaction_id} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.05]">
                                <div className="flex-1 min-w-0">
                                  <p className="text-[10px] text-white/60 truncate">{tx.items?.[0]?.description || "Purchase"}</p>
                                  <p className="text-[8px] text-white/20">{tx.date} · {tx.channel === "megastore" ? "Megastore" : "Online"}</p>
                                </div>
                                <span className="text-[11px] font-mono font-bold text-emerald-400 ml-2">£{tx.total.toFixed(0)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Metrics strip */}
                      <div className="grid grid-cols-4 gap-2 mb-4">
                        {[
                          { l: "Risk", v: `${selectedDot.riskScore}`, c: selectedDot.riskScore > 70 ? "#EF4444" : selectedDot.riskScore > 40 ? "#F59E0B" : "#10B981" },
                          { l: "Attendance", v: `${selectedDot.attendance}/12`, c: "#3B82F6" },
                          { l: "Lifetime", v: `£${(selectedDot.spend / 1000).toFixed(1)}k`, c: "#10B981" },
                          { l: "Season Retail", v: `£${allSupporters.find(s => s.golden_supporter_id === selectedDot.id)?.retail_spend_season ?? 0}`, c: "#F59E0B" },
                        ].map(m => (
                          <div key={m.l} className="text-center p-1.5 rounded-lg bg-white/[0.03] border border-white/[0.05]">
                            <p className="text-[7px] text-white/20">{m.l}</p>
                            <p className="text-[11px] font-mono font-bold" style={{ color: m.c }}>{m.v}</p>
                          </div>
                        ))}
                      </div>

                      {/* CTA + Footer */}
                      <div className="flex items-center gap-2">
                        <button onClick={() => navigate(`/supporter/${selectedDot.id}`)}
                          className="flex-1 px-3 py-2 rounded-lg bg-arsenal-red/70 hover:bg-arsenal-red text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors">
                          View Full 360° Profile <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-center gap-2">
                        <span className="text-[7px] text-white/15 tracking-wider">POWERED BY</span>
                        <span className="text-[8px] font-bold text-[#FF3621]/60">◆ DATABRICKS</span>
                        <span className="text-[7px] text-white/15">CUSTOMER DATA LAKE</span>
                      </div>
                    </>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* League Standings */}
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
          className={`lg:col-span-3 ${GLASS} p-5 relative overflow-hidden`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest mb-3">
            <Trophy className="w-3.5 h-3.5" /> Premier League
          </div>
          <div className="flex text-[8px] text-white/20 uppercase tracking-wider pb-1 border-b border-white/5 mb-0.5">
            <span className="w-4">#</span><span className="flex-1">Team</span><span className="w-5 text-center">P</span><span className="w-5 text-center">W</span><span className="w-5 text-center">GD</span><span className="w-7 text-right">Pts</span>
          </div>
          {standings.map((row) => {
            const a = row.team.id === 42;
            return (
              <div key={row.rank} className={`flex items-center py-1 text-[10px] rounded px-0.5 ${a ? "bg-arsenal-red/10 border border-arsenal-red/15" : "hover:bg-white/[0.02]"} transition-colors`}>
                <span className={`w-4 font-mono text-[9px] ${a ? "text-arsenal-gold font-bold" : "text-white/25"}`}>{row.rank}</span>
                <div className="flex items-center gap-1 flex-1 min-w-0">
                  <img src={row.team.logo} alt="" className="w-3.5 h-3.5 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  <span className={`truncate text-[10px] ${a ? "text-white font-semibold" : "text-white/50"}`}>{row.team.name}</span>
                </div>
                <span className="w-5 text-center font-mono text-white/25">{row.all.played}</span>
                <span className="w-5 text-center font-mono text-white/35">{row.all.win}</span>
                <span className={`w-5 text-center font-mono ${row.goalsDiff > 0 ? "text-emerald-400/70" : "text-rose-400/70"}`}>{row.goalsDiff > 0 ? `+${row.goalsDiff}` : row.goalsDiff}</span>
                <span className={`w-7 text-right font-mono font-bold ${a ? "text-arsenal-gold" : "text-white/60"}`}>{row.points}</span>
              </div>
            );
          })}

          {recentResults.length > 0 && (
            <div className="mt-3 pt-2 border-t border-white/5">
              <p className="text-[8px] text-white/25 uppercase tracking-wider mb-1.5">Recent Results</p>
              {recentResults.slice(0, 5).map((r, i) => {
                const h = r.teams.home.id === 42;
                const opp = h ? r.teams.away : r.teams.home;
                const ag = h ? r.goals?.home : r.goals?.away;
                const og = h ? r.goals?.away : r.goals?.home;
                const w = ag != null && og != null && ag > og;
                const d = ag != null && og != null && ag === og;
                return (
                  <div key={i} className="flex items-center gap-1.5 text-[9px] py-0.5">
                    <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[7px] font-bold ${w ? "bg-emerald-500/15 text-emerald-400" : d ? "bg-amber-500/15 text-amber-400" : "bg-rose-500/15 text-rose-400"}`}>
                      {w ? "W" : d ? "D" : "L"}
                    </span>
                    <img src={opp.logo} alt="" className="w-3 h-3 object-contain" />
                    <span className="text-white/40 truncate flex-1">{opp.name}</span>
                    <span className="font-mono text-white/60">{ag ?? "?"}-{og ?? "?"}</span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* ═══ KPI CARDS ═══ */}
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
            <motion.div key={i} variants={fadeUp} className={`${GLASS_SM} p-3.5 ${GLASS_HOVER} relative overflow-hidden group`}>
              <div className={GLOW_LINE} />
              <div className="flex items-center justify-between mb-1.5">
                <div className="p-1.5 rounded-lg bg-arsenal-red/8 text-arsenal-gold">{c.icon}</div>
                <div className={`flex items-center gap-0.5 text-[9px] font-medium ${color}`}><TI className="w-2.5 h-2.5" />{c.chg}</div>
              </div>
              <p className="text-[8px] text-white/30 uppercase tracking-wider mb-0.5">{c.label}</p>
              <p className="font-mono text-lg font-bold text-white">{c.val}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ═══ SEASON PERFORMANCE + TOP PERFORMERS ═══ */}
      <motion.div {...fadeUp} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: "Played", val: SEASON_STATS.played, sub: "", color: "text-white" },
          { label: "Won", val: SEASON_STATS.won, sub: `${((SEASON_STATS.won / SEASON_STATS.played) * 100).toFixed(0)}%`, color: "text-emerald-400" },
          { label: "Drawn", val: SEASON_STATS.drawn, sub: "", color: "text-amber-400" },
          { label: "Lost", val: SEASON_STATS.lost, sub: "", color: "text-rose-400" },
          { label: "Goals", val: `${SEASON_STATS.goalsFor}:${SEASON_STATS.goalsAgainst}`, sub: `+${SEASON_STATS.goalsFor - SEASON_STATS.goalsAgainst} GD`, color: "text-emerald-400" },
          { label: "Clean Sheets", val: SEASON_STATS.cleanSheets, sub: `${((SEASON_STATS.cleanSheets / SEASON_STATS.played) * 100).toFixed(0)}%`, color: "text-blue-400" },
          { label: "Avg Poss.", val: `${SEASON_STATS.possession}%`, sub: "", color: "text-purple-400" },
          { label: "xG / xGA", val: `${SEASON_STATS.xG}`, sub: `xGA ${SEASON_STATS.xGA}`, color: "text-teal-400" },
        ].map((s, i) => (
          <div key={i} className={`${GLASS_SM} p-2.5 text-center relative overflow-hidden`}>
            <div className={GLOW_LINE} />
            <p className="text-[7px] text-white/25 uppercase tracking-wider mb-0.5">{s.label}</p>
            <p className={`font-mono text-base font-bold ${s.color}`}>{s.val}</p>
            {s.sub && <p className="text-[8px] text-white/25 font-mono">{s.sub}</p>}
          </div>
        ))}
      </motion.div>

      {/* Top Performers Strip */}
      <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
        <div className={GOLD_LINE} />
        <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest mb-3">
          <Trophy className="w-3.5 h-3.5 text-arsenal-gold" /> Season Top Performers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "Top Scorer", name: SEASON_STATS.topScorer.name, stat: `${SEASON_STATS.topScorer.goals} goals`, photo: SEASON_STATS.topScorer.photo, accent: "#EF0107" },
            { title: "Top Assists", name: SEASON_STATS.topAssist.name, stat: `${SEASON_STATS.topAssist.assists} assists`, photo: SEASON_STATS.topAssist.photo, accent: "#3B82F6" },
            { title: "Highest Rated", name: SEASON_STATS.topRated.name, stat: `${SEASON_STATS.topRated.rating} avg`, photo: SEASON_STATS.topRated.photo, accent: "#9C824A" },
          ].map((p, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06] transition-all cursor-pointer" onClick={() => navigate("/players")}>
              <div className="relative">
                <img src={p.photo} alt={p.name} className="w-11 h-11 rounded-full object-cover border-2 bg-white/5" style={{ borderColor: `${p.accent}50` }}
                  onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.3"; }} />
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[7px] px-1.5 py-0.5 rounded-full font-bold text-white whitespace-nowrap" style={{ background: p.accent }}>{p.stat}</span>
              </div>
              <div>
                <p className="text-[9px] text-white/30 uppercase tracking-wider">{p.title}</p>
                <p className="text-sm font-bold text-white">{p.name}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ═══ MIDDLE ROW: Squad + Chart + Revenue ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Squad */}
        <motion.div {...fadeUp} className={`lg:col-span-3 ${GLASS} p-4 relative overflow-hidden`}>
          <div className={GOLD_LINE} />
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest">
              <Activity className="w-3.5 h-3.5" /> Squad
            </div>
            <button onClick={() => navigate("/players")} className="text-[9px] text-white/25 hover:text-white/50 flex items-center gap-0.5 transition-colors">
              All <ChevronRight className="w-2.5 h-2.5" />
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {squad.slice(0, 15).map((p) => (
              <div key={p.id} className="flex flex-col items-center gap-0.5 group/p cursor-pointer" onClick={() => navigate("/players")}>
                <div className="relative">
                  <img src={p.photo} alt={p.name} className="w-9 h-9 rounded-full object-cover border border-white/8 group-hover/p:border-arsenal-red/40 transition-colors bg-white/5" onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.3"; }} />
                  {p.number != null && <span className="absolute -bottom-0.5 -right-0.5 text-[6px] font-mono font-bold text-white bg-arsenal-red/70 rounded-full w-3 h-3 flex items-center justify-center">{p.number}</span>}
                </div>
                <span className="text-[7px] text-white/30 text-center leading-tight truncate w-full group-hover/p:text-white/60 transition-colors">{p.name.split(" ").pop()}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Utilisation Chart */}
        <motion.div {...fadeUp} className={`lg:col-span-5 ${GLASS} p-4 relative overflow-hidden`}>
          <div className={GLOW_LINE} />
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-semibold text-white">Ticket Utilisation Trend</h3>
              <p className="text-[9px] text-white/25">M1–M12 · 95% target line</p>
            </div>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/8 border border-rose-500/12">
              <TrendingDown className="w-2.5 h-2.5 text-rose-400" />
              <span className="text-[9px] text-rose-300/80">-5 pp decline</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={155}>
            <AreaChart data={util.length ? util : FALLBACK_UTIL} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs><linearGradient id="ug" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#EF0107" stopOpacity={0.25} /><stop offset="100%" stopColor="#EF0107" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="fixture" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 8 }} />
              <YAxis domain={[88, 99]} axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 8 }} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip content={<ChartTip />} />
              <ReferenceLine y={95} stroke="#9C824A" strokeDasharray="4 3" strokeWidth={1} />
              <Area type="monotone" dataKey="utilisation" stroke="#EF0107" strokeWidth={2} fill="url(#ug)" dot={{ r: 2, fill: "#0a0a1e", stroke: "#EF0107", strokeWidth: 1.5 }} activeDot={{ r: 4, stroke: "#EF0107", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Revenue + Membership */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-4">
          <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
            <div className={GLOW_LINE} />
            <h3 className="text-[10px] font-semibold text-white mb-2">Revenue (£M)</h3>
            <ResponsiveContainer width="100%" height={90}>
              <BarChart data={REVENUE_BREAKDOWN} layout="vertical" margin={{ top: 0, right: 5, left: -5, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="cat" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 8 }} width={60} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={9}>
                  {REVENUE_BREAKDOWN.map((d, i) => <Cell key={i} fill={d.color} fillOpacity={0.5} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
            <div className={GOLD_LINE} />
            <h3 className="text-[10px] font-semibold text-white mb-2">Membership</h3>
            <div className="flex items-center gap-2">
              <ResponsiveContainer width={65} height={65}>
                <PieChart><Pie data={MEMBERSHIP_TIERS} dataKey="value" cx="50%" cy="50%" innerRadius={18} outerRadius={30} strokeWidth={0}>
                  {MEMBERSHIP_TIERS.map((m, i) => <Cell key={i} fill={m.color} fillOpacity={0.5} />)}
                </Pie></PieChart>
              </ResponsiveContainer>
              <div className="space-y-0.5 flex-1">
                {MEMBERSHIP_TIERS.map(m => (
                  <div key={m.name} className="flex items-center justify-between text-[8px]">
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} /><span className="text-white/35">{m.name}</span></span>
                    <span className="text-white/50 font-mono">{fmt(m.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══ GOLDEN SUPPORTERS AT RISK ═══ */}
      <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
        <div className={GOLD_LINE} />
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest">
            <Star className="w-3.5 h-3.5 text-arsenal-gold" /> Golden Supporters — Priority Review
          </div>
          <button onClick={() => navigate("/supporter-engagement")} className="text-[9px] text-white/25 hover:text-white/50 flex items-center gap-0.5 transition-colors">
            View All <ChevronRight className="w-2.5 h-2.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { id: "AFC-100482", name: "Alex Morgan", tier: "Gold", block: "Block 26", risk: 68, att: "6/8", spend: "£12,480", cases: 1, segment: "Lapsing", accent: "#F59E0B" },
            { id: "AFC-100156", name: "Sarah Patel", tier: "Gold", block: "Block 40", risk: 72, att: "5/8", spend: "£8,640", cases: 0, segment: "Lapsing", accent: "#EF4444" },
            { id: "AFC-100003", name: "David Thompson", tier: "Platinum", block: "Block 15", risk: 15, att: "8/8", spend: "£32,400", cases: 0, segment: "Loyal", accent: "#10B981" },
            { id: "AFC-100521", name: "Priya Sharma", tier: "Platinum", block: "Block 92", risk: 22, att: "4/8", spend: "£18,200", cases: 0, segment: "Corporate", accent: "#3B82F6" },
          ].map((s) => (
            <div key={s.id}
              className={`p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] ${GLASS_HOVER} cursor-pointer group`}
              onClick={() => navigate(`/supporter/${s.id}`)}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `${s.accent}20`, border: `1px solid ${s.accent}30` }}>
                  <UserCircle className="w-4 h-4" style={{ color: s.accent }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-white truncate">{s.name}</p>
                  <p className="text-[8px] text-white/30 font-mono">{s.id}</p>
                </div>
                <ChevronRight className="w-3 h-3 text-white/10 group-hover:text-white/30 transition-colors" />
              </div>
              <div className="flex flex-wrap gap-1 mb-2">
                <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/40">{s.tier}</span>
                <span className="text-[7px] px-1.5 py-0.5 rounded-full text-white/40" style={{ background: `${s.accent}10`, borderColor: `${s.accent}20`, borderWidth: 1, borderStyle: "solid" }}>{s.segment}</span>
                <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/40">{s.block}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-center">
                <div><p className="text-[7px] text-white/20">Risk</p><p className={`text-[10px] font-mono font-bold ${s.risk > 60 ? "text-amber-400" : s.risk > 40 ? "text-white/60" : "text-emerald-400"}`}>{s.risk}</p></div>
                <div><p className="text-[7px] text-white/20">Att.</p><p className="text-[10px] font-mono text-white/60">{s.att}</p></div>
                <div><p className="text-[7px] text-white/20">Lifetime</p><p className="text-[10px] font-mono text-white/60">{s.spend}</p></div>
              </div>
              {s.cases > 0 && <div className="mt-2 text-[8px] text-rose-400/70 flex items-center gap-1"><AlertTriangle className="w-2.5 h-2.5" />{s.cases} open case</div>}
            </div>
          ))}
        </div>
      </motion.div>

      {/* ═══ AI CAMPAIGN ENGINE — ML RECOMMENDATIONS ═══ */}
      {aiCampaigns.length > 0 && (
        <motion.div {...fadeUp} className={`${GLASS} p-5 relative overflow-hidden`}>
          <div className="absolute -right-32 -top-32 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-32 -bottom-32 w-64 h-64 bg-arsenal-red/5 rounded-full blur-3xl pointer-events-none" />
          <div className={GLOW_LINE} />
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/15 to-arsenal-red/15 border border-purple-500/20">
                <Sparkles className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  AI Campaign Engine — Real-Time Stadium Intelligence
                  <span className="text-[8px] text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded-full">ML Powered</span>
                </h3>
                <p className="text-[9px] text-white/30">{supporterDots.length} tracked supporters in stadium · {aiCampaigns.length} campaign recommendations generated</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative rounded-full h-2 w-2 bg-emerald-500" /></span>
              <span className="text-[9px] text-emerald-400 font-semibold">Models Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {aiCampaigns.map((c, i) => (
              <motion.div key={i} variants={fadeUp}
                className={`p-4 rounded-xl bg-white/[0.03] border border-white/[0.05] ${GLASS_HOVER} relative overflow-hidden group`}>
                <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${c.color}60, transparent)` }} />

                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{c.icon}</span>
                    <span className="text-[11px] font-bold text-white">{c.title}</span>
                  </div>
                  <span className={`text-[7px] px-1.5 py-0.5 rounded-full font-bold ${c.urgency === "high" ? "bg-red-500/15 text-red-400 border border-red-500/20" : c.urgency === "medium" ? "bg-amber-500/15 text-amber-400 border border-amber-500/20" : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"}`}>
                    {c.urgency.toUpperCase()}
                  </span>
                </div>

                {/* Model badge */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 border border-white/8 text-white/30 font-mono">{c.model}</span>
                  <span className="text-[9px] font-mono font-bold" style={{ color: c.color }}>{c.confidence}%</span>
                  <span className="text-[8px] text-white/20">confidence</span>
                </div>

                {/* Description */}
                <p className="text-[10px] text-white/40 leading-relaxed mb-3">{c.desc}</p>

                {/* Target supporters */}
                {c.targets.length > 0 && (
                  <div className="flex items-center gap-1 mb-3 flex-wrap">
                    <span className="text-[8px] text-white/20 mr-0.5">Targets:</span>
                    {c.targets.map(t => (
                      <span key={t} className="text-[7px] px-1.5 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/35">{t}</span>
                    ))}
                    {c.targets.length >= 4 && <span className="text-[7px] text-white/15">+more</span>}
                  </div>
                )}

                {/* Impact */}
                <div className="p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="text-[9px] text-emerald-400/80">{c.impact}</span>
                </div>

                {/* Action button */}
                <button onClick={() => navigate("/ask-arsenal")}
                  className="w-full px-3 py-2 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-all"
                  style={{ background: `${c.color}15`, color: c.color, border: `1px solid ${c.color}25` }}>
                  <Zap className="w-3 h-3" /> {c.action}
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ═══ CUSTOMER DATA LAKE — PLATFORM VALUE ═══ */}
      <motion.div {...fadeUp} className={`${GLASS} p-5 relative overflow-hidden`}>
        <div className="absolute -left-32 -top-32 w-64 h-64 bg-[#FF3621]/3 rounded-full blur-3xl pointer-events-none" />
        <div className={GOLD_LINE} />
        <div className="flex items-center gap-2 text-[10px] text-white/35 uppercase tracking-widest mb-4">
          <span className="text-[#FF3621]">◆</span> Customer Data Lake — Powered by Databricks
        </div>

        {/* Pipeline visualization */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {[
            {
              layer: "Bronze Layer", color: "#CD7F32", count: 14,
              label: "Raw Source Systems",
              items: ["Ticketmaster", "Membership CRM", "Retail POS", "Digital App", "Hospitality", "Broadcasting", "Social Media"],
            },
            {
              layer: "Silver Layer", color: "#C0C0C0", count: 10,
              label: "Cleansed & Enriched",
              items: ["Supporter Attributes", "Transaction History", "Consent Records", "Digital Events", "Fixture Mapping", "Campaign Data"],
            },
            {
              layer: "Gold Layer", color: "#C5A55A", count: 5,
              label: "AI-Ready Models",
              items: ["Supporter 360°", "Customer Value", "Propensity Scores", "Journey Status", "Fixture Affinity"],
            },
          ].map((l, i) => (
            <div key={l.layer} className="relative p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: l.color }} />
                  <span className="text-[11px] font-bold text-white">{l.layer}</span>
                </div>
                <span className="text-lg font-mono font-bold" style={{ color: l.color }}>{l.count}</span>
              </div>
              <p className="text-[9px] text-white/30 mb-2">{l.label}</p>
              <div className="flex flex-wrap gap-1">
                {l.items.map(item => (
                  <span key={item} className="text-[7px] px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-white/25">{item}</span>
                ))}
              </div>
              {i < 2 && (
                <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 text-white/15 text-sm z-10">→</div>
              )}
            </div>
          ))}
        </div>

        {/* Key metrics strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            { label: "Unified Profiles", value: "250K+", color: "#C5A55A", icon: "👤" },
            { label: "Resolution Rate", value: "94.7%", color: "#10B981", icon: "🔗" },
            { label: "Source Systems", value: "6", color: "#3B82F6", icon: "🗂️" },
            { label: "Data Points / Profile", value: "42", color: "#8B5CF6", icon: "📊" },
            { label: "Lifetime Value Tracked", value: "£189M", color: "#F59E0B", icon: "💰" },
            { label: "Unity Catalog Tables", value: "29", color: "#FF3621", icon: "◆" },
          ].map(m => (
            <div key={m.label} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.05] text-center hover:bg-white/[0.06] transition-all">
              <span className="text-sm">{m.icon}</span>
              <p className="text-[7px] text-white/25 uppercase tracking-wider mt-0.5">{m.label}</p>
              <p className="font-mono text-sm font-bold" style={{ color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ═══ ASK ARSENAL — 4 GENIE AGENTS ═══ */}
      <motion.div {...fadeUp} className={`${GLASS} p-4 relative overflow-hidden`}>
        <div className="absolute -right-24 -top-24 w-48 h-48 bg-arsenal-red/5 rounded-full blur-3xl pointer-events-none" />
        <div className={GLOW_LINE} />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <div className="p-2 rounded-lg bg-arsenal-red/8"><Sparkles className="w-4 h-4 text-arsenal-gold" /></div>
            <div>
              <h3 className="text-xs font-semibold text-white">Ask Arsenal — 4 Specialized Genie Agents</h3>
              <p className="text-[9px] text-white/25">Supporter Intelligence · Matchday Ops · Commercial · Football Analytics</p>
            </div>
          </div>
          <form onSubmit={handleAsk} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-white/15" />
              <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Why is ticket utilisation declining in Clock End?" className="w-full pl-8 pr-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white text-[11px] placeholder-white/12 focus:outline-none focus:border-arsenal-red/30 transition-all backdrop-blur-xl" />
            </div>
            <button type="submit" className="px-3 py-2 rounded-lg bg-arsenal-red/70 hover:bg-arsenal-red text-white text-[11px] font-semibold flex items-center gap-1 transition-colors backdrop-blur-xl">
              Ask <ArrowRight className="w-3 h-3" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
