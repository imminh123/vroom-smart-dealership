import { useState } from "react";
import { X } from "lucide-react";

interface ConversationEditorProps {
  position: { top: number; left: number; width: number };
  onClose: () => void;
}

export const ConversationEditor = ({ position, onClose }: ConversationEditorProps) => {
  const [editSuggestion, setEditSuggestion] = useState("");

  // Position to the right of the element with slight vertical offset
  const editorLeft = position.left + position.width + 16; // 16px gap
  const editorTop = position.top - 8; // slight upward offset

  return (
    <div
      className="fixed"
      style={{
        top: `${editorTop}px`,
        left: `${editorLeft}px`,
        zIndex: 9999,
      }}
    >
      {/* Dark overlay card */}
      <div
        className="rounded-lg backdrop-blur-sm border border-gray-700"
        style={{
          background: "rgba(30, 30, 30, 0.95)",
          width: "320px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(0, 0, 0, 0.1)",
        }}
      >
        {/* Header with close button only */}
        <div className="flex items-center justify-end px-3 py-2">
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded hover:bg-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 pb-4 space-y-3">
          <textarea
            value={editSuggestion}
            onChange={(e) => setEditSuggestion(e.target.value)}
            placeholder="Describe how to modify this AI response..."
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={3}
            autoFocus
          />

          <button
            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
          >
            Recreate
          </button>
        </div>
      </div>
    </div>
  );
};
