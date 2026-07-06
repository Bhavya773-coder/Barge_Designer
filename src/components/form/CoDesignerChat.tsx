import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import type { BargeSpecs, BargeGeometry, DesignValidation } from '@/engine/types';
import { sendCoDesignerMessage, type ChatMessage } from '@/engine/aiService';
import { sanitizeSpecs, parseLenientJSON } from '@/engine/specSanitizer';

interface Props {
  specs: BargeSpecs;
  geometry: BargeGeometry;
  validation: DesignValidation;
  onApplySpecs: (specs: BargeSpecs) => void;
}

export default function CoDesignerChat({ specs, geometry, validation, onApplySpecs }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hello! I am your AI Co-Designer. Tell me what type of vessel you want to build or what operations you are planning, and I will generate the complete specifications and layout drawings for you!',
    },
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  // Extract and apply JSON specs from AI content
  const extractAndApplyJSON = useCallback((text: string) => {
    const jsonMatch = text.match(/```json([\s\S]*?)(```|$)/);
    if (jsonMatch && jsonMatch[1]) {
      try {
        const cleaned = jsonMatch[1].trim();
        const parsed = parseLenientJSON(cleaned);
        // Simple sanity check of keys
        if (parsed.loa || parsed.beam || parsed.bargeType) {
          // Sanitize before applying so the co-designer can never push an
          // out-of-bounds or incoherent design into the canvas.
          onApplySpecs(sanitizeSpecs({ ...specs, ...parsed }, specs));
        }
      } catch (e) {
        // Skip parsing incomplete stream JSON
      }
    }
  }, [specs, onApplySpecs]);

  const handleSend = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsGenerating(true);

    abortRef.current = new AbortController();

    const newMessages = [...messages, userMessage];

    try {
      let assistantText = '';
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      for await (const chunk of sendCoDesignerMessage(
        newMessages,
        specs,
        geometry,
        validation,
        abortRef.current.signal
      )) {
        assistantText += chunk;
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === 'assistant') {
            last.content = assistantText;
          }
          return next;
        });

        // Parse JSON on-the-fly during streaming
        extractAndApplyJSON(assistantText);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setMessages((prev) => [
          ...prev,
          { role: 'system', content: `Error: ${err.message || 'Failed to get response.'}` },
        ]);
      }
    } finally {
      setIsGenerating(false);
    }
  }, [input, messages, specs, geometry, validation, isGenerating, extractAndApplyJSON]);

  // Clean up abort on unmount
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return (
    <div className="flex flex-col h-[70vh] md:h-[calc(100vh-185px)]" style={{ backgroundColor: '#111827' }}>
      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
        style={{ scrollBehavior: 'smooth' }}
      >
        {messages.map((msg, i) => {
          const isAI = msg.role === 'assistant';
          const isSystem = msg.role === 'system';

          if (isSystem) {
            return (
              <div key={i} className="text-center">
                <span className="text-[10px] px-2.5 py-1 rounded font-mono" style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#EF4444' }}>
                  {msg.content}
                </span>
              </div>
            );
          }

          // Render formatted text, stripping JSON blocks for clean reading
          const cleanContent = msg.content.replace(/```json[\s\S]*?(```|$)/g, '').trim();

          return (
            <div
              key={i}
              className={`flex items-start gap-2.5 max-w-[85%] ${
                isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0`}
                style={{
                  backgroundColor: isAI ? 'rgba(0,212,255,0.1)' : '#1A2332',
                  border: isAI ? '1px solid rgba(0,212,255,0.2)' : '1px solid #334155',
                }}
              >
                {isAI ? (
                  <Bot size={14} style={{ color: '#00D4FF' }} />
                ) : (
                  <User size={14} style={{ color: '#94A3B8' }} />
                )}
              </div>

              <div className="space-y-1">
                <div
                  className="px-3 py-2.5 rounded-lg text-xs leading-relaxed"
                  style={{
                    backgroundColor: isAI ? '#1A2332' : 'rgba(0,212,255,0.08)',
                    color: '#F1F5F9',
                    border: `1px solid ${isAI ? '#1E293B' : 'rgba(0,212,255,0.2)'}`,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {cleanContent || (isGenerating && i === messages.length - 1 ? 'Thinking...' : 'Updating design specs...')}
                </div>
                {msg.content.includes('```json') && (
                  <span
                    className="text-[9px] px-2 py-0.5 rounded font-mono inline-block"
                    style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22C55E' }}
                  >
                    ✓ Applied specs to drawing
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {isGenerating && messages[messages.length - 1]?.role !== 'assistant' && (
          <div className="flex items-center gap-2 text-xs" style={{ color: '#64748B' }}>
            <Loader2 size={12} className="animate-spin" style={{ color: '#00D4FF' }} />
            AI Co-Designer is drafting modifications...
          </div>
        )}
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleSend}
        className="px-3 py-3 border-t border-[#1E293B] flex items-center gap-2"
        style={{ backgroundColor: '#0D1117' }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. Make it a 50m split hopper barge for sand dumping"
          disabled={isGenerating}
          className="flex-1 h-9 px-3 rounded text-xs outline-none transition-all duration-200"
          style={{
            backgroundColor: '#111827',
            border: '1px solid #334155',
            color: '#F1F5F9',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = '#00D4FF'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = '#334155'; }}
        />
        <button
          type="submit"
          disabled={isGenerating || !input.trim()}
          className="w-9 h-9 rounded flex items-center justify-center transition-all duration-150"
          style={{
            backgroundColor: '#00D4FF',
            color: '#0B0E14',
            opacity: isGenerating || !input.trim() ? 0.5 : 1,
            cursor: isGenerating || !input.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
