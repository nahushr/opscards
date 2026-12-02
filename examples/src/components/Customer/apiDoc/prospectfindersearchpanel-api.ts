import type { ComponentDoc } from "../../../types";

export const prospectFinderSearchPanelApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "prospect-finder-search-panel",
  name: "ProspectFinderSearchPanel",
  description: "B2B prospect discovery filter panel with search query input, crawl caps, field selection checkboxes, and built-in default labels.",
  tags: ["Prospecting", "B2B Lead Finder", "Filters"],
  props: [
    { name: "onSearch", type: "(values: ProspectFinderSearchValues) => void | Promise<void>", required: true, description: "Submit callback receiving the search query, maximum results, and selected fields." },
    { name: "labels", type: "Partial<ProspectFinderSearchPanelLabels>", required: false, description: "Optional overrides for headings, field captions, button labels, and validation copy." },
    { name: "fieldOptions / initialValues / placeRange", type: "Optional (defaulted)", required: false, description: "Result fields, initial values, and max-places bounds default automatically." },
    { name: "disabled / isSubmitting", type: "boolean", required: false, default: "false", description: "Disable the form or show its submitting state." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "ProspectFinderSearchPanelProps",
    description: "B2B prospect search criteria form contract.",
    typescriptInterface: `export interface ProspectFinderSearchPanelProps extends OpsBaseComponentProps {
  onSearch: (values: ProspectFinderSearchValues) => Promise<void> | void;
  labels?: Partial<ProspectFinderSearchPanelLabels>;
  fieldOptions?: readonly { value: string; label: string }[];
  initialValues?: ProspectFinderSearchValues;
  placeRange?: { minimum: number; maximum: number };
}`,
    fields: [
      { name: "searchString / maxPlaces / fields", type: "string / number / string[]", required: true, description: "Crawl query parameters." },
    ],
  },
};
