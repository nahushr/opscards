import { defineConfig, loadEnv, type Plugin } from "vite";
import { readFile } from "node:fs/promises";
import type { Plugin as EsbuildPlugin } from "esbuild";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { APIFY_PROSPECT_FINDER_FIELDS } from "../src/integrations/apifyService";
import { createEmailService } from "../src/integrations/emailService";
import { createSmsService } from "../src/integrations/smsService";

type QaResponse = {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string): void;
};

async function readJsonBody(request: unknown): Promise<Record<string, unknown>> {
  let body = "";
  for await (const chunk of request as AsyncIterable<Uint8Array | string>) {
    body += typeof chunk === "string" ? chunk : new TextDecoder().decode(chunk);
  }
  const parsed: unknown = JSON.parse(body || "{}");
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Expected a JSON object.");
  }
  return parsed as Record<string, unknown>;
}

function respondJson(response: QaResponse, status: number, payload: unknown): void {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store, private");
  response.end(JSON.stringify(payload));
}

const patchEmptyMuiChartGroupStyles = (source: string): string =>
  source.replace(
    /((?:const|export const)\s+(?:PieArcPlotRoot|PieArcLabelPlotRoot|ScatterPlotRoot)\s*=\s*styled\('g',\s*\{[\s\S]*?\}\))\(\);/g,
    "$1({});",
  );

const isMuiChartsSource = (id: string): boolean =>
  /[\\/]node_modules[\\/]@mui[\\/]x-charts[\\/]/.test(id);

const muiChartsStyleCompatibility: Plugin = {
  name: "opscards-mui-charts-empty-svg-group-styles",
  enforce: "pre",
  transform(source, id) {
    if (!isMuiChartsSource(id)) return null;
    const patched = patchEmptyMuiChartGroupStyles(source);
    return patched === source ? null : { code: patched, map: null };
  },
};

const muiChartsOptimizeDepsCompatibility: EsbuildPlugin = {
  name: "opscards-mui-charts-empty-svg-group-styles",
  setup(build) {
    build.onLoad(
      { filter: /[\\/]@mui[\\/]x-charts[\\/].*\.m?js$/ },
      async ({ path }) => {
        const source = await readFile(path, "utf8");
        const patched = patchEmptyMuiChartGroupStyles(source);
        return patched === source ? undefined : { contents: patched, loader: "js" };
      },
    );
  },
};

export default defineConfig(({ mode }) => {
  const exampleRoot = decodeURIComponent(new URL(".", import.meta.url).pathname);
  const qaCredentials = loadEnv(mode, exampleRoot, "OPSCARDS_QA_");
  const apifyCredentials = loadEnv(mode, exampleRoot, "OPSCARDS_APIFY_");
  const brevoCredentials = loadEnv(mode, exampleRoot, "OPSCARDS_BREVO_");
  const pingramCredentials = loadEnv(mode, exampleRoot, "OPSCARDS_PINGRAM_");
  const apifyToken = apifyCredentials.OPSCARDS_APIFY_API_TOKEN?.trim() ?? "";

  const handleApifyRequest = async (
    route: "usage" | "prospects/search",
    request: unknown,
    response: unknown,
  ): Promise<void> => {
    const incoming = request as {
      method?: string;
      socket?: { remoteAddress?: string };
    };
    const outgoing = response as QaResponse;
    const remoteAddress = incoming.socket?.remoteAddress ?? "";
    if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress)) {
      respondJson(outgoing, 403, { message: "The local Apify bridge is available only from this machine." });
      return;
    }
    const expectedMethod = route === "usage" ? "GET" : "POST";
    if (incoming.method !== expectedMethod) {
      outgoing.setHeader("Allow", expectedMethod);
      respondJson(outgoing, 405, { message: `Use ${expectedMethod} for this Apify request.` });
      return;
    }
    if (!apifyToken) {
      const message = "Apify is not connected. Set its token in examples/.env.local, then restart the example server.";
      respondJson(outgoing, 503, route === "usage"
        ? { configured: false, available: false, message }
        : { message });
      return;
    }

    try {
      if (route === "usage") {
        const providerResponse = await fetch("https://api.apify.com/v2/users/me/limits", {
          headers: { Authorization: `Bearer ${apifyToken}` },
        });
        const responseBody = await providerResponse.json() as {
          data?: {
            monthlyUsageCycle?: { startAt?: string; endAt?: string };
            limits?: { maxMonthlyUsageUsd?: number };
            current?: { monthlyUsageUsd?: number };
          };
          error?: { message?: string };
        };
        if (!providerResponse.ok || !responseBody.data) {
          respondJson(outgoing, 502, {
            configured: true,
            available: false,
            message: responseBody.error?.message ?? `Apify account usage returned HTTP ${providerResponse.status}.`,
          });
          return;
        }
        const maximum = responseBody.data.limits?.maxMonthlyUsageUsd;
        const used = responseBody.data.current?.monthlyUsageUsd;
        const cycle = responseBody.data.monthlyUsageCycle;
        const available = typeof maximum === "number" && typeof used === "number";
        respondJson(outgoing, 200, {
          configured: true,
          available,
          maxMonthlyUsageUsd: maximum ?? null,
          currentMonthlyUsageUsd: used ?? null,
          remainingMonthlyUsageUsd: available ? Math.max(0, maximum - used) : null,
          monthlyUsageCycleStart: cycle?.startAt ?? null,
          monthlyUsageCycleEnd: cycle?.endAt ?? null,
          message: available ? "Apify account usage loaded from the live API." : "Apify did not return monthly usage limits.",
        });
        return;
      }

      const body = await readJsonBody(request);
      const searchStringsArray = Array.isArray(body.searchStringsArray)
        ? body.searchStringsArray.filter((value): value is string => typeof value === "string" && value.trim().length > 0)
        : [];
      if (searchStringsArray.length === 0) {
        respondJson(outgoing, 400, { message: "Provide at least one search string." });
        return;
      }
      const allowedFields = new Set<string>(APIFY_PROSPECT_FINDER_FIELDS);
      const requestedFields = Array.isArray(body.fields)
        ? body.fields.filter((value): value is string => typeof value === "string" && allowedFields.has(value))
        : [];
      const effectiveFields = requestedFields.length > 0 ? requestedFields : [...allowedFields];
      const selectedFieldSet = new Set(effectiveFields);
      const placesValue = Number(body.maxCrawledPlacesPerSearch);
      const maxCrawledPlacesPerSearch = Number.isFinite(placesValue)
        ? Math.max(1, Math.min(5, Math.floor(placesValue)))
        : 5;
      const actorUrl = new URL("https://api.apify.com/v2/acts/lukaskrivka~google-maps-with-contact-details/run-sync-get-dataset-items");
      actorUrl.searchParams.set("clean", "true");
      actorUrl.searchParams.set("fields", effectiveFields.join(","));
      const wantsSocialEnrichment = ["facebookProfiles", "instagramProfiles", "youtubeProfiles", "twitterProfiles", "tiktokProfiles"]
        .some((field) => selectedFieldSet.has(field));
      const detailFields = [
        "additionalInfo", "additionalOpeningHours", "bookingLinks", "checkInDate", "checkOutDate",
        "futureOpeningNote", "googleFoodUrl", "hotelAds", "hotelDescription", "hotelReviewSummary",
        "hotelStars", "imageCategories", "locatedIn", "menu", "openingHours",
        "openingHoursBusinessConfirmationText", "orderOnline", "ownerUpdates", "peopleAlsoSearch",
        "popularTimesHistogram", "popularTimesLivePercent", "popularTimesLiveText", "questionsAndAnswers",
        "restaurantData", "reserveTableUrl", "reviewsDistribution", "reviewsRemovedNotice", "reviewsTags", "servicesLink",
        "similarHotelsNearby", "tableReservationLinks", "tableReservationProviders", "updatesFromCustomers",
        "webResults",
      ];
      const providerResponse = await fetch(actorUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apifyToken}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          searchStringsArray,
          maxCrawledPlacesPerSearch,
          scrapePlaceDetailPage: detailFields.some((field) => selectedFieldSet.has(field)),
          includeWebResults: selectedFieldSet.has("webResults"),
          scrapeTableReservationProvider: selectedFieldSet.has("tableReservationProviders"),
          scrapeOrderOnline: selectedFieldSet.has("orderOnline"),
          maxQuestions: selectedFieldSet.has("questionsAndAnswers") ? 999 : 0,
          maximumLeadsEnrichmentRecords: selectedFieldSet.has("leadsEnrichment") ? 5 : 0,
          verifyLeadsEnrichmentEmails: selectedFieldSet.has("leadsEnrichment"),
          scrapeSocialMediaProfiles: {
            facebooks: wantsSocialEnrichment && selectedFieldSet.has("facebookProfiles"),
            instagrams: wantsSocialEnrichment && selectedFieldSet.has("instagramProfiles"),
            youtubes: wantsSocialEnrichment && selectedFieldSet.has("youtubeProfiles"),
            twitters: wantsSocialEnrichment && selectedFieldSet.has("twitterProfiles"),
            tiktoks: wantsSocialEnrichment && selectedFieldSet.has("tiktokProfiles"),
          },
        }),
      });
      const responseText = await providerResponse.text();
      let responseBody: unknown;
      try {
        responseBody = JSON.parse(responseText) as unknown;
      } catch {
        responseBody = { message: "Apify returned a response that was not valid JSON." };
      }
      if (!providerResponse.ok) {
        const errorBody = responseBody as { message?: unknown; error?: { message?: unknown } };
        const message = errorBody.error?.message ?? errorBody.message;
        respondJson(outgoing, 502, {
          message: typeof message === "string" ? message : `Apify actor returned HTTP ${providerResponse.status}.`,
        });
        return;
      }
      respondJson(outgoing, 200, responseBody);
    } catch (error) {
      respondJson(outgoing, 502, {
        message: error instanceof Error ? error.message : "Could not reach the Apify API.",
      });
    }
  };

  const apifyApiProxy: Plugin = {
    name: "opscards-server-side-apify-bridge",
    configureServer(server) {
      server.middlewares.use("/__apify/usage", (request, response) => {
        void handleApifyRequest("usage", request, response);
      });
      server.middlewares.use("/__apify/prospects/search", (request, response) => {
        void handleApifyRequest("prospects/search", request, response);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use("/__apify/usage", (request, response) => {
        void handleApifyRequest("usage", request, response);
      });
      server.middlewares.use("/__apify/prospects/search", (request, response) => {
        void handleApifyRequest("prospects/search", request, response);
      });
    },
  };
  const prospectOutreachProxy: Plugin = {
    name: "opscards-server-side-prospect-outreach-bridge",
    configureServer(server) {
      server.middlewares.use("/__outreach/email", (request, response) => {
        void (async () => {
          const incoming = request as { method?: string; socket?: { remoteAddress?: string } };
          const outgoing = response as QaResponse;
          const remoteAddress = incoming.socket?.remoteAddress ?? "";
          if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress)) {
            respondJson(outgoing, 403, { message: "The local email bridge is available only from this machine." });
            return;
          }
          if (incoming.method !== "POST") {
            outgoing.setHeader("Allow", "POST");
            respondJson(outgoing, 405, { message: "Use POST to send prospect email." });
            return;
          }
          const apiKey = brevoCredentials.OPSCARDS_BREVO_API_KEY?.trim() ?? "";
          const senderEmail = brevoCredentials.OPSCARDS_BREVO_SENDER_EMAIL?.trim() ?? "";
          const senderName = brevoCredentials.OPSCARDS_BREVO_SENDER_NAME?.trim() ?? "";
          if (!apiKey || !senderEmail || !senderName) {
            respondJson(outgoing, 503, { message: "Brevo sender credentials are not configured in examples/.env.local." });
            return;
          }
          try {
            const body = await readJsonBody(request);
            const recipients = Array.isArray(body.recipients)
              ? body.recipients.filter((entry): entry is Record<string, unknown> => typeof entry === "object" && entry !== null && !Array.isArray(entry))
                .map((entry) => ({
                  prospectId: String(entry.prospectId ?? ""),
                  businessName: String(entry.businessName ?? ""),
                  email: String(entry.email ?? "").trim(),
                }))
                .filter((entry) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(entry.email))
              : [];
            const subject = typeof body.subject === "string" ? body.subject.trim() : "";
            const htmlContent = typeof body.htmlContent === "string" ? body.htmlContent : "";
            if (!recipients.length || !subject || !htmlContent.trim()) {
              respondJson(outgoing, 400, { message: "Choose email recipients and enter a subject and message." });
              return;
            }
            const result = await createEmailService({ apiKey, senderEmail, senderName }).send({
              recipients: recipients.map(({ email, businessName }) => ({ email, ...(businessName ? { name: businessName } : {}) })),
              subject,
              htmlContent,
            });
            respondJson(outgoing, 200, {
              sentCount: recipients.length,
              sentRecipients: recipients,
              messageId: result.messageId ?? null,
            });
          } catch (error) {
            respondJson(outgoing, 502, { message: error instanceof Error ? error.message : "Could not reach Brevo." });
          }
        })();
      });

      server.middlewares.use("/__outreach/sms", (request, response) => {
        void (async () => {
          const incoming = request as { method?: string; socket?: { remoteAddress?: string } };
          const outgoing = response as QaResponse;
          const remoteAddress = incoming.socket?.remoteAddress ?? "";
          if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress)) {
            respondJson(outgoing, 403, { message: "The local SMS bridge is available only from this machine." });
            return;
          }
          if (incoming.method !== "POST") {
            outgoing.setHeader("Allow", "POST");
            respondJson(outgoing, 405, { message: "Use POST to send prospect SMS." });
            return;
          }
          const apiKey = pingramCredentials.OPSCARDS_PINGRAM_API_KEY?.trim() ?? "";
          if (!apiKey) {
            respondJson(outgoing, 503, { message: "Pingram credentials are not configured in examples/.env.local." });
            return;
          }
          try {
            const body = await readJsonBody(request);
            const recipients = Array.isArray(body.recipients)
              ? body.recipients.filter((entry): entry is Record<string, unknown> => typeof entry === "object" && entry !== null && !Array.isArray(entry))
                .map((entry) => ({
                  prospectId: String(entry.prospectId ?? ""),
                  businessName: String(entry.businessName ?? ""),
                  phone: String(entry.phone ?? "").trim(),
                }))
                .filter((entry) => entry.phone.length >= 7)
              : [];
            const message = typeof body.message === "string" ? body.message.trim() : "";
            if (!recipients.length || !message) {
              respondJson(outgoing, 400, { message: "Choose phone recipients and enter an SMS message." });
              return;
            }
            const sentRecipients: typeof recipients = [];
            const errors: string[] = [];
            const trackingIds: string[] = [];
            const smsService = createSmsService({ apiKey });
            for (const recipient of recipients) {
              try {
                const result = await smsService.send({ recipient: recipient.phone, message, type: "transactional" });
                sentRecipients.push(recipient);
                trackingIds.push(result.trackingId);
              } catch (error) {
                const messageText = error instanceof Error ? error.message : "Could not reach Pingram.";
                errors.push(`${messageText} for ${recipient.phone}.`);
              }
            }
            if (!sentRecipients.length) {
              respondJson(outgoing, 502, { message: errors[0] ?? "Pingram did not accept any messages." });
              return;
            }
            respondJson(outgoing, 200, { sentCount: sentRecipients.length, sentRecipients, trackingIds, errors });
          } catch (error) {
            respondJson(outgoing, 502, { message: error instanceof Error ? error.message : "Could not reach Pingram." });
          }
        })();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use("/__outreach/email", (_request, response) => {
        respondJson(response as QaResponse, 503, { message: "Prospect outreach is only available on the local Vite server." });
      });
      server.middlewares.use("/__outreach/sms", (_request, response) => {
        respondJson(response as QaResponse, 503, { message: "Prospect outreach is only available on the local Vite server." });
      });
    },
  };
  const localPaymentQaConfig: Plugin = {
    name: "opscards-local-payment-qa-config",
    apply: "serve" as const,
    configureServer(server) {
      const testProviderCredentials = (provider: "paypal" | "razorpay", request: unknown, response: QaResponse) => {
        const qaRequest = request as {
          method?: string;
          socket?: { remoteAddress?: string };
        };
        const remoteAddress = qaRequest.socket?.remoteAddress ?? "";
        const isLoopback = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress);
        if (!isLoopback) {
          respondJson(response, 403, { message: "QA checks are available only from this machine." });
          return;
        }
        if (qaRequest.method !== "POST") {
          response.setHeader("Allow", "POST");
          respondJson(response, 405, { message: "Use POST to test QA credentials." });
          return;
        }

        void (async () => {
          try {
            const body = await readJsonBody(request);
            if (provider === "paypal") {
              const clientId = typeof body.clientId === "string" ? body.clientId.trim() : "";
              const clientSecret = typeof body.clientSecret === "string" ? body.clientSecret : "";
              const baseUrl = typeof body.apiBaseUrl === "string" && body.apiBaseUrl.trim()
                ? body.apiBaseUrl.trim().replace(/\/+$/, "")
                : "https://api-m.sandbox.paypal.com";
              let endpoint: URL;
              try {
                endpoint = new URL(baseUrl);
              } catch {
                respondJson(response, 400, { message: "Enter a valid PayPal sandbox API URL." });
                return;
              }
              if (!clientId || !clientSecret) {
                respondJson(response, 400, { message: "PayPal client ID and secret are required." });
                return;
              }
              if (body.environment !== "sandbox" || endpoint.protocol !== "https:" || !endpoint.hostname.includes("sandbox") || !endpoint.hostname.endsWith("paypal.com")) {
                respondJson(response, 400, { message: "The local QA check accepts PayPal sandbox URLs only." });
                return;
              }

              const providerResponse = await fetch(`${baseUrl}/v1/oauth2/token`, {
                method: "POST",
                headers: {
                  Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
                  "Content-Type": "application/x-www-form-urlencoded",
                },
                body: "grant_type=client_credentials",
              });
              if (!providerResponse.ok) {
                respondJson(response, 401, { message: "PayPal sandbox rejected these client credentials." });
                return;
              }
              respondJson(response, 200, { message: "PayPal sandbox credentials verified." });
              return;
            }

            const keyId = typeof body.keyId === "string" ? body.keyId.trim() : "";
            const keySecret = typeof body.keySecret === "string" ? body.keySecret : "";
            if (!keyId || !keySecret) {
              respondJson(response, 400, { message: "Razorpay key ID and key secret are required." });
              return;
            }
            if (body.environment !== "test") {
              respondJson(response, 400, { message: "The local QA check accepts Razorpay test keys only." });
              return;
            }

            const providerResponse = await fetch("https://api.razorpay.com/v1/payments?count=1", {
              headers: { Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` },
            });
            if (!providerResponse.ok) {
              respondJson(response, 401, { message: "Razorpay rejected these test credentials." });
              return;
            }
            respondJson(response, 200, { message: "Razorpay test credentials verified." });
          } catch {
            respondJson(response, 502, { message: `Could not reach ${provider === "paypal" ? "PayPal sandbox" : "Razorpay"} from the local QA server.` });
          }
        })();
      };

      server.middlewares.use("/__qa/payment-gateway-config", (request, response) => {
        const qaRequest = request as typeof request & {
          method?: string;
          socket?: { remoteAddress?: string };
        };
        const remoteAddress = qaRequest.socket?.remoteAddress ?? "";
        const isLoopback = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remoteAddress);
        if (!isLoopback) {
          response.statusCode = 403;
          response.end();
          return;
        }
        if (qaRequest.method !== "GET") {
          response.statusCode = 405;
          response.setHeader("Allow", "GET");
          response.end();
          return;
        }

        response.statusCode = 200;
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.setHeader("Cache-Control", "no-store, private");
        response.end(JSON.stringify({
          googlePay: {
            merchantId: "TEST",
            gateway: "example",
            gatewayMerchantId: "exampleGatewayMerchantId",
            environment: "TEST",
            countryCode: "US",
            currencyCode: "USD",
          },
          paypal: {
            clientId: qaCredentials.OPSCARDS_QA_PAYPAL_CLIENT_ID ?? "",
            clientSecret: qaCredentials.OPSCARDS_QA_PAYPAL_CLIENT_SECRET ?? "",
            webhookId: "",
            environment: "sandbox",
            apiBaseUrl: qaCredentials.OPSCARDS_QA_PAYPAL_API_BASE_URL ?? "https://api-m.sandbox.paypal.com",
          },
          razorpay: {
            keyId: qaCredentials.OPSCARDS_QA_RAZORPAY_KEY_ID ?? "",
            keySecret: qaCredentials.OPSCARDS_QA_RAZORPAY_KEY_SECRET ?? "",
            merchantId: qaCredentials.OPSCARDS_QA_RAZORPAY_MERCHANT_ID ?? "",
            webhookSecret: "",
            environment: "test",
          },
        }));
      });
      server.middlewares.use("/__qa/payment-gateway-test/paypal", (request, response) => {
        testProviderCredentials("paypal", request, response);
      });
      server.middlewares.use("/__qa/payment-gateway-test/razorpay", (request, response) => {
        testProviderCredentials("razorpay", request, response);
      });
    },
  };

  const shippoEstimateProxy = {
    "/__figural": {
      target: "https://api.figural.com",
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/__figural/, ""),
    },
    "/__shippo_estimates": {
      target: "https://api.goshippo.com",
      changeOrigin: true,
      rewrite: () => "/v2/estimates",
    },
  };

  return {
    plugins: [muiChartsStyleCompatibility, react(), tailwindcss(), localPaymentQaConfig, apifyApiProxy, prospectOutreachProxy],
    server: { proxy: shippoEstimateProxy },
    preview: { proxy: shippoEstimateProxy },
    base: "/",
    optimizeDeps: {
      esbuildOptions: {
        plugins: [muiChartsOptimizeDepsCompatibility],
      },
      include: [
        "@emotion/react",
        "@emotion/styled",
        "@mui/material",
        "@mui/material/styles",
        "@mui/material/Popper",
        "@mui/icons-material",
        "@mui/x-charts",
        "@mui/x-data-grid",
      ],
    },
    resolve: {
      dedupe: ["react", "react-dom", "@mui/material", "@emotion/react", "@emotion/styled", "@mui/x-data-grid"],
      alias: {
        "@simplishelf/opscards/style.css": decodeURIComponent(new URL("../dist/style.css", import.meta.url).pathname),
        "@simplishelf/opscards/polyform-ui": decodeURIComponent(new URL("../dist/polyform-ui.js", import.meta.url).pathname),
        "@simplishelf/opscards": decodeURIComponent(new URL("../src/index.ts", import.meta.url).pathname),
        "react-native": decodeURIComponent(new URL("./src/utils/reactNativeShim.tsx", import.meta.url).pathname),
      },
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
  };
});
