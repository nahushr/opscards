import type { ComponentDoc } from "../../../types";

export const addEditWebTemplateApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-web-template",
  name: "AddEditWebTemplate",
  description: "Storefront template editor based on Content & Storefront, with identity, payment and catalog controls, product selection, notes, and the live multi-file website editor.",
  tags: ["Storefront", "Website project", "Payments", "Catalog", "Editor"],
  props: [
    { name: "data", type: "AddEditWebTemplateData", required: true, description: "Current storefront values and WebsiteProject files." },
    { name: "options", type: "AddEditWebTemplateOptions", required: true, description: "Host supplied payment methods, catalog filters and sort options, theme modes, and available products." },
    { name: "labels", type: "AddEditWebTemplateLabels", required: true, description: "Copy for each form field and master card." },
    { name: "productRows", type: "readonly GridValidRowModel[]", required: false, description: "Client-side product rows shown in the embedded storefront catalog picker when ProductGrid endpoints are not supplied." },
    { name: "productGridProps", type: "Partial<ProductGridProps>", required: false, description: "Overrides for the embedded ProductGrid, including server endpoints, columns, and variant details." },
    { name: "onFieldChange", type: "(field, value) => void", required: true, description: "Receives identity, setting, product, note, and project file changes." },
    { name: "onCheckDomain", type: "(domain: string) => void", required: false, description: "Host callback for domain availability checks." },
    { name: "onFillTestData", type: "() => void", required: false, description: "Optional host callback for filling example form data." },
    { name: "onSave", type: "(data: AddEditWebTemplateData) => void", required: false, description: "Host callback for saving the storefront template." },
    { name: "disabled", type: "boolean", required: false, description: "Disables form editing." },
    { name: "saving", type: "boolean", required: false, description: "Disables save-sensitive controls and reflects a save in progress." },
  ],
  dataSchema: {
    name: "AddEditWebTemplateData",
    description: "Values mirror the Content & Storefront AddWebTemplates form and add the selected product IDs for its storefront catalog.",
    typescriptInterface: `interface AddEditWebTemplateData {
  templateName: string;
  domain: string;
  logoUrl: string;
  isPublished: boolean;
  notes: string;
  productIds: readonly number[];
  paymentMethods: readonly string[];
  filterOptions: readonly string[];
  sortOptions: readonly string[];
  themeColor: string;
  themeMode: "SYSTEM" | "LIGHT" | "DARK";
  themeToggleEnabled: boolean;
  websiteProject: WebsiteProject;
  previewValues?: Readonly<Record<string, string>>;
}`,
    fields: [
      { name: "templateName / domain / logoUrl / isPublished", type: "string / string / string / boolean", required: true, description: "Storefront identity and publish state." },
      { name: "paymentMethods / filterOptions / sortOptions", type: "readonly string[]", required: true, description: "Enabled payment providers and catalog browsing controls." },
      { name: "themeColor / themeMode / themeToggleEnabled", type: "string / theme mode / boolean", required: true, description: "Storefront appearance and shopper theme switching." },
      { name: "productIds", type: "readonly number[]", required: true, description: "Products selected for the storefront catalog." },
      { name: "websiteProject", type: "WebsiteProject", required: true, description: "Folders and source files edited by the shared WebsiteProjectEditor." },
      { name: "notes", type: "string", required: true, description: "Internal storefront notes. The data interface requires this field." },
      { name: "previewValues", type: "Readonly<Record<string, string>>", required: false, description: "Template preview substitution values supplied to the WebsiteProjectEditor." },
    ],
  },
};
