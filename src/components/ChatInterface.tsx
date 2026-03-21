import { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useChatContext } from "@/contexts/ChatContext";
import ReactMarkdown from "react-markdown";


interface ChatInterfaceProps {
  className?: string;
}

const quickReplies = [
  "Which brands does Tasco Auto distribute?",
  "Tell me about Geely, Volvo, Lynk & Co, and Zeekr",
];

const TypingIndicator = () => (
  <div className="flex items-center justify-center gap-1 py-3">
    <span
      className="text-brandSecondary/60 text-lg animate-bounce inline-block"
      style={{ animationDelay: '0ms' }}
    >
      •
    </span>
    <span
      className="text-brandSecondary/60 text-lg animate-bounce inline-block"
      style={{ animationDelay: '150ms' }}
    >
      •
    </span>
    <span
      className="text-brandSecondary/60 text-lg animate-bounce inline-block"
      style={{ animationDelay: '300ms' }}
    >
      •
    </span>
  </div>
);

const AiMessage = ({ message, onAltClick }: { message: string; onAltClick?: (event: React.MouseEvent) => void }) => {
  const handleClick = (event: React.MouseEvent) => {
    if (event.altKey && onAltClick) {
      onAltClick(event);
    }
  };

  return (
    <div
      className="text-sm text-brandSecondary/80 leading-relaxed space-y-3 cursor-pointer"
      onClick={handleClick}
    >
      <ReactMarkdown
        components={{
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
        }}
      >
        {message}
      </ReactMarkdown>
    </div>
  );
};

export const ChatInterface = ({ className }: ChatInterfaceProps) => {
  const {
    userMessage,
    showUserMessage,
    aiMessage,
    isLoading,
    chatError,
    sendMessage,
    setEditModeActive,
    setEditorPosition,
  } = useChatContext();

  const [inputValue, setInputValue] = useState("");
  const [showAnimation, setShowAnimation] = useState(false);
  const prevAiMessageRef = useRef<string>(aiMessage);

  // Trigger animation only when AI message changes in response to hidden UI actions
  // (not when user actively interacts with chat)
  useEffect(() => {
    if (prevAiMessageRef.current !== aiMessage && prevAiMessageRef.current !== "" && !showUserMessage) {
      setShowAnimation(true);
      const timer = setTimeout(() => setShowAnimation(false), 560);
      return () => clearTimeout(timer);
    }
    prevAiMessageRef.current = aiMessage;
  }, [aiMessage, showUserMessage]);

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue;
    setInputValue("");
    console.log('[ChatInterface] Sending user message:', message);
    sendMessage(message, true); // User actively typed this message
  };

  const handleQuickReply = (reply: string) => {
    if (isLoading) return;
    console.log('[ChatInterface] Sending quick reply:', reply);
    sendMessage(reply, true); // User actively clicked this quick reply
  };

  const handleAiMessageAltClick = (event: React.MouseEvent) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setEditorPosition({
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
    });
    setEditModeActive(true);
  };

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 0% 0;
          }
        }
        @keyframes fadeOut {
          0% {
            opacity: 1;
          }
          70% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }
        .chat-shimmer-wrapper {
          animation: fadeOut 0.8s ease-in-out forwards;
        }
        .chat-shimmer {
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(240, 217, 179, 0.25) 50%,
            transparent 100%
          );
          background-size: 200% 100%;
          animation: shimmer 0.8s ease-in-out;
        }
      `}</style>
      <div className={cn("flex flex-col h-full relative", className)}>
        {showAnimation && (
          <div className="absolute -inset-4 chat-shimmer-wrapper pointer-events-none rounded-lg">
            <div className="absolute inset-0 chat-shimmer rounded-lg" />
          </div>
        )}
        <h3 className="font-semibold text-brandSecondary mb-4 relative z-10" style={{ fontSize: '0.8rem', opacity: 0.5 }}>
          Tasco Auto Knowledge Base
        </h3>

      {/* Messages Area */}
      <ScrollArea className="flex-1 mb-4 relative z-10">
        {chatError ? (
          <div className="w-full">
            <div className="text-sm text-red-600">
              <p className="font-semibold mb-2">Guide unavailable</p>
              <p>I couldn't generate guidance just now. Please try again.</p>
              {chatError.message && (
                <p className="text-xs text-gray-500 mt-2">Error: {chatError.message}</p>
              )}
            </div>
          </div>
        ) : userMessage ? (
          <div className="space-y-4">
            {/* User Message - only show if it's a visible user-initiated message */}
            {showUserMessage && (
              <div className="w-full rounded-lg px-4 py-3" style={{ backgroundColor: 'rgba(240, 217, 179, 0.5)' }}>
                <p className="text-sm text-gray-700 italic">{userMessage}</p>
              </div>
            )}

            {/* AI Response or Typing Indicator */}
            <div className="w-full">
              {isLoading ? (
                <TypingIndicator />
              ) : (
                <AiMessage message={aiMessage} onAltClick={handleAiMessageAltClick} />
              )}
            </div>
          </div>
        ) : (
          <div className="w-full">
            <AiMessage message={aiMessage} onAltClick={handleAiMessageAltClick} />
          </div>
        )}
      </ScrollArea>

      {/* Quick Replies */}
      {!userMessage && (
        <div className="mb-4 space-y-2 relative z-10">
          {quickReplies.map((reply, index) => (
            <Button
              key={index}
              variant="ghost"
              size="sm"
              className="w-full justify-start text-left text-xs h-auto py-2 hover:bg-brandHighlight-200/50 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'rgba(240, 217, 179, 0.5)' }}
              onClick={() => handleQuickReply(reply)}
              disabled={isLoading}
            >
              {reply}
            </Button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-center gap-2 border-2 rounded-md px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 relative z-10">
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask about range, options, comfort, or charging"
          className="flex-1 text-sm outline-none bg-white disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          className="text-brandSecondary hover:text-brandSecondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>

      </div>
    </>
  );
};
