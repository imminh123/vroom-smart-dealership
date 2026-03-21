import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, X } from 'lucide-react';
import { useChatContext } from '@/contexts/ChatContext';
import { useTextEdits } from '@/contexts/TextEditContext';

interface AiBubbleProps {
  isVisible: boolean;
  optionName: string;
  sku?: string | null;
  message?: string;
}

export const AiBubble = ({ isVisible, optionName, sku = null, message }: AiBubbleProps) => {
  const { aiMessage, isLoading, sendMessage } = useChatContext();
  const { addEdit } = useTextEdits();
  const [inputValue, setInputValue] = useState('');

  const isDebug = new URLSearchParams(window.location.search).has('debug');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [displayMessage, setDisplayMessage] = useState(aiMessage);

  // Sync display message from aiMessage (which gets set by the parent)
  useEffect(() => {
    setDisplayMessage(aiMessage);
  }, [aiMessage]);

  // Reset edit state when option changes
  useEffect(() => {
    setEditing(false);
    setEditText('');
  }, [optionName]);

  if (!isVisible) return null;

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return;
    const ctx = `[The customer is asking about the option "${optionName}". Here is what we previously told them: "${displayMessage}"]\n\n${inputValue}`;
    sendMessage(ctx, false, true);
    setInputValue('');
  };

  const handleStartEdit = () => {
    // Use the prebuilt message prop as the edit source, falling back to displayMessage
    setEditText(message ?? displayMessage);
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditText('');
  };

  const handleSaveEdit = () => {
    const originalText = message ?? displayMessage;
    if (editText.trim() && editText !== originalText) {
      addEdit(optionName, sku, originalText, editText.trim());
      setDisplayMessage(editText.trim());
    }
    setEditing(false);
    setEditText('');
  };

  const debugDashStyle = { borderStyle: 'dashed', borderWidth: '1.5px' } as React.CSSProperties;

  return (
    <div
      className={`absolute top-4 left-4 w-[280px] max-w-[calc(100%-2rem)] transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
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
              onClick={handleCancelEdit}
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
            <div className={`px-5 pt-5 pb-2 ${editing ? 'text-gray-900' : 'text-white'}`}>
              <span className="text-[15px] font-bold">{optionName}</span>
            </div>

            {/* Body */}
            <div className={`px-5 pb-4 max-h-[200px] overflow-y-auto ${editing ? 'text-gray-900' : 'text-white'}`}>
              {isLoading ? (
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
                  <ReactMarkdown>{displayMessage}</ReactMarkdown>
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
          <div className="bg-[#e2e4e8] px-4 py-3 border-x border-b border-brandSecondary flex items-center gap-2">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything"
              className="flex-1 text-[13px] text-gray-900 bg-transparent outline-none placeholder:text-[#8c95a5]"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              className="text-[#8c95a5] hover:text-brandSecondary transition-colors disabled:opacity-50"
              disabled={isLoading || !inputValue.trim()}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
