import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Check, XCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useConfiguration } from '@/contexts/ConfigurationContext';
import ReactMarkdown from 'react-markdown';

// ── Types ──────────────────────────────────────────────────────────────────

type ApiRole = 'system' | 'user' | 'assistant' | 'tool';

interface ApiMessage {
  role: ApiRole;
  content: string | null;
  tool_calls?: {
    id: string;
    type: 'function';
    function: { name: string; arguments: string };
  }[];
  tool_call_id?: string;
  name?: string;
}

interface ToolCall {
  id: string;
  name: 'suggest_paint_color' | 'suggest_interior_color' | 'suggest_camera_360';
  arguments: Record<string, unknown>;
}

interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  pendingToolCall?: ToolCall;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function getLocalizedText(text: { en?: string } | undefined): string {
  if (!text) return '';
  return text.en || '';
}

function toolCallLabel(toolCall: ToolCall): string {
  const args = toolCall.arguments;
  switch (toolCall.name) {
    case 'suggest_paint_color':
      return `Apply paint: ${String(args.name || '')}`;
    case 'suggest_interior_color':
      return `Apply interior: ${String(args.name || '')}`;
    case 'suggest_camera_360':
      return args.enable ? 'Add 360° Surround Camera' : 'Remove 360° Surround Camera';
    default:
      return 'Apply change';
  }
}

function toolCallReason(toolCall: ToolCall): string {
  return String(toolCall.arguments.reason || '');
}

// ── TypingIndicator ────────────────────────────────────────────────────────

const TypingIndicator = () => (
  <div className="flex items-center gap-1 py-2">
    {[0, 150, 300].map((delay) => (
      <span
        key={delay}
        className="w-1.5 h-1.5 rounded-full bg-brandSecondary/50 animate-bounce inline-block"
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </div>
);

// ── Main Component ─────────────────────────────────────────────────────────

export const SpecChatPanel = () => {
  const { productData, selectedSkus, selectInGroup, toggleOption } = useConfiguration();

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
  const [pendingToolCall, setPendingToolCall] = useState<ToolCall | null>(null);

  // Full OpenAI messages array (never shown directly, used for API context)
  const apiMessagesRef = useRef<ApiMessage[]>([]);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const initialized = useRef(false);

  // ── Build available-options context ─────────────────────────────────────

  const buildOptionsContext = useCallback(() => {
    if (!productData) return {};

    const paintGroup = productData.selectGroups['paint'];
    const interiorGroup = productData.selectGroups['interior'];

    const paintOptions = (paintGroup?.optionIds || []).map((sku) => {
      const opt = productData.options[sku];
      return {
        sku,
        name: getLocalizedText(opt?.name),
        price: opt?.price ?? 0,
        description: getLocalizedText(opt?.description),
        current: selectedSkus.has(sku),
      };
    });

    const interiorOptions = (interiorGroup?.optionIds || []).map((sku) => {
      const opt = productData.options[sku];
      return {
        sku,
        name: getLocalizedText(opt?.name),
        price: opt?.price ?? 0,
        description: getLocalizedText(opt?.description),
        current: selectedSkus.has(sku),
      };
    });

    // Find camera360 toggle — look for SKU containing 360CAM or similar
    const cam360Sku = Object.keys(productData.options).find(
      (sku) => /360CAM|360cam|360/i.test(sku),
    );
    const cam360Opt = cam360Sku ? productData.options[cam360Sku] : null;

    return {
      paintOptions,
      interiorOptions,
      camera360Option: cam360Opt
        ? {
            sku: cam360Sku!,
            name: getLocalizedText(cam360Opt.name),
            price: cam360Opt.price,
            enabled: selectedSkus.has(cam360Sku!),
          }
        : undefined,
    };
  }, [productData, selectedSkus]);

  // ── Call the API ─────────────────────────────────────────────────────────

  const callApi = useCallback(
    async (messages: ApiMessage[]) => {
      const ctx = buildOptionsContext();
      const response = await fetch('/api/spec-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, ...ctx }),
      });

      if (!response.ok) {
        throw new Error('Failed to reach the Vroom guide.');
      }

      return response.json() as Promise<{
        reply: string | null;
        toolCall: ToolCall | null;
        assistantMessage: ApiMessage;
      }>;
    },
    [buildOptionsContext],
  );

  // ── Initialize with greeting ─────────────────────────────────────────────

  const initChat = useCallback(async () => {
    if (initialized.current || !productData) return;
    initialized.current = true;

    setIsLoading(true);
    try {
      const initMessages: ApiMessage[] = [
        {
          role: 'user',
          content:
            'Hi! I just opened the configuration page. Please greet me briefly and ask your first question to help me choose paint and interior.',
        },
      ];
      const result = await callApi(initMessages);
      apiMessagesRef.current = [...initMessages, result.assistantMessage];

      if (result.reply) {
        setDisplayMessages([
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: result.reply,
          },
        ]);
      }

      if (result.toolCall) {
        setPendingToolCall(result.toolCall);
      }
    } catch {
      setDisplayMessages([
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'Hi! I can help you choose paint, interior, and camera options. What matters most to you — style, practicality, or both?',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [productData, callApi]);

  // Open panel and init chat
  const handleOpen = () => {
    setOpen(true);
    if (!initialized.current) {
      initChat();
    }
  };

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollAreaRef.current) {
      const el = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [displayMessages, isLoading]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // ── Send user message ────────────────────────────────────────────────────

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading || pendingToolCall) return;

    const userMsg: DisplayMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
    };
    setDisplayMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    const userApiMsg: ApiMessage = { role: 'user', content: text };
    const updatedApiMessages = [...apiMessagesRef.current, userApiMsg];
    apiMessagesRef.current = updatedApiMessages;

    try {
      const result = await callApi(updatedApiMessages);
      apiMessagesRef.current = [...updatedApiMessages, result.assistantMessage];

      const assistantDisplay: DisplayMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.reply || '',
        pendingToolCall: result.toolCall ?? undefined,
      };
      setDisplayMessages((prev) => [...prev, assistantDisplay]);

      if (result.toolCall) {
        setPendingToolCall(result.toolCall);
      }
    } catch {
      setDisplayMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'Sorry, I ran into a problem. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Apply a tool call (on confirm) ──────────────────────────────────────

  const applyToolCall = useCallback(
    (toolCall: ToolCall) => {
      if (!productData) return;

      switch (toolCall.name) {
        case 'suggest_paint_color': {
          const sku = String(toolCall.arguments.sku);
          if (productData.selectGroups['paint']) {
            selectInGroup('paint', sku);
          }
          break;
        }
        case 'suggest_interior_color': {
          const sku = String(toolCall.arguments.sku);
          if (productData.selectGroups['interior']) {
            selectInGroup('interior', sku);
          }
          break;
        }
        case 'suggest_camera_360': {
          const cam360Sku = Object.keys(productData.options).find((s) =>
            /360CAM|360cam|360/i.test(s),
          );
          if (cam360Sku) {
            const shouldEnable = Boolean(toolCall.arguments.enable);
            const isEnabled = selectedSkus.has(cam360Sku);
            if (shouldEnable !== isEnabled) {
              toggleOption(cam360Sku);
            }
          }
          break;
        }
      }
    },
    [productData, selectedSkus, selectInGroup, toggleOption],
  );

  // ── Handle confirm / decline ─────────────────────────────────────────────

  const handleConfirm = async (toolCall: ToolCall) => {
    applyToolCall(toolCall);
    setPendingToolCall(null);

    // Mark the last display message as resolved
    setDisplayMessages((prev) =>
      prev.map((m) =>
        m.pendingToolCall?.id === toolCall.id ? { ...m, pendingToolCall: undefined } : m,
      ),
    );

    // Add tool result to API messages and ask AI to continue
    const toolResultMsg: ApiMessage = {
      role: 'tool',
      tool_call_id: toolCall.id,
      content: `Applied: ${toolCallLabel(toolCall)}. User confirmed.`,
    };
    const updatedApiMessages = [...apiMessagesRef.current, toolResultMsg];
    apiMessagesRef.current = updatedApiMessages;

    setIsLoading(true);
    try {
      const result = await callApi(updatedApiMessages);
      apiMessagesRef.current = [...updatedApiMessages, result.assistantMessage];

      setDisplayMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: result.reply || '',
          pendingToolCall: result.toolCall ?? undefined,
        },
      ]);

      if (result.toolCall) {
        setPendingToolCall(result.toolCall);
      }
    } catch {
      // silently fail follow-up
    } finally {
      setIsLoading(false);
    }
  };

  const handleDecline = async (toolCall: ToolCall) => {
    setPendingToolCall(null);

    setDisplayMessages((prev) =>
      prev.map((m) =>
        m.pendingToolCall?.id === toolCall.id ? { ...m, pendingToolCall: undefined } : m,
      ),
    );

    const toolResultMsg: ApiMessage = {
      role: 'tool',
      tool_call_id: toolCall.id,
      content: `Declined: user did not want to apply "${toolCallLabel(toolCall)}". Please acknowledge briefly and move on.`,
    };
    const updatedApiMessages = [...apiMessagesRef.current, toolResultMsg];
    apiMessagesRef.current = updatedApiMessages;

    setIsLoading(true);
    try {
      const result = await callApi(updatedApiMessages);
      apiMessagesRef.current = [...updatedApiMessages, result.assistantMessage];

      setDisplayMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: result.reply || '',
          pendingToolCall: result.toolCall ?? undefined,
        },
      ]);

      if (result.toolCall) {
        setPendingToolCall(result.toolCall);
      }
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div
          className="flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
          style={{ width: 340, height: 480 }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b border-gray-100"
            style={{ backgroundColor: 'rgba(240,217,179,0.18)' }}
          >
            <span
              className="font-semibold text-brandSecondary"
              style={{ fontSize: '0.75rem', opacity: 0.7 }}
            >
              Vroom Product Guide
            </span>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 px-4 py-3" ref={scrollAreaRef}>
            <div className="space-y-3">
              {displayMessages.map((msg) => (
                <div key={msg.id}>
                  {msg.role === 'user' ? (
                    <div className="flex justify-end">
                      <div
                        className="rounded-xl px-3 py-2 text-sm text-gray-700 max-w-[80%]"
                        style={{ backgroundColor: 'rgba(240,217,179,0.5)' }}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {msg.content && (
                        <div className="text-sm text-brandSecondary/80 leading-relaxed">
                          <ReactMarkdown
                            components={{
                              p: ({ children }) => (
                                <p className="mb-2 last:mb-0">{children}</p>
                              ),
                              strong: ({ children }) => (
                                <strong className="font-semibold">{children}</strong>
                              ),
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      )}

                      {/* Suggestion card — shown on the message that triggered the tool call */}
                      {msg.pendingToolCall && (
                        <SuggestionCard
                          toolCall={msg.pendingToolCall}
                          onConfirm={handleConfirm}
                          onDecline={handleDecline}
                          disabled={isLoading}
                        />
                      )}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && <TypingIndicator />}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="px-4 py-3 border-t border-gray-100">
            <div className="flex items-center gap-2 border rounded-lg px-3 py-2 bg-white focus-within:ring-1 focus-within:ring-brandSecondary/30">
              <input
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage(inputValue)}
                placeholder={
                  pendingToolCall
                    ? 'Please respond to the suggestion above…'
                    : 'Ask about options, style, features…'
                }
                className="flex-1 text-sm outline-none bg-transparent disabled:opacity-50"
                disabled={isLoading || !!pendingToolCall}
              />
              <button
                onClick={() => sendMessage(inputValue)}
                disabled={isLoading || !!pendingToolCall || !inputValue.trim()}
                className="text-brandSecondary hover:text-brandSecondary/70 transition-colors disabled:opacity-30"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAB toggle button */}
      <button
        onClick={open ? () => setOpen(false) : handleOpen}
        className="w-12 h-12 rounded-full bg-brandSecondary text-white flex items-center justify-center shadow-lg hover:opacity-90 transition-opacity"
        title="Vroom Product Guide"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </div>
  );
};

// ── Suggestion Card ────────────────────────────────────────────────────────

interface SuggestionCardProps {
  toolCall: ToolCall;
  onConfirm: (toolCall: ToolCall) => void;
  onDecline: (toolCall: ToolCall) => void;
  disabled: boolean;
}

const SuggestionCard = ({ toolCall, onConfirm, onDecline, disabled }: SuggestionCardProps) => (
  <div
    className="rounded-xl border border-brandHighlight-200 p-3 space-y-2"
    style={{ backgroundColor: 'rgba(240,217,179,0.2)' }}
  >
    <p className="text-xs font-semibold text-brandSecondary uppercase tracking-wide">
      Suggested change
    </p>
    <p className="text-sm font-medium text-gray-800">{toolCallLabel(toolCall)}</p>
    {toolCallReason(toolCall) && (
      <p className="text-xs text-gray-500 leading-relaxed">{toolCallReason(toolCall)}</p>
    )}
    <div className="flex gap-2 pt-1">
      <button
        onClick={() => onConfirm(toolCall)}
        disabled={disabled}
        className="flex items-center gap-1 text-xs font-medium text-white bg-brandSecondary rounded-lg px-3 py-1.5 hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        <Check className="w-3 h-3" />
        Apply
      </button>
      <button
        onClick={() => onDecline(toolCall)}
        disabled={disabled}
        className="flex items-center gap-1 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
      >
        <XCircle className="w-3 h-3" />
        Decline
      </button>
    </div>
  </div>
);
