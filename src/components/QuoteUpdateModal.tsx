import { useState, useRef, useEffect } from 'react';
import { X, Loader2, Bug, CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OptionDiffInfo, OptionDiffStatus } from '@/lib/optionDiff';
import { LocalizedText } from '@/types/quote';
import { ProductData } from '@/types/product';

export interface ChangeSummaryItem {
  label: string;
  status: OptionDiffStatus;
}

interface QuoteUpdateModalProps {
  isOpen: boolean;
  diffMap: Map<string, OptionDiffInfo>;
  /** Original selected options from the quote (for looking up names of original/removed items) */
  originalOptions: Array<{ sku: string; name?: LocalizedText }>;
  productData: ProductData;
  loading?: boolean;
  sent?: boolean;
  error?: string | null;
  onSubmit: (comment: string, emailOverride?: string) => void;
  onClose: () => void;
}

const getText = (text: LocalizedText | undefined): string =>
  text?.en || '';

const DiffBadge = ({ status }: { status: OptionDiffStatus }) => {
  const label = status === 'new' ? 'NEW' : status === 'changed' ? 'CHANGED' : 'REMOVED';
  return (
    <span className="inline-block bg-brandHighlight-300 text-brandHighlight-900 text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-sm shrink-0">
      {label}
    </span>
  );
};

/** Build a display-friendly list of changes from the diff map */
export function buildChangeSummary(
  diffMap: Map<string, OptionDiffInfo>,
  originalOptions: Array<{ sku: string; name?: LocalizedText }>,
  productData: ProductData,
): ChangeSummaryItem[] {
  const items: ChangeSummaryItem[] = [];
  const originalNameMap = new Map(
    originalOptions.map((o) => [o.sku, getText(o.name)])
  );

  for (const [sku, info] of diffMap) {
    if (info.status === 'changed') {
      const oldName = originalNameMap.get(sku) || sku;
      const newName = info.replacedName || sku;
      items.push({
        label: `${newName} (${oldName})`,
        status: 'changed',
      });
    } else if (info.status === 'removed') {
      const name = originalNameMap.get(sku) || sku;
      items.push({ label: name, status: 'removed' });
    } else if (info.status === 'new') {
      const option = productData.options[sku];
      const name = option ? getText(option.name) : sku;
      items.push({ label: name, status: 'new' });
    }
  }

  return items;
}

export const QuoteUpdateModal = ({
  isOpen,
  diffMap,
  originalOptions,
  productData,
  loading = false,
  sent = false,
  error = null,
  onSubmit,
  onClose,
}: QuoteUpdateModalProps) => {
  const [comment, setComment] = useState('');
  const [debugEmail, setDebugEmail] = useState('studio@aurixmotors.com');
  const backdropRef = useRef<HTMLDivElement>(null);

  const isDebug = new URLSearchParams(window.location.search).has('debug');

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setComment('');
      setDebugEmail('');
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, loading]);

  if (!isOpen) return null;

  const changes = buildChangeSummary(diffMap, originalOptions, productData);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose();
  };

  const handleSubmit = () => {
    onSubmit(comment, isDebug && debugEmail ? debugEmail : undefined);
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
            {/* Success view */}
            <div className="px-6 pt-8 pb-2 flex flex-col items-center text-center">
              <CircleCheck className="h-10 w-10 text-green-500 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Offer Refresh Requested</h2>
              <p className="text-sm text-gray-500">
                Your build changes have been saved. The Aurix studio team can now review the updated configuration with you.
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
                Build Changes ({changes.length})
              </h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Changes list */}
            <div className="px-6 overflow-y-auto min-h-0 flex-shrink">
              <div className="space-y-2">
                {changes.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 bg-brandHighlight-100 px-3.5 py-2.5">
                    <span className={`text-sm truncate ${item.status === 'removed' ? 'line-through text-gray-400' : ''}`}>
                      {item.label}
                    </span>
                    <DiffBadge status={item.status} />
                  </div>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="px-6 pt-5 flex-shrink-0">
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

            {/* Debug: email override */}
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
                {loading ? 'Sending...' : 'Request Offer Refresh'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
