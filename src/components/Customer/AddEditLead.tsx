import { useMemo, type CSSProperties } from "react";
import type { Path, UseFormReturn, UseFormSetError } from "react-hook-form";
import { FieldType, type PolyFormProps } from "@simplishelf/polyform";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { ViewLeadAgent, ViewLeadData } from "./ViewLeadDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { leadFormTestData } from "./data/leadFormTestData";

export interface AddEditLeadValues extends Omit<ViewLeadData, "labels" | "assignedAgent" | "address" | "addresses"> {
  leadId: number | string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  stage: string;
  labels: string[];
  assignedAgent: ViewLeadAgent;
  address: NonNullable<ViewLeadData["address"]>;
  notes: string;
}

export interface AddEditLeadProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditLeadValues>;
  onSubmit?: (values: AddEditLeadValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditLeadValues>;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const defaults = (): AddEditLeadValues => ({
  leadId: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  title: "",
  stage: "New",
  source: "Website",
  company: "",
  companySize: "",
  annualRevenue: "",
  website: "",
  fax: "",
  labels: [],
  assignedAgent: { name: "", email: "", phone: "", avatarUrl: "" },
  address: { nickname: "", streetAddress: "", streetAddress2: "", city: "", state: "", postalCode: "", country: "US" },
  notes: "",
});

const normalize = (values?: Partial<AddEditLeadValues>): AddEditLeadValues => {
  const base = defaults();
  return { ...base, ...values, assignedAgent: { ...base.assignedAgent, ...values?.assignedAgent }, address: { ...base.address, ...values?.address }, labels: [...(values?.labels ?? [])] };
};

const validate = (values: AddEditLeadValues, setError: UseFormSetError<AddEditLeadValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "firstName", label: "First name" },
    { name: "lastName", label: "Last name" },
    { name: "email", label: "Email" },
    { name: "phone", label: "Phone" },
    { name: "stage", label: "Lead stage" },
  ], setError);
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) { setError("email", { type: "validate", message: "Enter a valid email address." }); valid = false; }
  if (values.website && !/^https?:\/\//i.test(values.website)) { setError("website" as Path<AddEditLeadValues>, { type: "validate", message: "Enter a URL beginning with http:// or https://." }); valid = false; }
  return valid;
};

const labelOptions = ["Decision maker", "High intent", "Wholesale", "Priority", "Event lead", "Qualified"].map((value) => ({ value, label: value }));

function cards(_form: UseFormReturn<AddEditLeadValues, any, AddEditLeadValues>): OpsEntityEditorCard<AddEditLeadValues>[] {
  return [
    { id: "lead-contact", title: "Lead contact", subtitle: "Contact identity, lead stage, and source.", icon: <PersonOutlineOutlinedIcon />, sections: [{ title: "Contact details", fields: [
      { name: "firstName", label: "First name", required: true },
      { name: "lastName", label: "Last name", required: true },
      { name: "title", label: "Job title" },
      { name: "email", label: "Email", type: FieldType.Email, required: true },
      { name: "phone", label: "Phone", type: FieldType.Phone, required: true },
      { name: "stage", label: "Lead stage", type: FieldType.Select, required: true, options: ["New", "Contacted", "Discovery", "Qualified", "Proposal", "Negotiation", "Won", "Lost"].map((value) => ({ value, label: value })) },
      { name: "source", label: "Lead source", type: FieldType.Select, options: ["Website", "Referral", "Trade show", "Outbound", "Partner", "Social media", "Other"].map((value) => ({ value, label: value })) },
      { name: "labels", label: "Lead labels", type: FieldType.MultiSelect, options: labelOptions, gridSize: { xs: 12, sm: 12 } },
    ] }] },
    { id: "lead-company", title: "Company profile", subtitle: "Organization, size, revenue, and online presence.", icon: <BusinessOutlinedIcon />, sections: [{ title: "Business details", fields: [
      { name: "company", label: "Company" },
      { name: "companySize", label: "Company size", type: FieldType.Number, unit: " employees" },
      { name: "annualRevenue", label: "Annual revenue", type: FieldType.Number },
      { name: "website", label: "Website", type: FieldType.Url },
      { name: "fax", label: "Fax", type: FieldType.Phone },
    ] }] },
    { id: "lead-ownership", title: "Lead owner & address", subtitle: "Assign the lead and record the company location.", icon: <PlaceOutlinedIcon />, sections: [
      { title: "Assigned lead owner", fields: [
        { name: "assignedAgent.name", label: "Owner name" },
        { name: "assignedAgent.email", label: "Owner email", type: FieldType.Email },
        { name: "assignedAgent.phone", label: "Owner phone", type: FieldType.Phone },
      ] },
      { title: "Address", fields: [{ name: "address", label: "Company address", type: FieldType.Address, gridSize: { xs: 12, sm: 12 }, setValue: _form.setValue as unknown as PolyFormProps<AddEditLeadValues>["setValue"], trigger: _form.trigger as unknown as PolyFormProps<AddEditLeadValues>["trigger"], allowedCountries: ["US", "CA", "GB", "IN"] }] },
    ] },
    { id: "lead-notes", title: "Lead notes", subtitle: "Capture context for the next customer conversation.", icon: <NotesOutlinedIcon />, sections: [{ fields: [{ name: "notes", label: "Notes", type: FieldType.Textarea, rows: 5, gridSize: { xs: 12, sm: 12 } }] }] },
  ];
}

export function AddEditLead({ mode = "add", initialValues, onSubmit, disabled, submitLabel = mode === "edit" ? "Save lead" : "Create lead", testData = leadFormTestData, testId = "add-edit-lead", className, style }: Readonly<AddEditLeadProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => normalize({ ...leadFormTestData, ...testData }), [testData]);
  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor mode={mode} initialValues={normalized} cards={cards} validate={validate} onSubmit={onSubmit} disabled={disabled} submitLabel={submitLabel} testData={normalizedTestData} successMessage={mode === "edit" ? "Lead changes saved." : "Lead created successfully."} testId={testId} />
    </div>
  );
}

export default AddEditLead;
