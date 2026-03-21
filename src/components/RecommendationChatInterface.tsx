import { useState } from "react";
import { SharedChatWidget } from "@/components/SharedChatWidget";

interface RecommendationQuickReply {
  id: string;
  label: string;
  hint: string;
}

interface RecommendationChatInterfaceProps {
  aiMessage: string;
  userMessage?: string;
  showUserMessage?: boolean;
  quickReplies: RecommendationQuickReply[];
  isLoading?: boolean;
  onQuickReply: (id: string) => void;
  onSendMessage: (message: string) => void;
  className?: string;
}

export const RecommendationChatInterface = ({
  aiMessage,
  userMessage,
  showUserMessage = false,
  quickReplies,
  isLoading = false,
  onQuickReply,
  onSendMessage,
  className,
}: RecommendationChatInterfaceProps) => {
  const [inputValue, setInputValue] = useState("");

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return;
    onSendMessage(inputValue.trim());
    setInputValue("");
  };

  return (
    <SharedChatWidget
      className={className}
      aiMessage={aiMessage}
      userMessage={userMessage}
      showUserMessage={showUserMessage}
      quickReplies={quickReplies.map((reply) => ({
        id: reply.id,
        label: reply.label,
        detail: reply.hint,
      }))}
      isLoading={isLoading}
      inputValue={inputValue}
      onInputChange={setInputValue}
      onSend={handleSend}
      onQuickReply={onQuickReply}
      disableSendWhenEmpty={true}
      fitContent={true}
      showQuickRepliesWhenUserMessageVisible={true}
    />
  );
};
