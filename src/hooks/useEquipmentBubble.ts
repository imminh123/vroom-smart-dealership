import { useState, useEffect, useCallback } from 'react';
import { useChatContext } from '@/contexts/ChatContext';
import { getEquipmentMessage } from '@/data/equipmentMessages';
import { trackEvent } from '@/lib/analytics';

interface EquipmentBubbleState {
  isOpen: boolean;
  itemName: string;
  itemSku: string | null;
  anchorTop: number;
  message: string;
  isWaitingForLlm: boolean;
}

const initialState: EquipmentBubbleState = {
  isOpen: false,
  itemName: '',
  itemSku: null,
  anchorTop: 0,
  message: '',
  isWaitingForLlm: false,
};

export const useEquipmentBubble = () => {
  const { aiMessage, isLoading, sendMessage, startChatSession } = useChatContext();
  const [state, setState] = useState<EquipmentBubbleState>(initialState);

  const openBubble = useCallback((name: string, sku: string | null, top: number) => {
    const prebuiltMessage = getEquipmentMessage(sku, name);
    const chatSessionId = startChatSession();

    trackEvent('chat_bubble_opened', {
      itemName: name,
      sku,
      prebuiltMessage,
    }, chatSessionId);

    setState({
      isOpen: true,
      itemName: name,
      itemSku: sku,
      anchorTop: top,
      message: prebuiltMessage,
      isWaitingForLlm: false,
    });
  }, [startChatSession]);

  const closeBubble = useCallback(() => {
    setState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const sendFollowUp = useCallback((text: string) => {
    const ctx = state.itemName
      ? `[The customer is asking about the equipment item "${state.itemName}"${state.itemSku ? ` (SKU: ${state.itemSku})` : ''}. Here is what we already told them: "${state.message}"]\n\n${text}`
      : text;
    sendMessage(ctx, false, true);
    setState((prev) => ({ ...prev, isWaitingForLlm: true }));
  }, [sendMessage, state.itemName, state.itemSku, state.message]);

  // Capture LLM response when it arrives
  useEffect(() => {
    if (state.isWaitingForLlm && !isLoading) {
      setState((prev) => ({
        ...prev,
        message: aiMessage,
        isWaitingForLlm: false,
      }));
    }
  }, [aiMessage, isLoading, state.isWaitingForLlm]);

  return {
    isOpen: state.isOpen,
    itemName: state.itemName,
    itemSku: state.itemSku,
    anchorTop: state.anchorTop,
    message: state.message,
    isLoading: state.isWaitingForLlm && isLoading,
    openBubble,
    closeBubble,
    sendFollowUp,
  };
};
