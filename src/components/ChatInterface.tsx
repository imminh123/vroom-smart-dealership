import { useState, useEffect, useRef } from "react";
import { useChatContext } from "@/contexts/ChatContext";
import { SharedChatWidget } from "@/components/SharedChatWidget";


interface ChatInterfaceProps {
  className?: string;
}

const quickReplies = [
  "Which brands does Tasco Auto distribute?",
  "Tell me about Geely, Volvo, Lynk & Co, and Zeekr",
];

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
      <div className="relative h-full">
        {showAnimation && (
          <div className="absolute -inset-4 chat-shimmer-wrapper pointer-events-none rounded-lg">
            <div className="absolute inset-0 chat-shimmer rounded-lg" />
          </div>
        )}
        <SharedChatWidget
          className={className}
          aiMessage={aiMessage}
          userMessage={userMessage ?? undefined}
          showUserMessage={showUserMessage}
          quickReplies={quickReplies.map((reply) => ({ id: reply, label: reply }))}
          isLoading={isLoading}
          chatError={chatError}
          inputValue={inputValue}
          onInputChange={setInputValue}
          onSend={handleSend}
          onQuickReply={(id) => handleQuickReply(id)}
          onAiMessageClick={handleAiMessageAltClick}
        />
      </div>
    </>
  );
};
