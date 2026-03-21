/**
 * Theme Engine for Vroom Studio
 *
 * This function accepts arrays of hex codes (e.g., a gradient from light to dark)
 * and injects them into CSS variables that can be used throughout the app.
 */

export const applyAppTheme = (
  highlightColors: string[],
  secondaryColors: string[]
) => {
  const root = document.documentElement;

  // Map highlight colors to CSS variables
  // --brand-highlight-500 will be the default "Gold"
  highlightColors.forEach((color, index) => {
    // Maps index 0-9 to 50-950 scale standard in Tailwind
    const shade = index === 0 ? 50 : index * 100;
    root.style.setProperty(`--brand-highlight-${shade}`, color);
  });

  // Map secondary colors to CSS variables
  // --brand-secondary-900 will be the default "Navy"
  secondaryColors.forEach((color, index) => {
    const shade = index === 0 ? 50 : index * 100;
    root.style.setProperty(`--brand-secondary-${shade}`, color);
  });
};

export const vroomHighlightColors = [
  '#FFF6EA',
  '#FFE8C7',
  '#FFD69D',
  '#FFBF6D',
  '#FF9F39',
  '#F27B24',
  '#D9651A',
  '#B95116',
  '#8D3D12',
  '#63290C',
];

export const vroomSecondaryColors = [
  '#EEF2F6',
  '#D1D8E1',
  '#B1BCC9',
  '#8A98A8',
  '#627285',
  '#46586B',
  '#354454',
  '#293641',
  '#1D2933',
  '#121A22',
];
