import serverLeadsData from "../data/serverLeads.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI LeadsGrid column -> database schema column mapping */
export const LEAD_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  leadId: { dbColumn: "leads.lead_id", recordPaths: ["leadId"], type: "number" },
  company: { dbColumn: "leads.company", recordPaths: ["company", "companyDetails.company"] },
  title: { dbColumn: "leads.title", recordPaths: ["title", "companyDetails.title"] },
  companySize: { dbColumn: "leads.company_size", recordPaths: ["companySize", "companyDetails.companySize"], type: "number" },
  annualRevenue: { dbColumn: "leads.annual_revenue", recordPaths: ["annualRevenue", "companyDetails.annualRevenue"], type: "number" },
  companyDetails: { dbColumn: "leads.company", recordPaths: ["companyDetails.company", "companyDetails.title", "company"] },
  email: { dbColumn: "leads.email", recordPaths: ["email", "contact.email"] },
  contact: { dbColumn: "leads.contact_email", recordPaths: ["contact.email", "contact.firstName", "contact.lastName", "email"] },
  source: { dbColumn: "leads.source", recordPaths: ["source"] },
  stage: { dbColumn: "leads.stage", recordPaths: ["stage"] },
  assignedTo: { dbColumn: "users.email", recordPaths: ["assignedTo.email", "assignedTo.firstName", "assignedTo.lastName"] },
  createdAt: { dbColumn: "leads.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockLeadService = createMockEntityGridService({
  entityName: "leads",
  gridType: "leads",
  initialRows: serverLeadsData as any[],
  columnDbMap: LEAD_COLUMN_TO_DB_MAP,
});
