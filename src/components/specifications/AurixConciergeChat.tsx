import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from 'ai';
import { MessageSquare, SendHorizontal } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

import { Button } from '@/components/ui/button';

export interface SpecChatOption {
  type: 'Exterior Paint' | 'Interior Theme' | 'Driver Assistance';
  sku: string;
  name: string;
  description: string;
  price: number;
  selected: boolean;
}

interface AurixConciergeChatProps {
  vehicleName: string;
  availableSpecs: SpecChatOption[];
  onApplySpec: (type: SpecChatOption['type'], sku: string) => void;
}

interface SpecToolPart {
  type: 'tool-set_vehicle_spec';
  toolCallId: string;
  state: 'input-streaming' | 'input-available' | 'output-available' | 'output-error' | 'output-denied';
  input?: { type?: SpecChatOption['type']; sku?: string };
  output?: unknown;
}

function ToolSuggestion({
  part,
  onApply,
  onSkip,
  disabled,
}: {
  part: SpecToolPart;
  onApply: () => void;
  onSkip: () => void;
  disabled: boolean;
}) {
  const input = part.input;

  if (part.state === 'output-available') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
        Recommendation recorded.
      </div>
    );
  }

  if (part.state !== 'input-available') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
        Preparing recommendation...
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">Suggested spec</p>
      <p className="mt-2 text-sm font-medium text-slate-900">{input?.type}</p>
      <p className="mt-1 text-sm text-slate-700">SKU: {input?.sku}</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onApply}
          disabled={disabled}
          className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={onSkip}
          disabled={disabled}
          className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Skip
        </button>
      </div>
    </div>
  );
}

export function AurixConciergeChat({
  vehicleName,
  availableSpecs,
  onApplySpec,
}: AurixConciergeChatProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/spec-chat',
        body: {
          vehicleName,
          availableSpecs,
        },
      }),
    [availableSpecs, vehicleName],
  );

  const {
    messages,
    sendMessage,
    addToolOutput,
    status,
    error,
  } = useChat({
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
  });

  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = input.trim();
    if (!text || isBusy) return;

    setInput('');
    await sendMessage({ text });
  };

  return (
    <div className="flex min-h-[420px] flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
          <MessageSquare className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-900">Aurix Concierge</p>
          <p className="text-xs text-slate-500">Ask for paint, interior, or driver assistance help.</p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 px-4 py-4">
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm leading-6 text-slate-600">
            Ask about the current {vehicleName} setup, or describe the vibe you want and I can suggest a concrete spec change.
          </div>
        ) : null}

        {messages.map((message) => (
          <div key={message.id} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div
              className={
                message.role === 'user'
                  ? 'max-w-[88%] rounded-[1.5rem] rounded-br-md bg-slate-900 px-4 py-3 text-sm text-white'
                  : 'max-w-[92%] space-y-3 rounded-[1.5rem] rounded-bl-md bg-white px-4 py-3 text-sm text-slate-800 shadow-sm ring-1 ring-slate-200'
              }
            >
              {message.parts.map((part, index) => {
                if (part.type === 'text') {
                  return (
                    <div
                      key={`${message.id}-text-${index}`}
                      className="prose prose-sm max-w-none prose-p:my-2 prose-strong:text-current"
                    >
                      <ReactMarkdown>{part.text}</ReactMarkdown>
                    </div>
                  );
                }

                if (part.type === 'tool-set_vehicle_spec') {
                  console.log('Rendering tool part', { part });
                  const toolPart = part as unknown as SpecToolPart;
                  const toolInput = toolPart.input;

                  return (
                    <ToolSuggestion
                      key={toolPart.toolCallId}
                      part={toolPart}
                      disabled={isBusy}
                      onApply={() => {
                        if (!toolInput?.type || !toolInput?.sku) return;
                        onApplySpec(toolInput.type, toolInput.sku);
                        addToolOutput({
                          tool: 'set_vehicle_spec',
                          toolCallId: toolPart.toolCallId,
                          output: {
                            status: 'applied',
                            type: toolInput.type,
                            sku: toolInput.sku,
                          },
                        });
                      }}
                      onSkip={() => {
                        addToolOutput({
                          tool: 'set_vehicle_spec',
                          toolCallId: toolPart.toolCallId,
                          output: {
                            status: 'skipped',
                            type: toolInput?.type,
                            sku: toolInput?.sku,
                          },
                        });
                      }}
                    />
                  );
                }

                return null;
              })}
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

        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-4">
        <div className="flex items-end gap-3 rounded-[1.25rem] border border-slate-200 bg-slate-50 px-3 py-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask for a recommendation or a specific change..."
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
