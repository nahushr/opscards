import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import { CodeEditorInput, SegmentedTabsInput, TextFieldInput } from "@simplishelf/polyform";
import { PolyFormActionButton } from "../Content/PolyFormCards";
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
    changes: Partial<Pick<EmailReceiptTemplateRecord, "subject" | "htmlContent" | "plainTextContent">>,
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
    : `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:24px;background:#f4f7f5;color:#243b39;font:14px/1.55 Inter,Arial,sans-serif}body>table{margin-left:auto!important;margin-right:auto!important}</style></head><body>${html}</body></html>`;
  return DOMPurify.sanitize(document, { WHOLE_DOCUMENT: true });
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
  const template = data.templates.find((item) => item.id === data.selectedTemplateId) ?? data.templates[0];
  const navigationData = useMemo(() => createNavigationData(data.templates), [data.templates]);
  const variables = useMemo(() => template ? collectVariables(template) : [], [template]);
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
    <section className={styles.editor} aria-label={labels.title}>
      <header className={styles.editorHeader}>
        <div>
          <h2 className={styles.editorTitle}>{labels.title}</h2>
          <p className={styles.editorSubtitle}>{labels.subtitle}</p>
        </div>
        {onSave && (
          <PolyFormActionButton
            appearance="teal"
            disabled={disabled || saving}
            onClick={() => onSave(template)}
            type="button"
          >
            {saving ? labels.saving : labels.save}
          </PolyFormActionButton>
        )}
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

        <div className={styles.templatePanel}>
          <div className={styles.templateHeading}>
            <div className={styles.templateIdentity}>
              <h3>{template.label}</h3>
              <span className={styles.templateType}>{template.templateType === "receipt" ? labels.receiptType : labels.emailType}</span>
            </div>
            <code className={styles.templateKey}>{template.emailKey}</code>
          </div>

          <div className={styles.variableSection}>
            <span className={styles.sectionLabel}>{labels.requiredVariables}</span>
            <div className={styles.variableList}>
              {template.requiredVariables.map((variable) => <code className={styles.variableChip} key={variable}>{`{{${variable}}}`}</code>)}
              {template.requiredVariables.length === 0 && <span className={styles.noVariables}>No required variables</span>}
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

            <CodeEditorInput
              label={labels.htmlContent}
              language="html"
              value={template.htmlContent}
              maxHeight="24rem"
              showLanguageSelector={false}
              disabled={disabled}
              onChange={(value) => onTemplateChange(template.id, { htmlContent: value })}
            />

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

          <details className={styles.previewValues}>
            <summary>{labels.previewValues} <span>{variables.length}</span></summary>
            <p>{labels.previewValuesDescription}</p>
            <div className={styles.previewValuesGrid}>
              {variables.map((variable) => (
                <TextFieldInput
                  key={variable}
                  label={`{{${variable}}}`}
                  value={data.previewValues?.[variable] ?? ""}
                  placeholder={`Sample ${variable.replace(/_/g, " ")}`}
                  disabled={disabled || !onPreviewValueChange}
                  multiline={isHtmlVariable(variable)}
                  minRows={isHtmlVariable(variable) ? 2 : undefined}
                  maxRows={isHtmlVariable(variable) ? 4 : undefined}
                  onChange={(event) => onPreviewValueChange?.(variable, event.target.value)}
                />
              ))}
            </div>
          </details>

          <section className={styles.renderedSection}>
            <div className={styles.renderedHeading}>
              <div>
                <h3>{labels.renderedPreview}</h3>
                <p>{template.notes}</p>
              </div>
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
          </section>
        </div>
      </div>
    </section>
  );
}
