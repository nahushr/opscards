import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import styles from "../../styles/lineItemsField.module.scss";

export interface EditableLineItem {
  productId?: number;
  sku: string;
  title: string;
  brand?: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  image?: string;
}

export interface LineItemsFieldProps {
  value: readonly EditableLineItem[];
  onChange: (items: EditableLineItem[]) => void;
  disabled?: boolean;
  error?: string;
  label?: string;
  testId?: string;
}

const blankLine = (): EditableLineItem => ({ sku: "", title: "", brand: "", variant: "", quantity: 1, unitPrice: 0, lineTotal: 0 });

/** Repeating line-item field hosted in a PolyForm custom section. */
export function LineItemsField({ value, onChange, disabled = false, error, label = "Items", testId = "line-items" }: Readonly<LineItemsFieldProps>): JSX.Element {
  const items = [...value];
  const update = (index: number, patch: Partial<EditableLineItem>): void => {
    onChange(items.map((item, itemIndex) => {
      if (itemIndex !== index) return item;
      const next = { ...item, ...patch };
      next.lineTotal = Number(next.quantity || 0) * Number(next.unitPrice || 0);
      return next;
    }));
  };

  return (
    <div className={styles.root} data-test-id={testId}>
      <div className={styles.heading}>
        <strong>{label}</strong>
        <button type="button" onClick={() => onChange([...items, blankLine()])} disabled={disabled}>
          <AddOutlinedIcon fontSize="small" /> Add item
        </button>
      </div>
      {items.length === 0 && <p className={styles.empty}>Add at least one product line.</p>}
      {items.map((item, index) => (
        <div className={styles.row} key={`${item.sku}-${index}`}>
          <label>Product name<input aria-label={`Product name ${index + 1}`} value={item.title} onChange={(event) => update(index, { title: event.target.value })} disabled={disabled} /></label>
          <label>SKU<input aria-label={`Product SKU ${index + 1}`} value={item.sku} onChange={(event) => update(index, { sku: event.target.value })} disabled={disabled} /></label>
          <label>Variant<input aria-label={`Product variant ${index + 1}`} value={item.variant ?? ""} onChange={(event) => update(index, { variant: event.target.value })} disabled={disabled} /></label>
          <label>Quantity<input aria-label={`Product quantity ${index + 1}`} type="number" min="1" step="1" value={item.quantity} onChange={(event) => update(index, { quantity: Number(event.target.value) })} disabled={disabled} /></label>
          <label>Unit price<input aria-label={`Product unit price ${index + 1}`} type="number" min="0" step="0.01" value={item.unitPrice} onChange={(event) => update(index, { unitPrice: Number(event.target.value) })} disabled={disabled} /></label>
          <button className={styles.remove} type="button" aria-label={`Remove product line ${index + 1}`} onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} disabled={disabled}>
            <DeleteOutlineOutlinedIcon fontSize="small" />
          </button>
        </div>
      ))}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  );
}

export default LineItemsField;
