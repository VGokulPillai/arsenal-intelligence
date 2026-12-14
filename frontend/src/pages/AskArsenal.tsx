import { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Send,
  Sparkles,
  User,
  Loader2,
  UserCircle,
  ArrowRight,
  Lightbulb,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  goldenIds?: string[];
}

const SUGGESTED_QUESTIONS = [
  "Why has ticket utilisation declined over recent home fixtures?",
  "Which membership segments have declining attendance despite historically high engagement?",
  "Identify supporters with upcoming renewals, declining attendance and unresolved service requests.",
  "Show me supporters in at-risk segments who have recently experienced service issues.",
  "What fan groups have pending tickets for the next fixture?",
  "Which international fan groups have the highest attendance?",
];

export default function AskArsenal() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(searchParams.get("q") || "");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q && messages.length === 0) {
      handleSend(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSend(text?: string) {
    const question = text || input.trim();
    if (!question || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: question,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/copilot/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();

      const goldenIdMatches: string[] = (data.answer || "").match(/AFC-\d{6}/g) || [];

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.answer || data.response || "I couldn't find an answer to that question.",
        timestamp: new Date(),
        goldenIds: [...new Set(goldenIdMatches)],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Sorry, I encountered an error processing your question. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-120px)]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex-shrink-0"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-arsenal-red to-red-800 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Ask Arsenal</h1>
            <p className="text-sm text-white/50">
              Explore ticketing, supporter behaviour, memberships and commercial
              performance with Genie
            </p>
          </div>
        </div>
      </motion.div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center justify-center h-full"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-arsenal-red/20 to-red-900/20 flex items-center justify-center mb-6 border border-arsenal-red/20">
              <Sparkles className="w-10 h-10 text-arsenal-red/60" />
            </div>
            <h2 className="text-xl font-semibold text-white/80 mb-2">
              Ask questions about Arsenal's data
            </h2>
            <p className="text-sm text-white/40 mb-8 text-center max-w-md">
              Genie queries governed analytical data, Golden Supporter Records,
              ticketing, memberships and operational datasets.
            </p>

            {/* Suggested Questions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl w-full">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  onClick={() => handleSend(q)}
                  className="group flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10 text-left hover:bg-white/10 hover:border-arsenal-red/30 transition-all duration-200"
                >
                  <Lightbulb className="w-4 h-4 text-arsenal-gold/60 mt-0.5 shrink-0 group-hover:text-arsenal-gold" />
                  <span className="text-sm text-white/70 group-hover:text-white/90">
                    {q}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-arsenal-red to-red-800 flex items-center justify-center shrink-0 mt-1">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-5 py-3 ${
                  msg.role === "user"
                    ? "bg-arsenal-red/20 border border-arsenal-red/30 text-white"
                    : "bg-white/5 border border-white/10 text-white/90"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </p>
                {/* Golden ID links */}
                {msg.goldenIds && msg.goldenIds.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                    {msg.goldenIds.map((id) => (
                      <button
                        key={id}
                        onClick={() => navigate(`/supporter/${id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-arsenal-gold/10 border border-arsenal-gold/30 text-arsenal-gold text-xs hover:bg-arsenal-gold/20 transition-colors"
                      >
                        <UserCircle className="w-3.5 h-3.5" />
                        {id}
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}
                <span className="text-[10px] text-white/30 mt-2 block">
                  {msg.timestamp.toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-white/60" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-arsenal-red to-red-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-white/50 animate-spin" />
              <span className="text-sm text-white/50">
                Querying governed datasets...
              </span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 pb-2">
        <div className="flex gap-3 p-2 rounded-2xl bg-white/5 border border-white/15 backdrop-blur-xl">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask about ticketing, supporters, memberships, attendance..."
            className="flex-1 bg-transparent text-white px-4 py-3 text-sm placeholder:text-white/30 outline-none"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="px-5 py-3 bg-gradient-to-r from-arsenal-red to-red-700 text-white rounded-xl font-semibold text-sm disabled:opacity-30 hover:shadow-lg hover:shadow-arsenal-red/20 transition-all duration-200 flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            Ask
          </button>
        </div>
        <p className="text-[10px] text-white/30 text-center mt-2">
          Genie queries governed analytical datasets and Golden Supporter
          Records. Responses may contain synthetic demo data.
        </p>
      </div>
    </div>
  );
}
