import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { AssistantMessage, PollutantTelemetry, VulnerabilityProfile } from '../../types/aqi';
import { askAirAdvisor } from '../../services/geminiService';
import { cn } from '../../utils/cn';

interface AdvisorViewProps {
  telemetry: PollutantTelemetry;
  persona: VulnerabilityProfile;
  cityName: string;
}

const SCENARIOS = [
  'Is it safe for my child to play outdoors this evening?',
  'Best commute option for 15 km right now?',
  'Should I go for a 6 AM run tomorrow?',
  'Can I open windows or run my purifier?',
];

const renderInlineBold = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

export const AdvisorView: React.FC<AdvisorViewProps> = ({ telemetry, persona, cityName }) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `I’m monitoring **${cityName}** (AQI **${telemetry.aqi}**, PM2.5 **${telemetry.pm25} µg/m³**) tailored for **${persona.title}**.\n\nAsk about outdoor workouts, kids’ playtime, ventilation timing, or low-emission commuting.`,
      suggestedActions: SCENARIOS.slice(0, 3),
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const reply = await askAirAdvisor(trimmed, telemetry, persona, cityName);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: reply.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedActions: reply.suggestedActions,
          riskBadge: reply.riskBadge,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="surface-card flex flex-col h-[calc(100vh-11rem)] min-h-[520px] overflow-hidden">
      {/* Header strip */}
      <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-500">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
              VayuPulse Advisor
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {cityName} · AQI {telemetry.aqi} · {persona.shortTitle}
            </div>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
          {import.meta.env.VITE_GEMINI_API_KEY ? 'Gemini Live' : 'Edge Engine'}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex flex-col max-w-[85%] sm:max-w-[75%]',
              msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
            )}
          >
            <div
              className={cn(
                'rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line',
                msg.sender === 'user'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-obsidian-950'
                  : 'bg-slate-100 dark:bg-obsidian-850 border border-slate-200/70 dark:border-white/[0.06] text-slate-700 dark:text-slate-200'
              )}
            >
              {msg.riskBadge && (
                <div className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300">
                  Risk {msg.riskBadge.score}/100 · {msg.riskBadge.level}
                </div>
              )}
              <div>{renderInlineBold(msg.text)}</div>
            </div>
            <span className="text-[10px] font-mono text-slate-400 mt-1 px-1">{msg.timestamp}</span>

            {msg.sender === 'assistant' && msg.suggestedActions && msg.suggestedActions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {msg.suggestedActions.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="px-2.5 py-1 rounded-full text-[11px] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Analyzing atmospheric context…
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Prompt Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3.5 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center gap-2.5"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about workouts, windows, masks, or commutes…"
          className="flex-1 h-10 px-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-obsidian-850 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500/50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className="h-10 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-obsidian-950 text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 transition-opacity"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};
