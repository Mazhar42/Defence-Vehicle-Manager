import { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  X,
  Send,
  Loader2,
  Bot,
  User,
  Minimize2,
  Maximize2,
} from "lucide-react";
import { useLocation, useParams } from "react-router-dom";
import { getVehicle } from "../services/vehicleService";
import OpenAI from "openai";
import clsx from "clsx";

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I am your Mechanical Diagnostic Assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const location = useLocation();
  const { id } = useParams();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      let systemPrompt =
        "You are a mechanical diagnostic assistant for a vehicle workshop. Provide concise, expert advice.";

      // Context Injection (Requirement 6)
      if (location.pathname.includes("/vehicles/")) {
        const vehicleId = location.pathname.split("/").pop();
        if (vehicleId && vehicleId.length > 10) {
          // basic check for ID
          const vehicle = await getVehicle(vehicleId);
          if (vehicle) {
            systemPrompt += ` The current vehicle is a ${vehicle.model} with the following major symptom: ${vehicle.majorFault}. Suggest 3 possible causes and inspection steps.`;
          }
        }
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
          userMessage,
        ],
      });

      const aiMessage = {
        role: "assistant",
        content: response.choices[0].message.content,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I'm having trouble connecting to my brain right now. Please check if the API key is valid.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-slate-800 hover:bg-slate-900 text-white shadow-lg flex items-center justify-center transition-all hover:scale-110 z-50 animate-bounce-slow"
      >
        <MessageSquare size={24} />
      </button>
    );
  }

  return (
    <div
      className={clsx(
        "fixed bottom-6 right-6 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col z-50 transition-all overflow-hidden",
        isExpanded ? "w-[450px] h-[600px]" : "w-80 h-96",
      )}
    >
      {/* Header */}
      <div className="p-4 bg-slate-800 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <Bot size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold">Fault Diagnosis AI</h3>
            <p className="text-[10px] text-white/70">Powered by GPT-4o-mini</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950/50"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={clsx(
              "flex gap-2 max-w-[85%]",
              m.role === "user" ? "ml-auto flex-row-reverse" : "",
            )}
          >
            <div
              className={clsx(
                "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                m.role === "user"
                  ? "bg-slate-200 dark:bg-slate-800"
                  : "bg-slate-100 dark:bg-slate-900/40",
              )}
            >
              {m.role === "user" ? (
                <User size={12} className="text-slate-600" />
              ) : (
                <Bot size={12} className="text-slate-700" />
              )}
            </div>
            <div
              className={clsx(
                "p-3 rounded-2xl text-xs leading-relaxed",
                m.role === "user"
                  ? "bg-slate-800 text-white rounded-tr-none shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-none shadow-sm",
              )}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2 animate-pulse">
            <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-900/40 flex items-center justify-center">
              <Bot size={12} className="text-slate-700" />
            </div>
            <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700">
              <Loader2 size={12} className="animate-spin text-slate-700" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type your question..."
            className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-500 text-slate-900 dark:text-slate-100"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="w-9 h-9 bg-slate-800 hover:bg-slate-900 text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
