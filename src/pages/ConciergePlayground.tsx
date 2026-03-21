import { AurixConciergeChat } from '@/components/standalone/AurixConciergeChat';

export function ConciergePlayground() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.18),_transparent_28%),linear-gradient(180deg,_#e2e8f0_0%,_#f8fafc_28%,_#fff_100%)] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <AurixConciergeChat />
      </div>
    </main>
  );
}
