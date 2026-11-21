import { useEffect, useRef, useState } from "react";
import type { FulfillmentCourier } from "./FulfillmentTypes";
import type { CustomShipmentAllocationRequest } from "./CustomShipmentAllocationCard";

export interface AllocationQuoteRequest {
  locationId: number;
  signature: string;
  request: CustomShipmentAllocationRequest;
}

type Quote<C> =
  | { signature: string; status: "loading" }
  | { signature: string; status: "failed"; message: string }
  | { signature: string; status: "quoted"; rates: C[]; selected: C };

const CONCURRENT_QUOTES = 6;

export function useAllocationQuotes<C extends FulfillmentCourier>(
  requests: readonly AllocationQuoteRequest[],
  loadRates: (request: CustomShipmentAllocationRequest) => Promise<readonly C[]>,
  onSelect?: (courier: C, request: CustomShipmentAllocationRequest) => void,
) {
  const [quotes, setQuotes] = useState<Record<number, Quote<C>>>({});
  const [running, setRunning] = useState(false);
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const currentRequests = useRef(new Map<number, AllocationQuoteRequest>());
  currentRequests.current = new Map(requests.map(request => [request.locationId, request]));

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const matchingQuote = ({ locationId, signature }: AllocationQuoteRequest) => {
    const quote = quotes[locationId];
    return quote?.signature === signature ? quote : undefined;
  };

  const isCurrent = ({ locationId, signature }: AllocationQuoteRequest) =>
    mounted.current && currentRequests.current.get(locationId)?.signature === signature;

  const run = async (failedOnly = false) => {
    if (inFlight.current) return;
    const queue = requests.filter(request => failedOnly
      ? matchingQuote(request)?.status === "failed"
      : matchingQuote(request)?.status !== "quoted");
    if (!queue.length) return;

    inFlight.current = true;
    setRunning(true);
    setQuotes(previous => {
      const next = { ...previous };
      for (const { locationId, signature } of queue) next[locationId] = { signature, status: "loading" };
      return next;
    });

    let cursor = 0;
    async function work() {
      while (cursor < queue.length && mounted.current) {
        const task = queue[cursor++];
        if (!isCurrent(task)) continue;
        const { locationId, signature, request } = task;
        let result: Quote<C>;
        try {
          const rates = [...await loadRates(request)]
            .filter(rate => rate && !rate.blocked && Number.isFinite(rate.rate) && rate.rate >= 0)
            .sort((a, b) => a.rate - b.rate);
          result = rates.length
            ? { signature, status: "quoted", rates, selected: rates[0] }
            : { signature, status: "failed", message: "No valid courier rates were returned." };
        } catch {
          result = { signature, status: "failed", message: "Could not get rates for this shipment." };
        }

        if (!isCurrent(task)) continue;
        setQuotes(previous => ({ ...previous, [locationId]: result }));
        if (result.status === "quoted") {
          try {
            onSelect?.(result.selected, request);
          } catch (error) {
            // Consumer notification is independent of the remaining quote requests.
            console.error("Could not notify the selected courier.", error);
          }
        }
      }
    }

    try {
      await Promise.allSettled(Array.from({ length: Math.min(queue.length, CONCURRENT_QUOTES) }, work));
    } finally {
      inFlight.current = false;
      if (mounted.current) setRunning(false);
    }
  };

  const select = (task: AllocationQuoteRequest, courier: C) => {
    const quote = matchingQuote(task);
    if (quote?.status !== "quoted" || !quote.rates.includes(courier)) return;
    setQuotes(previous => ({ ...previous, [task.locationId]: { ...quote, selected: courier } }));
    onSelect?.(courier, task.request);
  };

  return { matchingQuote, running, run, select };
}
