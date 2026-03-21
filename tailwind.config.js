/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        // Global background color
        background: {
          DEFAULT: "hsl(var(--background))",
          page: "#F5F5F5", // Light gray background for pages
        },
        foreground: "hsl(var(--foreground))",

        // Brand colors - injected via theme.ts
        brandHighlight: {
          DEFAULT: "var(--brand-highlight-500)",
          50: "var(--brand-highlight-50)",
          100: "var(--brand-highlight-100)",
          200: "var(--brand-highlight-200)",
          300: "var(--brand-highlight-300)",
          400: "var(--brand-highlight-400)",
          500: "var(--brand-highlight-500)",
          600: "var(--brand-highlight-600)",
          700: "var(--brand-highlight-700)",
          800: "var(--brand-highlight-800)",
          900: "var(--brand-highlight-900)",
        },
        brandSecondary: {
          DEFAULT: "var(--brand-secondary-900)",
          50: "var(--brand-secondary-50)",
          100: "var(--brand-secondary-100)",
          200: "var(--brand-secondary-200)",
          300: "var(--brand-secondary-300)",
          400: "var(--brand-secondary-400)",
          500: "var(--brand-secondary-500)",
          600: "var(--brand-secondary-600)",
          700: "var(--brand-secondary-700)",
          800: "var(--brand-secondary-800)",
          900: "var(--brand-secondary-900)",
        },

        // shadcn/ui colors
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
