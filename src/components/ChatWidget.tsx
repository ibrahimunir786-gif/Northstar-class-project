import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Headset,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import {
  STARTER_CHAT_QUESTIONS,
  type SampleOrder,
} from '../data/northstarConfig';
import { buildCatalogAssistantReply } from '../utils/assistantFallback';
import { NorthstarLogoMark } from './Navbar';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface ChatWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onJumpToSupport: () => void;
  onOpenSupportTicket: () => void;
  orders?: SampleOrder[];
}

const CHAT_ENDPOINT =
  (import.meta.env.VITE_CHAT_API_URL as string | undefined)?.trim() || '/api/chat';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'Hello! I can help you find surgical instruments, check stock and bulk pricing, explain how to sell equipment to Northstar, or guide you to track an order.',
};

export function ChatWidget({
  isOpen,
  onToggle,
  onJumpToSupport,
  onOpenSupportTicket,
  orders,
}: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, isLoading]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson
        ? ((await response.json().catch(() => ({}))) as {
            reply?: string;
            error?: string;
          })
        : {};

      if (response.ok && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: 'model',
            text: data.reply as string,
          },
        ]);
        return;
      }

      // On static hosts (e.g., GitHub Pages) /api/chat returns 404/405 HTML, or 503 if no key is set.
      // Respond seamlessly from Northstar's real catalog, FAQs, policies, and order records.
      const fallbackNeeded =
        !isJson ||
        response.status === 404 ||
        response.status === 405 ||
        response.status === 503 ||
        response.status >= 500;

      if (fallbackNeeded) {
        const reply = buildCatalogAssistantReply(trimmed, { orders });
        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: 'model',
            text: reply,
          },
        ]);
        return;
      }

      setErrorMessage(
        data.error ||
          'Unable to reach the assistant right now. You can click Open Ticket below for help.',
      );
    } catch {
      const reply = buildCatalogAssistantReply(trimmed, { orders });
      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: reply,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleHumanSupport = () => {
    onToggle(false);
    onJumpToSupport();
  };

  const handleOpenSupportTicket = () => {
    onToggle(false);
    onOpenSupportTicket();
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Ask Northstar AI Assistant"
          data-testid="chat-panel"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[380px] h-[520px] max-h-[75vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-ns-scale-in"
        >
          {/* Chat Header */}
          <div className="px-4 py-3 bg-[#0F2942] text-white flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <NorthstarLogoMark className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-white leading-tight truncate">
                  Ask Northstar
                </h2>
                <p className="text-xs text-slate-300 leading-tight truncate">
                  Product &amp; support assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close Ask Northstar chat"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F8FAFC]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-white border border-slate-200 text-[#0F2942]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Starter Questions */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-1">
                <p className="text-xs text-slate-500 mb-2">Quick questions:</p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_CHAT_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendMessage(question)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0F2942] bg-white hover:bg-teal-50 hover:text-[#0D9488] border border-slate-200 hover:border-[#0D9488]/40 rounded-lg transition-colors cursor-pointer"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-500">
                  Searching catalog...
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Human Support Shortcut */}
          <div className="px-3.5 py-2 bg-white border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
            <span className="text-xs text-slate-500 whitespace-nowrap">Need a person?</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleHumanSupport}
                className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-[#0F2942] hover:bg-[#F8FAFC] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                FAQs &amp; Lookup
              </button>
              <button
                type="button"
                onClick={handleOpenSupportTicket}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] hover:bg-teal-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Headset className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Open Ticket
              </button>
            </div>
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <label htmlFor="northstar-chat-input" className="sr-only">
              Ask Northstar a question
            </label>
            <input
              ref={inputRef}
              id="northstar-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about instruments, pricing, or orders..."
              disabled={isLoading}
              className="flex-1 px-3 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:bg-white focus:border-[#0D9488] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Minimize Ask Northstar chat' : 'Open Ask Northstar chat'}
        className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#0F2942] hover:bg-[#1A3B5C] text-white shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
      >
        {isOpen ? (
          <X className="w-4 h-4" aria-hidden="true" />
        ) : (
          <MessageCircle className="w-4 h-4 text-teal-300" aria-hidden="true" />
        )}
        <span className="text-sm font-semibold whitespace-nowrap">Ask Northstar</span>
      </button>
    </div>
  );
}
