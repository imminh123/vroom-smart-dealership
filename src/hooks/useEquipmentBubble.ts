import { useState, useCallback } from 'react';
import { trackEvent } from '@/lib/analytics';

interface EquipmentBubbleState {
  isOpen: boolean;
  itemName: string;
  itemSku: string | null;
  anchorTop: number;
  chatSessionId: string | null;
}

const initialState: EquipmentBubbleState = {
  isOpen: false,
  itemName: '',
  itemSku: null,
  anchorTop: 0,
  chatSessionId: null,
};

export const useEquipmentBubble = () => {
  const [state, setState] = useState<EquipmentBubbleState>(initialState);

  const openBubble = useCallback((name: string, sku: string | null, top: number) => {
    const chatSessionId = crypto.randomUUID();

    trackEvent('chat_bubble_opened', {
      itemName: name,
      sku,
    }, chatSessionId);

    setState({
      isOpen: true,
      itemName: name,
      itemSku: sku,
      anchorTop: top,
      chatSessionId,
    });
  }, []);

  const closeBubble = useCallback(() => {
    setState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return {
    isOpen: state.isOpen,
    itemName: state.itemName,
    itemSku: state.itemSku,
    anchorTop: state.anchorTop,
    chatSessionId: state.chatSessionId,
    openBubble,
    closeBubble,
  };
};
