import { useState, type FormEvent } from "react";
import type { OpsBaseComponentProps } from "../../models";
import { AppBox, AppPaper } from "../Primitives";
import { OpsText } from "../Primitives/typography";
import {
  AppButton,
  AppCheckbox,
  AppFormControlLabel,
  AppTextField,
} from "@simplishelf/polyform/mui";
import { Search as SearchIcon } from "@simplishelf/polyform/icons";
import { toast } from "../Toast";
import styles from "../../styles/customer.module.scss";

export interface ProspectFinderSearchValues {
  searchString: string;
  maxPlaces: number;
  fields: string[];
}

export interface ProspectFinderSearchPanelLabels {
  title: string;
  submitAction: string;
  submittingAction: string;
  searchString: string;
  searchStringPlaceholder: string;
  maxPlaces: string;
  fieldsTitle: string;
  emptySearchError: string;
  searchError: string;
}

export const DEFAULT_PROSPECT_FINDER_SEARCH_LABELS: ProspectFinderSearchPanelLabels = {
  title: "Find prospects",
  submitAction: "Find prospects",
  submittingAction: "Starting…",
  searchString: "Search string",
  searchStringPlaceholder: "e.g., Outdoor retailers in Austin, TX",
  maxPlaces: "Max places to crawl",
  fieldsTitle: "Fields to return",
  emptySearchError: "Please enter a search query.",
  searchError: "Unable to execute search.",
};

export const DEFAULT_PROSPECT_FINDER_FIELD_OPTIONS = [
  { value: "title", label: "Title" },
  { value: "categoryName", label: "Category name" },
  { value: "address", label: "Address" },
  { value: "street", label: "Street" },
  { value: "city", label: "City" },
  { value: "state", label: "State" },
  { value: "phone", label: "Phone" },
  { value: "website", label: "Website" },
  { value: "emails", label: "Emails" },
] as const;

export const DEFAULT_PROSPECT_FINDER_INITIAL_VALUES: ProspectFinderSearchValues = {
  searchString: "",
  maxPlaces: 50,
  fields: ["title", "categoryName", "address", "city", "state", "phone", "website", "emails"],
};

export interface ProspectFinderSearchPanelProps extends OpsBaseComponentProps {
  onSearch: (values: ProspectFinderSearchValues) => Promise<void> | void;
  labels?: Partial<ProspectFinderSearchPanelLabels>;
  fieldOptions?: readonly { value: string; label: string }[];
  initialValues?: ProspectFinderSearchValues;
  placeRange?: { minimum: number; maximum: number };
  disabled?: boolean;
  isSubmitting?: boolean;
}

export const ProspectFinderSearchPanel = ({
  onSearch,
  labels: suppliedLabels,
  fieldOptions = DEFAULT_PROSPECT_FINDER_FIELD_OPTIONS,
  initialValues = DEFAULT_PROSPECT_FINDER_INITIAL_VALUES,
  placeRange = { minimum: 1, maximum: 500 },
  disabled = false,
  isSubmitting = false,
  className,
  style,
  testId = "prospect-finder-search-form",
}: ProspectFinderSearchPanelProps): JSX.Element => {
  const labels: ProspectFinderSearchPanelLabels = { ...DEFAULT_PROSPECT_FINDER_SEARCH_LABELS, ...suppliedLabels };
  const [localSubmitting, setLocalSubmitting] = useState(false);
  const submitting = isSubmitting || localSubmitting;

  const [searchString, setSearchString] = useState(initialValues.searchString);
  const [maxPlaces, setMaxPlaces] = useState(initialValues.maxPlaces);
  const [selectedFields, setSelectedFields] = useState<string[]>(initialValues.fields);

  const boundedMaxPlaces = (value: number): number =>
    Math.max(placeRange.minimum, Math.min(placeRange.maximum, value));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchString.trim()) {
      toast.error(labels.emptySearchError);
      return;
    }

    setLocalSubmitting(true);
    try {
      await onSearch({
        searchString: searchString.trim(),
        maxPlaces,
        fields: selectedFields,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : labels.searchError,
      );
    } finally {
      setLocalSubmitting(false);
    }
  };

  const toggleField = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
    );
  };

  return (
    <AppPaper
      elevation={0}
      component="form"
      className={`${styles.panel} ${className ?? ""}`.trim()}
      style={style}
      data-testid={testId}
      data-test-id={testId}
      noValidate
      onSubmit={handleSubmit}
    >
      <AppBox className={styles.header}>
        <OpsText kind="heading" component="h2" className={styles.prospectSearchTitle}>
          {labels.title}
        </OpsText>
        <AppButton
          className={styles.submitButton}
          data-test-id="prospect-finder-run-search"
          variant="contained"
          color="success"
          type="submit"
          startIcon={<SearchIcon />}
          disabled={disabled || submitting}
        >
          {submitting ? labels.submittingAction : labels.submitAction}
        </AppButton>
      </AppBox>

      <AppBox className={styles.fields}>
        <AppTextField
          className={styles.textField}
          label={labels.searchString}
          placeholder={labels.searchStringPlaceholder}
          value={searchString}
          onChange={(e) => setSearchString(e.target.value)}
          required
          disabled={disabled || submitting}
          fullWidth
          color="success"
          inputProps={{ "data-test-id": "prospect-finder-search-string-input" }}
        />
        <AppTextField
          className={styles.textField}
          label={labels.maxPlaces}
          type="number"
          value={maxPlaces}
          onChange={(e) => {
            const parsed = Number.parseInt(e.target.value, 10);
            setMaxPlaces(boundedMaxPlaces(Number.isFinite(parsed) ? parsed : placeRange.minimum));
          }}
          required
          disabled={disabled || submitting}
          fullWidth
          color="success"
          inputProps={{
            min: placeRange.minimum,
            max: placeRange.maximum,
            step: 1,
            "data-test-id": "prospect-finder-max-places-input",
          }}
        />
      </AppBox>

      <AppBox className={styles.fieldsSection}>
        <OpsText kind="subheader" component="h3" className={styles.fieldsTitle}>
          {labels.fieldsTitle}
        </OpsText>
        <AppBox className={styles.fieldOptions}>
          {fieldOptions.map((opt) => (
            <AppFormControlLabel
              key={opt.value}
              className={styles.fieldOption}
              control={
                <AppCheckbox
                  size="small"
                  color="success"
                  checked={selectedFields.includes(opt.value)}
                  onChange={() => toggleField(opt.value)}
                  disabled={disabled || submitting}
                />
              }
              label={opt.label}
            />
          ))}
        </AppBox>
      </AppBox>
    </AppPaper>
  );
};

export default ProspectFinderSearchPanel;
