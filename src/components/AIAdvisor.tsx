import { useState, useRef, useEffect } from "react";
import { LogMessage } from "../types";
import { Send, Terminal, Cpu, Bot, User, Sparkles, CheckCircle2 } from "lucide-react";

interface AIAdvisorProps {
  dimProjection: number;
}

export default function AIAdvisor({ dimProjection }: AIAdvisorProps) {
  const [messages, setMessages] = useState<LogMessage[]>([
    {
      id: "init",
      sender: "ai",
      text: "👋 Приветствую, коллега-физик. Я — **Квантовый ИИ Архитектор**. Я интегрировал все знания человечества о квантовой запутанности и многомерных пространствах.\n\nЗадайте мне любой вопрос о создании нашего **Квантового Облачного Хранилища** («Планы создания», «Смертывание кубитов», «Межпространственная топология Калаби-Яу» или «ER=EPR струнные червоточины»). Давайте спроектируем систему, выходящую за рамки трех измерений!",
      timestamp: new Date().toLocaleTimeString(),
    }
  ]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Quick suggestions
  const suggestions = [
    { title: "Теория CY-FOLD: Свертка в 11 измерений", text: "Как с точки зрения теории струн спроецировать данные в 11-мерное пространство Калаби-Яу для абсолютной изоляции?" },
    { title: "Защита Майорана", text: "Объясни плетение мировых линий неабелевых анионов Майораны для долгосрочного хранения волновых функций." },
    { title: "Телепортация ER=EPR", text: "Как квантовая запутанность взаимодействует со скрытыми многомерными червоточинами для нулевой задержки связи?" },
    { title: "Сверхплотный Кудит", text: "В чем реальное математическое преимущество использования d-уровневых систем (кудитов) над классическими 2-мерными кубитами?" },
  ];

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: LogMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/quantum-consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          context: `Physical Dimensional Projection: ${dimProjection}D Configuration`
        })
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      const aiMsg: LogMessage = {
        id: Math.random().toString(),
        sender: "ai",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString(),
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: LogMessage = {
        id: Math.random().toString(),
        sender: "system",
        text: `🔮 **Квантовый сбой связи:** ${err.message || "Декогеренция несущего канала"}. Убедитесь, что сервер работает и API-ключ настроен в Settings > Secrets.`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="ai-advisor-card" className="flex flex-col bg-gray-950/60 border border-gray-800/80 rounded-xl p-5 glow-teal">
      <div className="flex items-center justify-between mb-4 border-b border-gray-900 pb-3">
        <div className="flex items-center gap-2.5">
          <Bot className="w-5 h-5 text-teal-400 animate-bounce" />
          <div>
            <h3 className="font-sans font-semibold text-lg text-teal-400">ИИ-Архитектор Хранилища</h3>
            <p className="font-sans text-xs text-gray-400 mt-0.5">
              Синтез знаний человечества и ИИ-модели для поиска супер-размерных решений
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-teal-500/10 border border-teal-500/20 rounded-full px-2.5 py-1 text-[10px] text-teal-400 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
          <span>КАНАЛ: ЗАПУТАН</span>
        </div>
      </div>

      {/* Suggestion list */}
      <div className="mb-4">
        <p className="text-xs font-mono text-gray-400 mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          Выберите теоретический концепт для генерации детального плана:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(s.text)}
              disabled={loading}
              className="text-left text-xs bg-gray-900/60 hover:bg-teal-950/30 border border-gray-800/80 hover:border-teal-700/50 rounded-lg p-2.5 text-gray-300 hover:text-white transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed leading-normal"
            >
              <div className="font-semibold text-teal-400 flex items-center gap-1 mb-1 font-sans">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
                {s.title}
              </div>
              <p className="text-[11px] text-gray-400 line-clamp-2">{s.text}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Message terminal log */}
      <div className="relative border border-gray-900 rounded-lg bg-gray-950 p-4 h-[300px] flex flex-col justify-between">
        <div className="absolute top-1 right-2 text-[9px] font-mono text-gray-600 select-none">
          SECURE_LINE_HILBERT_CORE
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-4 pr-1 scroll-smooth"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 text-xs leading-relaxed ${
                m.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.sender !== "user" && (
                <div className={`p-1.5 rounded-lg flex-shrink-0 self-start ${
                  m.sender === "ai" ? "bg-teal-500/10 text-teal-400" : "bg-red-500/10 text-red-400"
                }`}>
                  {m.sender === "ai" ? <Bot className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
                </div>
              )}

              <div className={`max-w-[85%] rounded-lg px-3 py-2.5 ${
                m.sender === "user"
                  ? "bg-purple-600 text-white font-sans rounded-tr-none shadow shadow-purple-900"
                  : m.sender === "ai"
                  ? "bg-gray-900/80 border border-gray-850 text-gray-200 font-sans whitespace-pre-line"
                  : "bg-red-950/20 border border-red-900/40 text-red-300 font-mono"
              }`}>
                {/* Simplified markdown formatter for chat text */}
                {m.text.split("\n\n").map((para, pIdx) => {
                  return (
                    <p key={pIdx} className={pIdx > 0 ? "mt-2" : ""}>
                      {para.split("**").map((textChunk, cIdx) => {
                        if (cIdx % 2 === 1) {
                          return <strong key={cIdx} className="text-teal-300 font-bold">{textChunk}</strong>;
                        }
                        return textChunk;
                      })}
                    </p>
                  );
                })}
                <span className="block text-[9px] text-gray-500 mt-1.5 text-right select-none font-mono">
                  {m.timestamp}
                </span>
              </div>

              {m.sender === "user" && (
                <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 self-start">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 text-xs items-center text-teal-400 font-mono italic animate-pulse">
              <Bot className="w-4 h-4 animate-spin text-teal-400" />
              <span>Расчет путей в Калаби-Яу измерениях...</span>
            </div>
          )}
        </div>
      </div>

      {/* Input controls */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="text"
          value={input}
          disabled={loading}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Спросите о других измерениях, квантовом туннелировании или планах..."
          className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-xs text-white focus:outline-none focus:border-teal-500/70 placeholder-gray-500 font-sans"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-teal-500 hover:bg-teal-400 text-gray-950 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Синтез</span>
        </button>
      </form>
    </div>
  );
}
