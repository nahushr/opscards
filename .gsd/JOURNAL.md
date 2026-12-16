# Validation journal

## Shippo estimated delivery in shipment review

- Reproduced the missing ETA in the browser. The direct browser request to Shippo `/v2/estimates` failed with `Failed to fetch` (CORS); the standard Shippo rate request still returned courier quotes.
- Routed estimates through the local Vite server proxy. A request to `http://localhost:7003/__shippo_estimates` returned HTTP 200 with 29 predictions, including an `ups_ground` estimated delivery timestamp.
- Repeated quote review in the browser. All five shipments showed `Arrives Dec 16, 2026` in the local timezone; each selected `UPS Ground` and its rate was labeled `Lowest price`.
- `npm run build && npm run build --prefix examples` completed with exit code 0. Existing Sass deprecation and chunk-size warnings remain.
