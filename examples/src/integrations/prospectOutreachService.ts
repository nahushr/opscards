export interface ProspectOutreachRecipient {
  prospectId: string;
  businessName: string;
  email?: string;
  phone?: string;
}

export interface ProspectOutreachSendResponse {
  sentCount: number;
  sentRecipients: ProspectOutreachRecipient[];
  messageId?: string | null;
  trackingIds?: string[];
  errors?: string[];
}

async function postOutreach<TResponse>(path: string, body: Record<string, unknown>): Promise<TResponse> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({})) as TResponse & { message?: unknown };
  if (!response.ok) {
    const message = typeof payload.message === "string" ? payload.message : `Outreach provider returned HTTP ${response.status}.`;
    throw new Error(message);
  }
  return payload;
}

/** Sends selected prospect emails through the local server-only Brevo bridge. */
export const prospectEmailService = {
  send: (request: {
    recipients: readonly ProspectOutreachRecipient[];
    subject: string;
    htmlContent: string;
  }) => postOutreach<ProspectOutreachSendResponse>("/__outreach/email", { ...request }),
};

/** Sends selected prospect SMS messages through the local server-only Pingram bridge. */
export const prospectSmsService = {
  send: (request: {
    recipients: readonly ProspectOutreachRecipient[];
    message: string;
  }) => postOutreach<ProspectOutreachSendResponse>("/__outreach/sms", { ...request }),
};
