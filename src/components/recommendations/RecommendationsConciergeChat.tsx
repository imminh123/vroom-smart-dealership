import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from 'ai';
import { MessageSquare, SendHorizontal } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

import { Button } from '@/components/ui/button';

const BOOTSTRAP_PROMPT_PREFIX = 'Vroom recommendation bootstrap:';

type RecommendationComparison = {
  budgetFit: string;
  range: string;
  charging: string;
  cityDriving: string;
  highwayComfort: string;
  cabinFlexibility: string;
  ownershipPath: string;
};

type RecommendationSummary = {
  id: string;
  name: string;
  trim: string;
  bodyStyle: string;
  vehicleType: 'suv' | 'sedan' | 'crossover';
  size: 'compact' | 'mid-size' | 'large';
  powertrain: 'ice' | 'ev' | 'phev';
  fuelType: 'petrol' | 'electric' | 'hybrid';
  priceBand: string;
  thesis: string;
  strengths: string[];
  compare: RecommendationComparison;
};

type RecommendationFilters = {
  vehicleTypes?: RecommendationSummary['vehicleType'][];
  sizes?: RecommendationSummary['size'][];
  powertrains?: RecommendationSummary['powertrain'][];
  fuelTypes?: RecommendationSummary['fuelType'][];
  reason?: string;
} | null;

type SelectionRecord = {
  stageTitle: string;
  label: string;
};

type NarrowingStageContext = {
  title: string;
  prompt: string;
  helper: string;
  options: Array<{
    label: string;
    hint: string;
  }>;
} | null;

type ChatPrompt = {
  id: string;
  text: string;
} | null;

interface RecommendationsConciergeChatProps {
  personaSummary: string;
  currentStage: NarrowingStageContext;
  isComparisonMode: boolean;
  visibleRecommendations: RecommendationSummary[];
  selections: SelectionRecord[];
  activeFilters: RecommendationFilters;
  pendingPrompt: ChatPrompt;
  onSendMessage: (message: string) => void;
  onApplyFilters: (filters: RecommendationFilters) => void;
}

interface RecommendationToolPart {
  type: 'tool-filter_recommendations';
  toolCallId: string;
  state: 'input-streaming' | 'input-available' | 'output-available' | 'output-error' | 'output-denied';
  input?: {
    clearExisting?: boolean;
    vehicleTypes?: RecommendationSummary['vehicleType'][];
    sizes?: RecommendationSummary['size'][];
    powertrains?: RecommendationSummary['powertrain'][];
    fuelTypes?: RecommendationSummary['fuelType'][];
    reason?: string;
  };
}

function MarkdownMessage({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        p: ({ children: content }) => <p className="mb-2 last:mb-0 leading-6">{content}</p>,
        ul: ({ children: content }) => <ul className="my-3 space-y-2 pl-0">{content}</ul>,
        ol: ({ children: content }) => <ol className="my-3 space-y-2 pl-0">{content}</ol>,
        li: ({ children: content }) => (
          <li className="flex gap-2 leading-6 text-slate-700">
            <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" />
            <span className="min-w-0 flex-1">{content}</span>
          </li>
        ),
        strong: ({ children: content }) => <strong className="font-semibold text-slate-950">{content}</strong>,
        em: ({ children: content }) => <em className="font-medium text-amber-700 not-italic">{content}</em>,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

function getMessageText(message: { parts: Array<{ type: string; text?: string }> }) {
  return message.parts
    .flatMap((part) => ('text' in part && typeof part.text === 'string' ? [part.text] : []))
    .join('\n')
    .trim();
}

function formatFilterValue(value: string) {
  return value.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

function buildFilterBadges(filters: RecommendationFilters) {
  if (!filters) return [];

  return [
    ...(filters.vehicleTypes || []).map((value) => `Type: ${formatFilterValue(value)}`),
    ...(filters.sizes || []).map((value) => `Size: ${formatFilterValue(value)}`),
    ...(filters.powertrains || []).map((value) => `Powertrain: ${formatFilterValue(value)}`),
    ...(filters.fuelTypes || []).map((value) => `Fuel: ${formatFilterValue(value)}`),
  ];
}

function buildBootstrapPrompt(personaSummary: string, currentStage: NarrowingStageContext, isComparisonMode: boolean) {
  if (isComparisonMode) {
    return `${BOOTSTRAP_PROMPT_PREFIX} The buyer profile is ${personaSummary} Open the conversation proactively, explain that the shortlist is now ready for a decision, and invite the shopper to compare tradeoffs or choose a car to continue.`;
  }

  const currentPrompt = currentStage?.prompt || 'Ask one short question to narrow the shortlist.';
  return `${BOOTSTRAP_PROMPT_PREFIX} The buyer profile is ${personaSummary} Open the conversation proactively, mention that four strong matches are already lined up, and ask the next narrowing question: ${currentPrompt}`;
}

export function RecommendationsConciergeChat({
  personaSummary,
  currentStage,
  isComparisonMode,
  visibleRecommendations,
  selections,
  activeFilters,
  pendingPrompt,
  onSendMessage,
  onApplyFilters,
}: RecommendationsConciergeChatProps) {
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bootstrappedRef = useRef(false);
  const lastPromptIdRef = useRef<string | null>(null);
  const appliedToolCallsRef = useRef(new Set<string>());
  const activeFiltersRef = useRef<RecommendationFilters>(activeFilters);

  useEffect(() => {
    activeFiltersRef.current = activeFilters;
  }, [activeFilters]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/recommendations-chat',
        body: {
          personaSummary,
          currentStage,
          isComparisonMode,
          visibleRecommendations,
          selections,
          activeFilters,
        },
      }),
    [activeFilters, currentStage, isComparisonMode, personaSummary, selections, visibleRecommendations],
  );

  const { messages, sendMessage, addToolOutput, status, error } = useChat({
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
  });

  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, [messages, status]);

  useEffect(() => {
    if (bootstrappedRef.current || isBusy || messages.length > 0) return;

    bootstrappedRef.current = true;
    void sendMessage({
      text: buildBootstrapPrompt(personaSummary, currentStage, isComparisonMode),
    });
  }, [currentStage, isBusy, isComparisonMode, messages.length, personaSummary, sendMessage]);

  useEffect(() => {
    if (!pendingPrompt || isBusy) return;
    if (lastPromptIdRef.current === pendingPrompt.id) return;

    lastPromptIdRef.current = pendingPrompt.id;
    void sendMessage({ text: pendingPrompt.text });
  }, [isBusy, pendingPrompt, sendMessage]);

  useEffect(() => {
    messages.forEach((message) => {
      message.parts.forEach((part) => {
        if (part.type !== 'tool-filter_recommendations') return;

        const toolPart = part as unknown as RecommendationToolPart;
        if (toolPart.state !== 'input-available') return;
        if (appliedToolCallsRef.current.has(toolPart.toolCallId)) return;

        appliedToolCallsRef.current.add(toolPart.toolCallId);

        const nextFilters: RecommendationFilters = toolPart.input?.clearExisting
          ? {
              vehicleTypes: toolPart.input.vehicleTypes,
              sizes: toolPart.input.sizes,
              powertrains: toolPart.input.powertrains,
              fuelTypes: toolPart.input.fuelTypes,
              reason: toolPart.input.reason,
            }
          : {
              ...(activeFiltersRef.current || {}),
              vehicleTypes: toolPart.input?.vehicleTypes ?? activeFiltersRef.current?.vehicleTypes,
              sizes: toolPart.input?.sizes ?? activeFiltersRef.current?.sizes,
              powertrains: toolPart.input?.powertrains ?? activeFiltersRef.current?.powertrains,
              fuelTypes: toolPart.input?.fuelTypes ?? activeFiltersRef.current?.fuelTypes,
              reason: toolPart.input?.reason ?? activeFiltersRef.current?.reason,
            };

        const hasAnyFilter =
          Boolean(nextFilters?.vehicleTypes?.length) ||
          Boolean(nextFilters?.sizes?.length) ||
          Boolean(nextFilters?.powertrains?.length) ||
          Boolean(nextFilters?.fuelTypes?.length);

        const resolvedFilters = hasAnyFilter ? nextFilters : null;
        onApplyFilters(resolvedFilters);
        activeFiltersRef.current = resolvedFilters;

        addToolOutput({
          tool: 'filter_recommendations',
          toolCallId: toolPart.toolCallId,
          output: {
            status: 'applied',
            filters: resolvedFilters,
          },
        });
      });
    });
  }, [addToolOutput, messages, onApplyFilters]);

  const visibleMessages = messages.filter((message) => {
    if (message.role !== 'user') return true;
    const text = getMessageText(message);
    return !text.startsWith(BOOTSTRAP_PROMPT_PREFIX);
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextMessage = input.trim();
    if (!nextMessage || isBusy) return;

    setInput('');
    onSendMessage(nextMessage);
  };

  return (
    <div className="flex min-h-[420px] max-h-[calc(100vh-4rem)] flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
          <MessageSquare className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-900">Vroom Concierge</p>
          <p className="text-xs text-slate-500">
            {isComparisonMode ? 'I can help you compare the final options and choose a car.' : 'I’ll ask a few quick questions to narrow the shortlist.'}
          </p>
        </div>
      </div>

      <div ref={scrollContainerRef} className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 px-4 py-4">
        {visibleMessages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm leading-6 text-slate-600">
            {isComparisonMode
              ? `I’m here to help you choose the best fit for ${personaSummary}. Ask about tradeoffs, budget fit, or which remaining option suits you best.`
              : `I’m lining up the best fit for ${personaSummary}. Ask about tradeoffs, budget fit, or what separates each finalist.`}
          </div>
        ) : null}

        {visibleMessages.map((message) => (
          <div key={message.id} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div
              className={
                message.role === 'user'
                  ? 'max-w-[88%] rounded-[1.5rem] rounded-br-md bg-slate-900 px-4 py-3 text-sm text-white'
                  : 'max-w-[92%] space-y-3 rounded-[1.5rem] rounded-bl-md bg-white px-4 py-3 text-sm text-slate-800 shadow-sm ring-1 ring-slate-200'
              }
            >
              {message.parts.map((part, index) =>
                part.type === 'text' ? (
                  <div key={`${message.id}-text-${index}`} className="max-w-none text-sm">
                    <MarkdownMessage>{part.text}</MarkdownMessage>
                  </div>
                ) : part.type === 'tool-filter_recommendations' ? (
                  <div
                    key={`${message.id}-tool-${index}`}
                    className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-800">Shortlist updated</p>
                    {(() => {
                      const toolPart = part as unknown as RecommendationToolPart;
                      const badges = buildFilterBadges({
                        vehicleTypes: toolPart.input?.vehicleTypes,
                        sizes: toolPart.input?.sizes,
                        powertrains: toolPart.input?.powertrains,
                        fuelTypes: toolPart.input?.fuelTypes,
                        reason: toolPart.input?.reason,
                      });

                      return (
                        <>
                          {toolPart.input?.reason ? (
                            <p className="mt-2 text-sm leading-6 text-slate-700">{toolPart.input.reason}</p>
                          ) : null}
                          {badges.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {badges.map((badge) => (
                                <span
                                  key={badge}
                                  className="rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-medium text-sky-900"
                                >
                                  {badge}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-2 text-sm leading-6 text-slate-700">Showing the broader recommendation slate again.</p>
                          )}
                        </>
                      );
                    })()}
                  </div>
                ) : null,
              )}
            </div>
          </div>
        ))}

        {isBusy ? (
          <div className="flex justify-start">
            <div className="rounded-full bg-white px-4 py-2 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
              Thinking...
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error.message}
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-4">
        <div className="flex items-end gap-3 rounded-[1.25rem] border border-slate-200 bg-slate-50 px-3 py-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                if (!isBusy && input.trim()) {
                  handleSubmit(event as unknown as FormEvent<HTMLFormElement>);
                }
              }
            }}
            placeholder={
              isComparisonMode
                ? 'Ask what separates these options or tell me which one you like...'
                : 'Tell me what matters most and I’ll narrow the list...'
            }
            rows={1}
            disabled={isBusy}
            className="max-h-40 min-h-[44px] flex-1 resize-y border-0 bg-transparent py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
          />
          <Button
            type="submit"
            disabled={isBusy || !input.trim()}
            className="h-11 rounded-full bg-amber-400 px-4 text-slate-950 hover:bg-amber-300"
          >
            <SendHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
