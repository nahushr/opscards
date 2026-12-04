import type { AddEditLeadProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const leadFormTestData = {
  leadId: "LEAD-2048",
  firstName: "Maya",
  lastName: "Patel",
  email: "maya.patel@northstar.example",
  phone: "+15125550103",
  title: "Procurement Director",
  stage: "Qualified",
  source: "Trade show",
  company: "Northstar Retail Group",
  companySize: 240,
  annualRevenue: "12500000",
  website: "https://northstar.example",
  fax: "+15125550104",
  labels: ["Decision maker", "Wholesale", "Qualified"],
  assignedAgent: { name: "Avery Chen", email: "avery.chen@opscards.example", phone: "+15125550105", avatarUrl: "" },
  address: { nickname: "Northstar HQ", streetAddress: "400 Market Street", streetAddress2: "Suite 210", city: "San Francisco", state: "CA", postalCode: "94105", country: "US" },
  notes: "Interested in a multi-location wholesale catalog and quarterly replenishment.",
};

export const addEditLeadProps: AddEditLeadProps = {
  testData: leadFormTestData,
  testId: "add-edit-lead-example",
  onSubmit: (values) =>
    logToShowcaseConsole(`[AddEditLead] submit: ${JSON.stringify({ firstName: values.firstName, lastName: values.lastName, company: values.company })}`),
};
