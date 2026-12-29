import { useState } from "react";
import { StorefrontTemplateCard, toast, type StorefrontTemplateCardData } from "@simplishelf/opscards";
import { storefrontTemplateItems } from "../data/storefronttemplatecard-data";

export default function StorefrontTemplateCardExample(): JSX.Element {
  const [items, setItems] = useState<StorefrontTemplateCardData[]>(storefrontTemplateItems);

  return (
    <StorefrontTemplateCard
      items={items}
      showSearch
      showPagination
      defaultPageSize={3}
      onEdit={(item) => toast.info(`Editing template: ${item.title}`)}
      onDelete={(item) => {
        setItems((current) => current.filter((entry) => entry.id !== item.id));
        toast.success(`Deleted template: ${item.title}`);
      }}
    />
  );
}
