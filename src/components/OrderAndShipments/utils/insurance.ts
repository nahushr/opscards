import type { InsuranceShipment } from "../InsurancePhotosCard";
import type { OrderSummaryLine } from "../OrderSummaryCard";

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

export function orderInsuranceFee(row: Record<string, unknown>): number {
  const summary = record(row.orderSummary);
  const explicit = summary.insuranceFee ?? summary.insuranceCost ?? row.insuranceFee ?? row.insuranceCost;
  if (explicit != null) return Math.max(0, Number(explicit) || 0);
  const shipments = Array.isArray(row.shipments) ? row.shipments : [];
  return shipments.reduce<number>((sum, shipment) => sum + Math.max(0, Number(record(shipment).insuranceFee) || 0), 0);
}

export function insuranceShipments(row: Record<string, unknown>): InsuranceShipment[] {
  const shipments = Array.isArray(row.shipments) ? row.shipments : [];
  return shipments.flatMap((shipment, index) => {
    const data = record(shipment);
    const shipmentId = Number(data.shipmentId);
    if (!Number.isInteger(shipmentId) || shipmentId <= 0) return [];
    const parcel = data.providerParcelId ?? data.figuralParcelId ?? record(data.insuranceParcel).providerParcelId;
    const claims = Array.isArray(data.insuranceClaims) ? data.insuranceClaims : Array.isArray(data.claims) ? data.claims : [];
    return [{ shipmentId, label: String(data.trackingNumber ? `Shipment ${shipmentId} · ${data.trackingNumber}` : `Shipment ${index + 1} · #${shipmentId}`), ...(parcel != null ? { providerParcelId: String(parcel) } : {}), ...(claims.length ? { claims } : {}) }];
  });
}

export function paymentSummaryLines(row: Record<string, unknown>, currency: string, locale = "en-US"): OrderSummaryLine[] {
  const summary = record(row.orderSummary);
  const fields: Array<[string, string, string]> = [
    ["products", "Products", "productsSubtotal"],
    ["discount", "Discounts", "totalDiscount"],
    ["packaging", "Packaging", "packagingFee"],
    ["shipping", "Shipping", "totalShipping"],
    ["service-fee", "Service fee", "serviceFee"],
    ["subtotal", "Subtotal", "subtotal"],
    ["tax", "Tax", "gstAmount"],
  ];
  return fields.flatMap(([id, label, key]) => {
    if (summary[key] == null || !Number.isFinite(Number(summary[key]))) return [];
    const value = Number(summary[key]);
    let formatted: string;
    try { formatted = new Intl.NumberFormat(locale, { style: "currency", currency }).format(value); }
    catch { formatted = value.toFixed(2); }
    const icons: Record<string, string> = { products: "items", discount: "sell", packaging: "package", shipping: "shipping", "service-fee": "pricing", subtotal: "financials", tax: "financials" };
    return [{ id, label, icon: icons[id], value: id === "discount" && value > 0 ? `−${formatted}` : formatted, ...(id === "discount" ? { tone: "discount" as const } : {}) }];
  });
}

/** Build a provider request only when the order supplies the required shipment data. */
export function figuralParcelRequest(row: Record<string, unknown>, shipmentValue: unknown): import("../../../thirdPartyIntegrations/insuranceService").FiguralParcelRequest | undefined {
  const shipment = record(shipmentValue);
  const summary = record(row.orderSummary);
  const destination = record(summary.address ?? row.address ?? row.shippingAddress);
  const origin = record(record(shipment.pickupLocation).address);
  const name = String(destination.nameOnAddress ?? destination.name ?? "").trim().split(/\s+/);
  const email = String(destination.emailOnAddress ?? destination.email ?? "").trim();
  const fullAddress = [destination.streetAddress, destination.city, destination.state, destination.postalCode ?? destination.postal_code, destination.country].filter(Boolean).join(", ");
  const carrier = String(shipment.shippoCarrier ?? shipment.selectedCourierName ?? record(shipment.selectedCourier).courierName ?? "").trim();
  const tracking = String(shipment.trackingNumber ?? shipment.shippoTrackingNumber ?? shipment.shipRocketAwbCode ?? "").trim();
  const countryCode = (value: unknown): string => {
    const country = String(value ?? "").trim();
    if (/^[A-Za-z]{2}$/.test(country)) return country.toUpperCase();
    const known: Record<string, string> = { "united states": "US", usa: "US", canada: "CA", "united kingdom": "GB", india: "IN" };
    return known[country.toLowerCase()] ?? "";
  };
  const from = countryCode(origin.countryCode ?? origin.country);
  const to = countryCode(destination.countryCode ?? destination.country);
  const products = Array.isArray(shipment.products) ? shipment.products : [];
  const cart = products.flatMap((product) => {
    const item = record(product);
    const variant = record(item.variant);
    const details = record(item.product);
    const productId = item.productId ?? details.productId;
    const quantity = Number(item.allocatedQuantity ?? item.quantity);
    const value = Number(item.allocatedPrice ?? item.unitPrice ?? variant.price);
    if (productId == null || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(value) || value <= 0) return [];
    return [{ product_id: String(productId), title: String(details.title ?? item.title ?? productId), quantity, value }];
  });
  const amount = cart.reduce((sum, item) => sum + item.quantity * item.value, 0);
  const shipmentId = Number(shipment.shipmentId);
  if (!Number.isInteger(shipmentId) || shipmentId <= 0 || !name[0] || !email || !fullAddress || !carrier || !tracking || !from || !to || !amount) return undefined;
  return {
    parcel_value: Math.round(amount * 100), currency: String(summary.currency ?? row.currency ?? "USD").toLowerCase(),
    first_name: name[0], last_name: name.slice(1).join(" "), email, full_address: fullAddress,
    carrier_name: carrier, tracking_number: tracking, country_origin: from, country_destination: to,
    internal_reference: `PO-${String(row.purchaseOrderId ?? row.id)}-SHIPMENT-${shipmentId}`,
    send_email: false, lang: "en", recipient_email: email, cart_data: cart,
  };
}
