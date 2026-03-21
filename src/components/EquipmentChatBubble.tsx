import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import ReactMarkdown from 'react-markdown';
import { Send, X } from 'lucide-react';
import { useTextEdits } from '@/contexts/TextEditContext';
import { useQuoteContext } from '@/contexts/QuoteContext';
import { trackEvent } from '@/lib/analytics';

interface EquipmentChatBubbleProps {
  isOpen: boolean;
  itemName: string;
  anchorTop: number;
  onClose: () => void;
  sku?: string | null;
  chatSessionId?: string | null;
}

const BOOTSTRAP_PROMPT_PREFIX = 'The shopper tapped "Find out more"';

function buildBootstrapPrompt(itemName: string, sku: string | null) {
  const skuLine = sku ? ` The selected item SKU is ${sku}.` : '';
  return `${BOOTSTRAP_PROMPT_PREFIX} for "${itemName}". Briefly explain what this item is, why it matters on this Aurix build, and any practical tradeoffs a shopper should know.${skuLine} Keep it concise, warm, and specific to the current quote.`;
}

function getMessageText(message: { parts: Array<{ type: string; text?: string }> }) {
  return message.parts
    .flatMap((part) => ('text' in part && typeof part.text === 'string' ? [part.text] : []))
    .join('\n')
    .trim();
}

export const EquipmentChatBubble = ({
  isOpen,
  itemName,
  anchorTop,
  onClose,
  sku = null,
  chatSessionId = null,
}: EquipmentChatBubbleProps) => {
  const [inputValue, setInputValue] = useState('');
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [clampedTop, setClampedTop] = useState(0);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const bootstrappedRef = useRef(false);
  const lastTrackedMessageIdRef = useRef<string | null>(null);

  const isDebug = new URLSearchParams(window.location.search).has('debug');
  const { addEdit } = useTextEdits();
  const { quote } = useQuoteContext();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [displayMessage, setDisplayMessage] = useState('');

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/equipment-chat',
        body: {
          quote,
          itemName,
          sku,
        },
      }),
    [itemName, quote, sku],
  );

  const { messages, sendMessage, status, error } = useChat({
    transport,
  });

  const isLoading = status === 'submitted' || status === 'streaming';
  const visibleMessages = messages.filter((message) => {
    if (message.role !== 'user') {
      return true;
    }

    const text = getMessageText(message);
    return !text.startsWith(BOOTSTRAP_PROMPT_PREFIX);
  });
  const latestAssistantText = [...visibleMessages]
    .reverse()
    .find((message) => message.role === 'assistant')
    ?.parts.flatMap((part) => ('text' in part && typeof part.text === 'string' ? [part.text] : []))
    .join('\n')
    .trim() || '';

  useEffect(() => {
    if (!editing) {
      setDisplayMessage(latestAssistantText);
    }
  }, [editing, latestAssistantText]);

  // Reset edit state when bubble opens for a new item
  useEffect(() => {
    setEditing(false);
    setEditText('');
    setDisplayMessage('');
    bootstrappedRef.current = false;
  }, [itemName]);

  useEffect(() => {
    if (!isOpen || !itemName || bootstrappedRef.current || isLoading || messages.length > 0) {
      return;
    }

    bootstrappedRef.current = true;
    void sendMessage({ text: buildBootstrapPrompt(itemName, sku) });
  }, [isLoading, isOpen, itemName, messages.length, sendMessage, sku]);

  useEffect(() => {
    if (!chatSessionId) {
      return;
    }

    const lastVisibleMessage = visibleMessages[visibleMessages.length - 1];
    if (!lastVisibleMessage) {
      return;
    }

    if (lastTrackedMessageIdRef.current === lastVisibleMessage.id) {
      return;
    }

    const text = getMessageText(lastVisibleMessage);
    if (!text) {
      return;
    }

    if (lastVisibleMessage.role === 'user') {
      trackEvent('chat_message_sent', {
        message: text,
        messageLength: text.length,
        itemName,
        sku,
      }, chatSessionId);
      lastTrackedMessageIdRef.current = lastVisibleMessage.id;
      return;
    }

    if (lastVisibleMessage.role === 'assistant' && !isLoading) {
      trackEvent('chat_ai_response', {
        message: text,
        responseLength: text.length,
        itemName,
        sku,
      }, chatSessionId);
      lastTrackedMessageIdRef.current = lastVisibleMessage.id;
    }
  }, [chatSessionId, isLoading, itemName, sku, visibleMessages]);

  // Mount/unmount with fade
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      // Trigger fade-in on next frame so the transition applies
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    } else {
      setVisible(false);
      const timer = setTimeout(() => setMounted(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Reset input when bubble opens for a new item
  useEffect(() => {
    setInputValue('');
  }, [itemName]);

  // Click-outside to close
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (bubbleRef.current && !bubbleRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  // Escape key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Clamp bubble position so it stays within the viewport
  useLayoutEffect(() => {
    if (!mounted || !bubbleRef.current) return;

    const bubble = bubbleRef.current;
    const bubbleHeight = bubble.offsetHeight;
    const container = bubble.offsetParent as HTMLElement;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const desiredTop = anchorTop + 20;
    const viewportBottom = containerRect.top + desiredTop + bubbleHeight;

    let top = desiredTop;

    // Shift up if bubble would extend below viewport
    if (viewportBottom > window.innerHeight - 16) {
      top -= viewportBottom - window.innerHeight + 16;
    }

    // Don't let it go above the viewport
    if (containerRect.top + top < 16) {
      top = 16 - containerRect.top;
    }

    setClampedTop(top);
  }, [mounted, anchorTop, displayMessage, isLoading, editing]);

  if (!mounted) return null;

  const handleSend = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    await sendMessage({ text: inputValue.trim() });
    setInputValue('');
  };

  const handleStartEdit = () => {
    setEditText(displayMessage);
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditText('');
  };

  const handleSaveEdit = () => {
    if (editText.trim() && editText !== displayMessage) {
      addEdit(itemName, sku, displayMessage, editText.trim());
      setDisplayMessage(editText.trim());
    }
    setEditing(false);
    setEditText('');
  };

  const debugDashStyle = { borderStyle: 'dashed', borderWidth: '1.5px', strokeDasharray: '6 3' } as React.CSSProperties;

  return (
    <div
      ref={bubbleRef}
      style={{ top: clampedTop }}
      className={`absolute right-2 left-2 sm:left-auto sm:right-5 sm:w-[340px] z-20 transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Standalone debug header bar in idle mode */}
      {isDebug && !editing && (
        <div
          style={debugDashStyle}
          className="bg-brandHighlight-50 border-brandHighlight-500 px-5 py-2.5 mb-1.5 flex items-center justify-between"
        >
          <span className="text-[11px] font-bold tracking-wider text-brandHighlight-500 uppercase">Debug Mode</span>
          <button
            onClick={handleStartEdit}
            className="text-[12px] font-medium text-white bg-brandHighlight-500 hover:bg-brandHighlight-600 px-3 py-1 transition-colors"
          >
            Change output
          </button>
        </div>
      )}

      {/* Bubble container — dashed outline in edit mode */}
      <div
        style={isDebug && editing ? debugDashStyle : undefined}
        className={`overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.3)] ${isDebug && editing ? 'border-brandHighlight-500' : ''}`}
      >
        {/* Debug header inside bubble in edit mode */}
        {isDebug && editing && (
          <div className="bg-brandHighlight-50 px-5 py-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-brandHighlight-500 uppercase">Debug Mode</span>
            <button
              onClick={onClose}
              className="text-brandHighlight-500/60 hover:text-brandHighlight-500 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Content area — dark normally, white in edit mode */}
        <div className="relative">
          {!editing && <div className="absolute inset-0 bg-brandSecondary opacity-90" />}
          <div className={`relative ${editing ? 'bg-white' : ''}`}>
            {/* Header */}
            <div className={`px-5 pt-4 pb-2 flex items-start justify-between gap-2 ${editing ? 'text-gray-900' : 'text-white'}`}>
              <span className="text-[15px] font-bold leading-tight">{itemName}</span>
              {!isDebug && (
                <button
                  onClick={onClose}
                  className="text-white/60 hover:text-white transition-colors shrink-0 mt-0.5"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Body */}
            <div className={`px-5 pb-4 max-h-[200px] overflow-y-auto ${editing ? 'text-gray-900' : 'text-white'}`}>
              {isLoading && !displayMessage ? (
                <div className="flex items-center gap-1.5 py-1">
                  <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              ) : editing ? (
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full h-[140px] text-[13px] leading-[1.4] text-gray-900 bg-transparent resize-none outline-none"
                />
              ) : (
                <div className="text-[13px] leading-[1.4] prose prose-sm prose-invert max-w-none">
                  {displayMessage ? (
                    <ReactMarkdown>{displayMessage}</ReactMarkdown>
                  ) : error ? (
                    <p>I ran into a problem generating guidance just now. Please try again.</p>
                  ) : (
                    <p>Preparing equipment guidance...</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        {editing ? (
          <div className="bg-[#e2e4e8] px-4 py-3 flex items-center justify-end gap-4">
            <button
              onClick={handleCancelEdit}
              className="text-[13px] text-gray-500 hover:text-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              className="text-[13px] font-semibold text-brandHighlight-600 hover:text-brandHighlight-500 underline underline-offset-4 decoration-brandHighlight-600 transition-colors"
            >
              Save &amp; Update
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSend}
            className="bg-[#e2e4e8] px-4 py-3 border-x border-b border-brandSecondary flex items-center gap-2"
          >
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything"
              className="flex-1 text-[13px] text-gray-900 bg-transparent outline-none placeholder:text-[#8c95a5]"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="text-[#8c95a5] hover:text-brandSecondary transition-colors disabled:opacity-50"
              disabled={isLoading || !inputValue.trim()}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
