import { Add as AddIcon } from "../Primitives";
import { PolyFormActionButton, PolyFormActionRow } from "../Content/PolyFormCards";

export interface ProductActionsSectionProps {
  disabled?: boolean;
  onAddProduct: () => void;
  label: string;
  testId?: string;
}

/** Standard add/edit form action row at the top right of the product list. */
export const ProductActionsSection = ({
  disabled = false,
  onAddProduct,
  label,
  testId = "purchase-order-add-product",
}: Readonly<ProductActionsSectionProps>): JSX.Element => (
  <PolyFormActionRow>
    <PolyFormActionButton
      appearance="primary"
      startIcon={<AddIcon />}
      onClick={onAddProduct}
      disabled={disabled}
      data-test-id={testId} data-testid={testId}
    >
      {label}
    </PolyFormActionButton>
  </PolyFormActionRow>
);

export default ProductActionsSection;
