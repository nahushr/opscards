import { useMemo, useState, type CSSProperties } from "react";
import { OpsText, type OpsTextProps } from "../Primitives/typography";
import styles from "../../styles/developerDocs.module.scss";

type DocsTextSize = "body" | "compact" | "label" | "caption" | "section" | "title" | "code";

interface DocsTextProps extends Omit<OpsTextProps, "kind"> {
  size?: DocsTextSize;
}

const docsTextStyles: Record<DocsTextSize, Pick<CSSProperties, "fontSize" | "lineHeight" | "fontWeight">> = {
  body: { fontSize: "15px", lineHeight: 1.5, fontWeight: 400 },
  compact: { fontSize: "14px", lineHeight: 1.45, fontWeight: 500 },
  label: { fontSize: "13px", lineHeight: 1.4, fontWeight: 600 },
  caption: { fontSize: "12px", lineHeight: 1.4, fontWeight: 500 },
  section: { fontSize: "18px", lineHeight: 1.3, fontWeight: 700 },
  title: { fontSize: "26px", lineHeight: 1.2, fontWeight: 750 },
  code: { fontSize: "12px", lineHeight: 1.55, fontWeight: 400 },
};

/** OpsText based typography for the documentation surfaces, with shared readable size tokens. */
function DocsText({ size = "body", sx: customSx, ...props }: DocsTextProps): JSX.Element {
  return (
    <OpsText
      kind="inherit"
      sx={{
        fontFamily: size === "code" ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" : "inherit",
        ...docsTextStyles[size],
        ...(customSx && !Array.isArray(customSx) && typeof customSx !== "function" ? customSx : {}),
      }}
      {...props}
    />
  );
}

export type DeveloperDocsHttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface DeveloperDocsField {
  name: string;
  type: string;
  required: boolean;
  description: string;
  example: string;
}

export interface DeveloperDocsGuardrail {
  rule: string;
  detail: string;
}

export interface DeveloperDocsEndpoint {
  id: string;
  title: string;
  summary: string;
  method: DeveloperDocsHttpMethod;
  path: string;
  auth: "none" | "bearer";
  feature: string;
  permission?: string;
  requestFields?: readonly DeveloperDocsField[];
  pathParams?: readonly DeveloperDocsField[];
  queryParams?: readonly DeveloperDocsField[];
  guardrails?: readonly DeveloperDocsGuardrail[];
  curl: string;
  responseStatus: string;
  responseBody: string;
}

export interface DeveloperDocsSection {
  id: string;
  label: string;
  description?: string;
  endpoints: readonly DeveloperDocsEndpoint[];
}

export interface DeveloperDocsSectionGroup {
  id: string;
  label: string;
  sectionIds: readonly string[];
}

export interface DeveloperDocsData {
  groups: readonly DeveloperDocsSectionGroup[];
  sections: readonly DeveloperDocsSection[];
}

export interface DeveloperDocsFieldTableLabels {
  field: string;
  type: string;
  requirement: string;
  description: string;
  example: string;
  required: string;
  optional: string;
  empty: string;
}

export interface DeveloperDocsCodeBlockLabels {
  copy: string;
}

export interface DeveloperDocsEndpointCardLabels {
  publicAccess: string;
  bearerAccess: string;
  featurePrefix: string;
  permissionPrefix: string;
  noPermission: string;
  requestFields: string;
  guardrails: string;
  requestExample: string;
  response: string;
  curlLabel: string;
  curlLanguage: string;
  jsonLanguage: string;
  noResponseBody: string;
  fieldTable: DeveloperDocsFieldTableLabels;
  codeBlock: DeveloperDocsCodeBlockLabels;
}

export interface DeveloperDocsLabels {
  pageEyebrow: string;
  title: string;
  description: string;
  searchPlaceholder: string;
  clearSearch: string;
  sectionCount: string;
  endpointCount: string;
  endpointCountSingular: string;
  endpointCountPlural: string;
  searchResultsCount: string;
  noSearchResults: string;
  apiAreas: string;
  documentationSection: string;
  noEndpoints: string;
  noSections: string;
  endpoint: DeveloperDocsEndpointCardLabels;
}

export interface DeveloperDocsCodeBlockProps {
  label: string;
  code: string;
  language?: string;
  emptyMessage?: string;
  labels: DeveloperDocsCodeBlockLabels;
  onCopy?: (code: string, label: string) => void;
}

export interface DeveloperDocsFieldTableProps {
  fields: readonly DeveloperDocsField[];
  labels: DeveloperDocsFieldTableLabels;
}

export interface DeveloperDocsEndpointCardProps {
  endpoint: DeveloperDocsEndpoint;
  labels: DeveloperDocsEndpointCardLabels;
  onCopy?: (code: string, label: string) => void;
}

export interface DeveloperDocsProps {
  data: DeveloperDocsData;
  labels: DeveloperDocsLabels;
  initialSectionId?: string;
  initialEndpointId?: string;
  onSectionChange?: (section: DeveloperDocsSection) => void;
  onEndpointChange?: (endpoint: DeveloperDocsEndpoint) => void;
  onCopy?: (code: string, label: string) => void;
}

const methodClass: Record<DeveloperDocsHttpMethod, string> = {
  GET: styles.methodGet,
  POST: styles.methodPost,
  PUT: styles.methodPut,
  PATCH: styles.methodPatch,
  DELETE: styles.methodDelete,
};

export function DeveloperDocsCodeBlock({
  label,
  code,
  language = "text",
  emptyMessage = "No response body",
  labels,
  onCopy,
}: DeveloperDocsCodeBlockProps): JSX.Element {
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Copy feedback still reaches the host in restricted clipboard contexts.
    }
    onCopy?.(code, label);
  };

  return (
    <section className={styles.codePanel} aria-label={`${label} code sample`}>
      <div className={styles.codeToolbar}>
        <div className={styles.codeLabel}>
          <DocsText className={styles.languageBadge} size="caption" component="span">{language}</DocsText>
          <DocsText size="compact" component="strong">{label}</DocsText>
        </div>
        <button className={styles.copyButton} type="button" onClick={() => void copy()}>
          <span aria-hidden="true">▣</span> <DocsText size="label" component="span">{labels.copy}</DocsText>
        </button>
      </div>
      <pre className={styles.code}><DocsText size="code" component="code">{code || emptyMessage}</DocsText></pre>
    </section>
  );
}

export function DeveloperDocsFieldTable({
  fields,
  labels,
}: DeveloperDocsFieldTableProps): JSX.Element {
  if (fields.length === 0) {
    return <DocsText className={styles.emptyHint} size="compact" component="p">{labels.empty}</DocsText>;
  }

  return (
    <div className={styles.fieldTable} role="table" aria-label="Request fields">
      <div className={`${styles.fieldRow} ${styles.fieldHeader}`} role="row">
        <DocsText size="label" component="span" role="columnheader">{labels.field}</DocsText>
        <DocsText size="label" component="span" role="columnheader">{labels.type}</DocsText>
        <DocsText size="label" component="span" role="columnheader">{labels.requirement}</DocsText>
        <DocsText size="label" component="span" role="columnheader">{labels.description}</DocsText>
        <DocsText size="label" component="span" role="columnheader">{labels.example}</DocsText>
      </div>
      {fields.map((field) => (
        <div className={styles.fieldRow} role="row" key={`${field.name}-${field.type}`}>
          <DocsText className={styles.fieldName} size="code" component="code" role="cell">{field.name}</DocsText>
          <DocsText className={styles.fieldType} size="code" component="code" role="cell">{field.type}</DocsText>
          <DocsText size="compact" component="span" role="cell">
            <DocsText className={field.required ? styles.required : styles.optional} size="caption" component="span">
              {field.required ? labels.required : labels.optional}
            </DocsText>
          </DocsText>
          <DocsText className={styles.fieldDescription} size="compact" component="span" role="cell">{field.description}</DocsText>
          <DocsText className={styles.fieldExample} size="code" component="code" role="cell">{field.example}</DocsText>
        </div>
      ))}
    </div>
  );
}

const SectionTitle = ({ children }: { children: string }): JSX.Element => (
  <DocsText className={styles.sectionTitle} size="section" component="h3"><span aria-hidden="true">⌘</span>{children}</DocsText>
);

export function DeveloperDocsEndpointCard({
  endpoint,
  labels,
  onCopy,
}: DeveloperDocsEndpointCardProps): JSX.Element {
  const fields = [
    ...(endpoint.requestFields ?? []),
    ...(endpoint.pathParams ?? []),
    ...(endpoint.queryParams ?? []),
  ];
  const guardrails = endpoint.guardrails ?? [];

  return (
    <article className={styles.endpointCard}>
      <header className={styles.endpointHeader}>
        <div className={styles.routeBlock}>
          <div className={styles.routeLine}>
            <DocsText className={`${styles.methodBadge} ${methodClass[endpoint.method]}`} size="caption" component="span">
              {endpoint.method}
            </DocsText>
            <DocsText className={styles.path} size="code" component="code">{endpoint.path}</DocsText>
          </div>
          <DocsText size="section" component="h2">{endpoint.title}</DocsText>
          <DocsText size="body" component="p">{endpoint.summary}</DocsText>
        </div>
        <div className={styles.metaChips}>
          <DocsText className={endpoint.auth === "none" ? styles.publicChip : styles.authChip} size="caption" component="span">
            {endpoint.auth === "none" ? labels.publicAccess : labels.bearerAccess}
          </DocsText>
          <DocsText className={styles.metaChip} size="caption" component="span">{labels.featurePrefix} · {endpoint.feature}</DocsText>
          <DocsText className={styles.metaChip} size="caption" component="span">{labels.permissionPrefix} · {endpoint.permission ?? labels.noPermission}</DocsText>
          <DocsText className={styles.metaChip} size="caption" component="span">{endpoint.responseStatus}</DocsText>
        </div>
      </header>

      <div className={styles.endpointBody}>
        <div className={styles.requestColumn}>
          {fields.length > 0 && (
            <section className={styles.docsSection}>
              <SectionTitle>{labels.requestFields}</SectionTitle>
              <DeveloperDocsFieldTable fields={fields} labels={labels.fieldTable} />
            </section>
          )}
          {guardrails.length > 0 && (
            <section className={styles.docsSection}>
              <SectionTitle>{labels.guardrails}</SectionTitle>
              <div className={styles.guardrailList}>
                {guardrails.map((item) => (
                  <div className={styles.guardrailItem} key={`${item.rule}-${item.detail}`}>
                    <DocsText size="compact" component="strong">{item.rule}</DocsText><DocsText size="compact" component="span">{item.detail}</DocsText>
                  </div>
                ))}
              </div>
            </section>
          )}
          <section className={styles.docsSection}>
            <SectionTitle>{labels.requestExample}</SectionTitle>
            <DeveloperDocsCodeBlock label={labels.curlLabel} language={labels.curlLanguage} code={endpoint.curl} labels={labels.codeBlock} onCopy={onCopy} />
          </section>
        </div>
        <section className={`${styles.docsSection} ${styles.responseColumn}`}>
          <SectionTitle>{labels.response}</SectionTitle>
          <DeveloperDocsCodeBlock
            label={`JSON · ${endpoint.responseStatus}`}
            language={labels.jsonLanguage}
            code={endpoint.responseBody}
            emptyMessage={labels.noResponseBody}
            labels={labels.codeBlock}
            onCopy={onCopy}
          />
        </section>
      </div>
    </article>
  );
}

export function DeveloperDocs({
  data,
  labels,
  initialSectionId,
  initialEndpointId,
  onSectionChange,
  onEndpointChange,
  onCopy,
}: DeveloperDocsProps): JSX.Element {
  const { groups, sections } = data;
  const firstSection = sections[0];
  const [selectedSectionId, setSelectedSectionId] = useState(
    initialSectionId && sections.some((section) => section.id === initialSectionId)
      ? initialSectionId
      : firstSection?.id ?? "",
  );
  const selectedSection = sections.find((section) => section.id === selectedSectionId) ?? firstSection;
  const [selectedEndpointId, setSelectedEndpointId] = useState(
    initialEndpointId ?? selectedSection?.endpoints[0]?.id ?? "",
  );
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const sectionById = useMemo(
    () => new Map(sections.map((section) => [section.id, section])),
    [sections],
  );
  const matchingEndpoints = useMemo(() => {
    if (!normalizedQuery) return [];
    return sections.flatMap((section) => section.endpoints
      .filter((endpoint) => [section.label, endpoint.title, endpoint.summary, endpoint.path, endpoint.method, endpoint.feature]
        .some((value) => value.toLowerCase().includes(normalizedQuery)))
      .map((endpoint) => ({ section, endpoint })));
  }, [normalizedQuery, sections]);
  const selectedEndpoint = selectedSection?.endpoints.find((endpoint) => endpoint.id === selectedEndpointId)
    ?? selectedSection?.endpoints[0];

  const chooseSection = (section: DeveloperDocsSection): void => {
    setSelectedSectionId(section.id);
    setSelectedEndpointId(section.endpoints[0]?.id ?? "");
    onSectionChange?.(section);
    if (section.endpoints[0]) onEndpointChange?.(section.endpoints[0]);
  };

  const chooseEndpoint = (section: DeveloperDocsSection, endpoint: DeveloperDocsEndpoint): void => {
    if (selectedSectionId !== section.id) {
      setSelectedSectionId(section.id);
      onSectionChange?.(section);
    }
    setSelectedEndpointId(endpoint.id);
    setQuery("");
    onEndpointChange?.(endpoint);
  };

  return (
    <div className={styles.developerDocs}>
      <header className={styles.pageHeader}>
        <div>
          <DocsText className={styles.eyebrow} size="label" component="span">{labels.pageEyebrow}</DocsText>
          <DocsText size="title" component="h1">{labels.title}</DocsText>
          <DocsText size="body" component="p">{labels.description}</DocsText>
        </div>
        <div className={styles.docStats}>
          <DocsText size="label" component="span"><DocsText size="section" component="strong">{sections.length}</DocsText> {labels.sectionCount}</DocsText>
          <DocsText size="label" component="span"><DocsText size="section" component="strong">{sections.reduce((count, section) => count + section.endpoints.length, 0)}</DocsText> {labels.endpointCount}</DocsText>
        </div>
      </header>

      <div className={styles.searchWrap}>
        <span aria-hidden="true">⌕</span>
        <input
          aria-label="Search API documentation"
          placeholder={labels.searchPlaceholder}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        {query && <button type="button" onClick={() => setQuery("")}><DocsText size="label" component="span">{labels.clearSearch}</DocsText></button>}
      </div>

      {normalizedQuery && (
        <div className={styles.searchResults}>
          <DocsText className={styles.searchCount} size="label" component="span">{labels.searchResultsCount.replace("{count}", String(matchingEndpoints.length))}</DocsText>
          {matchingEndpoints.map(({ section, endpoint }) => (
            <button
              className={styles.searchResult}
              type="button"
              key={`${section.id}-${endpoint.id}`}
              onClick={() => chooseEndpoint(section, endpoint)}
            >
              <DocsText className={`${styles.methodBadge} ${methodClass[endpoint.method]}`} size="caption" component="span">{endpoint.method}</DocsText>
              <span><DocsText size="compact" component="strong">{endpoint.title}</DocsText><DocsText size="caption" component="small">{section.label} · {endpoint.path}</DocsText></span>
            </button>
          ))}
          {matchingEndpoints.length === 0 && <DocsText className={styles.emptyHint} size="compact" component="p">{labels.noSearchResults}</DocsText>}
        </div>
      )}

      <div className={styles.workspace}>
        <aside className={styles.featureNav} aria-label="API documentation sections">
          <div className={styles.navHeading}>
            <DocsText size="compact" component="strong">{labels.apiAreas}</DocsText>
            <DocsText size="caption" component="span">{sections.length} {labels.sectionCount}</DocsText>
          </div>
          {groups.map((group) => {
            const groupSections = group.sectionIds
              .map((id) => sectionById.get(id))
              .filter((section): section is DeveloperDocsSection => section !== undefined);
            if (groupSections.length === 0) return null;
            return (
              <div className={styles.featureGroup} key={group.id}>
                <DocsText size="label" component="h2">{group.label}</DocsText>
                {groupSections.map((section) => (
                  <button
                    className={`${styles.sectionButton} ${selectedSection?.id === section.id ? styles.sectionButtonSelected : ""}`}
                    type="button"
                    key={section.id}
                    onClick={() => chooseSection(section)}
                  >
                    <DocsText size="compact" component="span">{section.label}</DocsText>
                    <DocsText size="caption" component="small">{section.endpoints.length} {section.endpoints.length === 1 ? labels.endpointCountSingular : labels.endpointCountPlural}</DocsText>
                  </button>
                ))}
              </div>
            );
          })}
        </aside>

        <main className={styles.documentation}>
          {selectedSection ? (
            <>
              <div className={styles.endpointNav} aria-label={`${selectedSection.label} endpoints`}>
                <div className={styles.sectionIntro}>
                  <DocsText className={styles.eyebrow} size="label" component="span">{labels.documentationSection}</DocsText>
                  <DocsText size="section" component="h2">{selectedSection.label}</DocsText>
                  {selectedSection.description && <DocsText size="body" component="p">{selectedSection.description}</DocsText>}
                </div>
                <div className={styles.endpointTabs} role="tablist">
                  {selectedSection.endpoints.map((endpoint) => (
                    <button
                      className={`${styles.endpointTab} ${selectedEndpoint?.id === endpoint.id ? styles.endpointTabSelected : ""}`}
                      key={endpoint.id}
                      type="button"
                      role="tab"
                      aria-selected={selectedEndpoint?.id === endpoint.id}
                      onClick={() => chooseEndpoint(selectedSection, endpoint)}
                    >
                      <DocsText className={`${styles.methodBadge} ${methodClass[endpoint.method]}`} size="caption" component="span">{endpoint.method}</DocsText>
                      <DocsText size="compact" component="span">{endpoint.title}</DocsText>
                    </button>
                  ))}
                  {selectedSection.endpoints.length === 0 && <DocsText className={styles.emptyHint} size="compact" component="span">{labels.noEndpoints}</DocsText>}
                </div>
              </div>
              {selectedEndpoint && <DeveloperDocsEndpointCard endpoint={selectedEndpoint} labels={labels.endpoint} onCopy={onCopy} />}
            </>
          ) : (
            <DocsText className={styles.emptyState} size="body" component="div">{labels.noSections}</DocsText>
          )}
        </main>
      </div>
    </div>
  );
}
