import { useMemo, useRef } from "react";
import {
  AddEditProduct,
  AddEditProductFieldType,
  type AddEditProductCardConfig,
  type AddEditProductValues,
} from "@simplishelf/opscards";
import { queryPickupLocationsServerApi } from "../../../services";
import { logToShowcaseConsole, openShowcaseConsole } from "../../../utils/showcaseLogger";
import { addEditProductData, addEditProductTestData, productFormCards } from "../data/addeditproduct-data";

const setPayloadPath = (target: Record<string, any>, path: string, value: unknown): void => {
  const keys = path.split(".");
  let cursor = target;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) cursor[key] = value;
    else {
      if (cursor[key] == null || typeof cursor[key] !== "object") cursor[key] = {};
      cursor = cursor[key] as Record<string, any>;
    }
  });
};

export default function AddEditProductExample(): JSX.Element {
  const productPayload = useRef<AddEditProductValues>({ ...addEditProductTestData });

  const handleProductFormChange = (name: string, value: unknown): void => {
    setPayloadPath(productPayload.current, name, value);
  };

  const cardsWithHandlers = useMemo<AddEditProductCardConfig[]>(
    () =>
      productFormCards.map((card) => ({
        ...card,
        sections: card.sections.map((section) => ({
          ...section,
          fields: section.fields.map((field) =>
            field.type === AddEditProductFieldType.DataGrid
              ? {
                  ...field,
                  onChange: (value: unknown, path: string) => handleProductFormChange(path, value),
                  fetchData: (params) =>
                    queryPickupLocationsServerApi(field.endpoint ?? "/api/v1/warehouse/pickup-locations", params),
                }
              : {
                  ...field,
                  onChange: (value: unknown, path: string) => handleProductFormChange(path, value),
                },
          ),
        })),
      })),
    [],
  );

  return (
    <AddEditProduct
      cards={cardsWithHandlers}
      testData={addEditProductTestData}
      pickupLocationGridProps={addEditProductData.pickupLocationGridProps}
      onFieldChange={handleProductFormChange}
      onSubmit={(values) => {
        productPayload.current = values;
      }}
      onCustomConsoleLog={(payload, action) => {
        productPayload.current = payload;
        if (action === "field-change" || action === "click") {
          logToShowcaseConsole(`[AddEditProduct] ${action}`);
          return;
        }
        logToShowcaseConsole(
          productPayload.current,
          action === "submit" ? "Create product API payload" : `AddEditProduct (${action ?? "update"})`,
        );
        if (action === "submit") openShowcaseConsole("add-edit-product");
      }}
    />
  );
}
