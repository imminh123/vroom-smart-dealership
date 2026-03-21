import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { BrandMark } from "@/components/BrandMark";

interface AppShellProps {
  sidebar?: ReactNode;
  children: ReactNode;
}

const navLinks = [
  { to: "/dashboard", label: "Your car" },
  { to: "/specifications", label: "Configuration" },
  { to: "/quote", label: "Offer" },
];
const LAST_SELECTED_MODEL_KEY = 'selected-model-slug';

export const AppShell = ({ sidebar, children }: AppShellProps) => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  // Preserve query params across the main flow, but keep /specifications clean.
  const getNavPath = (path: string) => {
    if (path === '/specifications') {
      return path;
    }

    const params = new URLSearchParams(location.search);
    const persistedModel = window.sessionStorage.getItem(LAST_SELECTED_MODEL_KEY);

    if (persistedModel) {
      params.set('model', persistedModel);
      params.set('demoModel', persistedModel);
    }

    const query = params.toString();
    return `${path}${query ? `?${query}` : ''}`;
  };

  return (
    <div className="min-h-screen bg-background-page font-sans">

      {/* 1. Fluid Header */}
      <header className="sticky top-0 z-50 w-full backdrop-blur">
        {/* Inner container for header alignment */}
        <div className="relative flex h-16 items-center px-6">

          <Link to={getNavPath("/dashboard")} className="flex items-center">
            <BrandMark />
          </Link>

          {/* Desktop Nav — absolutely centered */}
          <nav className="hidden md:flex gap-8 absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={getNavPath(link.to)}
                className={`text-sm transition-colors hover:text-brandHighlight pb-1 ${
                  isActive(link.to)
                    ? "text-brandSecondary border-b border-brandSecondary font-normal"
                    : "text-gray-600 font-light border-b border-transparent"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Mobile Hamburger (Hidden — mobile uses a simplified view) */}
        </div>
      </header>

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
