import serverSupportTicketsData from "../data/serverSupportTickets.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI SupportGrid column -> database schema column mapping */
export const SUPPORT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  ticketId: { dbColumn: "support_tickets.ticket_id", recordPaths: ["ticketId", "id"], type: "number" },
  number: { dbColumn: "support_tickets.ticket_number", recordPaths: ["number"] },
  title: { dbColumn: "support_tickets.title", recordPaths: ["title"] },
  state: { dbColumn: "support_tickets.state", recordPaths: ["state"] },
  comments: { dbColumn: "support_tickets.comments", recordPaths: ["comments"], type: "number" },
  createdAt: { dbColumn: "support_tickets.created_at", recordPaths: ["createdAt"], type: "date" },
  updatedAt: { dbColumn: "support_tickets.updated_at", recordPaths: ["updatedAt"], type: "date" },
};

export const mockSupportService = createMockEntityGridService({
  entityName: "support",
  gridType: "support",
  initialRows: serverSupportTicketsData as any[],
  columnDbMap: SUPPORT_COLUMN_TO_DB_MAP,
});
