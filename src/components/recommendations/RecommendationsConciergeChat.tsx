import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, SendHorizontal } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface RecommendationsConciergeChatProps {
  introMessage: string;
  assistantMessage: string;
  onSendMessage: (message: string) => void;
  userMessage?: string;
}

type ChatMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
};

const INITIAL_MESSAGE_ID = 'recommendation-intro';

export function RecommendationsConciergeChat({
  introMessage,
  assistantMessage,
  onSendMessage,
  userMessage,
}: RecommendationsConciergeChatProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastUserMessageRef = useRef<string | undefined>(undefined);
  const lastAssistantMessageRef = useRef<string | undefined>(undefined);

  const assistantThread = useMemo<ChatMessage>(() => ({
    id: assistantMessage,
    role: 'assistant',
    text: assistantMessage,
  }), [assistantMessage]);

  useEffect(() => {
    setMessages((current) => {
      if (current.length > 0) return current;
      return [
        {
          id: INITIAL_MESSAGE_ID,
          role: 'assistant',
          text: introMessage,
        },
        assistantThread,
      ];
    });
  }, [assistantThread, introMessage]);

  useEffect(() => {
    setMessages((current) => {
      const next = current.filter((message) => message.id !== INITIAL_MESSAGE_ID && message.id !== lastAssistantMessageRef.current);
      return current.some((message) => message.id === assistantThread.id)
        ? current.map((message) => (message.id === assistantThread.id ? assistantThread : message))
        : [...next, assistantThread];
    });
    lastAssistantMessageRef.current = assistantThread.id;
  }, [assistantThread]);

  useEffect(() => {
    if (!userMessage || lastUserMessageRef.current === userMessage) return;

    setMessages((current) => [
      ...current.filter((message) => message.role !== 'assistant' || message.id !== assistantThread.id),
      {
        id: `user-${userMessage}-${current.length}`,
        role: 'user',
        text: userMessage,
      },
      assistantThread,
    ]);
    lastUserMessageRef.current = userMessage;
  }, [assistantThread, userMessage]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextMessage = input.trim();
    if (!nextMessage) return;

    setInput('');
    onSendMessage(nextMessage);
  };

  return (
    <div className="flex min-h-[420px] flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
          <MessageSquare className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-900">Aurix Concierge</p>
          <p className="text-xs text-slate-500">I’ll ask a few quick questions to narrow the shortlist.</p>
        </div>
      </div>

      <div ref={scrollContainerRef} className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 px-4 py-4">
        {messages.map((message) => (
          <div key={message.id} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div
              className={
                message.role === 'user'
                  ? 'max-w-[88%] rounded-[1.5rem] rounded-br-md bg-slate-900 px-4 py-3 text-sm leading-6 text-white'
                  : 'max-w-[92%] space-y-3 rounded-[1.5rem] rounded-bl-md bg-white px-4 py-3 text-sm leading-6 text-slate-800 shadow-sm ring-1 ring-slate-200'
              }
            >
              <p>{message.text}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-4">
        <div className="flex items-end gap-3 rounded-[1.25rem] border border-slate-200 bg-slate-50 px-3 py-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Tell me what matters most and I’ll narrow the list..."
            rows={1}
            className="max-h-40 min-h-[44px] flex-1 resize-y border-0 bg-transparent py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
          <Button
            type="submit"
            disabled={!input.trim()}
            className="h-11 rounded-full bg-amber-400 px-4 text-slate-950 hover:bg-amber-300"
          >
            <SendHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
