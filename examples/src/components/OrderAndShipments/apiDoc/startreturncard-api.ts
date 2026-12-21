import type { ComponentApiDoc } from "../../../types";

export const startReturnCardApiDoc: ComponentApiDoc = {
  id: "start-return-card", name: "StartReturnCard", badge: "ORDER",
  description: "Select returnable products, quantities, reason and refund method. Also used by StartReturnModal.",
  props: [
    { name: "orderNumber", type: "string", required: true, description: "Order reference." },
    { name: "items", type: "ReturnableOrderItem[]", required: true, description: "Host-provided products and returnable quantities." },
    { name: "onSubmit", type: "(data: StartReturnSubmitPayload) => void | Promise<void>", required: true, description: "Receives the selected return details." },
  ],
};
