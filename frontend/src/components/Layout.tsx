import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import crestImg from "../assets/arsenal-crest.png";
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Heart,
  ArrowRightLeft,
  Newspaper,
  Sliders,
  Activity,
  Sparkles,
  Globe,
  Eye,
  UsersRound,
  ClipboardList,
  Network,
  MonitorSmartphone,
  Crosshair,
  Megaphone,
  MessageSquare,
  UserCircle,
  Headphones,
  Target,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import GeniePanel from "./GeniePanel";
import { useGenie } from "../contexts/GenieContext";

/* ── CTO Demo Flow (primary navigation) ── */
const ctoDemoItems = [
  { path: "/", label: "Executive Command Centre", icon: LayoutDashboard },
  { path: "/ask-arsenal", label: "Ask Arsenal (Genie)", icon: MessageSquare },
  { path: "/supporter/AFC-100482", label: "Golden Supporter 360", icon: UserCircle },
  { path: "/supporter-services", label: "Supporter Services", icon: Headphones },
  { path: "/supporter-engagement", label: "Engagement Opportunities", icon: Target },
];

/* ── Sporting Intelligence (secondary, collapsible) ── */
const sportingItems = [
  { path: "/football", label: "Live Football Data", icon: Globe },
  { path: "/match-center", label: "Match Center", icon: Crosshair },
  { path: "/players", label: "Player Performance", icon: Activity },
  { path: "/health", label: "Health & Readiness", icon: Heart },
  { path: "/transfers", label: "Transfer Intelligence", icon: ArrowRightLeft },
  { path: "/simulation", label: "Live Match Planning", icon: Sliders },
  { path: "/media", label: "Media & Sentiment", icon: Newspaper },
];

/* ── Commercial & Operations (secondary, collapsible) ── */
const commercialItems = [
  { path: "/audience", label: "Audience & Demand", icon: Users },
  { path: "/revenue", label: "Revenue Optimization", icon: TrendingUp },
  { path: "/commercial", label: "Commercial & Campaigns", icon: Megaphone },
  { path: "/fan-ops", label: "Fan Group Ops", icon: UsersRound },
  { path: "/fan-ops/updates", label: "Ops Updates", icon: ClipboardList },
];

/* ── Technical (secondary, collapsible) ── */
const technicalItems = [
  { path: "/architecture", label: "Architecture", icon: Network },
  { path: "/dotnet-integration", label: ".NET / C# Integration", icon: MonitorSmartphone },
  { path: "/vision-scouting", label: "Vision Scouting", icon: Eye },
];

function NavSection({ title, items, location, defaultOpen = false }: { title: string; items: typeof ctoDemoItems; location: ReturnType<typeof useLocation>; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen || items.some(i => location.pathname === i.path || (i.path !== "/" && location.pathname.startsWith(i.path))));
  return (
    <div className="mb-1">
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full px-4 py-1.5 text-[10px] uppercase tracking-[0.15em] text-white/40 hover:text-white/60 transition-colors">
        <span>{title}</span>
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>
      {open && items.map(({ path, label, icon: Icon }) => {
        const isActive = location.pathname === path ||
          (path !== "/" && location.pathname.startsWith(path + "/"));
        return (
          <Link key={path} to={path} className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 ${isActive ? "text-white font-semibold bg-arsenal-red/20 backdrop-blur-sm border border-arsenal-red/30 shadow-glass-sm" : "text-white/80 border border-transparent hover:bg-white/10 hover:text-white"}`}>
            <Icon className="w-4 h-4 shrink-0" />
            <span className="text-[13px]">{label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { isOpen: genieOpen, openGenie, closeGenie } = useGenie();

  return (
    <div className="min-h-screen flex relative isolate overflow-hidden">
      {/* Emirates Stadium hero background */}
      <div
        className="fixed inset-0 z-0 pointer-events-none animate-ken-burns"
        style={{
          backgroundImage: "url(/images/emirates-banner.png)",
          backgroundSize: "cover",
          backgroundPosition: "center 42%",
          backgroundRepeat: "no-repeat",
        }}
        aria-hidden
      />
      {/* Arsenal-themed gradient overlay */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 120% 80% at 50% 10%, rgba(239, 1, 7, 0.15) 0%, transparent 60%),
            linear-gradient(180deg,
              rgba(5, 5, 15, 0.70) 0%,
              rgba(5, 5, 15, 0.45) 15%,
              rgba(10, 10, 20, 0.35) 40%,
              rgba(10, 10, 20, 0.55) 70%,
              rgba(5, 5, 15, 0.80) 100%)
          `,
        }}
        aria-hidden
      />

      {/* Sidebar */}
      <aside className="relative z-10 w-64 flex flex-col border-r border-white/15 bg-black/40 backdrop-blur-2xl">
        <div className="p-3 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs text-arsenal-gold">
            <img
              src="/images/databricks-logo.png"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 object-contain rounded"
            />
            <span className="font-medium leading-tight">Powered by Databricks</span>
          </div>
        </div>
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3">
            <img
              src={crestImg}
              alt="Arsenal FC"
              className="h-16 w-16 object-contain drop-shadow-lg flex-shrink-0 ring-2 ring-arsenal-gold/30 rounded-full"
            />
            <div>
              <h1 className="font-display text-lg tracking-widest text-white uppercase">
                Arsenal FC
              </h1>
              <p className="text-xs mt-0.5 text-arsenal-gold">Football Intelligence Platform</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {/* CTO Demo Flow — always expanded, gold accent */}
          <div className="mb-2">
            <div className="px-4 py-1.5 text-[10px] uppercase tracking-[0.15em] text-arsenal-gold/70 font-semibold">CTO Demo Flow</div>
            {ctoDemoItems.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path || (path !== "/" && location.pathname.startsWith(path));
              return (
                <Link key={path} to={path} className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${isActive ? "text-white font-semibold bg-arsenal-red/20 backdrop-blur-sm border border-arsenal-red/30 shadow-glass-sm" : "text-white/80 border border-transparent hover:bg-white/10 hover:text-white"}`}>
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm">{label}</span>
                </Link>
              );
            })}
          </div>
          <div className="border-t border-white/10 my-2" />
          <NavSection title="Sporting Intelligence" items={sportingItems} location={location} />
          <NavSection title="Commercial & Operations" items={commercialItems} location={location} />
          <NavSection title="Technical" items={technicalItems} location={location} />
        </nav>
      </aside>

      {/* Main content area */}
      <main className="relative z-10 flex-1 overflow-auto flex flex-col">
        {/* Top bar */}
        <div className="sticky top-0 z-40 flex items-center justify-between px-8 py-3 bg-black/30 backdrop-blur-2xl border-b border-white/10">
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline font-arsenal-bebas text-lg md:text-xl tracking-[0.14em] text-white/90 uppercase leading-none">
              Football Intelligence Platform
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/50">
              {new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
            </span>
            <button
              onClick={openGenie}
              className="inline-flex items-center gap-2 px-5 py-2 bg-arsenal-red/20 backdrop-blur-sm text-white font-semibold rounded-lg border border-arsenal-red/30 hover:bg-arsenal-red/30 hover:border-arsenal-red/50 hover:shadow-glass transition-all duration-200"
            >
              <Sparkles className="w-4 h-4" />
              Ask Genie
            </button>
          </div>
        </div>
        <div className="flex-1 p-8 min-h-0 relative z-10">{children}</div>
        <AnimatePresence>
          {genieOpen && (
            <GeniePanel onClose={closeGenie} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
