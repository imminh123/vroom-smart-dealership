import { ReactNode } from "react";
import { FlowHeader } from "@/components/layout/FlowHeader";

interface AppShellProps {
  sidebar?: ReactNode;
  children: ReactNode;
}

export const AppShell = ({ sidebar, children }: AppShellProps) => {
  return (
    <div className="min-h-screen bg-background-page font-sans">
      <FlowHeader />

      {/* 2. Main Content Area (Restricted Width) */}
      <div className="mx-auto w-full max-w-[1440px] px-4 md:px-6 lg:px-8">

        {/* Responsive Grid Layout */}
        {/* Mobile: Flex Column (Stacked) */}
        {/* Desktop: 12-Column Grid */}
        {sidebar ? (
          <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-4 gap-3 min-h-[calc(100vh-4rem)]">
            <aside className="lg:col-span-4 flex flex-col gap-3 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
              {sidebar}
            </aside>
            <main className="lg:col-span-8 min-h-[500px] mb-4 md:mb-6 lg:mb-8">
              {children}
            </main>
          </div>
        ) : (
          <main className="min-h-[calc(100vh-4rem)] mb-4 md:mb-6 lg:mb-8">
            {children}
          </main>
        )}
      </div>
    </div>
  );
};
