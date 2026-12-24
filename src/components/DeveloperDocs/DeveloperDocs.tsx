import { useMemo, useState } from "react";
import styles from "../../styles/developerDocs.module.scss";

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
          <span className={styles.languageBadge}>{language}</span>
          <strong>{label}</strong>
        </div>
        <button className={styles.copyButton} type="button" onClick={() => void copy()}>
          <span aria-hidden="true">▣</span> {labels.copy}
        </button>
      </div>
      <pre className={styles.code}><code>{code || emptyMessage}</code></pre>
    </section>
  );
}

export function DeveloperDocsFieldTable({
  fields,
  labels,
}: DeveloperDocsFieldTableProps): JSX.Element {
  if (fields.length === 0) {
    return <p className={styles.emptyHint}>{labels.empty}</p>;
  }

  return (
    <div className={styles.fieldTable} role="table" aria-label="Request fields">
      <div className={`${styles.fieldRow} ${styles.fieldHeader}`} role="row">
        <span role="columnheader">{labels.field}</span>
        <span role="columnheader">{labels.type}</span>
        <span role="columnheader">{labels.requirement}</span>
        <span role="columnheader">{labels.description}</span>
        <span role="columnheader">{labels.example}</span>
      </div>
      {fields.map((field) => (
        <div className={styles.fieldRow} role="row" key={`${field.name}-${field.type}`}>
          <code className={styles.fieldName} role="cell">{field.name}</code>
          <code className={styles.fieldType} role="cell">{field.type}</code>
          <span role="cell">
            <span className={field.required ? styles.required : styles.optional}>
              {field.required ? labels.required : labels.optional}
            </span>
          </span>
          <span className={styles.fieldDescription} role="cell">{field.description}</span>
          <code className={styles.fieldExample} role="cell">{field.example}</code>
        </div>
      ))}
    </div>
  );
}

const SectionTitle = ({ children }: { children: string }): JSX.Element => (
  <h3 className={styles.sectionTitle}><span aria-hidden="true">⌘</span>{children}</h3>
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
            <span className={`${styles.methodBadge} ${methodClass[endpoint.method]}`}>
              {endpoint.method}
            </span>
            <code className={styles.path}>{endpoint.path}</code>
          </div>
          <h2>{endpoint.title}</h2>
          <p>{endpoint.summary}</p>
        </div>
        <div className={styles.metaChips}>
          <span className={endpoint.auth === "none" ? styles.publicChip : styles.authChip}>
            {endpoint.auth === "none" ? labels.publicAccess : labels.bearerAccess}
          </span>
          <span className={styles.metaChip}>{labels.featurePrefix} · {endpoint.feature}</span>
          <span className={styles.metaChip}>{labels.permissionPrefix} · {endpoint.permission ?? labels.noPermission}</span>
          <span className={styles.metaChip}>{endpoint.responseStatus}</span>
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
                    <strong>{item.rule}</strong><span>{item.detail}</span>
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
          <span className={styles.eyebrow}>{labels.pageEyebrow}</span>
          <h1>{labels.title}</h1>
          <p>{labels.description}</p>
        </div>
        <div className={styles.docStats}>
          <span><strong>{sections.length}</strong> {labels.sectionCount}</span>
          <span><strong>{sections.reduce((count, section) => count + section.endpoints.length, 0)}</strong> {labels.endpointCount}</span>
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
        {query && <button type="button" onClick={() => setQuery("")}>{labels.clearSearch}</button>}
      </div>

      {normalizedQuery && (
        <div className={styles.searchResults}>
          <span className={styles.searchCount}>{labels.searchResultsCount.replace("{count}", String(matchingEndpoints.length))}</span>
          {matchingEndpoints.map(({ section, endpoint }) => (
            <button
              className={styles.searchResult}
              type="button"
              key={`${section.id}-${endpoint.id}`}
              onClick={() => chooseEndpoint(section, endpoint)}
            >
              <span className={`${styles.methodBadge} ${methodClass[endpoint.method]}`}>{endpoint.method}</span>
              <span><strong>{endpoint.title}</strong><small>{section.label} · {endpoint.path}</small></span>
            </button>
          ))}
          {matchingEndpoints.length === 0 && <p className={styles.emptyHint}>{labels.noSearchResults}</p>}
        </div>
      )}

      <div className={styles.workspace}>
        <aside className={styles.featureNav} aria-label="API documentation sections">
          <div className={styles.navHeading}>
            <strong>{labels.apiAreas}</strong>
            <span>{sections.length} {labels.sectionCount}</span>
          </div>
          {groups.map((group) => {
            const groupSections = group.sectionIds
              .map((id) => sectionById.get(id))
              .filter((section): section is DeveloperDocsSection => section !== undefined);
            if (groupSections.length === 0) return null;
            return (
              <div className={styles.featureGroup} key={group.id}>
                <h2>{group.label}</h2>
                {groupSections.map((section) => (
                  <button
                    className={`${styles.sectionButton} ${selectedSection?.id === section.id ? styles.sectionButtonSelected : ""}`}
                    type="button"
                    key={section.id}
                    onClick={() => chooseSection(section)}
                  >
                    <span>{section.label}</span>
                    <small>{section.endpoints.length} {section.endpoints.length === 1 ? labels.endpointCountSingular : labels.endpointCountPlural}</small>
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
                  <span className={styles.eyebrow}>{labels.documentationSection}</span>
                  <h2>{selectedSection.label}</h2>
                  {selectedSection.description && <p>{selectedSection.description}</p>}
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
                      <span className={`${styles.methodBadge} ${methodClass[endpoint.method]}`}>{endpoint.method}</span>
                      {endpoint.title}
                    </button>
                  ))}
                  {selectedSection.endpoints.length === 0 && <span className={styles.emptyHint}>{labels.noEndpoints}</span>}
                </div>
              </div>
              {selectedEndpoint && <DeveloperDocsEndpointCard endpoint={selectedEndpoint} labels={labels.endpoint} onCopy={onCopy} />}
            </>
          ) : (
            <div className={styles.emptyState}>{labels.noSections}</div>
          )}
        </main>
      </div>
    </div>
  );
}
