import { useRef } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MessageCircle } from "lucide-react";
import { Quote, LocalizedText, SelectedOption } from "@/types/quote";
import { cn } from "@/lib/utils";
import { OptionDiffInfo } from "@/lib/optionDiff";

interface EquipmentTableProps {
  quote: Quote | null;
  locale?: string;
  optionDiff?: Map<string, OptionDiffInfo>;
  addedOptions?: SelectedOption[];
  className?: string;
  onRowChatClick?: (name: string, sku: string | null, anchorTop: number) => void;
  purchasePlanningSections?: Array<{
    title: string;
    items: Array<{
      name: string;
      value: string;
      note: string;
    }>;
  }>;
}

const getLocalizedText = (text: LocalizedText | undefined, locale: string = "en"): string => {
  if (!text) return "";
  return text[locale] || text["en"] || "";
};

const formatPrice = (price: number, currency: string = "€"): string => {
  return `${currency}${price.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

const DiffBadge = ({ status }: { status: 'new' | 'changed' | 'removed' }) => {
  const label = status === 'new' ? 'NEW' : status === 'changed' ? 'CHANGED' : 'REMOVED';
  return (
    <span className="inline-block bg-brandSecondary text-white text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-sm">
      {label}
    </span>
  );
};

export const EquipmentTable = ({
  quote,
  locale = "en",
  optionDiff,
  addedOptions,
  className,
  onRowChatClick,
  purchasePlanningSections,
}: EquipmentTableProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  if (!quote || !quote.pricingSnapshot) {
    return <p className="text-gray-500">No quote data available</p>;
  }

  const { product, dealershipExtras } = quote.pricingSnapshot;
  const currency = quote.settingsSnapshot?.currency?.symbol || "€";

  const handleRowClick = (
    e: React.MouseEvent,
    name: string,
    sku: string | null
  ) => {
    if (!onRowChatClick || !containerRef.current) return;
    const row = (e.currentTarget as HTMLElement).closest('[data-equipment-row]') as HTMLElement;
    if (!row) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const anchorTop = rowRect.top - containerRect.top;
    onRowChatClick(name, sku, anchorTop);
  };

  const getDiff = (sku: string): OptionDiffInfo | undefined =>
    optionDiff?.get(sku);

  /** Render a single option row in the 3-column table */
  const renderOptionRow = (
    option: SelectedOption,
    index: number,
  ) => {
    const diff = getDiff(option.sku);
    const isRemoved = diff?.status === 'removed';
    const isChanged = diff?.status === 'changed';

    // For changed rows, show the new option name; for click, use the new SKU
    const displayName = isChanged && diff.replacedName
      ? diff.replacedName
      : getLocalizedText(option.name, locale);
    const clickSku = isChanged && diff.replacedBySku
      ? diff.replacedBySku
      : option.sku;

    return (
      <TableRow
        key={option.sku}
        className={cn(
          "group cursor-pointer transition-colors",
          diff
            ? "bg-brandHighlight-100 hover:bg-brandHighlight-200"
            : index % 2 === 0 ? "bg-white hover:bg-gray-100" : "bg-gray-50 hover:bg-gray-100",
        )}
        data-equipment-row
        onClick={(e) => handleRowClick(e, displayName, clickSku)}
      >
        <TableCell className={cn("text-gray-600", isRemoved && "line-through opacity-50")}>
          {getLocalizedText(option.categoryName, locale) || "Option"}
        </TableCell>
        <TableCell className="font-medium">
          {isRemoved ? (
            <span className="line-through opacity-50">
              {getLocalizedText(option.name, locale)}
            </span>
          ) : isChanged ? (
            <span>
              {displayName}
              <span className="text-gray-400 font-normal ml-1.5">
                ({getLocalizedText(option.name, locale)})
              </span>
            </span>
          ) : (
            getLocalizedText(option.name, locale)
          )}
        </TableCell>
        <TableCell className="text-right font-medium">
          <div className="flex items-center justify-end gap-2">
            {diff ? (
              <DiffBadge status={diff.status} />
            ) : (
              formatPrice(option.priceEur, currency)
            )}
            <MessageCircle className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </div>
        </TableCell>
      </TableRow>
    );
  };

  // Merge original options (after the base row) with added options for a unified list
  const originalOptions = product.selectedOptions?.slice(1) ?? [];
  const allOptions = addedOptions?.length
    ? [...originalOptions, ...addedOptions]
    : originalOptions;

  return (
    <div ref={containerRef} className={cn("space-y-8", className)}>
      {/* Standard Equipment */}
      {product.standardEquipment && product.standardEquipment.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-6">
            Standard Equipment
          </h2>
          {product.standardEquipment.map((section, sectionIndex) => (
            <div key={sectionIndex} className={sectionIndex > 0 ? "mt-6" : ""}>
              {/* Section header row */}
              <div className="bg-gray-100 rounded-sm px-4 py-3">
                <span className="text-sm font-semibold">{getLocalizedText(section.title, locale)}</span>
              </div>
              {/* Item rows - alternate per section, first item always white */}
              {section.items.map((item, itemIndex) => {
                const itemName = getLocalizedText(item.name, locale);
                return (
                  <div
                    key={itemIndex}
                    data-equipment-row
                    className={cn(
                      "group relative px-4 py-3 text-sm leading-relaxed cursor-pointer hover:bg-gray-100 transition-colors flex items-center justify-between",
                      itemIndex % 2 !== 0 ? "bg-gray-50 rounded-sm" : ""
                    )}
                    onClick={(e) => handleRowClick(e, itemName, null)}
                  >
                    <span>{itemName}</span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 flex items-center gap-1.5">
                      <span className="text-xs">Find out more...</span>
                      <MessageCircle className="h-4 w-4" />
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Base Price (First item in selectedOptions) */}
      {product.selectedOptions && product.selectedOptions.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-6">
            Vehicle & Powertrain
          </h2>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-200 hover:bg-gray-200">
                  <TableHead className="w-1/4">Category</TableHead>
                  <TableHead className="w-1/2">Description</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  className="group bg-white cursor-pointer hover:bg-gray-100 transition-colors"
                  data-equipment-row
                  onClick={(e) =>
                    handleRowClick(
                      e,
                      getLocalizedText(product.selectedOptions[0].name, locale),
                      product.selectedOptions[0].sku
                    )
                  }
                >
                  <TableCell className="text-gray-600">
                    {getLocalizedText(product.selectedOptions[0].categoryName, locale) || "Base"}
                  </TableCell>
                  <TableCell className="font-medium">
                    {getLocalizedText(product.selectedOptions[0].name, locale)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    <div className="flex items-center justify-end gap-2">
                      {formatPrice(product.selectedOptions[0].priceEur, currency)}
                      <MessageCircle className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Selected Options (original + newly added) */}
      {allOptions.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-6">
            Selected Options
          </h2>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-200 hover:bg-gray-200">
                  <TableHead className="w-1/4">Category</TableHead>
                  <TableHead className="w-1/2">Description</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allOptions.map((option, index) =>
                  renderOptionRow(option, index)
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Dealership Extras */}
      {dealershipExtras && dealershipExtras.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-6">
            Dealership Extras
          </h2>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-200 hover:bg-gray-200">
                  <TableHead className="w-2/3">Description</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dealershipExtras.map((extra, index) => (
                  <TableRow
                    key={extra.sku}
                    className={cn(
                      "group cursor-pointer hover:bg-gray-100 transition-colors",
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    )}
                    data-equipment-row
                    onClick={(e) =>
                      handleRowClick(
                        e,
                        getLocalizedText(extra.name, locale),
                        extra.sku
                      )
                    }
                  >
                    <TableCell className="font-medium">
                      {getLocalizedText(extra.name, locale)}
                      {extra.vatClassPercent && (
                        <p className="text-sm text-gray-500 mt-1">
                          VAT {extra.vatClassPercent}% included
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      <div className="flex items-center justify-end gap-2">
                        {formatPrice(extra.priceLocal, currency)}
                        <MessageCircle className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {purchasePlanningSections && purchasePlanningSections.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-6">
            Taxes, Fees & Delivery Extras
          </h2>
          <div className="space-y-6">
            {purchasePlanningSections.map((section) => (
              <div key={section.title}>
                <div className="bg-gray-100 rounded-sm px-4 py-3">
                  <span className="text-sm font-semibold">{section.title}</span>
                </div>
                <div className="border border-t-0 rounded-b-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-200 hover:bg-gray-200">
                        <TableHead className="w-1/4">Category</TableHead>
                        <TableHead className="w-1/2">Description</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {section.items.map((item, index) => (
                        <TableRow
                          key={`${section.title}-${item.name}`}
                          className={cn(
                            "group cursor-pointer hover:bg-gray-100 transition-colors",
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          )}
                          data-equipment-row
                          onClick={(e) =>
                            handleRowClick(
                              e,
                              `${item.name}: ${item.note}`,
                              null
                            )
                          }
                        >
                          <TableCell className="text-gray-600">
                            {section.title}
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="space-y-1">
                              <p>{item.name}</p>
                              <p className="text-sm font-normal text-gray-500">{item.note}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            <div className="flex items-center justify-end gap-2">
                              {item.value}
                              <MessageCircle className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
