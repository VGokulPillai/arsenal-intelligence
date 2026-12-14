import { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Ticket,
  PoundSterling,
  Activity,
  Send,
  Sparkles,
  User,
  Loader2,
  UserCircle,
  ArrowRight,
  ArrowLeft,
  Database,
  Table2,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  goldenIds?: string[];
  sql?: string;
  tableData?: Record<string, unknown>[];
}

interface AgentConfig {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  colorRgb: string;
  gradient: string;
  questions: string[];
  spaceId: string;
}

/* ------------------------------------------------------------------ */
/*  Agent Definitions                                                   */
/* ------------------------------------------------------------------ */

const WORKSPACE_URL = "https://fevm-serverless-stable-1acr1x.cloud.databricks.com";

const AGENTS: AgentConfig[] = [
  {
    id: "supporter-intelligence",
    name: "Supporter Intelligence",
    description: "Unified supporter analytics & identity resolution",
    icon: Users,
    color: "#9C824A",
    colorRgb: "156,130,74",
    gradient: "from-[#9C824A] to-[#B8964F]",
    spaceId: "01f1b9fe891814be841d05a418e8b32d",
    questions: [
      "Which Gold members have attendance declining >20% this season?",
      "Show me the full identity resolution for Alex Morgan AFC-100482",
      "What is the churn risk distribution across membership tiers?",
      "Which supporters in Clock End blocks 20-24 haven't renewed?",
      "Compare retention rates: Family Enclosure vs North Bank",
      "List all Platinum members with unresolved service cases",
    ],
  },
  {
    id: "matchday-operations",
    name: "Matchday Operations",
    description: "Real-time ticketing, stadium occupancy & pricing",
    icon: Ticket,
    color: "#EF0107",
    colorRgb: "239,1,7",
    gradient: "from-[#EF0107] to-[#C70006]",
    spaceId: "01f1f7a408f5111cb03b1397fbec1283",
    questions: [
      "Why is Clock End lower tier utilisation below 80%?",
      "Show block-by-block occupancy for the Chelsea fixture",
      "What is the optimal dynamic pricing for underperforming blocks?",
      "Compare hospitality uptake: North London Derby vs standard PL",
      "Which fixtures this season had >98% utilisation?",
      "Project revenue impact of 5% utilisation improvement",
    ],
  },
  {
    id: "commercial-revenue",
    name: "Commercial & Revenue",
    description: "Revenue optimisation, retail analytics & campaigns",
    icon: PoundSterling,
    color: "#10B981",
    colorRgb: "16,185,129",
    gradient: "from-[#10B981] to-[#059669]",
    spaceId: "01f1f7a4094c1f3786c7fd3fa7473683",
    questions: [
      "What is the YoY matchday revenue trend by category?",
      "Which retail products have the highest margin per supporter?",
      "Show the correlation between attendance and retail spend",
      "What is the projected sponsorship revenue for 2027/28?",
      "Compare average spend per head across stadium sections",
      "Which campaigns drove the highest membership conversions?",
    ],
  },
  {
    id: "football-analytics",
    name: "Football Analytics",
    description: "Player performance, formation analysis & scouting",
    icon: Activity,
    color: "#3B82F6",
    colorRgb: "59,130,246",
    gradient: "from-[#3B82F6] to-[#2563EB]",
    spaceId: "01f1f7a4099d1bef9761328727efdb14",
    questions: [
      "How does Saka's xG per 90 compare to the league top 10?",
      "What formation has the highest win percentage this season?",
      "Show our defensive metrics vs top 4 rivals",
      "Which players are due contract renewal in the next 18 months?",
      "Analyse our set-piece conversion rate vs league average",
      "What is the injury impact on points per game?",
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

function formatSql(sql: string): string {
  const keywords = [
    "SELECT", "FROM", "WHERE", "JOIN", "LEFT JOIN", "RIGHT JOIN",
    "INNER JOIN", "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT",
    "AND", "OR", "AS", "IN", "NOT", "BETWEEN", "LIKE", "UNION",
    "INSERT", "UPDATE", "DELETE", "CREATE", "ALTER", "DROP", "WITH",
  ];
  let formatted = sql;
  keywords.forEach((kw) => {
    formatted = formatted.replace(
      new RegExp(`\\b${kw}\\b`, "gi"),
      kw,
    );
  });
  return formatted;
}

function renderContentWithLinks(
  content: string,
  navigate: (path: string) => void,
): React.ReactNode[] {
  const parts = content.split(/(AFC-\d{6})/g);
  return parts.map((part, i) =>
    /^AFC-\d{6}$/.test(part) ? (
      <button
        key={i}
        onClick={() => navigate(`/supporter/${part}`)}
        className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded-md bg-[#9C824A]/15 border border-[#9C824A]/30 text-[#9C824A] text-xs font-mono hover:bg-[#9C824A]/25 transition-colors cursor-pointer"
      >
        <UserCircle className="w-3 h-3" />
        {part}
        <ArrowRight className="w-2.5 h-2.5" />
      </button>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/* ------------------------------------------------------------------ */
/*  SQL Block Component                                                 */
/* ------------------------------------------------------------------ */

function SqlBlock({ sql }: { sql: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="mt-3 rounded-xl overflow-hidden border border-white/[0.07]">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full px-4 py-2.5 bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-left"
      >
        <Database className="w-3.5 h-3.5 text-[#9C824A]" />
        <span className="text-xs font-medium text-white/60">Generated SQL</span>
        <ChevronRight
          className={`w-3.5 h-3.5 text-white/40 ml-auto transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
        />
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <pre className="px-4 py-3 text-xs text-emerald-400/80 bg-black/30 overflow-x-auto font-mono leading-relaxed">
              {formatSql(sql)}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Table Block Component                                               */
/* ------------------------------------------------------------------ */

function TableBlock({ data }: { data: Record<string, unknown>[] }) {
  if (!data.length) return null;
  const columns = Object.keys(data[0]);
  return (
    <div className="mt-3 rounded-xl overflow-hidden border border-white/[0.07]">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.03]">
        <Table2 className="w-3.5 h-3.5 text-[#3B82F6]" />
        <span className="text-xs font-medium text-white/60">
          Results — {data.length} row{data.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-white/[0.07]">
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-2.5 text-left text-white/50 font-semibold uppercase tracking-wider bg-white/[0.02]"
                >
                  {col.replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.slice(0, 50).map((row, ri) => (
              <tr
                key={ri}
                className="border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors"
              >
                {columns.map((col) => (
                  <td key={col} className="px-4 py-2 text-white/70 font-mono whitespace-nowrap">
                    {String(row[col] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > 50 && (
        <div className="px-4 py-2 bg-white/[0.02] text-[10px] text-white/40 text-center">
          Showing 50 of {data.length} rows
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Typing Indicator                                                    */
/* ------------------------------------------------------------------ */

function TypingIndicator({ agent }: { agent: AgentConfig }) {
  const Icon = agent.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex gap-3 items-start"
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${agent.color}30, ${agent.color}15)`,
          border: `1px solid ${agent.color}40`,
        }}
      >
        <Icon className="w-4.5 h-4.5 animate-pulse" style={{ color: agent.color }} />
      </div>
      <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.07] rounded-2xl rounded-tl-md px-5 py-4 flex items-center gap-3">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ background: agent.color }}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1, 0.85] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
        <span className="text-sm text-white/40">Querying governed datasets…</span>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                      */
/* ------------------------------------------------------------------ */

export default function AskArsenal() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeAgent, setActiveAgent] = useState(0);
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    () => Object.fromEntries(AGENTS.map((a) => [a.id, []])),
  );
  const [input, setInput] = useState(searchParams.get("q") || "");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const agent = AGENTS[activeAgent];
  const messages = conversations[agent.id];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeAgent]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q && messages.length === 0) {
      handleSend(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = useCallback(
    async (text?: string) => {
      const question = (text || input).trim();
      if (!question || loading) return;

      const userMsg: Message = {
        id: `${Date.now()}-user`,
        role: "user",
        content: question,
        timestamp: new Date(),
      };

      setConversations((prev) => ({
        ...prev,
        [agent.id]: [...prev[agent.id], userMsg],
      }));
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/genie/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            session_id: `${agent.id}-${Date.now()}`,
          }),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        const answer =
          data.answer || data.response || "I couldn't find an answer to that question.";
        const goldenIds: string[] = [...new Set<string>((answer.match(/AFC-\d{6}/g) || []))];

        const assistantMsg: Message = {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          content: answer,
          timestamp: new Date(),
          goldenIds: goldenIds.length ? goldenIds : undefined,
          sql: data.sql || undefined,
          tableData: Array.isArray(data.table_data) && data.table_data.length
            ? data.table_data
            : undefined,
        };

        setConversations((prev) => ({
          ...prev,
          [agent.id]: [...prev[agent.id], assistantMsg],
        }));
      } catch {
        const errorMsg: Message = {
          id: `${Date.now()}-error`,
          role: "assistant",
          content:
            "I'm unable to reach the Genie service at the moment. Please verify the Databricks connection and try again.",
          timestamp: new Date(),
        };
        setConversations((prev) => ({
          ...prev,
          [agent.id]: [...prev[agent.id], errorMsg],
        }));
      } finally {
        setLoading(false);
      }
    },
    [input, loading, agent.id],
  );

  return (
    <div className="max-w-6xl mx-auto flex flex-col h-[calc(100vh-120px)]">
      {/* ── Header ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-shrink-0 mb-5"
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.08] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-white/60" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EF0107] to-[#B00005] flex items-center justify-center shadow-lg shadow-[#EF0107]/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Ask Arsenal</h1>
              <p className="text-xs text-white/40">Multi-agent intelligence powered by Databricks Genie</p>
            </div>
          </div>
          <a href={`${WORKSPACE_URL}/genie/spaces/${agent.spaceId}`} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[10px] text-white/40 hover:text-white/70 hover:bg-white/[0.08] transition-all">
            <Database className="w-3 h-3" />
            Open in Databricks Genie
          </a>
        </div>
      </motion.div>

      {/* ── Agent Tabs ─────────────────────────────────────────── */}
      <div className="flex-shrink-0 mb-5">
        <div className="flex gap-2 p-1.5 rounded-2xl bg-white/[0.03] backdrop-blur-2xl border border-white/[0.07]">
          {AGENTS.map((a, idx) => {
            const Icon = a.icon;
            const isActive = idx === activeAgent;
            const msgCount = conversations[a.id].length;
            return (
              <motion.button
                key={a.id}
                onClick={() => setActiveAgent(idx)}
                whileTap={{ scale: 0.98 }}
                className={`relative flex-1 flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                  isActive
                    ? "bg-white/[0.08] shadow-lg"
                    : "hover:bg-white/[0.04]"
                }`}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full"
                    style={{ background: a.color }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300"
                  style={{
                    background: isActive ? `${a.color}20` : "rgba(255,255,255,0.04)",
                    border: `1px solid ${isActive ? `${a.color}40` : "rgba(255,255,255,0.07)"}`,
                  }}
                >
                  <Icon
                    className="w-4 h-4 transition-colors duration-300"
                    style={{ color: isActive ? a.color : "rgba(255,255,255,0.4)" }}
                  />
                </div>

                <div className="text-left min-w-0 hidden md:block">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold truncate transition-colors duration-300 ${
                        isActive ? "text-white" : "text-white/50"
                      }`}
                    >
                      {a.name}
                    </span>
                    {msgCount > 0 && (
                      <span
                        className="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
                        style={{
                          background: `${a.color}20`,
                          color: a.color,
                        }}
                      >
                        {Math.floor(msgCount / 2) || msgCount}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] leading-tight truncate block transition-colors duration-300 ${
                      isActive ? "text-white/40" : "text-white/25"
                    }`}
                  >
                    {a.description}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* ── Chat Area ──────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-4 scroll-smooth">
        <AnimatePresence mode="wait">
          {messages.length === 0 && !loading ? (
            <motion.div
              key={`empty-${agent.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center h-full py-8"
            >
              {/* Agent hero */}
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-2xl"
                style={{
                  background: `linear-gradient(135deg, ${agent.color}18, ${agent.color}08)`,
                  border: `1px solid ${agent.color}30`,
                  boxShadow: `0 20px 60px ${agent.color}15`,
                }}
              >
                <agent.icon className="w-10 h-10" style={{ color: `${agent.color}90` }} />
              </motion.div>
              <h2 className="text-lg font-bold text-white/80 mb-1">{agent.name}</h2>
              <p className="text-sm text-white/35 mb-8">{agent.description}</p>

              {/* Suggested questions grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-w-3xl w-full px-4">
                {agent.questions.map((q, i) => (
                  <motion.button
                    key={`${agent.id}-q-${i}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.06 }}
                    onClick={() => handleSend(q)}
                    className="group flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.07] text-left hover:bg-white/[0.07] transition-all duration-300 hover:shadow-lg"
                    style={{
                      borderColor: undefined,
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget.style.borderColor = `${agent.color}30`);
                      (e.currentTarget.style.boxShadow = `0 8px 32px ${agent.color}10`);
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)");
                      (e.currentTarget.style.boxShadow = "none");
                    }}
                  >
                    <div
                      className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-300"
                      style={{
                        background: `${agent.color}10`,
                        border: `1px solid ${agent.color}20`,
                      }}
                    >
                      <Sparkles className="w-3 h-3" style={{ color: `${agent.color}80` }} />
                    </div>
                    <span className="text-[13px] text-white/60 group-hover:text-white/85 transition-colors leading-snug">
                      {q}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`chat-${agent.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 pb-2"
            >
              {messages.map((msg) => {
                const Icon = agent.icon;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 items-start ${
                      msg.role === "user" ? "justify-end" : ""
                    }`}
                  >
                    {/* Agent avatar */}
                    {msg.role === "assistant" && (
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-lg"
                        style={{
                          background: `linear-gradient(135deg, ${agent.color}25, ${agent.color}10)`,
                          border: `1px solid ${agent.color}35`,
                        }}
                      >
                        <Icon className="w-4 h-4" style={{ color: agent.color }} />
                      </div>
                    )}

                    {/* Message bubble */}
                    <div
                      className={`max-w-[78%] rounded-2xl px-5 py-3.5 ${
                        msg.role === "user"
                          ? "rounded-tr-md bg-white/[0.06] backdrop-blur-2xl border border-white/[0.1] text-white"
                          : "rounded-tl-md bg-white/[0.04] backdrop-blur-2xl border border-white/[0.07] text-white/90"
                      }`}
                    >
                      <div className="text-sm whitespace-pre-wrap leading-relaxed">
                        {msg.role === "assistant"
                          ? renderContentWithLinks(msg.content, navigate)
                          : msg.content}
                      </div>

                      {/* Golden ID badges */}
                      {msg.goldenIds && msg.goldenIds.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-white/[0.07] flex flex-wrap gap-1.5">
                          {msg.goldenIds.map((id) => (
                            <button
                              key={id}
                              onClick={() => navigate(`/supporter/${id}`)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#9C824A]/10 border border-[#9C824A]/25 text-[#9C824A] text-xs font-medium hover:bg-[#9C824A]/20 transition-all duration-200 hover:shadow-lg hover:shadow-[#9C824A]/10"
                            >
                              <UserCircle className="w-3.5 h-3.5" />
                              {id}
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                      )}

                      {/* SQL Block */}
                      {msg.sql && <SqlBlock sql={msg.sql} />}

                      {/* Table Data */}
                      {msg.tableData && <TableBlock data={msg.tableData} />}

                      {/* Timestamp */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] text-white/25">
                          {msg.timestamp.toLocaleTimeString("en-GB", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {msg.role === "assistant" && (
                          <span
                            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                            style={{
                              color: `${agent.color}80`,
                              background: `${agent.color}10`,
                            }}
                          >
                            {agent.name}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* User avatar */}
                    {msg.role === "user" && (
                      <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4 text-white/50" />
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Typing indicator */}
              <AnimatePresence>
                {loading && <TypingIndicator agent={agent} />}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* ── Suggested Chips (visible during conversation) ──────── */}
      <AnimatePresence>
        {messages.length > 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex-shrink-0 overflow-hidden"
          >
            <div className="flex gap-2 py-3 overflow-x-auto scrollbar-hide">
              {agent.questions.slice(0, 4).map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(q)}
                  className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] bg-white/[0.03] border border-white/[0.07] text-white/40 hover:text-white/70 hover:bg-white/[0.06] hover:border-white/[0.12] transition-all duration-200 whitespace-nowrap"
                >
                  {q.length > 60 ? q.slice(0, 57) + "…" : q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input Bar ──────────────────────────────────────────── */}
      <div className="flex-shrink-0 pb-3 pt-2">
        <div
          className="flex gap-2 p-2 rounded-2xl bg-white/[0.04] backdrop-blur-2xl border transition-colors duration-300"
          style={{
            borderColor: input.trim()
              ? `${agent.color}30`
              : "rgba(255,255,255,0.07)",
          }}
        >
          {/* Active agent badge */}
          <div
            className="flex items-center gap-1.5 px-3 rounded-xl shrink-0"
            style={{ background: `${agent.color}10` }}
          >
            <agent.icon className="w-3.5 h-3.5" style={{ color: agent.color }} />
            <span className="text-[11px] font-medium hidden sm:inline" style={{ color: `${agent.color}90` }}>
              {agent.name.split(" ")[0]}
            </span>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={`Ask ${agent.name.toLowerCase()}…`}
            className="flex-1 bg-transparent text-white px-2 py-3 text-sm placeholder:text-white/25 outline-none"
            disabled={loading}
          />

          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="px-5 py-3 rounded-xl font-semibold text-sm text-white disabled:opacity-20 hover:shadow-xl transition-all duration-300 flex items-center gap-2"
            style={{
              background: `linear-gradient(135deg, ${agent.color}, ${agent.color}CC)`,
              boxShadow: input.trim() ? `0 8px 32px ${agent.color}30` : "none",
            }}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Ask</span>
          </button>
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-2">
          <AlertCircle className="w-3 h-3 text-white/20" />
          <p className="text-[10px] text-white/20">
            Genie queries governed analytical datasets. Responses may contain synthetic demo data.
          </p>
        </div>
      </div>
    </div>
  );
}
