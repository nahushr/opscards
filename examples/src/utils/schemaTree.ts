import type { DataFieldDoc, DataSchemaDoc } from "../types";

interface TypeDefinition {
  kind: "interface" | "alias";
  body: string;
  extends?: string;
  parameters?: { name: string; defaultType?: string }[];
}

const sharedTypeDefinitions = `
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export interface ReactElement { type: string | Function; props: Readonly<Record<string, unknown>>; key?: string | null; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface OpsCardProps<TData> { data: TData; onClick?: (data: TData) => void; onHover?: (data: TData) => void; className?: string; style?: CSSProperties; disabledBgCard?: boolean; }
export interface RegionFormat { locale?: string; timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code"; }
export interface ProductImage { src: string; alt?: string; }
export interface GridPaginationModel { page: number; pageSize: number; }
export interface GridSortItem { field: string; sort?: "asc" | "desc" | null; }
export type GridSortModel = readonly GridSortItem[];
export interface GridFilterItem { id?: number | string; field: string; operator: string; value?: unknown; }
export interface GridFilterModel { items: readonly GridFilterItem[]; logicOperator?: "and" | "or"; quickFilterValues?: readonly unknown[]; }
export interface GridValidRowModel { id: string | number; [field: string]: unknown; }
export interface GridColDef { field: string; headerName?: string; type?: string; width?: number; minWidth?: number; maxWidth?: number; flex?: number; sortable?: boolean; filterable?: boolean; hideable?: boolean; align?: "left" | "center" | "right"; headerAlign?: "left" | "center" | "right"; }
export interface SuperDataGridFilterRule { id?: string; field: string; operator: string; value?: unknown; }
export interface SuperDataGridFilterGroup { id?: string; combinator: "and" | "or"; rules: readonly (SuperDataGridFilterRule | SuperDataGridFilterGroup)[]; }
export interface SuperDataGridFilterModel extends GridFilterModel { filterQuery?: SuperDataGridFilterGroup; }
export interface ProductStockLocation { id?: string | number; name: string; quantity?: number | null; packageQuantity?: number | null; }
export interface ProductStockLocationListLabels { title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string; packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string; unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string; summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string; productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string; }
export interface OpsAuditActor { id?: string | number; firstName?: string; lastName?: string; fullName?: string; name?: string; email?: string; loginName?: string; avatarUrl?: string; profilePicture?: string; profilePictureUrl?: string; photoUrl?: string; imageUrl?: string; }
export interface AuditTrailCardLabels { title: string; createdBy: string; modifiedBy: string; emptyValue: string; locale?: string; timeZone?: string; }
export interface SuperDataGridEndpoints<TRow = GridValidRowModel> { fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<TRow>>; getViews?: () => Promise<readonly SuperDataGridView[]>; addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>; deleteView?: (viewId: string) => Promise<void>; }
export interface SuperDataGridDataRequest { page: number; pageSize: number; viewId?: string | null; filterModel?: SuperDataGridFilterModel | null; sortModel?: GridSortModel; includeDeleted?: boolean; }
export interface SuperDataGridDataResponse<TRow> { rows: readonly TRow[]; rowCount: number; }
export interface SuperDataGridSaveViewPayload { viewId?: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridView { id: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridActionButtonsConfig { showView?: boolean; showEdit?: boolean; showDelete?: boolean; showDeactivate?: boolean; showRestore?: boolean; showShare?: boolean; }
export interface SuperDataGridToolbarConfig { disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; showAllView?: boolean; hideToolbar?: boolean; features?: readonly string[]; actions?: ReactNode; actionsPlacement?: "trailing" | "above"; onActionClick?: (feature: string) => void; }
export interface GridAuditActor extends OpsAuditActor {}
export interface SuperDataGridLabels {
  columns: Readonly<Record<string, string>>;
  toolbar: { accessibleName: string; views: string; viewsTooltip: string; clearSelection: string; clearSelectionTemplate: string; filter: string; filterTooltip: string; columns: string; columnsTooltipTemplate: string; columnsAriaTemplate: string; additionalColumns: string; density: string; densityTooltip: string; densityOptions: Readonly<Record<"compact" | "standard" | "comfortable", string>>; export: string; exportTooltip: string; exporting: string; exportingTooltip: string; exportFormats: Readonly<Record<"xlsx" | "csv" | "json" | "sql", string>>; resetToDefault: string; bulkDelete: string; selectedRowsTooltipTemplate: string; enableBulkDeleteHint: string; bulkDeleteWorking: string; includeDeleted: string; };
  pagination: { rowsPerPage: string; rangeTemplate: string; pagesAccessibleName: string };
  filterPanel: { title: string; subtitle: string; closeButtonLabel: string; removeAll: string; cancel: string; apply: string; addFilter: string };
  filterBuilder: { formAccessibleName: string; nestedFieldDescription: string; matchConditions: string; matchWithinGroup: string; combinators: Readonly<Record<"and" | "or", string>>; groupCombinatorAriaTemplate: string; addGroup: string; addSubgroup: string; removeGroupTemplate: string; condition: string; removeConditionTemplate: string; column: string; chooseColumn: string; operator: string; chooseOperator: string; value: string; chooseValue: string; enterValue: string; separateValuesPlaceholder: string; noValueRequired: string; conditionsAccessibleName: string; booleanValues: Readonly<Record<"true" | "false", string>>; operators: Readonly<Record<string, string>>; dateTimeZone: string; };
  addViewDialog: { addTitle: string; editTitle: string; subtitle: string; closeButtonLabel: string; cancel: string; save: string; saveChanges: string; nameLabel: string; namePlaceholder: string; notesLabel: string; notesPlaceholder: string; filterTitle: string; addCondition: string; emptyConditions: string };
  exportDialog: { titleTemplate: string; closeButtonLabel: string; cancel: string; description: string; currentView: string; currentViewDescription: string; allMatching: string; allMatchingDescription: string; getAllDataHint: string };
  selectionDialog: { titleTemplate: string; itemLabel: string; closeButtonLabel: string; cancel: string; currentPage: string; selectAll: string; selecting: string; descriptionTemplate: string; getAllRowsHint: string };
  savedViews: { accessibleName: string; workspaceLabel: string; title: string; addView: string; allData: string; allRows: string; emptyMessage: string; editTemplate: string; deleteTemplate: string; closePanel: string };
  noRows: { filteredTitle: string; filteredDescription: string; savedViewTitle: string; savedViewDescriptionTemplate: string; emptyTitle: string; emptyDescription: string };
  hostActions: { bulkActions: string; selectedTemplate: string; selectionHint: string };
  errors: { exportCreate: string; exportLoad: string; bulkDelete: string; selectAll: string };
  cells: { emptyValue: string; defaultCurrencyCode: string; metricList: { activeStatus: string; inactiveStatus: string; scheduledStatus: string; expiredStatus: string; booleanTrue: string; booleanFalse: string; colorValueAriaTemplate: string }; promotion: { discount: string; usageLimit: string; useSingular: string; usePlural: string; starts: string; expires: string; noExpiry: string; status: string; activeStatus: string; scheduledStatus: string; expiredStatus: string; inactiveStatus: string }; activityFallback: string; activityLevelAriaTemplate: string; columnSortHint: string; companyUnavailable: string; companyEmployeeLabel: string; companyRevenueLabel: string; quantityAriaLabel: string; packageWeightUnit: string; audience: { users: string; groups: string; ariaTemplate: string }; inventoryCounts: { products: string; packages: string; ariaTemplate: string }; actions: { activate: string; view: string; edit: string; deactivate: string; delete?: string; share: string; approve: string; reject: string; approved: string; rejected: string }; contactHistory: Record<string, string>; jsonPreview: Record<string, string>; peopleAuditPair: { assignedTo: string; createdBy: string }; placeSummary: Record<string, string>; titleDescription: Record<string, string>; priceBreakdown: { openTemplate: string; viewBreakdown: string; grandTotal: string; title: string; closeButtonLabel: string; lines: Readonly<Record<string, string>> }; productHtml: Record<string, string>; purchaseOrderDetails: Record<string, string>; purchaseOrderResources: Record<string, string>; shareActions: Record<string, string>; };
}
export interface ProductGalleryImage { src?: string; url?: string; alt?: string; label?: string; name?: string; key?: string; }
export type ProductGalleryImageSource = Readonly<Record<string, string>> | readonly (string | ProductGalleryImage)[];
export interface ProductImageGalleryLabels { galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string; noImagesMessage: string; imageUnavailableTemplate: string; productImagesAriaTemplate: string; openGalleryAriaTemplate: string; closeGalleryAriaTemplate: string; previousImageAriaLabel: string; nextImageAriaLabel: string; thumbnailsAriaLabel: string; chooseImageAriaLabel: string; showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string; imageCollectionCountTemplate: string; openGalleryLabel: string; openImageAriaTemplate: string; viewFullGalleryLabel: string; additionalImageTemplate: string; imageTypeLabels: Readonly<Record<string, string>>; keyboardNavigationHint?: string; variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string; modalTabsAriaLabel: string; photoTemplate: string; fallbackTabLabel: string; fallbackTabInitial: string; closeModalLabel: string; variantInspectorTitle: string; variantInspectorSubtitleTemplate: string; emptyVariantsMessage: string; unprovidedAttributeLabel: string; singleUnitPackageLabel: string; packageQuantityTemplate: string; colorSelectorLabel: string; sizeSelectorLabel: string; packagingSelectorLabel: string; selectPlaceholder: string; noSearchResultsTemplate: string; optionCountTemplate: string; availableLabel: string; noMatchLabel: string; packageUnitBadgeTemplate: string; packageSearchTemplate: string; colorSearchTemplate: string; sizeSearchTemplate: string; skuSearchPlaceholder: string; clearSkuSearchAriaLabel: string; noPhotographyTemplate: string; }
export interface GridIdentifierListLabels { titleTemplate: string; defaultSubtitle: string; emptyText: string; totalTemplate: string; identifiersAriaTemplate: string; triggerAriaTemplate: string; }
export interface GridExternalIdentifiersCellOptions { triggerLabel?: string; title?: string; subtitle?: string; emptyText?: string; listLabels?: GridIdentifierListLabels; }
export interface FulfillmentCenterDetailsCardLabels { rootAriaLabelTemplate: string; locationFallbackTemplate: string; fallbackInitials: string; fallbackContactName: string; fallbackRole: string; fallbackTag: string; distanceTemplate: string; approximateDistanceTemplate: string; distanceUnit: string; defaultPhoneCountry: string; emailTitleTemplate: string; phoneTitleTemplate: string; countryFallbackLabel: string; }
export interface PickupLocationInventoryDialogOptions { labels: { titleTemplate: string; tabsAriaLabel: string; productsTab: string; packagesTab: string; closeButtonLabel: string }; productGrid: PickupLocationInventoryGridOptions; packageGrid: PickupLocationInventoryGridOptions; maxWidth?: "xs" | "sm" | "md" | "lg" | "xl"; dataTestId?: string; }
export interface PickupLocationInventoryGridOptions { rows?: readonly GridValidRowModel[] | ((location: GridValidRowModel, counts: { products: number; packages: number }) => readonly GridValidRowModel[]); dataTestId?: string; labels?: SuperDataGridLabels; imageGalleryLabels?: ProductImageGalleryLabels; columnOptions?: Readonly<Record<string, unknown>>; columnTypes?: Readonly<Record<string, string>>; variantDetails?: ProductGridVariantOptions; endpoints?: SuperDataGridEndpoints; paginationMode?: "client" | "server"; filterMode?: "client" | "server"; sortingMode?: "client" | "server"; pageSizeOptions?: readonly number[]; gridPreferenceDefaultPageSize?: number; height?: number | string; minHeight?: number | string; }
export interface ProductGridVariantOptions { expandLabelTemplate: string; collapseLabelTemplate: string; productItemLabels: Readonly<Record<string, unknown>>; locationLabels: ProductStockLocationListLabels; imageGalleryLabels?: ProductImageGalleryLabels; testId?: string; }
`;

function scanDelimited(source: string, start: number, open: string, close: string): { body: string; end: number } | undefined {
  let depth = 0;
  let quote = "";
  let lineComment = false;
  let blockComment = false;
  for (let index = start; index < source.length; index += 1) {
    const current = source[index];
    const next = source[index + 1];
    if (lineComment) {
      if (current === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (current === "*" && next === "/") { blockComment = false; index += 1; }
      continue;
    }
    if (quote) {
      if (current === "\\") { index += 1; continue; }
      if (current === quote) quote = "";
      continue;
    }
    if (current === "/" && next === "/") { lineComment = true; index += 1; continue; }
    if (current === "/" && next === "*") { blockComment = true; index += 1; continue; }
    if (current === "\"" || current === "'" || current === "`") { quote = current; continue; }
    if (current === open) depth += 1;
    if (current === close) {
      depth -= 1;
      if (depth === 0) return { body: source.slice(start + 1, index), end: index + 1 };
    }
  }
  return undefined;
}

function splitTopLevel(source: string, delimiter: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let braces = 0;
  let parentheses = 0;
  let brackets = 0;
  let angles = 0;
  let quote = "";
  let lineComment = false;
  let blockComment = false;
  for (let index = 0; index < source.length; index += 1) {
    const current = source[index];
    const next = source[index + 1];
    if (lineComment) {
      if (current === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (current === "*" && next === "/") { blockComment = false; index += 1; }
      continue;
    }
    if (quote) {
      if (current === "\\") { index += 1; continue; }
      if (current === quote) quote = "";
      continue;
    }
    if (current === "/" && next === "/") { lineComment = true; index += 1; continue; }
    if (current === "/" && next === "*") { blockComment = true; index += 1; continue; }
    if (current === "\"" || current === "'" || current === "`") { quote = current; continue; }
    if (current === "{") braces += 1;
    if (current === "}") braces -= 1;
    if (current === "(") parentheses += 1;
    if (current === ")") parentheses -= 1;
    if (current === "[") brackets += 1;
    if (current === "]") brackets -= 1;
    if (current === "<") angles += 1;
    if (current === ">" && angles > 0 && source[index - 1] !== "=") angles -= 1;
    if (current === delimiter && braces === 0 && parentheses === 0 && brackets === 0 && angles === 0) {
      parts.push(source.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(source.slice(start).trim());
  return parts.filter(Boolean);
}

function collectDefinitions(source: string): Map<string, TypeDefinition> {
  const definitions = new Map<string, TypeDefinition>();
  const interfacePattern = /\binterface\s+([A-Za-z_$][\w$]*)(?:\s*<([^>]+)>)?(?:\s+extends\s+([^{}]+?))?\s*\{/g;
  for (const match of source.matchAll(interfacePattern)) {
    const openBraceIndex = match.index! + match[0].lastIndexOf("{");
    const block = scanDelimited(source, openBraceIndex, "{", "}");
    if (!block) continue;
    definitions.set(match[1], {
      kind: "interface",
      body: block.body,
      extends: match[3]?.trim(),
      parameters: parseTypeParameters(match[2]),
    });
  }

  const aliasPattern = /\btype\s+([A-Za-z_$][\w$]*)\s*(?:<([^>]+)>)?\s*=/g;
  for (const match of source.matchAll(aliasPattern)) {
    const bodyStart = match.index! + match[0].length;
    let braces = 0;
    let parentheses = 0;
    let brackets = 0;
    let angles = 0;
    let quote = "";
    let end = source.length;
    for (let index = bodyStart; index < source.length; index += 1) {
      const current = source[index];
      if (quote) {
        if (current === "\\") { index += 1; continue; }
        if (current === quote) quote = "";
        continue;
      }
      if (current === "\"" || current === "'" || current === "`") { quote = current; continue; }
      if (current === "{") braces += 1;
      if (current === "}") braces -= 1;
      if (current === "(") parentheses += 1;
      if (current === ")") parentheses -= 1;
      if (current === "[") brackets += 1;
      if (current === "]") brackets -= 1;
      if (current === "<") angles += 1;
      if (current === ">" && angles > 0 && source[index - 1] !== "=") angles -= 1;
      if (current === ";" && braces === 0 && parentheses === 0 && brackets === 0 && angles === 0) {
        end = index;
        break;
      }
      if (current === "\n" && braces === 0 && parentheses === 0 && brackets === 0 && angles === 0) {
        const rest = source.slice(index + 1);
        if (/^\s*(?:export\s+)?(?:interface|type)\s+[A-Za-z_$]/.test(rest)) { end = index; break; }
      }
    }
    definitions.set(match[1], {
      kind: "alias",
      body: source.slice(bodyStart, end).trim(),
      parameters: parseTypeParameters(match[2]),
    });
  }
  return definitions;
}

function parseTypeParameters(source?: string): { name: string; defaultType?: string }[] {
  if (!source) return [];
  return splitTopLevel(source, ",").flatMap((parameter) => {
    const [declaration, defaultType] = splitTopLevel(parameter, "=");
    const name = declaration?.trim().split(/\s+extends\s+/)[0]?.trim();
    return name ? [{ name, ...(defaultType ? { defaultType: defaultType.trim() } : {}) }] : [];
  });
}

function substituteTypeParameters(source: string, parameters: TypeDefinition["parameters"], args: string[]): string {
  let result = source;
  (parameters ?? []).forEach((parameter, index) => {
    const replacement = args[index]?.trim() || parameter.defaultType;
    if (replacement) result = result.replace(new RegExp(`\\b${parameter.name}\\b`, "g"), `(${replacement})`);
  });
  return result;
}

function stripOuterParens(type: string): string {
  let value = type.trim();
  while (value.startsWith("(") && value.endsWith(")")) {
    const block = scanDelimited(value, 0, "(", ")");
    if (!block || block.end !== value.length) break;
    value = block.body.trim();
  }
  return value;
}

function splitGenericArguments(type: string): string[] | undefined {
  const open = type.indexOf("<");
  if (open < 0 || !type.endsWith(">")) return undefined;
  const inner = type.slice(open + 1, -1);
  return splitTopLevel(inner, ",");
}

function findTopLevelArrow(type: string): number {
  let braces = 0;
  let parentheses = 0;
  let brackets = 0;
  let angles = 0;
  let quote = "";
  for (let index = 0; index < type.length - 1; index += 1) {
    const current = type[index];
    if (quote) {
      if (current === "\\") { index += 1; continue; }
      if (current === quote) quote = "";
      continue;
    }
    if (current === "\"" || current === "'" || current === "`") { quote = current; continue; }
    if (current === "{") braces += 1;
    if (current === "}") braces -= 1;
    if (current === "(") parentheses += 1;
    if (current === ")") parentheses -= 1;
    if (current === "[") brackets += 1;
    if (current === "]") brackets -= 1;
    if (current === "<") angles += 1;
    if (current === ">" && angles > 0 && type[index - 1] !== "=") angles -= 1;
    if (type.slice(index, index + 2) === "=>" && braces === 0 && parentheses === 0 && brackets === 0 && angles === 0) return index;
  }
  return -1;
}

function functionTypeMembers(type: string, definitions: Map<string, TypeDefinition>, stack: Set<string>): DataFieldDoc[] | undefined {
  const arrow = findTopLevelArrow(type);
  if (arrow < 0) return undefined;
  const parameterSource = type.slice(0, arrow).trim();
  const returnType = type.slice(arrow + 2).trim();
  const parameterBlock = parameterSource.startsWith("(") && parameterSource.endsWith(")")
    ? scanDelimited(parameterSource, 0, "(", ")")?.body ?? ""
    : parameterSource;
  const parameters = splitTopLevel(parameterBlock, ",").flatMap((parameter) => {
    const match = parameter.match(/^(?:\.\.\.)?([A-Za-z_$][\w$]*)(\?)?\s*:\s*([\s\S]+)$/);
    if (!match) return [];
    const parameterType = match[3].trim();
    const children = resolveTypeMembers(parameterType, definitions, new Set(stack));
    return [{
      name: match[1],
      type: parameterType,
      required: !match[2],
      description: "Callback argument.",
      ...(children.length ? { children } : {}),
    }];
  });
  const outputChildren = resolveTypeMembers(returnType, definitions, new Set(stack));
  return [
    { name: "parameters", type: parameterSource, required: true, description: "Callback input values.", ...(parameters.length ? { children: parameters } : {}) },
    { name: "returns", type: returnType, required: true, description: "Callback result.", ...(outputChildren.length ? { children: outputChildren } : {}) },
  ];
}

function parseMembers(body: string, definitions: Map<string, TypeDefinition>, stack: Set<string>): DataFieldDoc[] {
  const members = splitTopLevel(body, ";").flatMap((member) => splitTopLevel(member, "\n"));
  return members.flatMap((rawMember) => {
    const member = rawMember.trim().replace(/^\/\*+[\s\S]*?\*\/\s*/, "");
    if (!member || member.startsWith("//") || member.startsWith("*") || member.startsWith("/") || member.startsWith("export ")) return [];
    const match = member.match(/^(?:readonly\s+)?(\[[^\]]+\]|[A-Za-z_$][\w$]*)(\?)?\s*:\s*([\s\S]+)$/);
    if (!match) return [];
    const name = match[1];
    const optional = Boolean(match[2]);
    const type = match[3].trim().replace(/,$/, "").replace(/;$/, "").trim();
    const children = resolveTypeMembers(type, definitions, stack);
    return [{
      name,
      type,
      required: !optional,
      description: "",
      ...(children.length ? { children } : {}),
    }];
  });
}

function mergeFields(groups: DataFieldDoc[][]): DataFieldDoc[] {
  const byName = new Map<string, DataFieldDoc>();
  for (const group of groups) {
    for (const field of group) {
      const existing = byName.get(field.name);
      if (!existing) byName.set(field.name, field);
      else {
        byName.set(field.name, {
          ...existing,
          required: existing.required && field.required,
          children: mergeFields([existing.children ?? [], field.children ?? []]),
        });
      }
    }
  }
  return [...byName.values()];
}

function resolveTypeMembers(typeSource: string, definitions: Map<string, TypeDefinition>, stack = new Set<string>()): DataFieldDoc[] {
  const type = stripOuterParens(typeSource.replace(/\/\*[\s\S]*?\*\//g, "").trim());
  if (!type || /^(?:string|number|boolean|bigint|symbol|void|undefined|null|unknown|any|never|Date|Function|React.CSSProperties)$/.test(type)) return [];
  const functionMembers = functionTypeMembers(type, definitions, stack);
  if (functionMembers) return functionMembers;

  const unionParts = splitTopLevel(type, "|");
  if (unionParts.length > 1) {
    const objectOptions = unionParts.map((part) => resolveTypeMembers(part, definitions, new Set(stack)));
    const hasObjectOption = objectOptions.some((members) => members.length > 0);
    if (!hasObjectOption) return [];
    return unionParts.map((part, index) => ({
      name: `oneOf[${index + 1}]`,
      type: part,
      required: false,
      description: "One allowed union shape.",
      ...(objectOptions[index].length ? { children: objectOptions[index] } : {}),
    }));
  }

  const intersectionParts = splitTopLevel(type, "&");
  if (intersectionParts.length > 1) {
    return mergeFields(intersectionParts.map((part) => resolveTypeMembers(part, definitions, new Set(stack))));
  }

  if (type.startsWith("{") && type.endsWith("}")) {
    const block = scanDelimited(type, 0, "{", "}");
    return block ? parseMembers(block.body, definitions, stack) : [];
  }

  if (type.startsWith("readonly ")) return resolveTypeMembers(type.slice("readonly ".length), definitions, stack);

  const arrayMatch = type.match(/^(.*?)(?:\[\])$/);
  if (arrayMatch) {
    const itemType = stripOuterParens(arrayMatch[1]);
    const children = resolveTypeMembers(itemType, definitions, new Set(stack));
    return children.length ? children : [{ name: "[]", type: itemType, required: true, description: "Array item." }];
  }

  const genericArgs = splitGenericArguments(type);
  const baseType = genericArgs ? type.slice(0, type.indexOf("<")).trim() : "";
  if (genericArgs && ["ReadonlyArray", "Array"].includes(baseType)) {
    const children = resolveTypeMembers(genericArgs[0], definitions, new Set(stack));
    return children.length ? children : [{ name: "[]", type: genericArgs[0], required: true, description: "Array item." }];
  }
  if (genericArgs && baseType === "Promise") return resolveTypeMembers(genericArgs[0] ?? "void", definitions, stack);
  if (genericArgs && ["Partial", "Required", "Readonly", "NonNullable"].includes(baseType)) {
    const children = resolveTypeMembers(genericArgs[0], definitions, new Set(stack));
    return baseType === "Partial" ? children.map((child) => ({ ...child, required: false })) : children;
  }
  if (genericArgs && (baseType === "Pick" || baseType === "Omit")) {
    const sourceFields = resolveTypeMembers(genericArgs[0] ?? "unknown", definitions, new Set(stack));
    const keySource = genericArgs[1] ?? "never";
    const selectedKeys = new Set(splitTopLevel(keySource, "|").map((key) => key.trim().replace(/^['"]|['"]$/g, "")));
    return sourceFields.filter((field) => baseType === "Pick" ? selectedKeys.has(field.name) : !selectedKeys.has(field.name));
  }
  if (genericArgs && ["Record", "Readonly<Record"].includes(baseType)) {
    const keyType = genericArgs[0] ?? "string";
    const valueType = genericArgs[1] ?? "unknown";
    return [{
      name: `[key: ${keyType}]`,
      type: valueType,
      required: true,
      description: "Value stored for each key.",
      ...(resolveTypeMembers(valueType, definitions, new Set(stack)).length
        ? { children: resolveTypeMembers(valueType, definitions, new Set(stack)) }
        : {}),
    }];
  }

  const inlineObjectMatch = type.match(/^\(\s*(\{[\s\S]*\})\s*\)$/);
  if (inlineObjectMatch) return resolveTypeMembers(inlineObjectMatch[1], definitions, stack);

  const identifier = type.match(/^([A-Za-z_$][\w$]*)/);
  if (!identifier) return [];
  const name = identifier[1];
  const definition = definitions.get(name);
  if (!definition || stack.has(name)) return [];
  const nextStack = new Set(stack);
  nextStack.add(name);
  const resolvedBody = substituteTypeParameters(definition.body, definition.parameters, genericArgs ?? []);
  const resolvedExtends = definition.extends
    ? substituteTypeParameters(definition.extends, definition.parameters, genericArgs ?? [])
    : undefined;
  if (definition.kind === "alias") return resolveTypeMembers(resolvedBody, definitions, nextStack);
  const inherited = resolvedExtends
    ? splitTopLevel(resolvedExtends, ",").map((base) => resolveTypeMembers(base, definitions, new Set(nextStack)))
    : [];
  return mergeFields([...inherited, parseMembers(resolvedBody, definitions, nextStack)]);
}

function inferRootType(schema: DataSchemaDoc): string | undefined {
  if (schema.rootType) return schema.rootType;
  const match = schema.typescriptInterface?.match(/\b(?:export\s+)?(?:interface|type)\s+([A-Za-z_$][\w$]*Props)\b/);
  return match?.[1];
}

export function buildSchemaTree(schema: DataSchemaDoc, props: readonly { name: string; description: string }[] = []): DataFieldDoc[] {
  const code = schema.typescriptInterface;
  const rootType = inferRootType(schema);
  if (!code || !rootType) return schema.fields ?? [];
  const definitions = collectDefinitions(`${sharedTypeDefinitions}\n${code}`);
  const standardDefinitions = collectDefinitions(sharedTypeDefinitions);
  // Prefer the shared, primitive-complete versions of these cross-component
  // contracts over abbreviated copies embedded in older API docs.
  for (const sharedName of ["SuperDataGridLabels", "ProductImageGalleryLabels"]) {
    const standard = standardDefinitions.get(sharedName);
    if (standard) definitions.set(sharedName, standard);
  }
  const fields = resolveTypeMembers(rootType, definitions);
  if (!fields.length) return schema.fields ?? [];
  const propDescriptions = new Map(props.map((prop) => [prop.name, prop.description]));
  return fields.map((field) => ({
    ...field,
    description: propDescriptions.get(field.name) || field.description || "",
  }));
}
