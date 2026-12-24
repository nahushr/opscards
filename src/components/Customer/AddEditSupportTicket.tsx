import { useMemo, useState, type CSSProperties } from "react";
import type { ReactNode } from "react";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import { FieldType, MultipleFileUploadInput, TIMEZONE_OPTIONS, type DateTimeValue } from "@simplishelf/polyform";
import { AttachmentCards, type AttachmentItem } from "../Grid/AttachmentCard";
import { OpsEntityEditor, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import styles from "../../styles/customer.module.scss";

export interface SupportTicketOption {
  value: string;
  label: string;
}

export interface AddEditSupportTicketValues {
  title: string;
  /** RichText editor HTML value. Plain text is accepted for existing records. */
  description: string;
  platform: string;
  category: string;
  priority: string;
  timezone: string;
  slaDueAt: DateTimeValue | null;
  internalNotes: string;
}

export interface AddEditSupportTicketSubmitPayload extends AddEditSupportTicketValues {
  attachments: File[];
}

export interface AddEditSupportTicketLabels {
  ticketDetailsTitle: string;
  ticketDetailsSubtitle: string;
  attachmentsTitle: string;
  attachmentsSubtitle: string;
  internalNotesTitle: string;
  internalNotesSubtitle: string;
  title: string;
  description: string;
  platform: string;
  category: string;
  priority: string;
  timezone: string;
  slaDueAt: string;
  internalNotes: string;
  attachments: string;
  submitAdd: string;
  submitEdit: string;
  fillTestDataSuccess: string;
  createSuccess: string;
  updateSuccess: string;
  testId: string;
}

export interface AddEditSupportTicketIcons {
  ticketDetails: ReactNode;
  attachments: ReactNode;
  internalNotes: ReactNode;
}

export const DEFAULT_ADD_EDIT_SUPPORT_TICKET_ICONS: AddEditSupportTicketIcons = {
  ticketDetails: <ConfirmationNumberOutlinedIcon />,
  attachments: <AttachFileOutlinedIcon />,
  internalNotes: <ArticleOutlinedIcon />,
};

export const DEFAULT_ADD_EDIT_SUPPORT_TICKET_LABELS: AddEditSupportTicketLabels = {
  ticketDetailsTitle: "Ticket details",
  ticketDetailsSubtitle: "Describe the issue and route it to the right support queue.",
  attachmentsTitle: "Attachments",
  attachmentsSubtitle: "Include screenshots, logs, or documents that help explain the issue.",
  internalNotesTitle: "Internal notes",
  internalNotesSubtitle: "Private context for the support team.",
  title: "Subject",
  description: "Description",
  platform: "Platform",
  category: "Category",
  priority: "Priority",
  timezone: "Timezone",
  slaDueAt: "SLA due",
  internalNotes: "Internal notes",
  attachments: "Add attachments",
  submitAdd: "Create ticket",
  submitEdit: "Save ticket",
  fillTestDataSuccess: "Ticket test data filled.",
  createSuccess: "Support ticket created.",
  updateSuccess: "Support ticket updated.",
  testId: "add-edit-support-ticket",
};

export interface AddEditSupportTicketProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditSupportTicketValues>;
  testData?: Partial<AddEditSupportTicketValues>;
  platforms?: readonly SupportTicketOption[];
  categories?: readonly SupportTicketOption[];
  priorities?: readonly SupportTicketOption[];
  labels?: Partial<AddEditSupportTicketLabels>;
  icons?: Partial<AddEditSupportTicketIcons>;
  onSubmit?: (payload: AddEditSupportTicketSubmitPayload) => void | Promise<void>;
  onAttachmentsChange?: (files: readonly File[]) => void;
  disabled?: boolean;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const EMPTY_VALUES: AddEditSupportTicketValues = {
  title: "",
  description: "",
  platform: "",
  category: "",
  priority: "",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  slaDueAt: null,
  internalNotes: "",
};

const toOptions = (options: readonly SupportTicketOption[] | undefined): Array<{ value: string; label: string }> =>
  (options ?? []).map(({ value, label }) => ({ value, label }));

/** Reusable support-ticket editor with typed routing fields and file attachments. */
export function AddEditSupportTicket({
  mode = "add",
  initialValues,
  testData,
  platforms,
  categories,
  priorities,
  labels: suppliedLabels,
  icons: suppliedIcons,
  onSubmit,
  onAttachmentsChange,
  disabled = false,
  testId,
  className,
  style,
}: Readonly<AddEditSupportTicketProps>): JSX.Element {
  const labels = { ...DEFAULT_ADD_EDIT_SUPPORT_TICKET_LABELS, ...suppliedLabels };
  const icons = { ...DEFAULT_ADD_EDIT_SUPPORT_TICKET_ICONS, ...suppliedIcons };
  const [attachments, setAttachments] = useState<File[]>([]);
  const values = useMemo(() => ({ ...EMPTY_VALUES, ...initialValues }), [initialValues]);
  const selectedTestId = testId ?? labels.testId;
  const cards = (): OpsEntityEditorCard<AddEditSupportTicketValues>[] => [
    {
      id: "ticket-details",
      title: labels.ticketDetailsTitle,
      subtitle: labels.ticketDetailsSubtitle,
      icon: icons.ticketDetails,
      sections: [{
        fields: [
          { name: "title", label: labels.title, type: FieldType.Text, required: true, gridSize: { xs: 12, sm: 12 } },
          { name: "description", label: labels.description, type: FieldType.RichText, required: true, gridSize: { xs: 12, sm: 12 }, placeholder: "Describe the issue. You can format the text or type Markdown." },
          { name: "platform", label: labels.platform, type: FieldType.Select, options: toOptions(platforms) },
          { name: "category", label: labels.category, type: FieldType.Select, options: toOptions(categories) },
          { name: "priority", label: labels.priority, type: FieldType.Select, options: toOptions(priorities) },
          { name: "timezone", label: labels.timezone, type: FieldType.Select, options: TIMEZONE_OPTIONS.map(({ value, label }) => ({ value, label })), gridSize: { xs: 12, sm: 6 } },
          { name: "slaDueAt", label: labels.slaDueAt, dateTimeLabel: labels.slaDueAt, hideTimezone: true, type: FieldType.DateTime, gridSize: { xs: 12, sm: 6 } },
        ],
      }],
    },
    {
      id: "ticket-attachments",
      title: labels.attachmentsTitle,
      subtitle: labels.attachmentsSubtitle,
      icon: icons.attachments,
      sections: [{ fields: [{
        type: FieldType.Custom,
        id: "ticket-attachments-upload",
        gridSize: { xs: 12, sm: 12 },
        component: (
          <div className={styles.supportTicketEditorAttachments}>
            <MultipleFileUploadInput
              label={labels.attachments}
              value={attachments}
              onChange={(nextFiles) => {
                setAttachments(nextFiles);
                onAttachmentsChange?.(nextFiles);
              }}
              disabled={disabled}
            />
            {attachments.length > 0 && (
              <AttachmentCards
                attachments={attachments.map((file): AttachmentItem => ({ fileName: file.name, mimeType: file.type, size: file.size }))}
                variant="compact"
                layout="flex"
                labels={{ fallbackName: "Attachment", download: "Download" }}
                testId={`${selectedTestId}-attachment-preview`}
              />
            )}
          </div>
        ),
      }] }],
    },
    {
      id: "internal-notes",
      title: labels.internalNotesTitle,
      subtitle: labels.internalNotesSubtitle,
      icon: icons.internalNotes,
      sections: [{ fields: [{ name: "internalNotes", label: labels.internalNotes, type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }],
    },
  ];

  return (
    <div className={[styles.supportTicketEditor, className].filter(Boolean).join(" ")} style={style}>
      <OpsEntityEditor<AddEditSupportTicketValues>
        mode={mode}
        initialValues={values}
        cards={cards}
        onSubmit={(formValues) => onSubmit?.({ ...formValues, attachments })}
        disabled={disabled}
        submitLabel={mode === "edit" ? labels.submitEdit : labels.submitAdd}
        successMessage={mode === "edit" ? labels.updateSuccess : labels.createSuccess}
        testData={testData}
        testId={selectedTestId}
      />
    </div>
  );
}

export default AddEditSupportTicket;
