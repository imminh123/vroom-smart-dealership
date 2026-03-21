import { useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { Bot, CarFront, Gauge, SendHorizontal, Wallet, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type ToolArgs = Record<string, unknown>;
type ToolResult = Record<string, unknown>;
type ChatMessage = UIMessage;
type ToolPart = Extract<ChatMessage['parts'][number], { type: `tool-${string}` }>;

const STARTER_PROMPTS = [
  'Which Aurix model is best for a family of four?',
  'Estimate the Horizon payment with $8,000 down over 60 months at 4.9% APR.',
  'I live in an apartment. What charging setup makes sense?',
];

function formatLabel(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/^\w/, (char) => char.toUpperCase());
}

function renderPrimitive(value: unknown) {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'number') {
    return value.toLocaleString('en-US');
  }

  return String(value);
}

function ToolCallCard({
  toolName,
  state,
  args,
  result,
}: {
  toolName: string;
  state: string;
  args?: ToolArgs;
  result?: ToolResult;
}) {
  const icon = useMemo(() => {
    if (toolName === 'lookup_vehicle') return <CarFront className="h-4 w-4" />;
    if (toolName === 'estimate_monthly_payment') return <Wallet className="h-4 w-4" />;
    return <Zap className="h-4 w-4" />;
  }, [toolName]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50/90 p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-700">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm">
          {icon}
        </span>
        <div>
          <p>{formatLabel(toolName)}</p>
          <p className="text-xs font-normal text-slate-500">
            {state === 'result' ? 'Tool completed' : 'Tool running'}
          </p>
        </div>
      </div>

      {args && Object.keys(args).length > 0 && (
        <div className="mb-3 grid gap-2 rounded-2xl bg-white/90 p-3 text-xs text-slate-600">
          {Object.entries(args).map(([key, value]) => (
            <div key={key} className="flex items-start justify-between gap-4">
              <span className="font-medium text-slate-500">{formatLabel(key)}</span>
              <span className="text-right text-slate-700">{renderPrimitive(value)}</span>
            </div>
          ))}
        </div>
      )}

      {state === 'result' && result && Object.keys(result).length > 0 && (
        <div className="grid gap-2 rounded-2xl bg-white p-3 text-sm text-slate-700">
          {Object.entries(result).map(([key, value]) => (
            <div key={key} className="flex items-start justify-between gap-4">
              <span className="font-medium text-slate-500">{formatLabel(key)}</span>
              <span className="text-right">{renderPrimitive(value)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AurixConciergeChat() {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');
  const transport = useMemo(() => new DefaultChatTransport({ api: '/api/concierge-chat' }), []);
  const {
    messages,
    sendMessage,
    status,
    error,
  } = useChat({
    transport,
  });

  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = input.trim();
    if (!text || isBusy) return;

    setInput('');
    await sendMessage({ text });
  };

  return (
    <Card className="overflow-hidden rounded-[2rem] border-0 bg-white/85 shadow-[0_32px_80px_rgba(15,23,42,0.16)] backdrop-blur">
      <CardHeader className="border-b border-slate-200/80 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.35),_transparent_35%),linear-gradient(135deg,_#0f172a,_#1e293b_60%,_#334155)] pb-8 text-white">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/15">
            <Bot className="h-6 w-6" />
          </span>
          <div>
            <CardTitle className="text-3xl font-semibold tracking-tight">Aurix Concierge</CardTitle>
            <CardDescription className="mt-1 text-slate-200">
              Standalone AI SDK chat with live tool calls for models, finance, and charging advice.
            </CardDescription>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Model lookup</p>
            <p className="mt-2 text-sm text-slate-100">Gets curated specs and positioning for the Aurix lineup.</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Finance math</p>
            <p className="mt-2 text-sm text-slate-100">Calculates simple monthly payments from tool inputs.</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Charging advice</p>
            <p className="mt-2 text-sm text-slate-100">Recommends a charging setup for common ownership patterns.</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="grid gap-0 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="border-b border-slate-200 bg-slate-50/80 p-6 lg:border-b-0 lg:border-r">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Gauge className="h-4 w-4" />
              Try a prompt
            </div>
            <div className="space-y-3">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setInput(prompt)}
                  className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </aside>

          <div className="flex min-h-[620px] flex-col">
            <div className="flex-1 space-y-5 overflow-y-auto bg-[linear-gradient(180deg,_#fff,_#f8fafc)] px-6 py-6">
              {messages.length === 0 ? (
                <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white/80 p-8 text-slate-600 shadow-sm">
                  <p className="text-lg font-medium text-slate-900">Ask about the Aurix lineup.</p>
                  <p className="mt-2 text-sm leading-6">
                    This chat is fully isolated from the existing app state. It talks only to
                    <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs">/api/concierge-chat</code>
                    and uses AI SDK tool calls for structured answers.
                  </p>
                </div>
              ) : null}

              {messages.map((message) => (
                <div key={message.id} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <div
                    className={
                      message.role === 'user'
                        ? 'max-w-[85%] rounded-[1.75rem] rounded-br-md bg-slate-900 px-5 py-4 text-sm text-white shadow-lg'
                        : 'max-w-[90%] space-y-3 rounded-[1.75rem] rounded-bl-md bg-white px-5 py-4 text-sm text-slate-800 shadow-sm ring-1 ring-slate-200'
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

                      if (part.type.startsWith('tool-')) {
                        const toolPart = part as ToolPart;

                        return (
                          <ToolCallCard
                            key={toolPart.toolCallId}
                            toolName={toolPart.type.replace('tool-', '')}
                            state={toolPart.state}
                            args={toolPart.input as ToolArgs | undefined}
                            result={
                              toolPart.state === 'output-available'
                                ? (toolPart.output as ToolResult | undefined)
                                : undefined
                            }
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
                  <div className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-500 shadow-sm">
                    Aurix Concierge is thinking...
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

            <form
              onSubmit={handleSubmit}
              className="border-t border-slate-200 bg-white p-4"
            >
              <div className="flex items-end gap-3 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-3 shadow-inner">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about vehicles, monthly payments, or charging plans..."
                  rows={1}
                  disabled={isBusy}
                  className="max-h-40 min-h-[52px] flex-1 resize-y border-0 bg-transparent px-2 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
                />
                <Button
                  type="submit"
                  disabled={isBusy || !input.trim()}
                  className="h-12 rounded-full bg-amber-400 px-5 text-slate-950 hover:bg-amber-300"
                >
                  <SendHorizontal className="h-4 w-4" />
                  Send
                </Button>
              </div>
            </form>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
