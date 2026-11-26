import { useMemo } from "react";
import type { UseFormReturn, UseFormSetError } from "react-hook-form";
import { FieldType } from "@simplishelf/polyform";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import type { OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { OpsEntityEditor, validateRequiredFields } from "../Content/OpsEntityEditor";
import { messageFormTestData } from "./data/messageFormTestData";

export interface AddEditMessageValues {
  messageId: string | number;
  discussionId: string;
  variant: "chat" | "discussion" | "issue" | "review";
  senderName: string;
  senderEmail: string;
  recipientName: string;
  recipientEmail: string;
  title: string;
  body: string;
  channel: string;
  priority: string;
  status: string;
  scheduledAt: string;
  unread: boolean;
  attachments: File[];
}

export interface AddEditMessageProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditMessageValues>;
  onSubmit?: (values: AddEditMessageValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditMessageValues>;
  onCustomConsoleLog?: (values: AddEditMessageValues) => void;
  testId?: string;
}

const defaults = (): AddEditMessageValues => ({
  messageId: "", discussionId: "", variant: "chat", senderName: "", senderEmail: "", recipientName: "", recipientEmail: "", title: "", body: "", channel: "In-app", priority: "Normal", status: "Draft", scheduledAt: "", unread: false, attachments: [],
});

const normalize = (values?: Partial<AddEditMessageValues>): AddEditMessageValues => ({ ...defaults(), ...values, attachments: [...(values?.attachments ?? [])] });

const validate = (values: AddEditMessageValues, setError: UseFormSetError<AddEditMessageValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "senderName", label: "Sender name" },
    { name: "recipientName", label: "Recipient name" },
    { name: "title", label: "Subject" },
    { name: "body", label: "Message" },
    { name: "channel", label: "Channel" },
  ], setError);
  if (values.senderEmail && !/^\S+@\S+\.\S+$/.test(values.senderEmail)) { setError("senderEmail", { type: "validate", message: "Enter a valid sender email address." }); valid = false; }
  if (values.recipientEmail && !/^\S+@\S+\.\S+$/.test(values.recipientEmail)) { setError("recipientEmail", { type: "validate", message: "Enter a valid recipient email address." }); valid = false; }
  return valid;
};

function cards(_form: UseFormReturn<AddEditMessageValues, any, AddEditMessageValues>): OpsEntityEditorCard<AddEditMessageValues>[] {
  return [
    { id: "message-details", title: "Message details", subtitle: "Choose the conversation, channel, and delivery state.", icon: <ForumOutlinedIcon />, sections: [{ title: "Conversation", fields: [
      { name: "discussionId", label: "Discussion or conversation ID", placeholder: "Optional linked thread" },
      { name: "variant", label: "Conversation type", type: FieldType.Select, options: [{ value: "chat", label: "Chat" }, { value: "discussion", label: "Discussion" }, { value: "issue", label: "Issue discussion" }, { value: "review", label: "Review discussion" }] },
      { name: "channel", label: "Channel", type: FieldType.Select, required: true, options: ["In-app", "Email", "SMS"].map((value) => ({ value, label: value })) },
      { name: "priority", label: "Priority", type: FieldType.Select, options: ["Low", "Normal", "High", "Urgent"].map((value) => ({ value, label: value })) },
      { name: "status", label: "Status", type: FieldType.Select, options: ["Draft", "Scheduled", "Sent", "Failed"].map((value) => ({ value, label: value })) },
      { name: "unread", label: "Unread state", type: FieldType.Switch, switchLabel: "Mark as unread for the recipient" },
    ] }] },
    { id: "message-contacts", title: "Participants", subtitle: "Set the sender and recipient for this message.", icon: <PersonOutlineOutlinedIcon />, sections: [{ title: "Sender & recipient", fields: [
      { name: "senderName", label: "Sender name", required: true },
      { name: "senderEmail", label: "Sender email", type: FieldType.Email },
      { name: "recipientName", label: "Recipient name", required: true },
      { name: "recipientEmail", label: "Recipient email", type: FieldType.Email },
    ] }] },
    { id: "message-content", title: "Message content", subtitle: "Write a subject and message body for the conversation.", icon: <ForumOutlinedIcon />, sections: [{ title: "Content", fields: [
      { name: "title", label: "Subject", required: true },
      { name: "body", label: "Message body", type: FieldType.RichText, required: true, gridSize: { xs: 12, sm: 12 } },
    ] }] },
    { id: "message-delivery", title: "Attachments & delivery", subtitle: "Attach files or schedule the message for later.", icon: <AttachFileOutlinedIcon />, sections: [
      { title: "Attachments", fields: [{ name: "attachments", label: "Message attachments", type: FieldType.MultipleFile, maxFiles: 10, maxSizeMB: 15, gridSize: { xs: 12, sm: 12 } }] },
      { title: "Schedule", fields: [{ name: "scheduledAt", label: "Send at", type: FieldType.DateTime }] },
    ] },
  ];
}

export function AddEditMessage({ mode = "add", initialValues, onSubmit, disabled, submitLabel = mode === "edit" ? "Save message" : "Create message", testData = messageFormTestData, onCustomConsoleLog, testId = "add-edit-message" }: Readonly<AddEditMessageProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => normalize({ ...messageFormTestData, ...testData }), [testData]);
  return <OpsEntityEditor mode={mode} initialValues={normalized} cards={cards} validate={validate} onSubmit={onSubmit} disabled={disabled} submitLabel={submitLabel} testData={normalizedTestData} onCustomConsoleLog={onCustomConsoleLog} successMessage={mode === "edit" ? "Message changes saved." : "Message created successfully."} testId={testId} />;
}

export default AddEditMessage;
