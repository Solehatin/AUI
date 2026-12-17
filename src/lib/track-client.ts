export function sendTrack(payload: {
  sessionId: string;
  type: "page_view" | "heartbeat" | "click" | "checkout" | "custom";
  page?: string;
  target?: string;
  clicks?: number;
  durationSec?: number;
  metadata?: Record<string, unknown>;
}, keepalive = false) {
  return fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive,
  }).catch(() => undefined);
}

export function trackClick(sessionId: string | null | undefined, target: string, page?: string) {
  if (!sessionId) return;
  void sendTrack({ sessionId, type: "click", target, page, clicks: 1 });
}
