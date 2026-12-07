/**
 * PitWall OS — Browser RUM, W3C TraceContext Propagation & Client Telemetry
 */

function randomHex(bytesLen: number): string {
  if (typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint8Array(bytesLen);
    window.crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  let out = "";
  for (let i = 0; i < bytesLen * 2; i++) {
    out += Math.floor(Math.random() * 16).toString(16);
  }
  return out;
}

export function createTraceparent(): string {
  const traceId = randomHex(16);
  const spanId = randomHex(8);
  return `00-${traceId}-${spanId}-01`;
}

export interface ClientRumPayload {
  event_type: "api_fetch" | "page_load" | "webgl_fps" | "js_error";
  route: string;
  duration_ms?: number;
  status_code?: number;
  status: "ok" | "error";
  fps?: number;
  traceparent?: string;
  detail?: string;
}

export function reportClientEvent(payload: ClientRumPayload): void {
  if (typeof window === "undefined") return;
  try {
    fetch("/api/v1/ops/client-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Non-blocking RUM beacon
    });
  } catch {
    // Ignore client beacon errors
  }
}

export async function tracedFetch(input: string, init?: RequestInit): Promise<Response> {
  if (typeof window === "undefined") {
    return fetch(input, init);
  }

  const traceparent = createTraceparent();
  const headers = new Headers(init?.headers || {});
  if (!headers.has("traceparent")) {
    headers.set("traceparent", traceparent);
  }

  const start = performance.now();
  try {
    const response = await fetch(input, { ...init, headers });
    const durationMs = Math.round((performance.now() - start) * 100) / 100;

    if (!input.includes("/api/v1/ops")) {
      reportClientEvent({
        event_type: "api_fetch",
        route: input.split("?")[0],
        duration_ms: durationMs,
        status_code: response.status,
        status: response.ok ? "ok" : "error",
        traceparent,
      });
    }
    return response;
  } catch (err) {
    const durationMs = Math.round((performance.now() - start) * 100) / 100;
    if (!input.includes("/api/v1/ops")) {
      reportClientEvent({
        event_type: "api_fetch",
        route: input.split("?")[0],
        duration_ms: durationMs,
        status: "error",
        traceparent,
        detail: err instanceof Error ? err.message : "Network error",
      });
    }
    throw err;
  }
}
