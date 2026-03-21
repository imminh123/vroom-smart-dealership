import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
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
  priceBand: string;
  thesis: string;
  strengths: string[];
  compare: RecommendationComparison;
};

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
  pendingPrompt: ChatPrompt;
  onSendMessage: (message: string) => void;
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

function buildBootstrapPrompt(personaSummary: string, currentStage: NarrowingStageContext, isComparisonMode: boolean) {
  if (isComparisonMode) {
    return `${BOOTSTRAP_PROMPT_PREFIX} The buyer profile is ${personaSummary} Open the conversation proactively, explain that three finalists are ready to compare, and invite the shopper to ask about tradeoffs or pick a direction.`;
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
  pendingPrompt,
  onSendMessage,
}: RecommendationsConciergeChatProps) {
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bootstrappedRef = useRef(false);
  const lastPromptIdRef = useRef<string | null>(null);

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
        },
      }),
    [currentStage, isComparisonMode, personaSummary, selections, visibleRecommendations],
  );

  const { messages, sendMessage, status, error } = useChat({
    transport,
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
          <p className="text-xs text-slate-500">I’ll ask a few quick questions to narrow the shortlist.</p>
        </div>
      </div>

      <div ref={scrollContainerRef} className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 px-4 py-4">
        {visibleMessages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm leading-6 text-slate-600">
            I’m lining up the best fit for {personaSummary}. Ask about tradeoffs, budget fit, or what separates each finalist.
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
            placeholder="Tell me what matters most and I’ll narrow the list..."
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
