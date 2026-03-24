import React, { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import { api } from "../utils/api";

const INITIAL_MESSAGES = [
  { role: "assistant", text: "🤖 Hi! I can help with book details, prices, reviews, and order status." },
];

export const ChatBotWidget = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const panelRef = useRef(null);

  const closeAndReset = () => {
    setOpen(false);
    setInput("");
    setLoading(false);
    setMessages(INITIAL_MESSAGES);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        closeAndReset();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const response = await api.chatWithBot({
        message: text,
        conversationHistory: nextMessages
          .filter((m) => m.role !== "assistant" || m.text !== "Hi, I am MyBook Assistant. How can I help you?")
          .map((m) => ({ role: m.role, content: m.text })),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: response?.message || "I could not answer that right now." },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: error?.message || "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div ref={panelRef} className="fixed bottom-24 right-5 z-50 w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-zinc-950 shadow-[0_24px_50px_-12px_rgba(244,63,94,0.35)] overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between border-b border-rose-100 dark:border-rose-500/20 bg-gradient-to-r from-rose-50 via-red-50 to-rose-100 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-rose-900 dark:text-zinc-100">🤖 MyBook Assistant</h3>
            </div>
            <button onClick={closeAndReset} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-zinc-800">
              <X size={16} />
            </button>
          </div>
          <div
            className="h-72 overflow-auto px-3 py-3 space-y-2 bg-gradient-to-b from-rose-50 via-red-50 to-white dark:from-zinc-950 dark:to-zinc-950"
            style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}
          >
            {messages.map((msg, idx) => (
              <div key={idx} className={`text-sm px-3 py-2 rounded-xl max-w-[85%] ${
                msg.role === "user"
                  ? "ml-auto bg-gradient-to-r from-rose-500 to-red-500 border border-rose-300 text-white shadow-md"
                  : "bg-white border border-rose-100 dark:bg-zinc-800 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 shadow-sm"
              }`}>
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-gray-500">Assistant is typing...</div>
            )}
          </div>
          <div className="p-3 border-t border-rose-100 dark:border-rose-500/20 flex gap-2 bg-rose-50/70 dark:bg-zinc-950">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Ask about books, orders..."
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-rose-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-500/20"
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              className="px-3 rounded-lg bg-gradient-to-r from-rose-500 to-red-500 text-white disabled:opacity-60 shadow-sm hover:shadow-md"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => (open ? closeAndReset() : setOpen(true))}
        className="fixed bottom-24 right-5 z-50 w-12 h-12 rounded-full bg-rose-100 text-rose-700 border border-rose-200 shadow-xl flex items-center justify-center hover:bg-rose-200"
        title="Open AI assistant"
        aria-label="Open AI assistant"
      >
        <span className="text-xl leading-none">🤖</span>
      </button>
    </>
  );
};
