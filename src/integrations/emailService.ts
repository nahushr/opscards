export interface EmailServiceRecipient {
  email: string;
  name?: string;
}

export interface EmailServiceConfiguration {
  apiKey: string;
  senderEmail: string;
  senderName: string;
  apiBaseUrl?: string;
  fetcher?: typeof fetch;
}

export interface EmailServiceSendRequest {
  recipients: readonly EmailServiceRecipient[];
  subject: string;
  htmlContent: string;
}

export interface EmailServiceSendResult {
  messageId?: string;
  messageIds?: string[];
}

const DEFAULT_BREVO_API_BASE_URL = "https://api.brevo.com/v3";

/** Creates a server-side Brevo email adapter. Keep the API key in the host server. */
export function createEmailService(configuration: EmailServiceConfiguration) {
  const fetcher = configuration.fetcher ?? fetch;
  const apiBaseUrl = (configuration.apiBaseUrl?.trim() || DEFAULT_BREVO_API_BASE_URL).replace(/\/+$/, "");

  return {
    async send(request: EmailServiceSendRequest): Promise<EmailServiceSendResult> {
      if (!configuration.apiKey.trim()) throw new Error("Brevo API key is required.");
      if (!configuration.senderEmail.trim()) throw new Error("Brevo sender email is required.");
      if (!configuration.senderName.trim()) throw new Error("Brevo sender name is required.");
      const recipients = request.recipients.filter((recipient) => recipient.email.trim());
      if (recipients.length === 0) throw new Error("Choose at least one email recipient.");
      if (!request.subject.trim()) throw new Error("Email subject is required.");
      if (!request.htmlContent.trim()) throw new Error("Email content is required.");

      const response = await fetcher(`${apiBaseUrl}/smtp/email`, {
        method: "POST",
        headers: {
          "api-key": configuration.apiKey.trim(),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: configuration.senderName.trim(), email: configuration.senderEmail.trim() },
          to: recipients.map((recipient) => ({
            email: recipient.email.trim(),
            ...(recipient.name?.trim() ? { name: recipient.name.trim() } : {}),
          })),
          subject: request.subject.trim(),
          htmlContent: request.htmlContent,
        }),
      });

      const result = await response.json().catch(() => ({})) as { messageId?: unknown; messageIds?: unknown };
      if (!response.ok) throw new Error(`Brevo returned HTTP ${response.status}.`);
      return {
        ...(typeof result.messageId === "string" ? { messageId: result.messageId } : {}),
        ...(Array.isArray(result.messageIds)
          ? { messageIds: result.messageIds.filter((value): value is string => typeof value === "string") }
          : {}),
      };
    },
  };
}
