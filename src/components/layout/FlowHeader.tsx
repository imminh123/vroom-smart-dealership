import { Link, useLocation } from "react-router-dom";

import { BrandMark } from "@/components/BrandMark";

const navLinks = [
  { to: "/", label: "Profile" },
  { to: "/recommendations", label: "Recommendations" },
  { to: "/specifications", label: "Specifications" },
  { to: "/quote", label: "Quote" },
];

const LAST_SELECTED_MODEL_KEY = "selected-model-slug";

export const FlowHeader = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/recommendations") {
      return location.pathname === "/recommendations" || location.pathname === "/showroom" || location.pathname === "/dashboard";
    }

    return location.pathname === path;
  };

  const getNavPath = (path: string) => {
    const params = new URLSearchParams(location.search);
    const persistedModel = window.sessionStorage.getItem(LAST_SELECTED_MODEL_KEY);

    if (persistedModel) {
      params.set("model", persistedModel);
      params.set("demoModel", persistedModel);
    }

    const query = params.toString();
    return `${path}${query ? `?${query}` : ""}`;
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur">
      <div className="relative flex h-16 items-center px-6">
        <Link to={getNavPath("/")} className="flex items-center">
          <BrandMark />
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={getNavPath(link.to)}
              className={`border-b pb-1 text-sm transition-colors hover:text-brandHighlight ${
                isActive(link.to)
                  ? "border-brandSecondary font-normal text-brandSecondary"
                  : "border-transparent font-light text-gray-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};
