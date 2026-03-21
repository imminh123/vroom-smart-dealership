import { useState, useRef, useEffect } from 'react';
import { X, Loader2, Bug, CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QuoteConfirmModalProps {
  isOpen: boolean;
  productName: string;
  loading?: boolean;
  sent?: boolean;
  error?: string | null;
  onSubmit: (payload: {
    comment: string;
    wantsTestDrive: boolean;
    preferredTestDriveTime?: string;
    emailOverride?: string;
  }) => void;
  onClose: () => void;
}

export const QuoteConfirmModal = ({
  isOpen,
  productName,
  loading = false,
  sent = false,
  error = null,
  onSubmit,
  onClose,
}: QuoteConfirmModalProps) => {
  const [comment, setComment] = useState('');
  const [debugEmail, setDebugEmail] = useState('studio@aurixmotors.com');
  const [wantsTestDrive, setWantsTestDrive] = useState(false);
  const [preferredTestDriveTime, setPreferredTestDriveTime] = useState('');
  const backdropRef = useRef<HTMLDivElement>(null);

  const isDebug = new URLSearchParams(window.location.search).has('debug');

  useEffect(() => {
    if (isOpen) {
      setComment('');
      setDebugEmail('');
      setWantsTestDrive(false);
      setPreferredTestDriveTime('');
    }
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
    if (e.target === backdropRef.current) onClose();
  };

  const handleSubmit = () => {
    onSubmit({
      comment,
      wantsTestDrive,
      preferredTestDriveTime: wantsTestDrive && preferredTestDriveTime ? preferredTestDriveTime : undefined,
      emailOverride: isDebug && debugEmail ? debugEmail : undefined,
    });
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
    >
      <div className="bg-white shadow-xl w-full max-w-xl mx-4">
        {sent ? (
          <>
            <div className="px-6 pt-8 pb-2 flex flex-col items-center text-center">
              <CircleCheck className="h-10 w-10 text-green-500 mb-4" />
              <h2 className="text-xl font-semibold mb-2">You’re All Set</h2>
              <p className="text-sm text-gray-500">
                Congratulations on moving forward with your {productName}. Please wait for the dealership team to get back to you with the next steps.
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
            <div className="flex items-center justify-between px-6 pt-5 pb-4">
              <h2 className="text-xl font-semibold">Confirm Quote</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6">
              <p className="text-sm text-gray-600">
                You are about to move forward with the <span className="font-medium text-gray-900">{productName}</span>. The dealership team will be notified and can follow up with you directly.
              </p>
            </div>

            <div className="px-6 pt-5">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Comment (optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Any notes you want the Aurix studio to know"
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-brandSecondary focus:border-brandSecondary resize-none"
              />
            </div>

            <div className="px-6 pt-4 space-y-3">
              <label className="flex items-start gap-3 rounded-md border border-gray-200 px-3 py-3">
                <input
                  type="checkbox"
                  checked={wantsTestDrive}
                  onChange={(e) => {
                    setWantsTestDrive(e.target.checked);
                    if (!e.target.checked) {
                      setPreferredTestDriveTime('');
                    }
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brandSecondary focus:ring-brandSecondary"
                />
                <span>
                  <span className="block text-sm font-medium text-gray-900">I’d like to schedule a test drive</span>
                  <span className="block text-sm text-gray-500">Share a preferred time and the dealership can confirm availability.</span>
                </span>
              </label>

              {wantsTestDrive && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Preferred test drive time
                  </label>
                  <input
                    type="datetime-local"
                    value={preferredTestDriveTime}
                    onChange={(e) => setPreferredTestDriveTime(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brandSecondary focus:border-brandSecondary"
                  />
                </div>
              )}
            </div>

            {isDebug && (
              <div className="mx-6 mt-4 p-3 border border-dashed border-orange-300 bg-orange-50 rounded-md">
                <div className="flex items-center gap-1.5 mb-2">
                  <Bug className="h-3.5 w-3.5 text-orange-600" />
                  <span className="text-xs font-semibold text-orange-700 uppercase tracking-wide">Debug Mode</span>
                </div>
                <label className="block text-xs text-orange-800 mb-1">
                  Send to this email instead of the studio
                </label>
                <input
                  type="email"
                  value={debugEmail}
                  onChange={(e) => setDebugEmail(e.target.value)}
                  placeholder="your-email@example.com"
                  className="w-full border border-orange-300 rounded px-2.5 py-1.5 text-sm placeholder:text-orange-300 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 bg-white"
                />
              </div>
            )}

            {error && (
              <div className="mx-6 mt-4 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 px-6 pt-4 pb-5">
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
                disabled={loading || (wantsTestDrive && !preferredTestDriveTime)}
                className="h-10 px-5 bg-brandSecondary hover:bg-brandSecondary/90 text-white text-sm font-medium"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Sending...' : 'Move Forward'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
