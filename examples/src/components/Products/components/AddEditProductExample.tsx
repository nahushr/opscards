import { useRef } from "react";
import { AddEditProduct, type AddEditProductValues } from "@simplishelf/opscards";
import { logToShowcaseConsole, openShowcaseConsole } from "../../../utils/showcaseLogger";
import { addEditProductData, addEditProductTestData } from "../data/addeditproduct-data";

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

  return (
    <AddEditProduct
      testId={addEditProductData.testId}
      cards={addEditProductData.cards}
      testData={addEditProductTestData}
      pickupLocationGridProps={addEditProductData.pickupLocationGridProps}
      onFieldChange={handleProductFormChange}
      onSubmit={(values) => {
        productPayload.current = values;
        logToShowcaseConsole(productPayload.current, "Create product API payload");
        openShowcaseConsole("add-edit-product");
      }}
    />
  );
}
