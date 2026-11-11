import { useMemo, useState, type FormEvent } from "react";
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
import styles from "./ProspectFinderSearchPanel.module.scss";

export interface ProspectFinderSearchValues {
  searchString: string;
  maxPlaces: number;
  fields: string[];
}

export interface ProspectFinderSearchPanelProps {
  onSearch?: (values: ProspectFinderSearchValues) => Promise<void> | void;
  disabled?: boolean;
  isSubmitting?: boolean;
  fieldOptions?: Array<{ value: string; label: string }>;
}

const DEFAULT_PROSPECT_FIELDS = [
  "title",
  "categoryName",
  "address",
  "street",
  "city",
  "state",
  "phone",
  "website",
  "emails",
];

const formatFieldLabel = (field: string): string =>
  field
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (value) => value.toUpperCase());

export const ProspectFinderSearchPanel = ({
  onSearch,
  disabled = false,
  isSubmitting = false,
  fieldOptions,
}: ProspectFinderSearchPanelProps): JSX.Element => {
  const [localSubmitting, setLocalSubmitting] = useState(false);
  const submitting = isSubmitting || localSubmitting;

  const [searchString, setSearchString] = useState("");
  const [maxPlaces, setMaxPlaces] = useState(50);
  const [selectedFields, setSelectedFields] = useState<string[]>([
    "title",
    "categoryName",
    "address",
    "city",
    "state",
    "phone",
    "website",
    "emails",
  ]);

  const resolvedFieldOptions = useMemo(
    () =>
      fieldOptions ??
      DEFAULT_PROSPECT_FIELDS.map((value) => ({
        value,
        label: formatFieldLabel(value),
      })),
    [fieldOptions],
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchString.trim()) {
      toast.error("Please enter a search query.");
      return;
    }

    if (!onSearch) return;

    setLocalSubmitting(true);
    try {
      await onSearch({
        searchString: searchString.trim(),
        maxPlaces,
        fields: selectedFields,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to execute search.",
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
      className={styles.panel}
      data-test-id="prospect-finder-search-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <AppBox className={styles.header}>
        <OpsText kind="heading" component="h2" className={styles.title}>
          Find Prospects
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
          {submitting ? "Starting…" : "Find prospects"}
        </AppButton>
      </AppBox>

      <AppBox className={styles.fields}>
        <AppTextField
          className={styles.textField}
          label="Search string"
          placeholder="e.g., Dental clinics in Austin, TX"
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
          label="Max places to crawl"
          type="number"
          value={maxPlaces}
          onChange={(e) => setMaxPlaces(Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 1)))}
          required
          disabled={disabled || submitting}
          fullWidth
          color="success"
          inputProps={{
            min: 1,
            max: 500,
            step: 1,
            "data-test-id": "prospect-finder-max-places-input",
          }}
        />
      </AppBox>

      <AppBox className={styles.fieldsSection}>
        <OpsText kind="subheader" component="h3" className={styles.fieldsTitle}>
          Fields to return
        </OpsText>
        <AppBox className={styles.fieldOptions}>
          {resolvedFieldOptions.map((opt) => (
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
