import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import AutoFixHighOutlinedIcon from "@mui/icons-material/AutoFixHighOutlined";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import PreviewOutlinedIcon from "@mui/icons-material/PreviewOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import { CodeEditorInput, SegmentedTabsInput, TextFieldInput } from "@simplishelf/polyform";
import { AppButton } from "@simplishelf/polyform/mui";
import { AppChip } from "../Primitives/display";
import { ProductDetailsCard } from "../Products/ProductDetailsCard";
import { EmailTemplateSidebarNavigation, type EmailTemplateSidebarNavigationData } from "../Navigation/EmailTemplateSidebarNavigation";
import styles from "../../styles/emailReceiptTemplates.module.scss";

export interface EmailReceiptTemplateRecord {
  id: string;
  emailKey: string;
  label: string;
  category: string;
  templateType: "email" | "receipt";
  subject: string;
  htmlContent: string;
  plainTextContent: string;
  requiredVariables: readonly string[];
  notes?: string;
}

export interface AddEditEmailReceiptTemplateData {
  templates: readonly EmailReceiptTemplateRecord[];
  selectedTemplateId: string;
  previewValues?: Readonly<Record<string, string>>;
}

export interface AddEditEmailReceiptTemplateLabels {
  title: string;
  subtitle: string;
  navigationTitle: string;
  navigationAriaLabel: string;
  emptyTemplates: string;
  subject: string;
  htmlContent: string;
  plainTextContent: string;
  requiredVariables: string;
  previewValues: string;
  previewValuesDescription: string;
  renderedPreview: string;
  htmlPreview: string;
  textPreview: string;
  emailType: string;
  receiptType: string;
  save: string;
  saving: string;
}

export interface AddEditEmailReceiptTemplateProps {
  data: AddEditEmailReceiptTemplateData;
  labels: AddEditEmailReceiptTemplateLabels;
  onTemplateSelect: (templateId: string) => void;
  onTemplateChange: (
    templateId: string,
    changes: Partial<Pick<EmailReceiptTemplateRecord, "subject" | "htmlContent" | "plainTextContent" | "requiredVariables">>,
  ) => void;
  onPreviewValueChange?: (variable: string, value: string) => void;
  onSave?: (template: EmailReceiptTemplateRecord) => void;
  disabled?: boolean;
  saving?: boolean;
}

type PreviewMode = "html" | "text";

const mergeVariablePattern = /\{\{\s*([^{}]+?)\s*\}\}/g;

const collectVariables = (template: EmailReceiptTemplateRecord): string[] => {
  const variables = new Set(template.requiredVariables);
  for (const content of [template.subject, template.htmlContent, template.plainTextContent]) {
    for (const match of content.matchAll(mergeVariablePattern)) {
      variables.add(match[1].trim());
    }
  }
  return [...variables];
};

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return entities[character];
});

const VOID_HTML_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr",
]);

function formatHtml(raw: string): string {
  const input = raw.trim();
  if (!input) return "";
  const tokens = input.replace(/>\s+</g, "><").split(/(<[^>]+>)/g).filter(Boolean);
  let indent = 0;
  const lines: string[] = [];

  for (const token of tokens) {
    const trimmed = token.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("</")) {
      indent = Math.max(0, indent - 1);
      lines.push(`${"  ".repeat(indent)}${trimmed}`);
      continue;
    }

    if (trimmed.startsWith("<")) {
      lines.push(`${"  ".repeat(indent)}${trimmed}`);
      const isSpecial = trimmed.startsWith("<!") || trimmed.startsWith("<?") || trimmed.endsWith("/>");
      const tagMatch = /^<([a-zA-Z0-9-]+)/.exec(trimmed);
      const tagName = tagMatch?.[1]?.toLowerCase() ?? "";
      if (!isSpecial && tagName && !VOID_HTML_TAGS.has(tagName)) {
        indent += 1;
      }
      continue;
    }

    lines.push(`${"  ".repeat(indent)}${trimmed}`);
  }

  return lines.join("\n");
}

const isHtmlVariable = (variable: string): boolean => variable.toLowerCase().endsWith("_html");

const replaceVariables = (
  content: string,
  variables: readonly string[],
  values: Readonly<Record<string, string>>,
  allowHtml: boolean,
): string => variables.reduce((result, variable) => {
  const value = values[variable];
  if (value === undefined || value.trim() === "") return result;
  const pattern = new RegExp(`\\{\\{\\s*${variable.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\}\\}`, "g");
  const replacement = allowHtml && isHtmlVariable(variable) ? value : escapeHtml(value);
  return result.replace(pattern, () => replacement);
}, content);

const renderDocument = (html: string): string => {
  const document = /<html[\s>]/i.test(html)
    ? html
    : `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:24px;background:#f4f7f5;color:#243b39;font:14px/1.55 Inter,Arial,sans-serif}</style></head><body>${html}</body></html>`;
  const previewLayout = `<style data-opscards-preview-layout>
    html,body{width:100%!important;min-width:100%!important;margin:0!important;}
    body{padding:0!important;overflow-x:hidden!important;}
    body>table[role="presentation"]{width:100%!important;max-width:none!important;margin:0!important;}
    body>table[role="presentation"]>tbody>tr>td>table[role="presentation"],
    body>table[role="presentation"]>tbody>tr>td[align="center"]>table[role="presentation"]{width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important;}
    @media(max-width:600px){body>table[role="presentation"]>tbody>tr>td{padding-left:12px!important;padding-right:12px!important;}}
  </style>`;
  const previewDocument = /<\/head>/i.test(document)
    ? document.replace(/<\/head>/i, `${previewLayout}</head>`)
    : /<body[\s>]/i.test(document)
      ? document.replace(/<body([\s>])/i, `<head>${previewLayout}</head><body$1`)
      : `<!doctype html><html><head>${previewLayout}</head><body>${document}</body></html>`;
  return DOMPurify.sanitize(previewDocument, { WHOLE_DOCUMENT: true });
};

const toPlainText = (value: string): string => {
  if (typeof DOMParser === "undefined") return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const parsed = new DOMParser().parseFromString(value, "text/html");
  return (parsed.body.textContent ?? "").replace(/\s+/g, " ").trim();
};

const createNavigationData = (templates: readonly EmailReceiptTemplateRecord[]): EmailTemplateSidebarNavigationData => {
  const groups = new Map<string, { id: string; label: string; templates: { id: string; label: string }[] }>();
  for (const template of templates) {
    let group = groups.get(template.category);
    if (!group) {
      group = { id: template.category.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label: template.category, templates: [] };
      groups.set(template.category, group);
    }
    group.templates.push({ id: template.id, label: template.label });
  }
  return { groups: [...groups.values()] };
};

/** Editable email and receipt template workspace with a safe, rendered HTML preview. */
export function AddEditEmailReceiptTemplate({
  data,
  labels,
  onTemplateSelect,
  onTemplateChange,
  onPreviewValueChange,
  onSave,
  disabled = false,
  saving = false,
}: Readonly<AddEditEmailReceiptTemplateProps>): JSX.Element {
  const [previewMode, setPreviewMode] = useState<PreviewMode>("html");
  const [newVariableName, setNewVariableName] = useState("");
  const template = data.templates.find((item) => item.id === data.selectedTemplateId) ?? data.templates[0];
  const navigationData = useMemo(() => createNavigationData(data.templates), [data.templates]);
  const variables = useMemo(() => template ? collectVariables(template) : [], [template]);

  const handleAddVariable = (): void => {
    if (!template) return;
    const cleaned = newVariableName
      .replace(/^\{\{|\}\}$/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/^_+|_+$/g, "");
    if (!cleaned) return;
    if (!template.requiredVariables.includes(cleaned)) {
      onTemplateChange(template.id, {
        requiredVariables: [...template.requiredVariables, cleaned],
      });
    }
    if (onPreviewValueChange && data.previewValues?.[cleaned] === undefined) {
      onPreviewValueChange(cleaned, "");
    }
    setNewVariableName("");
  };

  const handleDeleteVariable = (variableToDelete: string): void => {
    if (!template) return;
    onTemplateChange(template.id, {
      requiredVariables: template.requiredVariables.filter((variable) => variable !== variableToDelete),
    });
  };
  const renderedHtml = useMemo(() => {
    if (!template) return "";
    const html = replaceVariables(template.htmlContent, variables, data.previewValues ?? {}, true);
    return renderDocument(html);
  }, [data.previewValues, template, variables]);
  const renderedText = useMemo(() => {
    if (!template) return "";
    const plainText = template.plainTextContent.trim() || toPlainText(template.htmlContent);
    const textValues = Object.fromEntries(
      Object.entries(data.previewValues ?? {}).map(([key, value]) => [key, isHtmlVariable(key) ? toPlainText(value) : value]),
    );
    return replaceVariables(plainText, variables, textValues, false);
  }, [data.previewValues, template, variables]);

  if (!template) {
    return <div className={styles.emptyState}>{labels.emptyTemplates}</div>;
  }

  return (
    <div style={{ display: "grid", gap: 14, width: "100%", minWidth: 0 }}>
      {onSave && (
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", width: "100%" }}>
          <AppButton
            variant="contained"
            startIcon={<SaveOutlinedIcon fontSize="small" />}
            disabled={disabled || saving}
            onClick={() => onSave(template)}
            type="button"
            sx={{
              backgroundColor: "#087d70",
              color: "#ffffff",
              fontWeight: 700,
              textTransform: "none",
              borderRadius: "8px",
              px: 2.25,
              py: 1,
              boxShadow: "0 1px 2px rgb(6 106 96 / 20%)",
              "&:hover": {
                backgroundColor: "#066a60",
                boxShadow: "0 2px 6px rgb(6 106 96 / 28%)",
              },
              "&.Mui-disabled": {
                backgroundColor: "#9ccac4",
                color: "#ffffff",
              },
            }}
          >
            {saving ? labels.saving : labels.save}
          </AppButton>
        </div>
      )}

      <section className={styles.editor} aria-label={labels.title}>
        <header className={styles.editorHeader}>
          <div>
            <h2 className={styles.editorTitle}>{labels.title}</h2>
            <p className={styles.editorSubtitle}>{labels.subtitle}</p>
          </div>
        </header>

      <div className={styles.workspace}>
        <aside className={styles.navigationPanel}>
          <EmailTemplateSidebarNavigation
            data={navigationData}
            labels={{ title: labels.navigationTitle, navigation: labels.navigationAriaLabel, empty: labels.emptyTemplates }}
            selectedId={template.id}
            disabled={disabled}
            onSelect={onTemplateSelect}
          />
        </aside>

        <div style={{ display: "grid", gap: 18, width: "100%", minWidth: 0 }}>
          {/* Master Card 1: Template Details & Source */}
          <ProductDetailsCard
            testId="email-receipt-template-editor-card"
            icon={<CodeOutlinedIcon />}
            title={template.label}
            subtitle={template.notes}
          >
            <div style={{ display: "grid", gap: 18, width: "100%", minWidth: 0 }}>
              <div className={styles.variableSection}>
                <span className={styles.sectionLabel}>{labels.requiredVariables}</span>
                <div className={styles.variableList}>
                  {template.requiredVariables.map((variable) => (
                    <AppChip
                      key={variable}
                      size="small"
                      label={`{{${variable}}}`}
                      onDelete={disabled ? undefined : () => handleDeleteVariable(variable)}
                      sx={{
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#0f5c52",
                        backgroundColor: "#eaf6f0",
                        border: "1px solid #c6e2d5",
                        borderRadius: "6px",
                        "& .MuiChip-deleteIcon": {
                          color: "#3d7a6e",
                          fontSize: 16,
                          "&:hover": {
                            color: "#b42318",
                          },
                        },
                      }}
                    />
                  ))}
                  {template.requiredVariables.length === 0 && <span className={styles.noVariables}>No required variables</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, width: "100%" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <TextFieldInput
                      size="small"
                      fullWidth
                      placeholder="Add variable (e.g. tracking_url)"
                      value={newVariableName}
                      disabled={disabled}
                      onChange={(event) => setNewVariableName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          handleAddVariable();
                        }
                      }}
                      inputProps={{ "data-test-id": "email-receipt-template-new-variable" }}
                    />
                  </div>
                  <AppButton
                    variant="contained"
                    startIcon={<AddRoundedIcon fontSize="small" />}
                    disabled={disabled || !newVariableName.trim()}
                    onClick={handleAddVariable}
                    type="button"
                    sx={{
                      backgroundColor: "#087d70",
                      color: "#ffffff",
                      fontWeight: 700,
                      textTransform: "none",
                      borderRadius: "8px",
                      px: 2,
                      py: 0.9,
                      whiteSpace: "nowrap",
                      boxShadow: "0 1px 2px rgb(6 106 96 / 20%)",
                      "&:hover": {
                        backgroundColor: "#066a60",
                        boxShadow: "0 2px 6px rgb(6 106 96 / 28%)",
                      },
                      "&.Mui-disabled": {
                        backgroundColor: "#9ccac4",
                        color: "#ffffff",
                      },
                    }}
                  >
                    Add variable
                  </AppButton>
                </div>
              </div>

              <div className={styles.templateFields}>
                <TextFieldInput
                  label={labels.subject}
                  fullWidth
                  value={template.subject}
                  disabled={disabled}
                  onChange={(event) => onTemplateChange(template.id, { subject: event.target.value })}
                  inputProps={{ "data-test-id": "email-receipt-template-subject" }}
                />

                <div style={{ display: "grid", gap: 6, width: "100%", minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#1e362b" }}>
                      {labels.htmlContent}
                    </span>
                    <AppButton
                      type="button"
                      variant="outlined"
                      size="small"
                      startIcon={<AutoFixHighOutlinedIcon fontSize="small" />}
                      disabled={disabled || !template.htmlContent.trim()}
                      onClick={() => onTemplateChange(template.id, { htmlContent: formatHtml(template.htmlContent) })}
                      sx={{
                        borderColor: "#b8d9c9",
                        color: "#087d70",
                        backgroundColor: "#ffffff",
                        fontWeight: 700,
                        fontSize: 12,
                        textTransform: "none",
                        borderRadius: "7px",
                        py: 0.4,
                        px: 1.4,
                        "&:hover": {
                          borderColor: "#087d70",
                          backgroundColor: "#eef8f3",
                        },
                      }}
                    >
                      Prettify HTML
                    </AppButton>
                  </div>
                  <CodeEditorInput
                    label=""
                    language="html"
                    value={template.htmlContent}
                    maxHeight="24rem"
                    showLanguageSelector={false}
                    disabled={disabled}
                    onChange={(value) => onTemplateChange(template.id, { htmlContent: value })}
                  />
                </div>

                <TextFieldInput
                  label={labels.plainTextContent}
                  fullWidth
                  multiline
                  minRows={3}
                  maxRows={7}
                  value={template.plainTextContent}
                  disabled={disabled}
                  onChange={(event) => onTemplateChange(template.id, { plainTextContent: event.target.value })}
                  inputProps={{ "data-test-id": "email-receipt-template-plain-text" }}
                />
              </div>
            </div>
          </ProductDetailsCard>

          {/* Master Card 2: Preview Values */}
          <ProductDetailsCard
            testId="email-receipt-template-preview-values-card"
            icon={<TuneOutlinedIcon />}
            title={`${labels.previewValues} (${variables.length})`}
            subtitle={labels.previewValuesDescription}
          >
            <div className={styles.previewValuesGrid}>
              {variables.map((variable) => (
                <TextFieldInput
                  key={variable}
                  label={`{{${variable}}}`}
                  value={data.previewValues?.[variable] ?? ""}
                  placeholder={`Sample ${variable.replace(/_/g, " ")}`}
                  disabled={disabled || !onPreviewValueChange}
                  onChange={(event) => onPreviewValueChange?.(variable, event.target.value)}
                />
              ))}
            </div>
          </ProductDetailsCard>

          {/* Master Card 3: Rendered Preview */}
          <ProductDetailsCard
            testId="email-receipt-template-rendered-preview-card"
            icon={<PreviewOutlinedIcon />}
            title={labels.renderedPreview}
            subtitle={template.notes}
          >
            <div style={{ display: "grid", gap: 14, width: "100%", minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <SegmentedTabsInput
                  ariaLabel={labels.renderedPreview}
                  value={previewMode}
                  onChange={setPreviewMode}
                  options={[{ value: "html", label: labels.htmlPreview }, { value: "text", label: labels.textPreview }]}
                />
              </div>
              {previewMode === "html" ? (
                <iframe
                  className={styles.previewFrame}
                  title={`${template.label} ${labels.htmlPreview}`}
                  sandbox=""
                  srcDoc={renderedHtml}
                />
              ) : (
                <pre className={styles.previewText}>{renderedText || " "}</pre>
              )}
            </div>
          </ProductDetailsCard>
        </div>
      </div>
      </section>
    </div>
  );
}
