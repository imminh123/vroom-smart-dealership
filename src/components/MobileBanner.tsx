import { Monitor } from "lucide-react";

export const MobileBanner = () => {
  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-4">
      <div className="flex gap-3 items-start">
        <Monitor className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-blue-800">
          <p className="font-semibold mb-1">You're viewing this on mobile</p>
          <p className="text-blue-600 leading-relaxed">
            You can review your Tasco Auto build and chat with the product guide here.
            For the full configuration workspace, switch to a tablet or desktop where the visualizer and option panels have more room.
          </p>
        </div>
      </div>
    </div>
  );
};
