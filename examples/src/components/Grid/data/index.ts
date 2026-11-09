export const sampleJsonData = {
  orderId: "PO-8819",
  client: "Northstar Retail Group",
  status: "Fulfilled",
  total: 4839.34,
  currency: "USD",
  lines: [
    { sku: "ARC-TS-089-BLK", qty: 24, price: 245.0 },
    { sku: "ARC-VN-102-GRY", qty: 8, price: 189.0 },
  ],
};

export const sampleGridErrors = [
  { row: 14, field: "UPC", message: "Invalid checksum for EAN-13 barcode standard" },
  { row: 28, field: "Price", message: "Unit price cannot be less than zero" },
];

