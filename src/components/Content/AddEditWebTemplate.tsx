import {
  CheckboxInput,
  ColorPickerInput,
  ImageUploadInput,
  MultiSelectInput,
  SelectInput,
  TextFieldInput,
  WebsiteProjectEditor,
  type WebsiteProject,
} from "@simplishelf/polyform";
import { PolyFormActionButton } from "./PolyFormCards";
import OpsFormCard from "./OpsFormCard";
import styles from "../../styles/content.module.scss";

export type WebTemplateThemeMode = "SYSTEM" | "LIGHT" | "DARK";

export interface AddEditWebTemplateOption {
  value: string | number;
  label: string;
}

export interface AddEditWebTemplateProductOption {
  id: number;
  label: string;
}

export interface AddEditWebTemplateData {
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
  themeMode: WebTemplateThemeMode;
  themeToggleEnabled: boolean;
  websiteProject: WebsiteProject;
  previewValues?: Readonly<Record<string, string>>;
}

export interface AddEditWebTemplateOptions {
  paymentMethods: readonly AddEditWebTemplateOption[];
  filterOptions: readonly AddEditWebTemplateOption[];
  sortOptions: readonly AddEditWebTemplateOption[];
  themeModes: readonly { value: WebTemplateThemeMode; label: string }[];
  products: readonly AddEditWebTemplateProductOption[];
}

export interface AddEditWebTemplateLabels {
  title: string;
  subtitle: string;
  identityTitle: string;
  identitySubtitle: string;
  logoUrl: string;
  domain: string;
  checkAvailability: string;
  templateName: string;
  publishImmediately: string;
  controlsTitle: string;
  controlsSubtitle: string;
  paymentMethods: string;
  filterOptions: string;
  sortOptions: string;
  themeTitle: string;
  themeColor: string;
  themeMode: string;
  themeToggleEnabled: string;
  websiteProjectTitle: string;
  websiteProjectSubtitle: string;
  productsTitle: string;
  productsSubtitle: string;
  products: string;
  notesTitle: string;
  notesSubtitle: string;
  notes: string;
  save: string;
  saving: string;
}

export interface AddEditWebTemplateProps {
  data: AddEditWebTemplateData;
  options: AddEditWebTemplateOptions;
  labels: AddEditWebTemplateLabels;
  onFieldChange: <K extends keyof AddEditWebTemplateData>(
    field: K,
    value: AddEditWebTemplateData[K],
  ) => void;
  onCheckDomain?: (domain: string) => void;
  onSave?: (data: AddEditWebTemplateData) => void;
  disabled?: boolean;
  saving?: boolean;
}

/** OpsCards-styled editor for storefront identity, controls, products, and website project files. */
export function AddEditWebTemplate({
  data,
  options,
  labels,
  onFieldChange,
  onCheckDomain,
  onSave,
  disabled = false,
  saving = false,
}: Readonly<AddEditWebTemplateProps>): JSX.Element {
  return (
    <form className={styles.webTemplateForm} onSubmit={(event) => event.preventDefault()} aria-label={labels.title}>
      <header className={styles.webTemplateFormHeader}>
        <div>
          <h2>{labels.title}</h2>
          <p>{labels.subtitle}</p>
        </div>
        {onSave && (
          <PolyFormActionButton
            appearance="teal"
            type="button"
            disabled={disabled || saving}
            onClick={() => onSave(data)}
          >
            {saving ? labels.saving : labels.save}
          </PolyFormActionButton>
        )}
      </header>

      <div className={styles.webTemplateFormCards}>
        <OpsFormCard title={labels.identityTitle} subtitle={labels.identitySubtitle} icon={<span aria-hidden="true">◈</span>}>
          <div className={styles.webTemplateFormGrid}>
            <div className={styles.webTemplateFormWide}>
              <ImageUploadInput
                label={labels.logoUrl}
                value={data.logoUrl}
                accept="image/png,image/jpeg,image/webp"
                maxSizeMB={2}
                disabled={disabled}
                onChange={(logoUrl) => onFieldChange("logoUrl", logoUrl)}
              />
            </div>
            <div className={styles.webTemplateDomainField}>
              <TextFieldInput
                label={labels.domain}
                value={data.domain}
                placeholder="northstar or northstar.surge.sh"
                required
                disabled={disabled}
                onChange={(event) => onFieldChange("domain", event.target.value)}
              />
              {onCheckDomain && (
                <PolyFormActionButton
                  appearance="secondary"
                  variant="outlined"
                  type="button"
                  disabled={disabled || !data.domain.trim()}
                  onClick={() => onCheckDomain(data.domain)}
                >
                  {labels.checkAvailability}
                </PolyFormActionButton>
              )}
            </div>
            <TextFieldInput
              label={labels.templateName}
              value={data.templateName}
              required
              disabled={disabled}
              onChange={(event) => onFieldChange("templateName", event.target.value)}
            />
            <CheckboxInput
              checked={data.isPublished}
              label={labels.publishImmediately}
              disabled={disabled}
              onChange={(isPublished) => onFieldChange("isPublished", isPublished)}
            />
          </div>
        </OpsFormCard>

        <OpsFormCard title={labels.controlsTitle} subtitle={labels.controlsSubtitle} icon={<span aria-hidden="true">⚙</span>}>
          <div className={styles.webTemplateFormGrid}>
            <MultiSelectInput
              label={labels.paymentMethods}
              options={[...options.paymentMethods]}
              value={[...data.paymentMethods]}
              disabled={disabled}
              onChange={(paymentMethods) => onFieldChange("paymentMethods", paymentMethods.map(String))}
            />
            <MultiSelectInput
              label={labels.filterOptions}
              options={[...options.filterOptions]}
              value={[...data.filterOptions]}
              disabled={disabled}
              onChange={(filterOptions) => onFieldChange("filterOptions", filterOptions.map(String))}
            />
            <MultiSelectInput
              label={labels.sortOptions}
              options={[...options.sortOptions]}
              value={[...data.sortOptions]}
              disabled={disabled}
              onChange={(sortOptions) => onFieldChange("sortOptions", sortOptions.map(String))}
            />
            <div className={styles.webTemplateSubsectionHeading}>{labels.themeTitle}</div>
            <ColorPickerInput
              label={labels.themeColor}
              value={data.themeColor}
              disabled={disabled}
              onChange={(themeColor) => onFieldChange("themeColor", themeColor)}
            />
            <SelectInput
              label={labels.themeMode}
              options={[...options.themeModes]}
              value={data.themeMode}
              disabled={disabled}
              onChange={(event) => onFieldChange("themeMode", event.target.value as WebTemplateThemeMode)}
            />
            <CheckboxInput
              checked={data.themeToggleEnabled}
              label={labels.themeToggleEnabled}
              disabled={disabled}
              onChange={(themeToggleEnabled) => onFieldChange("themeToggleEnabled", themeToggleEnabled)}
            />
          </div>
        </OpsFormCard>

        <OpsFormCard title={labels.productsTitle} subtitle={labels.productsSubtitle} icon={<span aria-hidden="true">▦</span>}>
          <MultiSelectInput
            label={labels.products}
            options={options.products.map(({ id, label }) => ({ value: id, label }))}
            value={[...data.productIds]}
            disabled={disabled}
            onChange={(productIds) => onFieldChange("productIds", productIds.filter((id): id is number => typeof id === "number"))}
          />
        </OpsFormCard>

        <OpsFormCard title={labels.websiteProjectTitle} subtitle={labels.websiteProjectSubtitle} icon={<span aria-hidden="true">⌘</span>}>
          <WebsiteProjectEditor
            value={data.websiteProject}
            previewValues={{ ...(data.previewValues ?? {}) }}
            disabled={disabled || saving}
            onChange={(websiteProject) => onFieldChange("websiteProject", websiteProject)}
          />
        </OpsFormCard>

        <OpsFormCard title={labels.notesTitle} subtitle={labels.notesSubtitle} icon={<span aria-hidden="true">✎</span>}>
          <TextFieldInput
            label={labels.notes}
            value={data.notes}
            fullWidth
            multiline
            minRows={4}
            maxRows={10}
            disabled={disabled}
            onChange={(event) => onFieldChange("notes", event.target.value)}
          />
        </OpsFormCard>
      </div>
    </form>
  );
}
