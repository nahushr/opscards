import type { CompanyLeadsCardProps, ViewLeadContact } from "@simplishelf/opscards";
import { mockLeadService } from "../../../mockservices";

const sampleRow = mockLeadService.getAllRowsSnapshot()[0] as Record<string, any> | undefined;
const primaryContact = (sampleRow?.contact ?? {}) as Record<string, unknown>;
const additionalLeads = Array.isArray(sampleRow?.additionalLeads)
  ? (sampleRow.additionalLeads as ViewLeadContact[])
  : [];

const primaryLead: ViewLeadContact = {
  ...primaryContact,
  firstName: (primaryContact.firstName ?? sampleRow?.firstName) as string | undefined,
  lastName: (primaryContact.lastName ?? sampleRow?.lastName) as string | undefined,
  email: (primaryContact.email ?? sampleRow?.email) as string | undefined,
  phone: (primaryContact.phone ?? sampleRow?.phone) as string | undefined,
  countryCode: (primaryContact.countryCode ?? sampleRow?.countryCode ?? "US") as string | undefined,
  avatarUrl: (primaryContact.avatarUrl ?? sampleRow?.avatarUrl) as string | undefined,
  title: (primaryContact.title ?? sampleRow?.title) as string | undefined,
  stage: (primaryContact.stage ?? sampleRow?.stage) as string | undefined,
  source: (primaryContact.source ?? sampleRow?.source) as string | undefined,
  seniority: (primaryContact.seniority ?? sampleRow?.seniority) as string | undefined,
  department: (primaryContact.department ?? sampleRow?.department) as string | undefined,
  linkedin: (primaryContact.linkedin ?? sampleRow?.linkedin) as string | undefined,
  labels: (primaryContact.labels ?? sampleRow?.labels) as ViewLeadContact["labels"],
  assignedTo: (primaryContact.assignedTo ?? sampleRow?.assignedTo) as ViewLeadContact["assignedTo"],
  addresses: (primaryContact.addresses ?? sampleRow?.leadAddresses ?? []) as ViewLeadContact["addresses"],
};

export const companyLeadsCardProps: CompanyLeadsCardProps = {
  leads: sampleRow ? [primaryLead, ...additionalLeads] : [],
  markFirstAsPrimary: true,
  pageSize: 24,
  testId: "showcase-company-leads-card",
};
