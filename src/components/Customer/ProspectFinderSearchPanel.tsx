import { useMemo, useState } from "react";
import {
  AppBox,
  AppPaper,
  AppTextField,
  AppTypography,
  AppFormControlLabel,
  AppCheckbox,
} from "../Primitives";
import { AppButton } from "@simplishelf/polyform/mui";
import { Search as SearchIcon } from "../Primitives";
import { toast } from "../Toast";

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

  const handleSubmit = async (e: React.FormEvent) => {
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
      data-test-id="prospect-finder-search-form"
      noValidate
      onSubmit={handleSubmit}
      sx={{
        p: 3,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.paper",
      }}
    >
      <AppBox sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <AppTypography variant="h6" fontWeight={600} color="text.primary">
          Find Prospects
        </AppTypography>
        <AppButton
          data-test-id="prospect-finder-run-search"
          variant="contained"
          color="primary"
          type="submit"
          startIcon={<SearchIcon />}
          disabled={disabled || submitting}
        >
          {submitting ? "Starting…" : "Find prospects"}
        </AppButton>
      </AppBox>

      <AppBox sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" }, gap: 2, mb: 2 }}>
        <AppTextField
          label="Search string"
          placeholder="e.g., Dental clinics in Austin, TX"
          value={searchString}
          onChange={(e) => setSearchString(e.target.value)}
          required
          disabled={disabled || submitting}
          fullWidth
          size="small"
        />
        <AppTextField
          label="Max places to crawl"
          type="number"
          value={maxPlaces}
          onChange={(e) => setMaxPlaces(Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 1)))}
          required
          disabled={disabled || submitting}
          fullWidth
          size="small"
        />
      </AppBox>

      <AppBox>
        <AppTypography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1, fontWeight: 500 }}>
          Fields to return
        </AppTypography>
        <AppBox sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {resolvedFieldOptions.map((opt) => (
            <AppFormControlLabel
              key={opt.value}
              control={
                <AppCheckbox
                  size="small"
                  checked={selectedFields.includes(opt.value)}
                  onChange={() => toggleField(opt.value)}
                  disabled={disabled || submitting}
                />
              }
              label={<AppTypography variant="body2">{opt.label}</AppTypography>}
            />
          ))}
        </AppBox>
      </AppBox>
    </AppPaper>
  );
};

export default ProspectFinderSearchPanel;
