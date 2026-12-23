import { Bot, User } from "lucide-react";

export default function Message({ role, text }) {
  const isAgent = role === "agent";

  return (
    <div className={`flex gap-3 ${isAgent ? "items-start" : "items-start flex-row-reverse"}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
          isAgent ? "bg-brand-700 text-white" : "bg-lime text-brand-900 font-bold"
        }`}
      >
        {isAgent ? <Bot size={16} /> : <User size={16} />}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
          isAgent
            ? "bg-white text-ink border border-border/80 rounded-tl-sm whitespace-pre-wrap"
            : "bg-brand-700 text-white rounded-tr-sm whitespace-pre-wrap"
        }`}
      >
        {text}
      </div>
    </div>
  );
}
