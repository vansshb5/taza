import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Trash2, Bot, Sparkles } from "lucide-react";
import Card from "../ui/Card";
import Message from "./Message";
import SuggestedQuestions from "./SuggestedQuestions";
import { mockAgentSuggestions } from "../../data/mockData";
import { askAgent } from "../../api/agent";
import { getApiErrorMessage } from "../../api/client";

export default function ChatWindow() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState([
    { role: "agent", text: t("agent.greeting") },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  // Update initial message if language changes
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === "agent") {
        return [{ role: "agent", text: t("agent.greeting") }];
      }
      return prev;
    });
  }, [t]);

  function send(text) {
    const trimmed = text?.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { role: "user", text: trimmed }]);
    setInput("");
    setThinking(true);

    askAgent(trimmed)
      .then((answer) =>
        setMessages((m) => [
          ...m,
          { role: "agent", text: answer || "I don't have an answer for that yet." },
        ])
      )
      .catch((err) =>
        setMessages((m) => [
          ...m,
          {
            role: "agent",
            text: getApiErrorMessage(err, "The ops agent is currently unavailable. Please verify connection."),
          },
        ])
      )
      .finally(() => setThinking(false));
  }

  function handleClear() {
    setMessages([{ role: "agent", text: t("agent.greeting") }]);
  }

  return (
    <Card className="flex flex-col h-[620px] shadow-sm border-border" padded={false}>
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-border bg-bg/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
          <div>
            <h3 className="text-xs font-bold text-ink uppercase tracking-wider">
              {t("agent.title", "Ops Agent")}
            </h3>
            <span className="text-[11px] text-muted">
              {t("agent.status", "Online & Grounded")}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink px-2.5 py-1 rounded-lg hover:bg-bg transition-colors"
          title={t("agent.clearChat", "Clear Chat")}
        >
          <Trash2 size={13} />
          <span>{t("agent.clearChat", "Clear Chat")}</span>
        </button>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-4 bg-bg/20">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Message role={m.role} text={m.text} />
            </motion.div>
          ))}

          {thinking && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-brand-700 text-white flex items-center justify-center shrink-0">
                <Sparkles size={14} className="animate-spin" />
              </div>
              <div className="bg-white border border-border px-4 py-3 rounded-2xl rounded-tl-sm text-xs text-muted flex items-center gap-2">
                <span>{t("agent.checking", "Analyzing current inventory...")}</span>
                <span className="inline-flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce [animation-delay:0.4s]" />
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Footer Controls */}
      <div className="p-4 border-t border-border bg-white space-y-3">
        <div>
          <span className="text-[11px] font-semibold text-muted block mb-1.5">
            {t("agent.quickQuestions", "Quick Inquiries")}:
          </span>
          <SuggestedQuestions questions={mockAgentSuggestions} onSelect={send} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("agent.inputPlaceholder", "Ask about batches, risk, or actions...")}
            className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm outline-none focus:border-brand-500 transition-colors bg-bg/20"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            className="h-10 px-4 rounded-xl bg-brand-700 hover:bg-brand-900 disabled:opacity-40 text-white font-semibold flex items-center justify-center gap-1.5 transition-all text-xs shrink-0 cursor-pointer"
          >
            <Send size={14} />
            <span className="hidden sm:inline">{t("agent.send", "Send")}</span>
          </button>
        </form>
      </div>
    </Card>
  );
}
