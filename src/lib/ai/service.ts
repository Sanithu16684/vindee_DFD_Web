/**
 * Optional Local AI Service Abstraction.
 * Connects to an external locally hosted AI server when LOCAL_AI_SERVICE_URL is configured.
 * The customizer works completely independently if this service is offline.
 * AI outputs are always returned as separate optional previews and NEVER overwrite original artwork.
 */

export type AiAction =
  | "remove_background"
  | "upscale"
  | "quality_assist"
  | "placement_recommend";

export interface AiServiceStatus {
  configured: boolean;
  online: boolean;
  endpoint: string | null;
  capabilities: AiAction[];
  message: string;
}

export async function checkLocalAiStatus(): Promise<AiServiceStatus> {
  const endpoint = process.env.LOCAL_AI_SERVICE_URL?.trim() || null;
  if (!endpoint) {
    return {
      configured: false,
      online: false,
      endpoint: null,
      capabilities: [],
      message:
        "Optional Local AI service is not configured (set LOCAL_AI_SERVICE_URL to enable background removal, upscaling, or placement assistance). All studio features work without it.",
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${endpoint.replace(/\/$/, "")}/health`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return {
        configured: true,
        online: false,
        endpoint,
        capabilities: [],
        message: `Local AI service responded with HTTP ${res.status}. Studio continues normally without AI assistance.`,
      };
    }

    return {
      configured: true,
      online: true,
      endpoint,
      capabilities: [
        "remove_background",
        "upscale",
        "quality_assist",
        "placement_recommend",
      ],
      message: "Local AI service online. AI outputs remain optional and never overwrite original customer artwork.",
    };
  } catch {
    return {
      configured: true,
      online: false,
      endpoint,
      capabilities: [],
      message: "Local AI service is currently offline. All core customizer tools remain fully operational.",
    };
  }
}

export async function invokeLocalAiAction(params: {
  action: AiAction;
  artworkUrl: string;
  zoneKey?: string;
}): Promise<{ ok: boolean; message: string; suggestion?: Record<string, unknown> }> {
  const status = await checkLocalAiStatus();
  if (!status.online || !status.endpoint) {
    return {
      ok: false,
      message: status.message,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(`${status.endpoint.replace(/\/$/, "")}/process`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { ok: false, message: `Local AI server returned HTTP ${res.status}.` };
    }
    const data = (await res.json()) as Record<string, unknown>;
    return {
      ok: true,
      message: "Optional AI suggestion generated. Review and approve before applying.",
      suggestion: data,
    };
  } catch {
    return {
      ok: false,
      message: "Failed to reach local AI server. Original artwork remains unchanged.",
    };
  }
}
