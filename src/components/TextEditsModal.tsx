import { useState, useRef, useEffect } from 'react';
import { X, Loader2, CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TextEdit } from '@/contexts/TextEditContext';

interface TextEditsModalProps {
  isOpen: boolean;
  edits: TextEdit[];
  loading?: boolean;
  sent?: boolean;
  error?: string | null;
  onSubmit: (recipientEmail: string) => void;
  onClose: () => void;
}

export const TextEditsModal = ({
  isOpen,
  edits,
  loading = false,
  sent = false,
  error = null,
  onSubmit,
  onClose,
}: TextEditsModalProps) => {
  const [email, setEmail] = useState('');
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) setEmail('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, loading]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current && !loading) onClose();
  };

  const handleSubmit = () => {
    onSubmit(email || 'studio@aurixmotors.com');
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
    >
      <div className="bg-white shadow-xl w-full max-w-xl mx-4 max-h-[90vh] flex flex-col">
        {sent ? (
          <>
            <div className="px-6 pt-8 pb-2 flex flex-col items-center text-center">
              <CircleCheck className="h-10 w-10 text-green-500 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Text Edits Sent</h2>
              <p className="text-sm text-gray-500">
                Your text edits have been sent for processing.
              </p>
            </div>
            <div className="flex justify-center px-6 pt-4 pb-6">
              <Button
                onClick={onClose}
                className="h-10 px-8 bg-brandSecondary hover:bg-brandSecondary/90 text-white text-sm font-medium"
              >
                Ok
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4">
              <h2 className="text-xl font-semibold">
                Text Changes ({edits.length})
              </h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Edits list */}
            <div className="px-6 space-y-2 overflow-y-auto flex-shrink min-h-0">
              {edits.map((edit, i) => (
                <div key={i} className="bg-gray-50 px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-medium truncate">{edit.itemName}</span>
                    {edit.sku && (
                      <span className="text-[11px] text-gray-400 shrink-0">{edit.sku}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 line-through line-clamp-2">{edit.originalText}</p>
                  <p className="text-xs text-green-700 line-clamp-2 mt-0.5">{edit.newText}</p>
                </div>
              ))}
            </div>

            {/* Recipient email */}
            <div className="px-6 pt-5 flex-shrink-0">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Recipient email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="studio@aurixmotors.com"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-brandSecondary focus:border-brandSecondary"
              />
            </div>

            {/* Error bar */}
            {error && (
              <div className="mx-6 mt-4 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 px-6 pt-4 pb-5 flex-shrink-0">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="h-10 px-5 border-gray-300 text-sm font-medium"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="h-10 px-5 bg-brandSecondary hover:bg-brandSecondary/90 text-white text-sm font-medium"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Sending...' : 'Send Text Changes'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
