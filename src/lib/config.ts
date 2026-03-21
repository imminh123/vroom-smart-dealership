export function getDemoModel(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get('demoModel');
}
