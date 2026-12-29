import type { EmailReceiptTemplateRecord } from "@simplishelf/opscards";

/** Customer-facing support update template; internal notes and audit events stay out of email. */
export const supportTicketEmailTemplateRecord: EmailReceiptTemplateRecord = {
  id: "support_ticket_update",
  emailKey: "support_ticket_update",
  label: "Support Ticket Update",
  category: "Support",
  templateType: "email",
  subject: "Update on support ticket {{ticket_number}} · {{company_name}}",
  notes: "Customer-facing ticket updates with request details, ownership, SLA, attachments, and the public conversation thread.",
  requiredVariables: [
    "ticket_number", "ticket_title", "ticket_status", "ticket_priority", "ticket_classification",
    "ticket_description_html", "ticket_requester_html", "ticket_assignee", "ticket_timestamps_html",
    "ticket_sla_due_at", "ticket_order_reference", "ticket_tags_html", "ticket_attachments_html",
    "ticket_conversation_html", "company_name", "logo_url", "support_email", "support_phone", "website", "copyright_year",
  ],
  plainTextContent: "Support ticket {{ticket_number}}: {{ticket_title}}\nStatus: {{ticket_status}} · Priority: {{ticket_priority}}\n{{ticket_classification}}\n{{ticket_description_html}}\n{{ticket_requester_html}}\nAssigned support owner: {{ticket_assignee}}\n{{ticket_timestamps_html}}\nSLA due: {{ticket_sla_due_at}}\nRelated order: {{ticket_order_reference}}\n{{ticket_tags_html}}\n{{ticket_attachments_html}}\n{{ticket_conversation_html}}\n{{company_name}} · {{support_email}} · {{support_phone}}",
  htmlContent: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Support ticket {{ticket_number}}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;color:#172033;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background-color:#f1f5f9;padding:24px 16px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border:1px solid #dbe4ef;border-radius:14px;overflow:hidden;background-color:#ffffff;">
        <tr><td style="padding:20px 28px;background-color:#172033;border-top:6px solid #0f766e;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td valign="middle"><img src="{{logo_url}}" alt="{{company_name}}" style="display:block;max-width:180px;max-height:44px;border:0;"></td>
            <td align="right" valign="middle" style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#cbd5e1;">Support update</td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:28px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0f766e;">Ticket {{ticket_number}}</div>
          <h1 style="margin:8px 0 10px;font-size:25px;line-height:1.25;color:#172033;">{{ticket_title}}</h1>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#475569;">There is an update to your support request. Review the latest details below.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 20px;background:#f8fafc;border:1px solid #dbe4ef;border-radius:10px;">
            <tr><td style="padding:12px 14px;font-size:13px;color:#64748b;">Status</td><td align="right" style="padding:12px 14px;font-size:13px;font-weight:700;color:#172033;">{{ticket_status}}</td></tr>
            <tr><td style="padding:12px 14px;border-top:1px solid #e2e8f0;font-size:13px;color:#64748b;">Priority</td><td align="right" style="padding:12px 14px;border-top:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#172033;">{{ticket_priority}}</td></tr>
          </table>
          <h2 style="margin:22px 0 8px;font-size:16px;color:#172033;">Request details</h2>
          <div style="padding:14px 16px;border:1px solid #dbe4ef;border-radius:10px;background:#ffffff;font-size:14px;line-height:1.6;color:#334155;">{{ticket_description_html}}</div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;border-collapse:collapse;">
            <tr><td style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#64748b;">Category / platform</td><td align="right" style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#172033;">{{ticket_classification}}</td></tr>
            <tr><td style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#64748b;">Requester</td><td align="right" style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#172033;">{{ticket_requester_html}}</td></tr>
            <tr><td style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#64748b;">Support owner</td><td align="right" style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#172033;">{{ticket_assignee}}</td></tr>
            <tr><td style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#64748b;">Created / updated</td><td align="right" style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#172033;">{{ticket_timestamps_html}}</td></tr>
            <tr><td style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#64748b;">SLA target</td><td align="right" style="padding:9px 0;border-bottom:1px solid #edf1f5;font-size:13px;color:#172033;">{{ticket_sla_due_at}}</td></tr>
            <tr><td style="padding:9px 0;font-size:13px;color:#64748b;">Related order</td><td align="right" style="padding:9px 0;font-size:13px;color:#172033;">{{ticket_order_reference}}</td></tr>
          </table>
          <h2 style="margin:22px 0 8px;font-size:16px;color:#172033;">Attachments and conversation</h2>
          <div style="font-size:14px;line-height:1.6;color:#334155;">{{ticket_attachments_html}}{{ticket_conversation_html}}</div>
          <div style="margin-top:18px;font-size:13px;line-height:1.6;color:#64748b;">{{ticket_tags_html}}</div>
        </td></tr>
        <tr><td style="padding:20px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;">
          <div style="font-size:13px;font-weight:700;color:#172033;">Need more help?</div>
          <div style="padding-top:6px;font-size:13px;line-height:1.6;color:#475569;">Reply to this email or contact <a href="mailto:{{support_email}}" style="color:#0f766e;text-decoration:none;font-weight:600;">{{support_email}}</a> · {{support_phone}}.</div>
          <div style="padding-top:12px;font-size:12px;color:#64748b;"><a href="{{website}}" style="color:#0f766e;text-decoration:none;">{{website}}</a></div>
          <div style="padding-top:14px;font-size:11px;color:#94a3b8;">© {{copyright_year}} {{company_name}}. All rights reserved.</div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
};
