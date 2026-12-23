import { type ProspectReachOutEmailProps, type ProspectReachOutSmsProps, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const prospectReachOutEmailProps: ProspectReachOutEmailProps = {
  clients: [
    {
      id: "patagonia",
      name: "Patagonia",
      emails: [
        "partnerships@patagonia.com",
        "procurement@patagonia.com",
        "ops.austin@patagonia.com",
        "buying@patagonia.com",
        "wholesale@patagonia.com",
        "billing@patagonia.com",
        "logistics@patagonia.com",
        "store.austin@patagonia.com",
      ],
      defaultSelectedEmails: ["partnerships@patagonia.com"],
    },
    {
      id: "whole-earth",
      name: "Whole Earth Provision Co.",
      emails: [
        "partnerships@wholeearthprovision.com",
        "support@wholeearthprovision.com",
        "sales@wholeearthprovision.com",
        "ops@wholeearthprovision.com",
        "billing@wholeearthprovision.com",
        "orders@wholeearthprovision.com",
      ],
      defaultSelectedEmails: ["partnerships@wholeearthprovision.com"],
    },
    {
      id: "rei-austin",
      name: "REI Austin",
      emails: [
        "events.austin@rei.example",
        "storemanager.austin@rei.example",
        "vendor.onboarding@rei.example",
        "merchandising@rei.example",
      ],
      defaultSelectedEmails: [],
    },
  ],
  defaultSubject: "Partnership opportunity",
  defaultHtmlContent:
    "<p>Hello,</p><p>I’m reaching out to explore a potential partnership with your team.</p><p>Best,<br />OpsCards Partnerships</p>",
  dataTestId: "prospect-reach-out-email-example",
  onSend: (values) => {
    logToShowcaseConsole(`[ProspectReachOutEmail] send: ${JSON.stringify(values)}`);
    toast.success(
      `Email queued to ${values.selectedRecipients?.length ?? 0} recipient(s): "${values.subject}"`,
    );
  },
};

export const prospectReachOutSmsProps: ProspectReachOutSmsProps = {
  clients: [
    {
      id: "patagonia",
      name: "Patagonia",
      phones: [
        "+1 (512) 555-0141",
        "+1 (512) 555-0142",
        "+1 (512) 555-0143",
        "+1 (512) 555-0144",
        "+1 (512) 555-0145",
      ],
      defaultSelectedPhones: ["+1 (512) 555-0141"],
    },
    {
      id: "whole-earth",
      name: "Whole Earth Provision Co.",
      phones: [
        "+1 (512) 555-0194",
        "+1 (512) 555-0195",
        "+1 (512) 555-0196",
        "+1 (512) 555-0197",
      ],
      defaultSelectedPhones: ["+1 (512) 555-0194"],
    },
    {
      id: "rei-austin",
      name: "REI Austin",
      phones: [
        "+1 (512) 555-0244",
        "+1 (512) 555-0245",
        "+1 (512) 555-0246",
      ],
      defaultSelectedPhones: [],
    },
  ],
  defaultMessage:
    "Hi! Reaching out to explore a potential partnership with your team. Reply anytime if you'd like to connect.",
  dataTestId: "prospect-reach-out-sms-example",
  onSend: (values) => {
    logToShowcaseConsole(`[ProspectReachOutSms] send: ${JSON.stringify(values)}`);
    toast.success(
      `SMS queued to ${values.selectedRecipients?.length ?? 0} recipient(s) (${values.message.length} chars)`,
    );
  },
};
