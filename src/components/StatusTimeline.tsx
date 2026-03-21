import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { QuoteStatus } from "@/types/quote";

interface StatusStep {
  label: string;
  description?: string;
  date?: string;
}

interface StatusTimelineProps {
  status: QuoteStatus;
  createdAt?: string;
  dealerLogo?: string;
  dealerName?: string;
  dealerContact?: string;
  onConfirm?: () => void;
  className?: string;
}

export const StatusTimeline = ({
  createdAt,
  dealerLogo,
  dealerName,
  dealerContact,
  onConfirm,
  className,
}: StatusTimelineProps) => {
  // For initial version, we'll show the first step as active
  // Future: Use status prop to determine which step is active
  const currentStepIndex = 0;

  // Format the creation date
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : undefined;

  const steps: StatusStep[] = [
    {
      label: "Quote Created",
      description: "Your quote has been generated",
      date: formattedDate,
    },
    {
      label: "Under Review",
    },
    {
      label: "Quote Confirmed",
    },
    {
      label: "Order Placed",
    },
  ];

  return (
    <div className={cn("space-y-4", className)}>
      {/* Dealer Logo and Contact Info */}
      {(dealerLogo || dealerContact) && (
        <div className="mb-6 flex gap-3 items-center">
          {dealerLogo && (
            <img
              src={dealerLogo}
              alt={dealerName || "Dealer"}
              className="h-10 w-16 object-contain flex-shrink-0"
            />
          )}
          {dealerContact && (
            <div className="text-xs text-gray-600 space-y-0.5 flex-1">
              {dealerContact.split("|").map((part, index) => (
                <p key={index}>{part.trim()}</p>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        {steps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isActive = index === currentStepIndex;
          const isPending = index > currentStepIndex;

          return (
            <div key={step.label} className="flex gap-3">
              {/* Icon/Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full border-2",
                    isCompleted && "bg-brandHighlight-500 border-brandHighlight-500",
                    isActive && "bg-white border-brandHighlight-500",
                    isPending && "bg-white border-gray-300"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : (
                    <Circle
                      className={cn(
                        "w-3 h-3",
                        isActive && "fill-brandHighlight-500 text-brandHighlight-500",
                        isPending && "fill-gray-300 text-gray-300"
                      )}
                    />
                  )}
                </div>

                {/* Vertical Line */}
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "w-0.5 flex-1",
                      isCompleted || isActive ? "bg-brandHighlight-500" : "bg-gray-300"
                    )}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pb-2">
                <p
                  className={cn(
                    "text-sm font-medium",
                    isActive && "text-brandSecondary",
                    (isCompleted || isPending) && "text-gray-600"
                  )}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
                )}
                {step.date && (
                  <p className="text-xs text-gray-400 mt-1">{step.date}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirm Button */}
      {onConfirm && (
        <Button
          onClick={onConfirm}
          className="w-full mt-4 bg-brandSecondary hover:bg-brandSecondary/90 text-white"
        >
          Confirm Quote & Move Forward
        </Button>
      )}
    </div>
  );
};
