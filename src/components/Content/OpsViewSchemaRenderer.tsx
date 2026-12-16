import { useState, type ReactNode } from "react";
import DOMPurify from "dompurify";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { get } from "react-hook-form";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import { OpsPressable } from "../Primitives/inputs";
import { OpsText } from "../Primitives/typography";
import { ProductDetailsCard } from "../Products/ProductDetailsCard";
import { ProductDetailsPhotoGallery } from "../Products/ProductDetailsPhotoGallery";
import type { ProductGalleryImageSource, ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import { ProductStockLocationList, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import {
  DEFAULT_AUDIT_TRAIL_LABELS,
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
} from "../Tables/defaultGridLabels";
import { formatOpsCurrency, formatOpsDateTime } from "../../utils/formatters";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { OpsViewDetailFields } from "./OpsViewDetailFields";
import type { OpsViewDetailField } from "../../models/common";
import styles from "../../styles/viewProductDetails.module.scss";

export interface OpsChipConfig {
  label: string;
  tone?: GridChipTone;
  color?: string;
  icon?: ReactNode;
}

export enum OpsViewFieldType {
  Text = "text",
  Number = "number",
  Currency = "currency",
  Boolean = "boolean",
  Date = "date",
  DateTime = "datetime",
  RichText = "richtext",
  Chip = "chip",
  Chips = "chips",
  Color = "color",
  ImageGallery = "imageGallery",
  Locations = "locations",
  AuditTrail = "auditTrail",
  Custom = "custom",
}

export interface OpsViewFieldContext {
  field: OpsViewFieldConfig;
  value: unknown;
  record: Record<string, unknown>;
  rootData: Record<string, unknown>;
  index?: number;
}

export interface OpsViewFieldConfig {
  name: string;
  label?: string;
  hideLabel?: boolean;
  type: OpsViewFieldType | `${OpsViewFieldType}`;
  icon?: OpsIconValue;
  fullRow?: boolean;
  currencyFieldName?: string;
  tone?: GridChipTone;
  color?: string;
  trueLabel?: string;
  falseLabel?: string;
  emptyValue?: string;
  locationTemplate?: string;
  render?: (context: OpsViewFieldContext) => ReactNode;
}

export interface OpsViewSectionConfig {
  id?: string;
  title?: ReactNode;
  icon?: OpsIconValue;
  layout?: "grid" | "chips" | "rich" | "stack";
  borderless?: boolean;
  fields: readonly OpsViewFieldConfig[];
}

export interface OpsViewCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: OpsIconValue;
  sections: readonly OpsViewSectionConfig[];
  repeatable?: {
    path: string;
    idField?: string;
    itemTitleTemplate?: string;
    expandAriaTemplate?: string;
    collapseAriaTemplate?: string;
    emptyMessage?: string;
    itemIcon?: OpsIconValue;
  };
}

export interface OpsViewSchemaRendererProps {
  cards: readonly OpsViewCardConfig[];
  data: Record<string, unknown>;
  /** Cardless caller-provided title/value rows. Matching `id` values hide schema fields with the same name. */
  detailFields?: readonly OpsViewDetailField[];
  /** Additional schema field names to render only through `detailFields`. */
  detailFieldNamesToHide?: readonly string[];
  /** Optional semantic icon key or icon node overrides keyed by card id or scalar field name. */
  icons?: Partial<Record<string, OpsIconValue>>;
  emptyValue?: string;
  yesLabel?: string;
  noLabel?: string;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationLabels?: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  auditLabels?: AuditTrailCardLabels;
  expandedIds?: readonly (string | number)[];
  onExpandedIdsChange?: (ids: readonly (string | number)[]) => void;
  onImageClick?: (image: { key: string; label: string; url: string; index: number }) => void;
  onChipClick?: (chip: OpsChipConfig, fieldName: string) => void;
  className?: string;
  testId?: string;
}

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

function resolveFieldPath(path: string, index?: number): string {
  return index == null ? path : path.replace(/\{index\}/g, String(index));
}

function getValueByPath(root: Record<string, unknown>, record: Record<string, unknown>, path: string, index?: number): unknown {
  if (!path) return undefined;
  const resolved = resolveFieldPath(path, index);
  const fromRoot = get(root, resolved);
  if (fromRoot !== undefined) return fromRoot;
  return get(record, path);
}

/** Centralized schema-driven read-only view renderer shared across View* components. */
export function OpsViewSchemaRenderer({
  cards,
  data,
  detailFields,
  detailFieldNamesToHide,
  icons,
  emptyValue = "—",
  yesLabel = "Yes",
  noLabel = "No",
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  locationLabels = DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
  inventoryDialog,
  auditLabels = DEFAULT_AUDIT_TRAIL_LABELS,
  expandedIds,
  onExpandedIdsChange,
  onImageClick,
  onChipClick,
  className,
  testId = "ops-view-schema-renderer",
}: Readonly<OpsViewSchemaRendererProps>): JSX.Element {
  const firstRepeatable = cards.find((card) => card.repeatable);
  const firstItems = firstRepeatable?.repeatable
    ? ((get(data, firstRepeatable.repeatable.path) as unknown[]) ?? [])
    : [];
  const firstItem = (firstItems[0] as Record<string, unknown> | undefined) ?? undefined;
  const firstIdField = firstRepeatable?.repeatable?.idField ?? "productVariantId";
  const initialExpanded = firstItem ? [(firstItem[firstIdField] as string | number | undefined) ?? 0] : [];

  const [internalExpanded, setInternalExpanded] = useState<readonly (string | number)[]>(initialExpanded);
  const expanded = (expandedIds ?? internalExpanded).slice(0, 1);
  const detailFieldNames = new Set((detailFields ?? [])
    .filter((field) => field.id != null)
    .map((field) => String(field.id)));
  detailFieldNamesToHide?.forEach((name) => detailFieldNames.add(name));
  const visibleSections = (card: OpsViewCardConfig) => card.sections
    .map((section) => ({
      ...section,
      fields: section.fields.filter((field) => !detailFieldNames.has(field.name)),
    }))
    .filter((section) => section.fields.length > 0);

  const emitLog = (_event: string, _payload: unknown) => {
  };

  const formatScalar = (value: unknown, field: OpsViewFieldConfig, record: Record<string, unknown>, index?: number): string => {
    const fallback = field.emptyValue ?? emptyValue;
    if (value == null || value === "") return fallback;
    if (typeof value === "boolean") {
      return value ? (field.trueLabel ?? yesLabel) : (field.falseLabel ?? noLabel);
    }
    if (field.type === OpsViewFieldType.Currency && typeof value === "number") {
      const currency = field.currencyFieldName
        ? String(getValueByPath(data, record, field.currencyFieldName, index) ?? "USD")
        : "USD";
      return formatOpsCurrency(value, { currency });
    }
    if (field.type === OpsViewFieldType.Date && (typeof value === "string" || typeof value === "number")) {
      return formatOpsDateTime(typeof value === "number" ? new Date(value) : value, "en-US", "UTC", { dateStyle: "medium" });
    }
    if (field.type === OpsViewFieldType.DateTime && (typeof value === "string" || typeof value === "number")) {
      return formatOpsDateTime(typeof value === "number" ? new Date(value) : value, "en-US", "UTC", { dateStyle: "medium", timeStyle: "short" });
    }
    return String(value);
  };

  const renderRichField = (field: OpsViewFieldConfig, value: unknown) => {
    const html = typeof value === "string" ? value : "";
    return (
      <section className={styles.richValue} key={field.name}>
        {field.label && (
          <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>
            {resolveOpsIcon(field.icon)}
            <span>{field.label}</span>
          </OpsText>
        )}
        {html.trim() ? (
          <div className={styles.richContent} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />
        ) : (
          <span className={styles.empty}>{field.emptyValue ?? emptyValue}</span>
        )}
      </section>
    );
  };

  const renderSection = (section: OpsViewSectionConfig, record: Record<string, unknown>, index?: number) => {
    const sectionKey = section.id ?? String(section.title ?? section.fields.map((f) => f.name).join("-"));

    if (section.layout === "chips" || section.fields.every((f) => f.type === OpsViewFieldType.Chip || f.type === OpsViewFieldType.Chips)) {
      return (
        <div className={styles.flags} key={sectionKey}>
          {section.fields.map((field) => {
            const value = getValueByPath(data, record, field.name, index);
            if (field.type === OpsViewFieldType.Chips && Array.isArray(value)) {
              return (value as OpsChipConfig[]).map((chip, chipIndex) => (
                <span
                  key={`${field.name}-${chipIndex}`}
                  onClick={() => {
                    onChipClick?.(chip, field.name);
                    emitLog("chipClick", { field: field.name, chip });
                  }}
                >
                  <GridChip
                    label={chip.label}
                    tone={chip.tone ?? "slate"}
                    color={chip.color}
                    leadingIcon={chip.icon}
                    size="small"
                  />
                </span>
              ));
            }
            const boolVal = Boolean(value);
            const labelText = field.label
              ? `${field.label}: ${formatScalar(value, field, record, index)}`
              : formatScalar(value, field, record, index);
            const chipObj: OpsChipConfig = {
              label: labelText,
              tone: field.tone ?? (boolVal ? "green" : "slate"),
              color: field.color,
              icon: field.icon,
            };
            return (
              <span
                key={field.name}
                onClick={() => {
                  onChipClick?.(chipObj, field.name);
                  emitLog("chipClick", { field: field.name, chip: chipObj });
                }}
              >
                <GridChip
                  label={chipObj.label}
                  tone={chipObj.tone}
                  color={chipObj.color}
                  size="small"
                />
              </span>
            );
          })}
        </div>
      );
    }

    if (section.layout === "rich" || section.fields.every((f) => f.type === OpsViewFieldType.RichText)) {
      return (
        <div className={styles.richGrid} key={sectionKey}>
          {section.fields.map((field) => renderRichField(field, getValueByPath(data, record, field.name, index)))}
        </div>
      );
    }

    const scalarFields = section.fields.filter(
      (f) =>
        f.type !== OpsViewFieldType.RichText &&
        f.type !== OpsViewFieldType.ImageGallery &&
        f.type !== OpsViewFieldType.Locations &&
        f.type !== OpsViewFieldType.AuditTrail &&
        f.type !== OpsViewFieldType.Custom &&
        f.type !== OpsViewFieldType.Chips,
    );
    const blockFields = section.fields.filter(
      (f) =>
        f.type === OpsViewFieldType.RichText ||
        f.type === OpsViewFieldType.ImageGallery ||
        f.type === OpsViewFieldType.Locations ||
        f.type === OpsViewFieldType.AuditTrail ||
        f.type === OpsViewFieldType.Custom ||
        f.type === OpsViewFieldType.Chips,
    );

    const isAuditOnlySection =
      section.fields.length > 0 &&
      section.fields.every((f) => f.type === OpsViewFieldType.AuditTrail);

    return (
      <div
        key={sectionKey}
        className={
          isAuditOnlySection
            ? undefined
            : `${styles.variantSection}${section.borderless ? ` ${styles.variantSectionBorderless}` : ""}`
        }
      >
        {section.title && (
          <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>
            {resolveOpsIcon(section.icon)}
            <span>{section.title}</span>
          </OpsText>
        )}
        {scalarFields.length > 0 && (
          <dl className={styles.fields}>
            {scalarFields.map((field) => {
              const rawValue = getValueByPath(data, record, field.name, index);
              const labelIcon = resolveOpsIcon(icons?.[field.name] ?? field.icon);
              return (
                <div className={styles.field} key={field.name} data-test-id={`${testId}-${sectionKey}-${field.name}`} data-testid={`${testId}-${sectionKey}-${field.name}`}>
                  {!field.hideLabel && (
                    <dt>
                      <span className={styles.fieldLabel}>
                        {labelIcon != null && (
                          <span className={styles.fieldLabelIcon} aria-hidden="true">
                            {labelIcon}
                          </span>
                        )}
                        <span>{field.label ?? field.name}</span>
                      </span>
                    </dt>
                  )}
                  <dd>
                    {field.type === OpsViewFieldType.Color && typeof rawValue === "string" && rawValue.trim() ? (
                      <span className={styles.colorValue}>
                        <span className={styles.swatch} style={{ backgroundColor: rawValue }} />
                        <span>{rawValue}</span>
                      </span>
                    ) : (
                      formatScalar(rawValue, field, record, index)
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
        {blockFields.map((field) => {
          const rawValue = getValueByPath(data, record, field.name, index);
          if (field.type === OpsViewFieldType.Custom && field.render) {
            return (
              <div key={field.name}>
                {field.render({ field, value: rawValue, record, rootData: data, index })}
              </div>
            );
          }
          if (field.type === OpsViewFieldType.RichText) {
            return renderRichField(field, rawValue);
          }
          if (field.type === OpsViewFieldType.ImageGallery) {
            return (
              <ProductDetailsPhotoGallery
                key={field.name}
                testId={`${testId}-${sectionKey}-${field.name}`}
                images={rawValue as ProductGalleryImageSource}
                labels={imageGalleryLabels}
                productId={data.productId as number | undefined}
                variantId={record.productVariantId as number | undefined}
                sizeLabel={record.sizeLabel as string | undefined}
                colorLabel={record.colorLabel as string | undefined}
                color={record.color as string | undefined}
                packageType={
                  (record.packageType as string | undefined) ??
                  (record.packagingLabel as string | undefined) ??
                  (record.packagingType as string | undefined)
                }
                onImageClick={(image) => {
                  onImageClick?.(image);
                  emitLog("imageClick", { field: field.name, ...image });
                }}
              />
            );
          }
          if (field.type === OpsViewFieldType.Locations) {
            const rawList = Array.isArray(rawValue) ? rawValue : [];
            const mapped = rawList.map((loc: Record<string, unknown>, locIdx: number) => ({
              id: (loc.pickupLocationId as string | number | undefined) ?? ((loc.pickupLocation as Record<string, unknown> | undefined)?.pickupLocationId as string | number | undefined) ?? locIdx,
              name: String(
                loc.locationName ??
                  loc.addressNickName ??
                  (loc.pickupLocation as Record<string, unknown> | undefined)?.addressNickName ??
                  interpolate(field.locationTemplate ?? "Location {id}", { id: String(loc.pickupLocationId ?? locIdx + 1) }),
              ),
              quantity: (loc.availableStock as number | undefined) ?? (loc.quantity as number | undefined),
              productCount: loc.productCount as number | null | undefined,
              packageCount: loc.packageCount as number | null | undefined,
              packageQuantity: loc.packageQuantity as number | null | undefined,
            }));
            return <ProductStockLocationList key={field.name} testId={`${testId}-${sectionKey}-${field.name}`} locations={mapped} labels={locationLabels} inventoryDialog={inventoryDialog} minHeight={360} maxHeight={420} disabledBgCard />;
          }
          if (field.type === OpsViewFieldType.AuditTrail) {
            const auditRecord = (rawValue && typeof rawValue === "object" ? rawValue : record) as Record<string, unknown>;
            return (
              <AuditTrailCard
                key={field.name || "audit"}
                testId={`${testId}-${sectionKey}-audit`}
                embedded
                createdBy={auditRecord.createdBy as string | null | undefined}
                createdAt={auditRecord.createdAt as string | number | Date | null | undefined}
                modifiedBy={auditRecord.modifiedBy as string | null | undefined}
                modifiedAt={auditRecord.modifiedAt as string | number | Date | null | undefined}
                labels={auditLabels}
              />
            );
          }
          return null;
        })}
      </div>
    );
  };

  return (
    <div className={`${styles.root} ${className ?? ""}`.trim()} data-test-id={testId} data-testid={testId}>
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {cards.map((card) => {
        const sections = visibleSections(card);
        const hasOnlyAuditTrail =
          !card.repeatable &&
          sections.length > 0 &&
          sections.every((section) => section.fields.every((f) => f.type === OpsViewFieldType.AuditTrail));
        const cardIcon = resolveOpsIcon(
          icons?.[card.id] ?? card.icon,
          hasOnlyAuditTrail ? resolveOpsIcon("audit") : undefined,
        );
        if (card.repeatable) {
          const rep = card.repeatable;
          const items = (get(data, rep.path) as Array<Record<string, unknown>> | undefined) ?? [];
          const idField = rep.idField ?? "productVariantId";

          const toggle = (id: string | number) => {
            const next = expanded.includes(id) ? [] : [id];
            if (expandedIds == null) setInternalExpanded(next);
            onExpandedIdsChange?.(next);
            emitLog("variantToggle", { id, expanded: next.includes(id) });
          };

          return (
            <ProductDetailsCard key={card.id} testId={`${testId}-${card.id}`} title={card.title} subtitle={card.subtitle} icon={cardIcon}>
              {items.length === 0 && <p className={styles.empty}>{rep.emptyMessage ?? "No items available"}</p>}
              {items.map((item, idx) => {
                const itemId = (item[idField] as string | number | undefined) ?? idx;
                const isExpanded = expanded.includes(itemId);
                const itemName = interpolate(rep.itemTitleTemplate ?? "Item {index}", {
                  index: idx + 1,
                  size: String(item.sizeLabel ?? ""),
                  color: String(item.colorLabel ?? ""),
                });
                const ariaLabel = interpolate(
                  isExpanded ? (rep.collapseAriaTemplate ?? "Collapse {variant}") : (rep.expandAriaTemplate ?? "Expand {variant}"),
                  { variant: itemName, index: idx + 1 },
                );

                return (
                  <section
                    className={`${styles.variant} ${isExpanded ? styles.variantExpanded : ""}`}
                    key={String(itemId)}
                    data-test-id={`${testId}-variant-${itemId}`}
                    data-testid={`${testId}-variant-${itemId}`}
                  >
                    <OpsPressable
                      type="button"
                      className={styles.variantToggle}
                      data-test-id={`${testId}-variant-toggle-${itemId}`}
                      data-testid={`${testId}-variant-toggle-${itemId}`}
                      onClick={() => toggle(itemId)}
                      aria-expanded={isExpanded}
                      aria-label={ariaLabel}
                    >
                      {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      {resolveOpsIcon(rep.itemIcon)}
                      <span>{itemName}</span>
                    </OpsPressable>
                    {isExpanded && (
                      <div
                        className={styles.variantContent}
                        data-test-id={`${testId}-variant-content-${itemId}`}
                        data-testid={`${testId}-variant-content-${itemId}`}
                      >
                        {sections.map((section) => renderSection(section, item, idx))}
                      </div>
                    )}
                  </section>
                );
              })}
            </ProductDetailsCard>
          );
        }

        return (
          <ProductDetailsCard key={card.id} testId={`${testId}-${card.id}`} title={card.title} subtitle={card.subtitle} icon={cardIcon}>
            {sections.map((section) => renderSection(section, data))}
          </ProductDetailsCard>
        );
      })}
    </div>
  );
}

export default OpsViewSchemaRenderer;
