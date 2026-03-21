import { useLocation, useNavigate } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";
import { ChatInterface } from "@/components/ChatInterface";
import { DashboardHero } from "@/components/DashboardHero";
import { MobileBanner } from "@/components/MobileBanner";
import { QuoteSummary } from "@/components/QuoteSummary";
import { AppShell } from "@/components/layout/AppShell";
import { useQuoteContext } from "@/contexts/QuoteContext";

export const Dashboard = () => {
  const { quote } = useQuoteContext();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      {/* Mobile-only view */}
      <div className="md:hidden min-h-screen bg-background-page font-sans">
        <header className="sticky top-0 z-50 w-full backdrop-blur">
          <div className="flex h-16 items-center px-6">
            <BrandMark />
          </div>
        </header>
        <div className="px-4 pb-6 space-y-3">
          <MobileBanner />
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <QuoteSummary quote={quote} showActions={false} />
          </div>
          <div className="rounded-lg p-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}>
            <ChatInterface />
          </div>
        </div>
      </div>

      {/* Desktop view */}
      <div className="hidden md:block">
        <AppShell
          sidebar={
            <>
              <div className="rounded-lg p-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.5)' }}>
                <ChatInterface />
              </div>
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <QuoteSummary
                  quote={quote}
                  showActions={true}
                  onViewQuote={() => navigate(`/quote${location.search}`)}
                />
              </div>
            </>
          }
        >
          <DashboardHero quote={quote} />
        </AppShell>
      </div>
    </>
  );
};
