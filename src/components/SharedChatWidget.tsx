import { type ReactNode } from "react";
import { Send } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export interface SharedChatQuickReply {
  id: string;
  label: string;
  detail?: ReactNode;
}

interface SharedChatWidgetProps {
  title?: string;
  aiMessage: string;
  userMessage?: string;
  showUserMessage?: boolean;
  quickReplies?: SharedChatQuickReply[];
  isLoading?: boolean;
  chatError?: { message?: string } | null;
  inputValue: string;
  inputPlaceholder?: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onQuickReply?: (id: string) => void;
  onAiMessageClick?: (event: React.MouseEvent) => void;
  renderLoading?: ReactNode;
  className?: string;
  disableSendWhenEmpty?: boolean;
  showQuickRepliesWhenUserMessageVisible?: boolean;
  fitContent?: boolean;
}

const DefaultTypingIndicator = () => (
  <div className="flex items-center justify-center gap-1 py-3">
    <span className="text-brandSecondary/60 text-lg animate-bounce inline-block" style={{ animationDelay: '0ms' }}>
      •
    </span>
    <span className="text-brandSecondary/60 text-lg animate-bounce inline-block" style={{ animationDelay: '150ms' }}>
      •
    </span>
    <span className="text-brandSecondary/60 text-lg animate-bounce inline-block" style={{ animationDelay: '300ms' }}>
      •
    </span>
  </div>
);

const AiMessage = ({ message, onClick }: { message: string; onClick?: (event: React.MouseEvent) => void }) => (
  <div
    className={cn(
      "text-sm text-brandSecondary/80 leading-relaxed space-y-3",
      onClick ? "cursor-pointer" : undefined,
    )}
    onClick={onClick}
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

export const SharedChatWidget = ({
  title = "Tasco Auto Knowledge Base",
  aiMessage,
  userMessage,
  showUserMessage = false,
  quickReplies = [],
  isLoading = false,
  chatError,
  inputValue,
  inputPlaceholder = "Ask about range, options, comfort, or charging",
  onInputChange,
  onSend,
  onQuickReply,
  onAiMessageClick,
  renderLoading,
  className,
  disableSendWhenEmpty = false,
  showQuickRepliesWhenUserMessageVisible = false,
  fitContent = false,
}: SharedChatWidgetProps) => {
  const canSend = !isLoading && (!disableSendWhenEmpty || Boolean(inputValue.trim()));
  const shouldShowQuickReplies = showQuickRepliesWhenUserMessageVisible || !userMessage;

  return (
    <div className={cn("flex flex-col relative", fitContent ? "h-auto" : "h-full", className)}>
      <h3 className="font-semibold text-brandSecondary mb-4 relative z-10" style={{ fontSize: '0.8rem', opacity: 0.5 }}>
        {title}
      </h3>

      <ScrollArea className={cn("mb-4 relative z-10", fitContent ? "max-h-none" : "flex-1")}>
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
            {showUserMessage && (
              <div className="w-full rounded-lg px-4 py-3" style={{ backgroundColor: 'rgba(240, 217, 179, 0.5)' }}>
                <p className="text-sm text-gray-700 italic">{userMessage}</p>
              </div>
            )}

            <div className="w-full">
              {isLoading ? renderLoading ?? <DefaultTypingIndicator /> : <AiMessage message={aiMessage} onClick={onAiMessageClick} />}
            </div>
          </div>
        ) : (
          <div className="w-full">
            <AiMessage message={aiMessage} onClick={onAiMessageClick} />
          </div>
        )}
      </ScrollArea>

      {shouldShowQuickReplies && quickReplies.length > 0 && (
        <div className="mb-4 space-y-2 relative z-10">
          {quickReplies.map((reply) => (
            <Button
              key={reply.id}
              variant="ghost"
              size="sm"
              className="w-full justify-start text-left text-xs h-auto py-2 hover:bg-brandHighlight-200/50 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'rgba(240, 217, 179, 0.5)' }}
              onClick={() => onQuickReply?.(reply.id)}
              disabled={isLoading}
            >
              {reply.detail ? (
                <div>
                  <div>{reply.label}</div>
                  <div className="mt-1 text-[11px] leading-4 text-gray-600">{reply.detail}</div>
                </div>
              ) : (
                reply.label
              )}
            </Button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 border-2 rounded-md px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 relative z-10">
        <input
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && canSend && onSend()}
          placeholder={inputPlaceholder}
          className="flex-1 text-sm outline-none bg-white disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading}
        />
        <button
          onClick={onSend}
          className="text-brandSecondary hover:text-brandSecondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!canSend}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
