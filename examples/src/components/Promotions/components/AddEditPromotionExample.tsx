import { AddEditPromotion } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { addEditPromotionTestData } from "../data/addeditpromotion-data";

export default function AddEditPromotionExample(): JSX.Element {
  return (
    <AddEditPromotion
      testData={addEditPromotionTestData}
      onSubmit={(values) => {
        logToShowcaseConsole(`[AddEditPromotion] submit: ${JSON.stringify({ promoCode: values.promoCode, name: values.name, discountValue: values.discountValue })}`);
      }}
      testId="add-edit-promotion-example"
    />
  );
}
