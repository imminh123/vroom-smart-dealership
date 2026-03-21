import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";
import { DashboardHero } from "@/components/DashboardHero";
import { MobileBanner } from "@/components/MobileBanner";
import { QuoteSummary } from "@/components/QuoteSummary";
import { AurixConciergeChat, type SpecChatOption } from "@/components/specifications/AurixConciergeChat";
import { AppShell } from "@/components/layout/AppShell";
import { useConfiguration } from "@/contexts/ConfigurationContext";
import { useQuoteContext } from "@/contexts/QuoteContext";
import { LocalizedText } from "@/types/quote";

const getLocalizedText = (text: LocalizedText | undefined, locale: string = 'en'): string => {
  if (!text) return '';
  return text[locale] || text['en'] || '';
};

export const Dashboard = () => {
  const { quote } = useQuoteContext();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    initialSkus,
    selectedSkus,
    productData,
    toggleOption,
    selectInGroup,
  } = useConfiguration();
  const {
    vehicleName,
    availableSpecs,
    offerPreview,
  } = useMemo(() => {
    const emptyPreview = {
      estimatedTotal: quote?.totalPrice ?? 0,
      estimatedTotalFormatted: `${quote?.settingsSnapshot?.currency?.symbol ?? '$'}${(quote?.totalPrice ?? 0).toLocaleString('en-US')}`,
      selectedOptions: [] as Array<{ type: SpecChatOption['type']; name: string; sku: string }>,
    };

    if (!productData) {
      return {
        vehicleName: '',
        availableSpecs: [] as SpecChatOption[],
        offerPreview: emptyPreview,
      };
    }

    const paintOptions = (productData.selectGroups.paint?.optionIds || []).map((sku) => {
      const option = productData.options[sku];
      return {
        type: 'Exterior Paint' as const,
        sku,
        name: getLocalizedText(option?.name),
        description: getLocalizedText(option?.description),
        price: option?.price ?? 0,
        selected: selectedSkus.has(sku),
      };
    });

    const interiorOptions = (productData.selectGroups.interior?.optionIds || []).map((sku) => {
      const option = productData.options[sku];
      return {
        type: 'Interior Theme' as const,
        sku,
        name: getLocalizedText(option?.name),
        description: getLocalizedText(option?.description),
        price: option?.price ?? 0,
        selected: selectedSkus.has(sku),
      };
    });

    const assistanceOptions = productData.categories
      .filter((category) => getLocalizedText(category.name) === 'Driver Assistance')
      .flatMap((category) =>
        category.children
          .filter((child) => child.type === 'option')
          .map((child) => {
            const option = productData.options[child.id];
            return {
              type: 'Driver Assistance' as const,
              sku: child.id,
              name: getLocalizedText(option?.name),
              description: getLocalizedText(option?.description),
              price: option?.price ?? 0,
              selected: selectedSkus.has(child.id),
            };
          }),
      );

    const nextAvailableSpecs = [...paintOptions, ...interiorOptions, ...assistanceOptions];
    const selectedOptions = nextAvailableSpecs
      .filter((option) => option.selected)
      .map((option) => ({
        type: option.type,
        name: option.name,
        sku: option.sku,
      }));

    const initialOptionTotal = Array.from(initialSkus).reduce((sum, sku) => {
      return sum + (productData.options[sku]?.price ?? 0);
    }, 0);

    const selectedOptionTotal = Array.from(selectedSkus).reduce((sum, sku) => {
      return sum + (productData.options[sku]?.price ?? 0);
    }, 0);

    const estimatedTotal = (quote?.totalPrice ?? 0) + (selectedOptionTotal - initialOptionTotal);
    const currency = quote?.settingsSnapshot?.currency?.symbol ?? '$';

    return {
      vehicleName: getLocalizedText(productData.name),
      availableSpecs: nextAvailableSpecs,
      offerPreview: {
        estimatedTotal,
        estimatedTotalFormatted: `${currency}${estimatedTotal.toLocaleString('en-US')}`,
        selectedOptions,
      },
    };
  }, [initialSkus, productData, quote?.settingsSnapshot?.currency?.symbol, quote?.totalPrice, selectedSkus]);

  const handleApplySpec = (type: SpecChatOption['type'], sku: string) => {
    if (!productData) return;

    if (type === 'Exterior Paint' && productData.selectGroups.paint?.optionIds.includes(sku)) {
      selectInGroup('paint', sku);
      return;
    }

    if (type === 'Interior Theme' && productData.selectGroups.interior?.optionIds.includes(sku)) {
      selectInGroup('interior', sku);
      return;
    }

    if (type === 'Driver Assistance' && productData.options[sku] && !selectedSkus.has(sku)) {
      toggleOption(sku);
    }
  };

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
          {productData ? (
            <AurixConciergeChat
              vehicleName={vehicleName}
              availableSpecs={availableSpecs}
              onApplySpec={handleApplySpec}
              offerPreview={offerPreview}
            />
          ) : null}
        </div>
      </div>

      {/* Desktop view */}
      <div className="hidden md:block">
        <AppShell
          sidebar={
            <>
              {productData ? (
                <AurixConciergeChat
                  vehicleName={vehicleName}
                  availableSpecs={availableSpecs}
                  onApplySpec={handleApplySpec}
                  offerPreview={offerPreview}
                />
              ) : null}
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
