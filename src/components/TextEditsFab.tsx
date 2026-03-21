import { useState } from 'react';
import { useTextEdits } from '@/contexts/TextEditContext';
import { TextEditsModal } from '@/components/TextEditsModal';

export const TextEditsFab = () => {
  const { edits, clearEdits } = useTextEdits();
  const [modalOpen, setModalOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDebug = new URLSearchParams(window.location.search).has('debug');

  if (!isDebug || edits.length === 0) return null;

  const handleOpen = () => {
    setSent(false);
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (recipientEmail: string) => {
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/send-text-edits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ edits, recipientEmail }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Failed to send');
      }
      setSent(true);
    } catch (err) {
      console.error('Failed to send text edits:', err);
      setError(err instanceof Error ? err.message : 'Failed to send text edits. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleClose = () => {
    setModalOpen(false);
    if (sent) clearEdits();
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-50 bg-brandSecondary hover:bg-brandSecondary/90 text-white px-5 py-3 shadow-lg text-sm font-medium transition-colors"
      >
        Send Text Changes ({edits.length})
      </button>
      <TextEditsModal
        isOpen={modalOpen}
        edits={edits}
        loading={sending}
        sent={sent}
        error={error}
        onSubmit={handleSubmit}
        onClose={handleClose}
      />
    </>
  );
};
