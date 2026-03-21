import { createContext, useContext, ReactNode } from "react";
import { Quote } from "@/types/quote";
import { useQuote } from "@/hooks/useQuote";

interface QuoteContextType {
  quote: Quote | null;
  activeModelName: string | null;
  loading: boolean;
  error: string | null;
}

const QuoteContext = createContext<QuoteContextType | undefined>(undefined);

export const QuoteProvider = ({ children }: { children: ReactNode }) => {
  const quoteData = useQuote();

  return (
    <QuoteContext.Provider value={quoteData}>
      {children}
    </QuoteContext.Provider>
  );
};

export const useQuoteContext = () => {
  const context = useContext(QuoteContext);
  if (context === undefined) {
    throw new Error("useQuoteContext must be used within a QuoteProvider");
  }
  return context;
};
