import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Headphones,
  Search,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  ArrowUpDown,
  Ticket,
  Users,
  Shield,
  Megaphone,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SupporterHit {
  golden_id: string;
  name: string;
  membership_tier: string;
  email?: string;
}

interface SupportCase {
  case_id: string;
  supporter_name: string;
  golden_supporter_id: string;
  type: string;
  priority: "Normal" | "High" | "Urgent";
  status: string;
  assigned_team: string;
  created: string;
  notes: string;
}

type SortKey = keyof SupportCase;
type SortDir = "asc" | "desc";

const TEAMS = [
  "Supporter Services",
  "Ticketing Operations",
  "Membership Services",
  "Matchday Operations",
  "Commercial",
] as const;

const PRIORITY_COLORS: Record<string, string> = {
  Normal: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  High: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Urgent: "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

const STATUS_COLORS: Record<string, string> = {
  Open: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  "In Progress": "bg-blue-500/15 text-blue-400 border-blue-500/30",
  Escalated: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Resolved: "bg-white/5 text-white/40 border-white/10",
};

const TEAM_ICONS: Record<string, typeof Headphones> = {
  "Supporter Services": Headphones,
  "Ticketing Operations": Ticket,
  "Membership Services": Users,
  "Matchday Operations": Shield,
  Commercial: Megaphone,
};

/* ------------------------------------------------------------------ */
/*  API helpers                                                        */
/* ------------------------------------------------------------------ */

const API = "/api";

async function fetchCases(): Promise<SupportCase[]> {
  const res = await fetch(`${API}/supporter/cases`);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

async function createCase(body: Record<string, string>): Promise<SupportCase> {
  const res = await fetch(`${API}/supporter/cases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

async function searchSupporters(q: string): Promise<SupporterHit[]> {
  const res = await fetch(`${API}/supporter/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

/* ------------------------------------------------------------------ */
/*  Fallback data (demo mode)                                          */
/* ------------------------------------------------------------------ */

const FALLBACK_CASES: SupportCase[] = [
  {
    case_id: "CS-20260601-0012",
    supporter_name: "Alex Morgan",
    golden_supporter_id: "AFC-100482",
    type: "Service Complaint",
    priority: "High",
    status: "Open",
    assigned_team: "Supporter Services",
    created: "2026-06-01T10:32:00Z",
    notes: "Duplicate hospitality charge on account — awaiting finance review",
  },
  {
    case_id: "CS-20260530-0094",
    supporter_name: "James Wilson",
    golden_supporter_id: "AFC-204817",
    type: "Ticketing Enquiry",
    priority: "Normal",
    status: "In Progress",
    assigned_team: "Ticketing Operations",
    created: "2026-05-30T14:05:00Z",
    notes: "First visit accessibility requirements — wheelchair bay confirmation needed",
  },
  {
    case_id: "CS-20260528-0071",
    supporter_name: "Sarah Patel",
    golden_supporter_id: "AFC-156293",
    type: "Membership Renewal",
    priority: "Normal",
    status: "In Progress",
    assigned_team: "Membership Services",
    created: "2026-05-28T09:17:00Z",
    notes: "Family membership renewal — daughter now qualifies for Junior Gunner upgrade",
  },
  {
    case_id: "CS-20260527-0043",
    supporter_name: "Emily Roberts",
    golden_supporter_id: "AFC-312654",
    type: "Digital Access",
    priority: "Normal",
    status: "Open",
    assigned_team: "Commercial",
    created: "2026-05-27T16:42:00Z",
    notes: "International streaming pass not activating for pre-season content",
  },
  {
    case_id: "CS-20260525-0088",
    supporter_name: "David Chen",
    golden_supporter_id: "AFC-278441",
    type: "Matchday Operations",
    priority: "Urgent",
    status: "Escalated",
    assigned_team: "Matchday Operations",
    created: "2026-05-25T18:10:00Z",
    notes: "Medical incident at Block 26 — follow-up welfare check required",
  },
];

const FALLBACK_SUPPORTERS: SupporterHit[] = [
  { golden_id: "AFC-100482", name: "Alex Morgan", membership_tier: "Gold" },
  { golden_id: "AFC-156293", name: "Sarah Patel", membership_tier: "Silver" },
  { golden_id: "AFC-204817", name: "James Wilson", membership_tier: "Digital" },
  { golden_id: "AFC-312654", name: "Emily Roberts", membership_tier: "International" },
  { golden_id: "AFC-278441", name: "David Chen", membership_tier: "Platinum" },
];

/* ------------------------------------------------------------------ */
/*  Toast                                                              */
/* ------------------------------------------------------------------ */

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, x: "-50%" }}
      animate={{ opacity: 1, y: 0, x: "-50%" }}
      exit={{ opacity: 0, y: -20, x: "-50%" }}
      className="fixed top-6 left-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-xl bg-emerald-500/90 backdrop-blur-lg border border-emerald-400/40 shadow-2xl shadow-emerald-500/20"
    >
      <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
      <span className="text-white font-medium text-sm">{message}</span>
      <button onClick={onClose} className="ml-2 text-white/60 hover:text-white transition">
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function SupporterServices() {
  const [searchParams] = useSearchParams();
  const prefillId = searchParams.get("supporter");

  /* Data state */
  const [cases, setCases] = useState<SupportCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* Form state */
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SupporterHit[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedSupporter, setSelectedSupporter] = useState<SupporterHit | null>(null);
  const [team, setTeam] = useState<string>(TEAMS[0]);
  const [priority, setPriority] = useState<"Normal" | "High" | "Urgent">("Normal");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* Sort state */
  const [sortKey, setSortKey] = useState<SortKey>("created");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  /* ---- initial fetch ---- */
  useEffect(() => {
    fetchCases()
      .then((data) => {
        setCases(data);
        setDbConnected(true);
      })
      .catch(() => {
        setCases(FALLBACK_CASES);
        setDbConnected(false);
      })
      .finally(() => setLoading(false));
  }, []);

  /* ---- pre-fill from query string ---- */
  useEffect(() => {
    if (prefillId) {
      const match = FALLBACK_SUPPORTERS.find((s) => s.golden_id === prefillId);
      if (match) {
        setSelectedSupporter(match);
        setSearchQuery(match.name);
      }
    }
  }, [prefillId]);

  /* ---- supporter search ---- */
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      searchSupporters(searchQuery)
        .then(setSearchResults)
        .catch(() => {
          const q = searchQuery.toLowerCase();
          setSearchResults(
            FALLBACK_SUPPORTERS.filter(
              (s) => s.name.toLowerCase().includes(q) || s.golden_id.toLowerCase().includes(q)
            )
          );
        });
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  /* ---- click-outside to close dropdown ---- */
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  /* ---- create case ---- */
  const handleCreate = useCallback(async () => {
    if (!selectedSupporter) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await createCase({
        golden_supporter_id: selectedSupporter.golden_id,
        supporter_name: selectedSupporter.name,
        assigned_team: team,
        priority,
        notes,
      });
      setCases((prev) => [created, ...prev]);
      setToast(`Case ${created.case_id} created successfully`);
      setSelectedSupporter(null);
      setSearchQuery("");
      setNotes("");
      setPriority("Normal");
      setTeam(TEAMS[0]);
    } catch {
      /* If API unavailable, create a mock case locally */
      const mockCase: SupportCase = {
        case_id: `CS-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 9999)).padStart(4, "0")}`,
        supporter_name: selectedSupporter.name,
        golden_supporter_id: selectedSupporter.golden_id,
        type: "Follow-up",
        priority,
        status: "Open",
        assigned_team: team,
        created: new Date().toISOString(),
        notes,
      };
      setCases((prev) => [mockCase, ...prev]);
      setToast(`Case ${mockCase.case_id} created (demo mode)`);
      setSelectedSupporter(null);
      setSearchQuery("");
      setNotes("");
      setPriority("Normal");
      setTeam(TEAMS[0]);
    } finally {
      setSubmitting(false);
    }
  }, [selectedSupporter, team, priority, notes]);

  /* ---- sort ---- */
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortedCases = [...cases].sort((a, b) => {
    const av = a[sortKey] ?? "";
    const bv = b[sortKey] ?? "";
    const cmp = String(av).localeCompare(String(bv));
    return sortDir === "asc" ? cmp : -cmp;
  });

  /* ---- loading ---- */
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-arsenal-red border-t-transparent rounded-full" />
      </div>
    );
  }

  /* ---- render ---- */
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="space-y-8"
    >
      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {/* ===== HEADER ===== */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="border-l-4 border-arsenal-red pl-4"
      >
        <h1 className="text-3xl font-display tracking-widest text-white uppercase">
          Supporter Services &amp; Matchday Operations
        </h1>
        <p className="text-white/60 mt-1">
          Operational transactions persisted in Lakebase PostgreSQL
        </p>
      </motion.div>

      {/* ===== CREATE CASE ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 lg:p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-arsenal-red/10 border border-arsenal-red/20">
            <Headphones className="w-5 h-5 text-arsenal-red" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Create Follow-up Case</h2>
            <p className="text-xs text-white/40">Log a new supporter case into Lakebase</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Supporter lookup */}
          <div className="space-y-4">
            <div ref={dropdownRef} className="relative">
              <label className="block text-xs text-white/50 uppercase tracking-wider mb-1.5">
                Supporter Lookup
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSelectedSupporter(null);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder="Search by name or Golden ID…"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-arsenal-red/40 focus:border-arsenal-red/40 transition"
                />
              </div>

              {/* Autocomplete dropdown */}
              <AnimatePresence>
                {showDropdown && searchResults.length > 0 && !selectedSupporter && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute z-30 mt-1.5 w-full rounded-xl bg-[#1a1a2e] border border-white/10 shadow-2xl overflow-hidden"
                  >
                    {searchResults.map((s) => (
                      <button
                        key={s.golden_id}
                        onClick={() => {
                          setSelectedSupporter(s);
                          setSearchQuery(s.name);
                          setShowDropdown(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-arsenal-red/20 border border-arsenal-red/30 flex items-center justify-center text-xs font-bold text-arsenal-red">
                          {s.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white font-medium truncate">{s.name}</p>
                          <p className="text-xs text-white/40">
                            {s.golden_id} · {s.membership_tier}
                          </p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Selected supporter chip */}
              {selectedSupporter && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-arsenal-red/10 border border-arsenal-red/20"
                >
                  <div className="w-6 h-6 rounded-full bg-arsenal-red/30 flex items-center justify-center text-[10px] font-bold text-arsenal-red">
                    {selectedSupporter.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <span className="text-sm text-white font-medium">{selectedSupporter.name}</span>
                  <span className="text-xs text-white/40">{selectedSupporter.golden_id}</span>
                  <button
                    onClick={() => {
                      setSelectedSupporter(null);
                      setSearchQuery("");
                    }}
                    className="ml-1 text-white/40 hover:text-white transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </div>

            {/* Assigned team */}
            <div>
              <label className="block text-xs text-white/50 uppercase tracking-wider mb-1.5">
                Assigned Team
              </label>
              <div className="relative">
                <select
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  className="w-full appearance-none px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-arsenal-red/40 focus:border-arsenal-red/40 transition pr-10"
                >
                  {TEAMS.map((t) => (
                    <option key={t} value={t} className="bg-[#1a1a2e] text-white">
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Priority */}
            <div>
              <label className="block text-xs text-white/50 uppercase tracking-wider mb-2">
                Priority
              </label>
              <div className="flex gap-3">
                {(["Normal", "High", "Urgent"] as const).map((p) => {
                  const active = priority === p;
                  const ring =
                    p === "Normal"
                      ? "ring-blue-500/50"
                      : p === "High"
                      ? "ring-amber-500/50"
                      : "ring-rose-500/50";
                  const bg =
                    p === "Normal"
                      ? active
                        ? "bg-blue-500/15 border-blue-500/40 text-blue-400"
                        : "bg-white/5 border-white/10 text-white/50"
                      : p === "High"
                      ? active
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-400"
                        : "bg-white/5 border-white/10 text-white/50"
                      : active
                      ? "bg-rose-500/15 border-rose-500/40 text-rose-400"
                      : "bg-white/5 border-white/10 text-white/50";

                  return (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition ${bg} ${
                        active ? `ring-2 ${ring}` : "hover:bg-white/[0.07]"
                      }`}
                    >
                      {p === "Urgent" && "🔴 "}
                      {p === "High" && "🟡 "}
                      {p === "Normal" && "🔵 "}
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs text-white/50 uppercase tracking-wider mb-1.5">
                Case Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Describe the issue or follow-up required…"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-arsenal-red/40 focus:border-arsenal-red/40 transition resize-none"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleCreate}
            disabled={!selectedSupporter || submitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-arsenal-red text-white font-semibold text-sm shadow-lg shadow-arsenal-red/20 hover:bg-arsenal-red/90 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating…
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Create Follow-up Case
              </>
            )}
          </button>
        </div>
      </motion.div>

      {/* ===== ACTIVE CASES TABLE ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-xl p-6"
      >
        <div className="flex items-center gap-2 mb-5">
          <Clock className="w-5 h-5 text-arsenal-red" />
          <h2 className="text-lg font-semibold text-white">Active Cases</h2>
          <span className="ml-auto text-xs px-2.5 py-0.5 rounded-full bg-arsenal-red/10 border border-arsenal-red/30 text-arsenal-red font-medium">
            {cases.length} total
          </span>
        </div>

        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="text-left text-white/50 border-b border-white/10">
                {(
                  [
                    ["case_id", "Case ID"],
                    ["supporter_name", "Supporter"],
                    ["golden_supporter_id", "Golden ID"],
                    ["type", "Type"],
                    ["priority", "Priority"],
                    ["status", "Status"],
                    ["assigned_team", "Team"],
                    ["created", "Created"],
                    ["notes", "Notes"],
                  ] as [SortKey, string][]
                ).map(([key, label]) => (
                  <th
                    key={key}
                    onClick={() => handleSort(key)}
                    className="pb-3 pr-3 cursor-pointer hover:text-white/70 transition select-none whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      {label}
                      {sortKey === key && (
                        <ArrowUpDown className="w-3 h-3 text-arsenal-red" />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedCases.map((c, i) => {
                const isAlex = c.golden_supporter_id === "AFC-100482";
                const TeamIcon = TEAM_ICONS[c.assigned_team] ?? Headphones;
                return (
                  <motion.tr
                    key={c.case_id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={`border-t border-white/5 ${
                      isAlex
                        ? "bg-arsenal-red/[0.04] hover:bg-arsenal-red/[0.08]"
                        : "hover:bg-white/[0.03]"
                    } transition`}
                  >
                    <td className="py-3 pr-3 font-mono text-xs text-white/70">{c.case_id}</td>
                    <td className="py-3 pr-3 text-white font-medium whitespace-nowrap">
                      {c.supporter_name}
                      {isAlex && (
                        <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-arsenal-red/15 text-arsenal-red border border-arsenal-red/30">
                          KEY
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <Link
                        to={`/supporter/${c.golden_supporter_id}`}
                        className="text-arsenal-red hover:text-arsenal-red/80 transition inline-flex items-center gap-1 font-mono text-xs"
                      >
                        {c.golden_supporter_id}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                    <td className="py-3 pr-3 text-white/60 whitespace-nowrap">{c.type}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                          PRIORITY_COLORS[c.priority] ?? ""
                        }`}
                      >
                        {c.priority}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border ${
                          STATUS_COLORS[c.status] ?? "bg-white/5 text-white/40 border-white/10"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-white/60">
                        <TeamIcon className="w-3.5 h-3.5" />
                        {c.assigned_team}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-white/40 text-xs whitespace-nowrap">
                      {new Date(c.created).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3 text-white/50 text-xs max-w-[280px] truncate">
                      {c.notes}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* ===== LAKEBASE STATUS ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-xl p-5"
      >
        <div className="flex items-center gap-3">
          <Database className="w-5 h-5 text-white/50" />
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                dbConnected ? "bg-emerald-400 shadow-lg shadow-emerald-400/30" : "bg-amber-400 shadow-lg shadow-amber-400/30"
              }`}
            />
            <span className="text-sm font-medium text-white">Lakebase PostgreSQL</span>
          </div>
          <span className="text-xs text-white/40 ml-2">
            {dbConnected
              ? "Operational data persisted in Lakebase"
              : "Using in-memory storage (demo mode)"}
          </span>
        </div>
        <div className="mt-3 px-4 py-2.5 rounded-lg bg-white/[0.03] border border-white/5 font-mono text-xs text-white/50">
          <span className="text-arsenal-red/70">SELECT</span> *{" "}
          <span className="text-arsenal-red/70">FROM</span>{" "}
          <span className="text-white/60">operations.supporter_cases</span>{" "}
          <span className="text-arsenal-red/70">WHERE</span>{" "}
          <span className="text-white/60">golden_supporter_id</span> ={" "}
          <span className="text-emerald-400/70">'AFC-100482'</span>;
        </div>
      </motion.div>
    </motion.div>
  );
}
