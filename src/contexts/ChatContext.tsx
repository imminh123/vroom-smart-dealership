import { createContext, useContext, useState, useRef, useCallback, ReactNode } from "react";
import { useQuoteContext } from "./QuoteContext";
import { trackEvent } from "@/lib/analytics";
import { requestAdvisorReply } from "@/lib/chatApi";

interface ChatContextType {
  userMessage: string | null;
  setUserMessage: (message: string | null) => void;
  showUserMessage: boolean;
  setShowUserMessage: (show: boolean) => void;
  aiMessage: string;
  setAiMessage: (message: string) => void;
  selectedLocation: string;
  setSelectedLocation: (location: string) => void;
  customLocation: string;
  setCustomLocation: (location: string) => void;
  hasSharedLocation: boolean;
  setHasSharedLocation: (shared: boolean) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  chatError: Error | null;
  sendMessage: (message: string, showInUI?: boolean, trackInAnalytics?: boolean) => Promise<void>;
  editModeActive: boolean;
  setEditModeActive: (active: boolean) => void;
  editorPosition: { top: number; left: number; width: number } | null;
  setEditorPosition: (position: { top: number; left: number; width: number } | null) => void;
  chatSessionId: string | null;
  startChatSession: () => string;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const locations = [
  "Mediterranean",
  "Caribbean",
  "Miami / Florida",
  "French Riviera",
  "Greek Islands",
  "Baltic Sea",
  "Scandinavia",
  "Pacific Northwest",
  "custom",
];

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const { quote } = useQuoteContext();
  const [userMessage, setUserMessage] = useState<string | null>(null);
  const [showUserMessage, setShowUserMessage] = useState<boolean>(true);
  const [aiMessage, setAiMessage] = useState<string>(
    "I can answer questions about Tasco Auto, the brands it distributes in Vietnam, and the latest company details captured in this source-backed knowledge base."
  );
  const [selectedLocation, setSelectedLocation] = useState<string>(locations[0]);
  const [customLocation, setCustomLocation] = useState<string>("");
  const [hasSharedLocation, setHasSharedLocation] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [chatError, setChatError] = useState<Error | null>(null);
  const [editModeActive, setEditModeActive] = useState<boolean>(false);
  const [editorPosition, setEditorPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const chatSessionIdRef = useRef<string | null>(null);
  const [chatSessionId, setChatSessionId] = useState<string | null>(null);

  const startChatSession = useCallback(() => {
    const id = crypto.randomUUID();
    chatSessionIdRef.current = id;
    setChatSessionId(id);
    return id;
  }, []);

  const sendMessage = async (message: string, showInUI: boolean = true, trackInAnalytics?: boolean) => {
    const shouldTrack = trackInAnalytics ?? showInUI;

    setUserMessage(message);
    setShowUserMessage(showInUI);
    setIsLoading(true);
    setChatError(null);

    if (shouldTrack) {
      if (!chatSessionIdRef.current) {
        startChatSession();
      }
      trackEvent('chat_message_sent', {
        message,
        messageLength: message.length,
      }, chatSessionIdRef.current ?? undefined);
    }

    try {
      const reply = await requestAdvisorReply({
        message,
        quote,
        hasSharedLocation,
        selectedLocation,
        customLocation,
      });
      setAiMessage(reply);
      if (chatSessionIdRef.current) {
        trackEvent('chat_ai_response', {
          message: reply,
          responseLength: reply.length,
        }, chatSessionIdRef.current);
      }
    } catch (error) {
      const nextError = error instanceof Error ? error : new Error(String(error));
      setChatError(nextError);
      setAiMessage('I ran into a problem generating guidance just now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        userMessage,
        setUserMessage,
        showUserMessage,
        setShowUserMessage,
        aiMessage,
        setAiMessage,
        selectedLocation,
        setSelectedLocation,
        customLocation,
        setCustomLocation,
        hasSharedLocation,
        setHasSharedLocation,
        isLoading,
        setIsLoading,
        chatError,
        sendMessage,
        editModeActive,
        setEditModeActive,
        editorPosition,
        setEditorPosition,
        chatSessionId,
        startChatSession,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
};
