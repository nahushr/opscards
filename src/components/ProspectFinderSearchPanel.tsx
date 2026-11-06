import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FieldType,
  PolyForm,
  PolyFormActionButton,
  type FormCardConfig,
} from "@simplishelf/polyform";
import { Search as SearchIcon } from "@simplishelf/polyform/icons";
import { toast } from "./toast";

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
  "postalCode",
  "state",
  "countryCode",
  "website",
  "phone",
  "permanentlyClosed",
  "temporarilyClosed",
  "isAdvertisement",
  "rank",
  "placeId",
  "categories",
  "cid",
  "url",
  "searchString",
  "scrapedAt",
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

  const resolvedFieldOptions = useMemo(
    () =>
      fieldOptions ??
      DEFAULT_PROSPECT_FIELDS.map((value) => ({
        value,
        label: formatFieldLabel(value),
      })),
    [fieldOptions],
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProspectFinderSearchValues>({
    defaultValues: {
      searchString: "",
      maxPlaces: 50,
      fields: [
        "title",
        "categoryName",
        "address",
        "city",
        "state",
        "phone",
        "website",
        "emails",
      ],
    },
  });

  const submitSearch = async (values: ProspectFinderSearchValues): Promise<void> => {
    if (!values.searchString.trim()) {
      toast.error("Please enter a search query.");
      return;
    }

    if (!onSearch) return;

    setLocalSubmitting(true);
    try {
      await onSearch({
        searchString: values.searchString.trim(),
        maxPlaces: values.maxPlaces,
        fields: values.fields,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to execute search.",
      );
    } finally {
      setLocalSubmitting(false);
    }
  };

  const cards = useMemo<Array<FormCardConfig<ProspectFinderSearchValues>>>(
    () => [
      {
        id: "prospect-finder-search",
        appearance: "embedded",
        headerAction: (
          <PolyFormActionButton
            data-test-id="prospect-finder-run-search"
            appearance="primary"
            type="submit"
            startIcon={<SearchIcon />}
            disabled={disabled || submitting}
          >
            {submitting ? "Starting…" : "Find prospects"}
          </PolyFormActionButton>
        ),
        sections: [
          {
            fields: [
              {
                name: "searchString",
                label: "Search string",
                type: FieldType.Text,
                required: true,
                placeholder: "e.g., Dental clinics in Austin, TX",
                gridSize: { xs: 12, sm: 8 },
              },
              {
                name: "maxPlaces",
                label: "Max places to crawl",
                type: FieldType.Number,
                required: true,
                min: 1,
                max: 500,
                gridSize: { xs: 12, sm: 4 },
              },
              {
                name: "fields",
                label: "Fields to return",
                type: FieldType.MultiSelect,
                options: resolvedFieldOptions,
                gridSize: { xs: 12, sm: 12 },
              },
            ],
          },
        ],
      },
    ],
    [disabled, submitting, resolvedFieldOptions],
  );

  return (
    <form
      data-test-id="prospect-finder-search-form"
      noValidate
      onSubmit={handleSubmit(submitSearch)}
    >
      <PolyForm<ProspectFinderSearchValues>
        cards={cards}
        control={control as any}
        errors={errors}
      />
    </form>
  );
};

export default ProspectFinderSearchPanel;
