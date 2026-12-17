// Sends a GA4 event when Google Analytics is loaded (NEXT_PUBLIC_GA_ID set). Does nothing otherwise.
export function track(event: string, params: Record<string, string> = {}) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", event, { page_path: location.pathname, ...params });
}
