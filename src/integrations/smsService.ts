export interface SmsServiceConfiguration {
  apiKey: string;
  apiBaseUrl?: string;
  fetcher?: typeof fetch;
}

export interface SmsServiceSendRequest {
  recipient: string;
  message: string;
  type?: "transactional" | "marketing";
}

export interface SmsServiceSendResult {
  trackingId: string;
}

const DEFAULT_PINGRAM_API_BASE_URL = "https://api.pingram.io";

/** Creates a server-side Pingram SMS adapter. Keep the API key in the host server. */
export function createSmsService(configuration: SmsServiceConfiguration) {
  const fetcher = configuration.fetcher ?? fetch;
  const apiBaseUrl = (configuration.apiBaseUrl?.trim() || DEFAULT_PINGRAM_API_BASE_URL).replace(/\/+$/, "");

  return {
    async send(request: SmsServiceSendRequest): Promise<SmsServiceSendResult> {
      if (!configuration.apiKey.trim()) throw new Error("Pingram API key is required.");
      if (!request.recipient.trim()) throw new Error("A phone recipient is required.");
      if (!request.message.trim()) throw new Error("SMS content is required.");

      const response = await fetcher(`${apiBaseUrl}/sms`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${configuration.apiKey.trim()}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          type: request.type ?? "transactional",
          to: request.recipient.trim(),
          message: request.message,
        }),
      });

      const result = await response.json().catch(() => ({})) as { trackingId?: unknown; error?: { message?: unknown } };
      if (!response.ok) throw new Error(`Pingram returned HTTP ${response.status}.`);
      if (typeof result.trackingId !== "string" || !result.trackingId.trim()) {
        throw new Error("Pingram did not return a tracking ID.");
      }
      return { trackingId: result.trackingId };
    },
  };
}
